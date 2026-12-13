import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { initializeDatabase, pool } from "./config/database.js";
import User from "./Models/User.js";
import productRoutes from "./routes/ProductRouter.js";
import authRoutes from "./routes/Auth.js";
import adminRoutes from "./routes/AdminRouter.js";

import shopRoutes from "./routes/Shop.js";
import orderRoutes from "./routes/Orders.js";
import { expireUnpaid } from "./vnpay.js";
const app = express();
export let listener;
app.use(
  cors({
    origin: process.env.WEB_URL
      ? [process.env.WEB_URL]
      : [
          "http://127.0.0.1:5173",
          "http://localhost:5173",
          "http://127.0.0.1:4173",
          "http://localhost:4173",
        ],
  }),
);
app.use(express.json({ limit: "8mb" }));
app.use((req, res, next) => {
  if (["POST", "PATCH", "PUT"].includes(req.method) && (!req.body || Array.isArray(req.body)))
    return res.status(400).json({ error: "Cần gửi dữ liệu JSON." });
  next();
});
app.use("/images", express.static(fileURLToPath(new URL("./images", import.meta.url))));
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api", shopRoutes, orderRoutes);
app.use("/api/admin", adminRoutes);
app.get("/", async (req, res) => {
  const {
    rows: [server],
  } = await pool.query(
    "SELECT current_setting('server_version') AS version, inet_server_port() AS port",
  );
  res.json({ status: "ok", database: "PostgreSQL", ...server });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.publicStatus) return res.status(error.publicStatus).json({ error: error.message });
  if (error.code === "23505")
    return res.status(409).json({ error: "Mã hoặc thông tin này đã tồn tại." });
  if (["23503", "23514", "22007", "22008", "23502"].includes(error.code))
    return res.status(400).json({ error: "Dữ liệu không hợp lệ hoặc không còn tồn tại." });
  if (error.status === 413) return res.status(413).json({ error: "Ảnh quá lớn" });
  if (error.status === 400 || ["22P02", "22003"].includes(error.code)) {
    return res.status(400).json({ error: "Dữ liệu không hợp lệ" });
  }
  console.error("API error:", error.code || error.name);
  res.status(500).json({ error: "Lỗi server" });
});

const { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET, PORT = 5000 } = process.env;
try {
  if (!JWT_SECRET) throw new Error("Thiếu JWT_SECRET trong backend/.env");
  await initializeDatabase();
  if (ADMIN_EMAIL && ADMIN_PASSWORD && !(await User.findByEmail(ADMIN_EMAIL))) {
    await User.create({
      name: "Admin NTShoeShop",
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 12),
      role: "admin",
    });
  }
  await expireUnpaid();
  const timer = setInterval(
    () => expireUnpaid().catch((e) => console.error("Expiry error", e.code)),
    60000,
  ).unref();
  listener = app.listen(Number(PORT), () =>
    console.log(`PostgreSQL connected. API port ${listener.address().port}`),
  );
  listener.once("close", () => clearInterval(timer));
} catch (error) {
  console.error("Không thể khởi động API:", error.message);
  await pool.end();
  process.exitCode = 1;
}
