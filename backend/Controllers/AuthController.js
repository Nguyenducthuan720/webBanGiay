import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { check, transaction, one } from "../shop.js";
import { sessionAudience } from "../config/database.js";
import User from "../Models/User.js";

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 50 ||
    typeof email !== "string" ||
    !/^\S+@\S+\.\S+$/.test(email.trim()) ||
    typeof password !== "string" ||
    password.length < 6 ||
    Buffer.byteLength(password) > 72
  ) {
    return res
      .status(400)
      .json({ error: "Kiểm tra tên, email và mật khẩu (ít nhất 6 ký tự, tối đa 72 byte)." });
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  if (!user) return res.status(400).json({ error: "Email đã được sử dụng!" });
  res.status(201).json({ message: "Đăng ký thành công!", user });
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const account = typeof email === "string" && (await User.findByEmail(email));
  if (
    !account ||
    typeof password !== "string" ||
    Buffer.byteLength(password) > 72 ||
    !(await bcrypt.compare(password, account.password))
  ) {
    return res.status(400).json({ error: "Sai email hoặc mật khẩu!" });
  }
  const { id, name, role } = account;
  const token = jwt.sign({ id, role, version: account.session_version }, process.env.JWT_SECRET, {
    expiresIn: "7d",
    audience: sessionAudience,
  });
  res.json({ token, user: { id, name, role, email: account.email } });
}

export async function changePassword(req, res) {
  const { currentPassword, password } = req.body;
  check(
    typeof currentPassword === "string" &&
      currentPassword.length > 0 &&
      Buffer.byteLength(currentPassword) <= 72,
    "Kiểm tra mật khẩu hiện tại.",
  );
  check(
    typeof password === "string" && password.length >= 6 && Buffer.byteLength(password) <= 72,
    "Mật khẩu mới cần ít nhất 6 ký tự, tối đa 72 byte.",
  );
  check(password !== currentPassword, "Mật khẩu mới phải khác mật khẩu hiện tại.");
  const account = await User.findByEmail(req.user.email);
  check(
    account && account.id === req.user.id && (await bcrypt.compare(currentPassword, account.password)),
    "Mật khẩu hiện tại chưa đúng.",
  );
  const hash = await bcrypt.hash(password, 12);
  await transaction(async (db) => {
    const changed = await one(
      db,
      "UPDATE users SET password=$1,session_version=session_version+1 WHERE id=$2 AND session_version=$3 RETURNING id",
      [hash, req.user.id, req.user.session_version],
    );
    check(changed, "Phiên đăng nhập đã hết hạn.", 401);
    await db.query("DELETE FROM password_resets WHERE user_id=$1", [changed.id]);
  });
  res.json({ ok: true });
}
