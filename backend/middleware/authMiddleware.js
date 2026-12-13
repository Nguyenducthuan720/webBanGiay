import jwt from "jsonwebtoken";
import { sessionAudience } from "../config/database.js";
import User from "../Models/User.js";

// Middleware xác thực người dùng
export const protect = async (req, res, next) => {
  // Hỗ trợ header dạng: 'Authorization: Bearer <token>' hoặc chỉ token
  const authHeader = req.headers.authorization || req.headers.Authorization;
  let token;
  if (authHeader && typeof authHeader === "string") {
    const parts = authHeader.split(" ");
    token = parts.length === 2 ? parts[1] : parts[0];
  }

  if (!token) return res.status(401).json({ error: "Không có token" });
  // xác thực token
  try {
    const secret = process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secret, { audience: sessionAudience, algorithms: ["HS256"] }); // Giải mã token
    req.user = await User.findById(decoded.id);
    if (!req.user || req.user.session_version !== (decoded.version ?? 0))
      return res.status(401).json({ error: "Phiên đăng nhập đã hết hạn" });
    next();
  } catch (err) {
    res.status(401).json({ error: "Token không hợp lệ" });
  }
};
// Middleware kiểm tra quyền Admin
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ error: "Chỉ Admin mới được phép!" });
  }
};
