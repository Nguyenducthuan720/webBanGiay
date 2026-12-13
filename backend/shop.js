import { pool } from "./config/database.js";
export function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { publicStatus: status });
}
export function field(value, max = 200) {
  check(
    typeof value === "string" && value.trim() && value.trim().length <= max,
    "Vui lòng kiểm tra các trường bắt buộc.",
  );
  return value.trim();
}
export function integer(n, min = 1, max = 2147483647) {
  check(Number.isInteger(n) && n >= min && n <= max, "Giá trị số không hợp lệ.");
  return n;
}
export const one = async (db, sql, args = []) => (await db.query(sql, args)).rows[0];
export const many = async (db, sql, args = []) => (await db.query(sql, args)).rows;
export async function transaction(fn) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const answer = await fn(db);
    await db.query("COMMIT");
    return answer;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  } finally {
    db.release();
  }
}
export function delivery(data) {
  const phone = field(data.phone, 20).replace(/[\s.-]/g, "");
  check(/^(0|\+84)\d{9,10}$/.test(phone), "Kiểm tra số điện thoại nhận hàng.");
  return [field(data.recipient, 100), phone, field(data.address, 500)];
}
export async function adjust(db, id, delta, reason, actor) {
  const row = await one(
    db,
    "UPDATE product_variants SET stock=stock+$2 WHERE id=$1 AND stock+$2>=0 RETURNING *",
    [id, delta],
  );
  check(row, "Không đủ tồn kho cho màu hoặc size đã chọn.", 409);
  await db.query("INSERT INTO inventory_movements(variant_id,delta,reason,actor) VALUES ($1,$2,$3,$4)", [
    id,
    delta,
    reason,
    actor,
  ]);
  return row;
}
export const livePromo = "active AND starts_at<=now() AND ends_at>now() AND used<max_uses";
