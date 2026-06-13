import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../Models/User.js";
// ĐĂNG KÝ NGƯỜI DÙNG MỚI
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email đã được sử dụng!" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user"
    });
    res.status(201).json({
      message: "Đăng ký thành công!",
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: "Lỗi server" });
  }
};
// ĐĂNG NHẬP NGƯỜI DÙNG 
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))){
      return res.status(400).json({ error: "Sai email hoặc mật khẩu!" });
    }
// Tạo JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "sneakerstore123",
      { expiresIn: "7d" } // token có hạn trong 7 ngày
    );
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role } // trả về thông tin và chỉnh sửa role
    });
  } catch (err) {
    res.status(500).json({ error: "Lỗi server" });
  }
};

// XUẤT THEO ES MODULES
export { register, login };