import express from "express";
import { pool } from "../config/database.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import { adjust, check, field, integer, many, one, transaction } from "../shop.js";
import {
  quote,
  placeOrder,
  listOrders,
  transition,
  recordPayment,
  recordRefund,
  logOrder,
} from "../orders.js";
import { online, payLink, notification } from "../vnpay.js";
const router = express.Router();
const admin = [protect, adminOnly];
const locked = async (db, id, user = null) => {
  const order = await one(
    db,
    "SELECT * FROM orders WHERE id=$1 AND ($2::int IS NULL OR user_id=$2) FOR UPDATE",
    [id, user],
  );
  check(order, "Không tìm thấy đơn hàng.", 404);
  return order;
};
router.get("/payments/vnpay/ipn", async (req, res) => res.json(await notification(req.query)));
router.get("/payments/options", (req, res) => res.json({ online }));
router.post("/quote", protect, async (req, res) => {
  const { items, ...totals } = await quote(pool, req.body);
  res.json({ ...totals, lines: items.map(({ id, price, discount }) => ({ id, price, discount })) });
});
router.post("/orders", protect, async (req, res) => {
  const order = await transaction((db) => placeOrder(db, req.body, req.user.id, online));
  res.status(201).json({ ...order, payUrl: payLink(order, req.ip) });
});
router.get("/orders", protect, async (req, res) => {
  const orders = await listOrders(pool, req.user.id);
  res.json(orders.map((o) => ({ ...o, payUrl: payLink(o, req.ip) })));
});
router.get("/orders/:id", protect, async (req, res) =>
  res.json(await listOrders(pool, req.user.id, req.params.id)),
);
router.post("/orders/:id/cancel", protect, async (req, res) => {
  await transaction(async (db) => {
    const order = await locked(db, req.params.id, req.user.id);
    await transition(db, order, "cancelled", req.user.id, req.body.reason);
  });
  res.json({ ok: true });
});
router.get("/admin/orders", admin, async (req, res) => res.json(await listOrders(pool, null)));
router.patch("/admin/orders/:id", admin, async (req, res) => {
  const { status, note, tracking } = req.body;
  await transaction(async (db) => {
    const order = await locked(db, req.params.id);
    if (status === "paid") {
      check(
        order.status === "delivered" && order.method === "cod",
        "Chỉ ghi nhận COD sau khi giao thành công.",
      );
      await recordPayment(db, order, "COD-" + order.id, req.user.id);
    } else if (status === "refund") {
      check(order.payment === "refund_due", "Không có khoản cần hoàn.");
      await recordRefund(db, order, order.total, "REF-" + order.id, req.user.id);
    } else await transition(db, order, status, req.user.id, note, tracking);
  });
  res.json({ ok: true });
});
router.post("/orders/:id/returns", protect, async (req, res) => {
  const { item_id, quantity, reason, replacement_id } = req.body;
  const result = await transaction(async (db) => {
    const order = await locked(db, req.params.id, req.user.id);
    check(
      order.status === "delivered" && ["paid", "partial"].includes(order.payment),
      "Chỉ đổi trả đơn đã giao và đã thu tiền.",
    );
    const item = await one(
      db,
      `SELECT i.*,v.product_id FROM order_items i JOIN product_variants v ON v.id=i.variant_id WHERE i.id=$1 AND i.order_id=$2`,
      [item_id, order.id],
    );
    check(item, "Không tìm thấy mặt hàng.");
    const used = await one(
      db,
      "SELECT coalesce(sum(quantity),0)::int n FROM returns WHERE item_id=$1 AND status<>'rejected'",
      [item_id],
    );
    check(integer(quantity) + used.n <= item.quantity, "Số lượng đổi trả vượt số lượng còn lại.");
    if (replacement_id) {
      const replacement = await one(
        db,
        `SELECT * FROM product_variants WHERE product_id=$1 AND id=$2 AND color=$3 AND size<>$4 AND stock>=$5`,
        [item.product_id, replacement_id, item.color, item.size, quantity],
      );
      check(replacement, "Size đổi không hợp lệ hoặc hết hàng.");
    }
    const row = await one(
      db,
      "INSERT INTO returns(item_id,quantity,reason,replacement_id) VALUES($1,$2,$3,$4) RETURNING *",
      [item_id, quantity, field(reason, 500), replacement_id || null],
    );
    await logOrder(db, order.id, "requested", req.user.id, "Yêu cầu ĐT" + row.id);
    return row;
  });
  res.status(201).json(result);
});
router.get("/admin/returns", admin, async (req, res) =>
  res.json(
    await many(
      pool,
      `SELECT r.*,i.order_id,i.name,i.color,i.size,v.size target, i.price*r.quantity - floor(i.discount::numeric*(prev.n+r.quantity)/i.quantity)+floor(i.discount::numeric*prev.n/i.quantity) AS estimate FROM returns r JOIN order_items i ON i.id=r.item_id LEFT JOIN product_variants v ON v.id=r.replacement_id CROSS JOIN LATERAL (SELECT coalesce(sum(quantity),0) n FROM returns WHERE item_id=r.item_id AND status='completed' AND replacement_id IS NULL) prev ORDER BY r.id DESC`,
    ),
  ),
);
router.patch("/admin/returns/:id", admin, async (req, res) => {
  const { status, reply } = req.body;
  const actor = req.user.id;
  await transaction(async (db) => {
    const r = await one(
      db,
      `SELECT r.*,i.order_id,i.variant_id,i.price,i.discount,i.quantity purchased FROM returns r JOIN order_items i ON i.id=r.item_id WHERE r.id=$1 FOR UPDATE OF r`,
      [req.params.id],
    );
    check(r, "Không tìm thấy yêu cầu.", 404);
    const order = await locked(db, r.order_id);
    check(
      (r.status === "requested" && ["approved", "rejected"].includes(status)) ||
        (r.status === "approved" && ["completed", "rejected"].includes(status)),
      "Không thể cập nhật yêu cầu.",
      409,
    );
    const reason = field(reply, 500);
    let refund = 0;
    if (status === "approved" && r.replacement_id)
      await adjust(db, r.replacement_id, -r.quantity, "Giữ size đổi ĐT" + r.id, actor);
    if (status === "rejected" && r.status === "approved" && r.replacement_id)
      await adjust(db, r.replacement_id, r.quantity, "Hủy đổi ĐT" + r.id, actor);
    if (status === "completed") {
      await adjust(db, r.variant_id, r.quantity, "Đã kiểm tra hàng trả ĐT" + r.id, actor);
      if (!r.replacement_id) {
        const prev = await one(
          db,
          "SELECT coalesce(sum(quantity),0)::int n FROM returns WHERE item_id=$1 AND status='completed' AND replacement_id IS NULL",
          [r.item_id],
        );
        refund =
          r.price * r.quantity -
          Math.floor((r.discount * (prev.n + r.quantity)) / r.purchased) +
          Math.floor((r.discount * prev.n) / r.purchased);
        await recordRefund(db, order, refund, "RETURN-" + r.id, actor);
      }
    }
    await db.query("UPDATE returns SET status=$1,reply=$2,refund=$3 WHERE id=$4", [
      status,
      reason,
      refund,
      r.id,
    ]);
    await logOrder(db, r.order_id, status, actor, "ĐT" + r.id + " · " + reason);
  });
  res.json({ ok: true });
});

