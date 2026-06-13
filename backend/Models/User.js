// backend/models/User.js
import mongoose from "mongoose";

// Định nghĩa schema cho User
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Vui lòng nhập tên"],
    trim: true,
    maxlength: [50, "Tên không quá 50 ký tự"]
  },
  email: {
    type: String,
    required: [true, "Vui lòng nhập email"],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Email không hợp lệ"] // Kiểm tra định dạng email
  },
  password: {
    type: String,
    required: [true, "Vui lòng nhập mật khẩu"],
    minlength: [6, "Mật khẩu ít nhất 6 ký tự"]
  },
  role: {
    type: String,
    enum: ["user", "admin"], // Chỉ cho phép 2 giá trị
    default: "user"          // Mặc định là user
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});


// XUẤT THEO ES MODULES
export default mongoose.model("User", UserSchema);