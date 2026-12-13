import express from "express";
import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import { pool } from "../config/database.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import { saveVariant } from "../Models/Product.js";
import { check, one, many, transaction, field, integer, adjust, delivery, livePromo } from "../shop.js";
const router = express.Router();
const digest = (x) => createHash("sha256").update(x).digest("hex");
const admin = [protect, adminOnly];
router.get("/categories", async (req, res) =>
  res.json(await many(pool, "SELECT * FROM categories ORDER BY label")),
);
router.post("/admin/categories", admin, async (req, res) => {
  const label = field(req.body.label, 70);
  const code = req.body.code ? field(req.body.code, 70) : "cat_" + randomBytes(5).toString("hex");
  res.json(
    await one(
      pool,
      "INSERT INTO categories(code,label) VALUES($1,$2) ON CONFLICT(code) DO UPDATE SET label=excluded.label RETURNING *",
      [code, label],
    ),
  );
});
router.post("/admin/variants/:product", admin, async (req, res) => {
  res.json(await transaction((db) => saveVariant(db, req.params.product, req.body, req.user.id)));
});
router.post("/admin/stock/:id", admin, async (req, res) => {
  const delta = integer(req.body.delta, -1000000, 1000000);
  check(delta !== 0, "Nhập số lượng thay đổi khác 0.");
  res.json(
    await transaction((db) => adjust(db, req.params.id, delta, field(req.body.reason), req.user.id)),
  );
});
router.get("/admin/stock", admin, async (req, res) => {
  res.json(
    await many(
      pool,
      `SELECT m.*,v.sku,u.name FROM inventory_movements m JOIN product_variants v ON v.id=m.variant_id
 LEFT JOIN users u ON u.id=m.actor ORDER BY m.id DESC LIMIT 150`,
    ),
  );
});
router.get("/promotions", async (req, res) =>
  res.json(
    await many(
      pool,
      "SELECT * FROM promotions WHERE " +
        livePromo +
        " AND (product_id IS NULL OR EXISTS (SELECT 1 FROM products WHERE id=product_id AND active)) ORDER BY ends_at",
    ),
  ),
);
router.get("/admin/promotions", admin, async (req, res) =>
  res.json(await many(pool, "SELECT * FROM promotions ORDER BY id DESC")),
);
router.post("/admin/promotions", admin, async (req, res) => {
  const p = req.body;
  const code = field(p.code, 30).toUpperCase();
  check(
    /^[A-Z0-9_-]+$/.test(code) && Date.parse(p.starts_at) < Date.parse(p.ends_at),
    "Kiểm tra mã và thời gian hiệu lực.",
  );
  res
    .status(201)
    .json(
      await one(
        pool,
        `INSERT INTO promotions(code,percent,product_id,starts_at,ends_at,max_uses) VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
        [
          code,
          integer(p.percent, 1, 90),
          p.product_id || null,
          p.starts_at,
          p.ends_at,
          integer(p.max_uses),
        ],
      ),
    );
});
router.patch("/admin/promotions/:id", admin, async (req, res) => {
  check(typeof req.body.active === "boolean", "Trạng thái không hợp lệ");
  res.json(
    await one(pool, "UPDATE promotions SET active=$2 WHERE id=$1 RETURNING *", [
      req.params.id,
      req.body.active,
    ]),
  );
});

router.get("/addresses", protect, async (req, res) =>
  res.json(
    await many(pool, "SELECT * FROM addresses WHERE user_id=$1 ORDER BY is_default DESC,id DESC", [
      req.user.id,
    ]),
  ),
);
router.post("/addresses", protect, async (req, res) => {
  const data = req.body,
    uid = req.user.id;
  res.json(
    await transaction(async (db) => {
      await db.query("SELECT id FROM users WHERE id=$1 FOR UPDATE", [uid]);
      const current = await one(db, "SELECT id FROM addresses WHERE user_id=$1 AND is_default", [uid]);
      const makeDefault = Boolean(data.is_default || !current || current.id === data.id);
      if (makeDefault) await db.query("UPDATE addresses SET is_default=false WHERE user_id=$1", [uid]);
      const values = [uid, ...delivery(data), makeDefault];
      const saved = data.id
        ? await one(
            db,
            `UPDATE addresses SET recipient=$2,phone=$3,address=$4,is_default=$5 WHERE id=$6 AND user_id=$1 RETURNING *`,
            [...values, data.id],
          )
        : await one(
            db,
            "INSERT INTO addresses(user_id,recipient,phone,address,is_default) VALUES($1,$2,$3,$4,$5) RETURNING *",
            values,
          );
      check(saved, "Không tìm thấy địa chỉ", 404);
      return saved;
    }),
  );
});
router.delete("/addresses/:id", protect, async (req, res) => {
  const uid = req.user.id;
  await transaction(async (db) => {
    await db.query("SELECT id FROM users WHERE id=$1 FOR UPDATE", [uid]);
    const row = await one(db, "DELETE FROM addresses WHERE id=$1 AND user_id=$2 RETURNING *", [
      req.params.id,
      uid,
    ]);
    check(row, "Không tìm thấy địa chỉ", 404);
    if (row.is_default)
      await db.query(
        "UPDATE addresses SET is_default=true WHERE id=(SELECT max(id) FROM addresses WHERE user_id=$1)",
        [uid],
      );
  });
  res.json({ ok: true });
});

router.post("/tickets", async (req, res) => {
  const { name, email, message } = req.body;
  check(/^\S+@\S+\.\S+$/.test(email), "Email không hợp lệ.");
  const code = "HT" + randomBytes(8).toString("hex").toUpperCase();
  res
    .status(201)
    .json(
      await one(
        pool,
        "INSERT INTO tickets(code,name,email,message) VALUES($1,$2,$3,$4) RETURNING code",
        [code, field(name, 100), field(email).toLowerCase(), field(message, 3000)],
      ),
    );
});
router.post("/tickets/find", async (req, res) => {
  const ticket = await one(pool, "SELECT * FROM tickets WHERE code=$1 AND email=$2", [
    field(req.body.code).toUpperCase(),
    field(req.body.email).toLowerCase(),
  ]);
  check(ticket, "Mã hoặc email chưa đúng.", 404);
  res.json(ticket);
});
router.get("/admin/tickets", admin, async (req, res) =>
  res.json(await many(pool, "SELECT * FROM tickets ORDER BY closed,id DESC")),
);
router.patch("/admin/tickets/:id", admin, async (req, res) => {
  const ticket = await one(
    pool,
    "UPDATE tickets SET reply=$2,closed=$3,replies=replies || jsonb_build_array(jsonb_build_object('message',$2::text,'at',now())) WHERE id=$1 AND NOT closed RETURNING *",
    [req.params.id, field(req.body.reply, 3000), Boolean(req.body.closed)],
  );
  check(ticket, "Yêu cầu đã đóng hoặc không tồn tại.", 409);
  res.json(ticket);
});

router.post("/auth/forgot", async (req, res) => {
  const email = field(req.body.email).toLowerCase();
  const token = randomBytes(32).toString("hex");
  const user = await one(
    pool,
    `INSERT INTO password_resets(digest,user_id,expires_at)
 SELECT $1,id,now()+interval '15 minutes' FROM users WHERE email=$2 AND NOT EXISTS
 (SELECT 1 FROM password_resets WHERE user_id=users.id AND expires_at>now()+interval '14 minutes') RETURNING user_id`,
    [digest(token), email],
  );
  res.json({ message: "Nếu email đã đăng ký, liên kết đặt lại sẽ có hiệu lực trong 15 phút." });
  if (!user) return;
  const link = (process.env.WEB_URL || "http://127.0.0.1:5173") + "/reset#" + token;
  try {
    if (process.env.SMTP_URL) {
      await nodemailer
        .createTransport(process.env.SMTP_URL)
        .sendMail({
          from: process.env.MAIL_FROM,
          to: email,
          subject: "NTShoeShop · Đặt lại mật khẩu",
          text: "Mở liên kết trong 15 phút để đặt lại mật khẩu của bạn.\n" + link,
        });
    } else if (process.env.NODE_ENV !== "production") {
      const dir = new URL(
        process.env.NODE_ENV === "test" ? "../../.local/mail-test/" : "../../.local/mail/",
        import.meta.url,
      );
      await mkdir(dir, { recursive: true });
      await writeFile(
        new URL("reset-" + user.user_id + "-" + token.slice(0, 8) + ".txt", dir),
        email + "\n" + link,
        { mode: 0o600 },
      );
    } else throw new Error("SMTP configuration missing");
  } catch {
    console.error("Không gửi được thư khôi phục. Kiểm tra SMTP.");
  }
});
router.post("/auth/reset", async (req, res) => {
  const { password, token } = req.body;
  check(
    typeof password === "string" && password.length >= 6 && Buffer.byteLength(password) <= 72,
    "Mật khẩu cần ít nhất 6 ký tự, tối đa 72 byte.",
  );
  const key = digest(field(token, 100));
  await transaction(async (db) => {
    const user = await one(
      db,
      `SELECT u.id FROM users u JOIN password_resets r ON u.id=r.user_id WHERE r.digest=$1 AND r.expires_at>now() FOR UPDATE OF u`,
      [key],
    );
    check(user, "Liên kết không hợp lệ hoặc đã hết hạn.");
    const consumed = await one(
      db,
      "DELETE FROM password_resets WHERE digest=$1 AND expires_at>now() RETURNING user_id",
      [key],
    );
    check(consumed, "Liên kết đã được sử dụng.");
    await db.query("DELETE FROM password_resets WHERE user_id=$1", [user.id]);
    await db.query("UPDATE users SET password=$1,session_version=session_version+1 WHERE id=$2", [
      await bcrypt.hash(password, 10),
      user.id,
    ]);
  });
  res.json({ ok: true });
});
export default router;
