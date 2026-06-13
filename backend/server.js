import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import User from "./Models/User.js";
import bcrypt from "bcryptjs";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cho phép truy cập ảnh tĩnh
app.use("/images", express.static(path.join(__dirname, "images")));

// Tạo tài khoản admin nếu chưa có
const createAdmin = async () => {
  try {
    const adminEmail = "admin@ntshoeshop.com";
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      const hashed = await bcrypt.hash("admin123", 12);
      await User.create({
        name: "Admin NTShoeShop",
        email: adminEmail,
        password: hashed,
        role: "admin"
      });
      console.log("TÀI KHOẢN ADMIN ĐÃ ĐƯỢC TẠO:");
      console.log("Email: admin@ntshoeshop.com");
      console.log("Pass: admin123");
    }
  } catch (err) {
    console.error("Lỗi tạo admin:", err);
  }
};

// MongoDB connect + TẠO ADMIN
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    createAdmin(); // TỰ ĐỘNG TẠO ADMIN
  })
  .catch((err) => console.error("MongoDB error:", err));

// Routes
import productRoutes from "./routes/ProductRouter.js";
import authRoutes from "./routes/Auth.js";
import adminRoutes from "./routes/AdminRouter.js";
// Sử dụng routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("SneakerZone API is running...");
});

const PORT = process.env.PORT || 5000;
app.use('/images', express.static('images'));
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));