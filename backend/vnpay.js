import { createHmac, timingSafeEqual } from "node:crypto";
import { transaction, one } from "./shop.js";
import { transition, recordPayment } from "./orders.js";

const { VNP_TMN_CODE: merchant, VNP_HASH_SECRET: secret, VNP_RETURN_URL: returnUrl } = process.env;
export const online = Boolean(merchant && secret && returnUrl);
const stamp = (date) =>
  new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 19).replace(/\D/g, "");
function signed(params) {
  const values = new URLSearchParams();
  for (const key of Object.keys(params).sort()) values.append(key, params[key]);
  const hash = createHmac("sha512", secret).update(values.toString()).digest("hex");
  return { values, hash };
}
export function payLink(order, ip) {
  if (!online || order.method !== "vnpay" || order.status !== "pending" || order.payment !== "unpaid")
    return null;
  const created = new Date(order.created_at);
  if (Date.now() >= created.getTime() + 15 * 60000) return null;
  const { values, hash } = signed({
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: merchant,
    vnp_Amount: order.total * 100,
    vnp_CurrCode: "VND",
    vnp_TxnRef: "NT" + order.id,
    vnp_OrderInfo: "Thanh toan don NT" + order.id,
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ip.replace(/^::ffff:/, "").replace(/^::1$/, "127.0.0.1"),
    vnp_CreateDate: stamp(created),
    vnp_ExpireDate: stamp(new Date(created.getTime() + 15 * 60000)),
  });
  return "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?" + values + "&vnp_SecureHash=" + hash;
}
export async function notification(query) {
  const result = (RspCode, Message) => ({ RspCode, Message });
  const { vnp_SecureHash: hash, vnp_SecureHashType, ...params } = query;
  if (
    !online ||
    typeof hash !== "string" ||
    !/^[\da-f]{128}$/i.test(hash) ||
    Object.values(params).some((x) => typeof x !== "string") ||
    !timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(signed(params).hash, "hex")) ||
    params.vnp_TmnCode !== merchant
  )
    return result("97", "Invalid signature");
  if (!/^NT\d+$/.test(params.vnp_TxnRef)) return result("01", "Order not found");
  return transaction(async (db) => {
    const order = await one(db, "SELECT * FROM orders WHERE id=$1 AND method='vnpay' FOR UPDATE", [
      params.vnp_TxnRef.slice(2),
    ]);
    if (!order) return result("01", "Order not found");
    if (String(order.total * 100) !== params.vnp_Amount) return result("04", "Invalid amount");
    if (order.payment !== "unpaid" || order.status !== "pending")
      return result("02", "Order already confirmed");
    if (
      params.vnp_ResponseCode === "00" &&
      params.vnp_TransactionStatus === "00" &&
      params.vnp_TransactionNo
    ) {
      await recordPayment(db, order, "VNP-" + params.vnp_TransactionNo, null);
    } else {
      await transition(db, order, "cancelled", null, "Thanh toán không thành công");
    }
    return result("00", "Confirm success");
  });
}
export async function expireUnpaid() {
  return transaction(async (db) => {
    const { rows } =
      await db.query(`SELECT * FROM orders WHERE method='vnpay' AND payment='unpaid' AND status='pending'
 AND created_at<now()-interval '20 minutes' ORDER BY id LIMIT 20 FOR UPDATE SKIP LOCKED`);
    for (const o of rows) await transition(db, o, "cancelled", null, "Quá thời hạn thanh toán");
  });
}
