import { check, field, integer, one, many, adjust, delivery, livePromo } from "./shop.js";
import { createHash } from "node:crypto";

export async function quote(db, data, lock = false) {
  check(
    Array.isArray(data.items) && data.items.length > 0 && data.items.length <= 80,
    "Giỏ hàng không hợp lệ.",
  );
  const ids = data.items.map((x) => integer(x?.id));
  check(new Set(ids).size === ids.length, "Mã biến thể trùng nhau.");
  const items = await many(
    db,
    `SELECT v.id,v.color,v.size,v.stock,v.product_id,p.name,
 coalesce(v.price,p.price) price,coalesce(v.image,p.image) image
 FROM product_variants v JOIN products p ON p.id=v.product_id
 WHERE p.active AND v.id=ANY($1::int[]) ORDER BY v.id ${lock ? "FOR UPDATE OF v,p" : ""}`,
    [ids],
  );
  check(items.length === ids.length, "Có sản phẩm đã ngừng bán. Hãy kiểm tra giỏ.", 409);
  const promo = data.code
    ? await one(
        db,
        "SELECT * FROM promotions WHERE code=$1 AND " + livePromo + (lock ? " FOR UPDATE" : ""),
        [field(data.code).toUpperCase()],
      )
    : null;
  check(!data.code || promo, "Mã giảm giá không hợp lệ, đã hết hạn hoặc hết lượt.", 409);
  let subtotal = 0,
    discount = 0;
  for (const item of items) {
    item.quantity = integer(data.items.find((i) => i.id === item.id).quantity, 1, 999);
    check(
      item.stock >= item.quantity,
      `${item.name} · ${item.color} · ${item.size} chỉ còn ${item.stock}.`,
      409,
    );
    const amount = item.price * item.quantity;
    item.discount =
      promo && (!promo.product_id || promo.product_id === item.product_id)
        ? Math.floor((amount * promo.percent) / 100)
        : 0;
    subtotal += amount;
    discount += item.discount;
  }
  check(!promo || discount > 0, "Mã không áp dụng cho sản phẩm đã chọn.");
  const shipping = subtotal > 500000 ? 0 : 30000;
  const total = integer(subtotal + shipping - discount);
  integer(subtotal);
  const stamp = createHash("sha256")
    .update(
      JSON.stringify([
        items.map((i) => [i.id, i.quantity, i.price, i.discount, i.color, i.size]),
        shipping,
        promo?.id,
      ]),
    )
    .digest("hex");
  return { items, subtotal, discount, shipping, total, promo_id: promo?.id, stamp };
}

export async function logOrder(db, id, status, actor, note = "") {
  await db.query("INSERT INTO order_history(order_id,status,actor,note) VALUES($1,$2,$3,$4)", [
    id,
    status,
    actor,
    note,
  ]);
}
export async function placeOrder(db, data, user, online) {
  const key = field(data.key, 100);
  await db.query("SELECT id FROM users WHERE id=$1 FOR UPDATE", [user]);
  const duplicate = await one(db, "SELECT * FROM orders WHERE user_id=$1 AND request_key=$2", [
    user,
    key,
  ]);
  if (duplicate) return duplicate;
  check(
    data.method === "cod" || (data.method === "vnpay" && online),
    "Phương thức thanh toán chưa sẵn sàng.",
  );
  const q = await quote(db, data, true);
  check(
    q.stamp === data.stamp,
    "Giá hoặc giỏ hàng đã thay đổi. Vui lòng cập nhật tổng và xác nhận lại.",
    409,
  );
  const order = await one(
    db,
    `INSERT INTO orders(user_id,request_key,recipient,phone,address,note,subtotal,shipping,discount,total,promo_id,method)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      user,
      key,
      ...delivery(data),
      data.note ? field(data.note, 500) : "",
      q.subtotal,
      q.shipping,
      q.discount,
      q.total,
      q.promo_id,
      data.method,
    ],
  );
  for (const item of q.items) {
    await adjust(db, item.id, -item.quantity, "Đơn NT" + order.id, user);
    await db.query(
      `INSERT INTO order_items(order_id,variant_id,name,color,size,image,price,quantity,discount)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        order.id,
        item.id,
        item.name,
        item.color,
        item.size,
        item.image,
        item.price,
        item.quantity,
        item.discount,
      ],
    );
  }
  if (q.promo_id) await db.query("UPDATE promotions SET used=used+1 WHERE id=$1", [q.promo_id]);
  await logOrder(db, order.id, "pending", user, "Đã đặt hàng");
  return order;
}