router.get("/admin/report", admin, async (req, res) => {
  const { from, to } = req.query;
  check(
    /^\d{4}-\d\d-\d\d$/.test(from) && /^\d{4}-\d\d-\d\d$/.test(to) && from <= to,
    "Khoảng ngày không hợp lệ.",
  );
  const range = [from, to];
  const payments = await many(
    pool,
    `SELECT created_at,order_id,reference,amount,to_char(created_at AT TIME ZONE 'Asia/Ho_Chi_Minh','YYYY-MM-DD') AS day
 FROM payments WHERE (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $1::date AND $2::date ORDER BY created_at`,
    range,
  );
  const delivered = await many(
    pool,
    `SELECT order_id FROM order_history WHERE status='delivered' AND (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $1::date AND $2::date`,
    range,
  );
  const top = await many(
    pool,
    `SELECT i.name,sum(i.quantity)::int quantity FROM order_items i JOIN order_history h ON h.order_id=i.order_id
 WHERE h.status='delivered' AND (h.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $1::date AND $2::date
 GROUP BY i.name ORDER BY quantity DESC,i.name LIMIT 5`,
    range,
  );
  const low = await many(
    pool,
    `SELECT v.*,p.name FROM product_variants v JOIN products p ON p.id=v.product_id WHERE stock<=2 AND p.active ORDER BY stock,v.id`,
  );
  res.json({ payments, delivered, top, low });
});
export default router;