export async function listOrders(db, user, id = null) {
  const rows = await many(
    db,
    `SELECT o.*,u.email,pr.code,
 to_char(o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh','YYYY-MM-DD') AS placed_day,
 coalesce((SELECT json_agg(json_build_object('amount',p.amount,'created_at',p.created_at) ORDER BY p.id)
   FROM payments p WHERE p.order_id=o.id),'[]') AS transactions,
 (SELECT json_agg(h ORDER BY h.id) FROM order_history h WHERE h.order_id=o.id) history,
 (SELECT json_agg(json_build_object('id',i.id,'name',i.name,'quantity',i.quantity,'price',i.price,'discount',i.discount,
 'size',i.size,'color',i.color,'image',i.image,'product_id',v.product_id,'variant_id',i.variant_id,
 'returns',coalesce((SELECT json_agg(to_jsonb(r) || jsonb_build_object('target',replacement.size) ORDER BY r.id)
   FROM returns r LEFT JOIN product_variants replacement ON replacement.id=r.replacement_id
   WHERE r.item_id=i.id),'[]')) ORDER BY i.id)
 FROM order_items i JOIN product_variants v ON v.id=i.variant_id WHERE i.order_id=o.id) items
 FROM orders o JOIN users u ON u.id=o.user_id LEFT JOIN promotions pr ON pr.id=o.promo_id
 WHERE ($1::integer IS NULL OR o.user_id=$1) AND ($2::integer IS NULL OR o.id=$2) ORDER BY o.id DESC`,
    [user, id],
  );
  if (id) check(rows.length, "Không tìm thấy đơn hàng.", 404);
  return id ? rows[0] : rows;
}
export async function transition(db, order, status, actor, note = "", tracking = "") {
  const allowed = {
    pending: ["cancelled", "confirmed"],
    confirmed: ["shipping"],
    shipping: ["delivered", "failed"],
    failed: ["shipping", "returned"],
  };
  check(
    allowed[order.status]?.includes(status),
    "Trạng thái đã thay đổi hoặc thao tác không hợp lệ.",
    409,
  );
  const id = order.id;
  if (status === "confirmed")
    check(order.method === "cod" || order.payment === "paid", "Đơn trực tuyến chưa thanh toán.", 409);
  if (status === "shipping") tracking = field(tracking, 100);
  if (["cancelled", "failed", "returned"].includes(status)) note = field(note, 500);
  if (status === "cancelled" || status === "returned") {
    const items = await many(db, "SELECT * FROM order_items WHERE order_id=$1 ORDER BY variant_id", [
      id,
    ]);
    for (const item of items)
      await adjust(db, item.variant_id, item.quantity, "Hoàn kho NT" + id, actor);
    if (order.promo_id)
      await db.query("UPDATE promotions SET used=used-1 WHERE id=$1", [order.promo_id]);
    if (order.payment === "paid")
      await db.query("UPDATE orders SET payment='refund_due' WHERE id=$1", [id]);
  }
  await db.query("UPDATE orders SET status=$1,tracking=coalesce(nullif($2,''),tracking) WHERE id=$3", [
    status,
    tracking,
    id,
  ]);
  await logOrder(db, id, status, actor, note);
}

export async function recordPayment(db, o, reference, actor) {
  check(o.payment === "unpaid", "Giao dịch đã được xử lý.", 409);
  await db.query("INSERT INTO payments(order_id,reference,amount) VALUES($1,$2,$3)", [
    o.id,
    reference,
    o.total,
  ]);
  await db.query("UPDATE orders SET payment='paid' WHERE id=$1", [o.id]);
  await logOrder(db, o.id, "paid", actor, "Đã thu tiền");
}
export async function recordRefund(db, o, amount, reference, actor) {
  await db.query("INSERT INTO payments(order_id,reference,amount) VALUES($1,$2,$3)", [
    o.id,
    reference,
    -amount,
  ]);
  const { remaining } = await one(db, "SELECT sum(amount) remaining FROM payments WHERE order_id=$1", [
    o.id,
  ]);
  check(Number(remaining) >= 0, "Tiền hoàn vượt số tiền đã thu.");
  await db.query("UPDATE orders SET payment=$1 WHERE id=$2", [
    Number(remaining) === 0 ? "refunded" : "partial",
    o.id,
  ]);
  await logOrder(db, o.id, "refund", actor, "Đã hoàn " + amount.toLocaleString("vi-VN") + " đ");
}
