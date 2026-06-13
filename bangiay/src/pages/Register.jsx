import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Ngăn chặn reload trang
    setError(""); // Xóa lỗi cũ
    setSuccess(""); // Xóa thông báo thành công cũ
    setLoading(true); // Bật trạng thái loading

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form), // Gửi dữ liệu form dưới dạng JSON
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess("Đăng ký thành công! Đang chuyển đến đăng nhập...");
        setTimeout(() => navigate("/login"), 1000); // Chuyển hướng sau 1 giây
      } else {
        setError(data.error || "Đăng ký thất bại");
      }
    } catch {
      setError("Không kết nối được server");
    }
    setLoading(false); // Tắt trạng thái loading
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-orange-600">SneakerZone</h1>
          <p className="text-gray-600 mt-2">Tạo tài khoản mới</p>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-center">{error}</div>}
        {success && <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4 text-center">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            placeholder="Họ tên"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} 
            className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
            required
          />
          <input
            type="password"
            placeholder="Mật khẩu (tối thiểu 6 ký tự)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
            minLength="6" //giới hạn độ dài mật khẩu
            required
          />

          <button
            type="submit"
            disabled={loading} // Vô hiệu hóa nút khi đang loading, tránh nhấn liên tục.
            className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold transition-all"
          >
            {loading ? "Đang tạo tài khoản..." : "Đăng ký ngay"}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Đã có tài khoản?{" "}
          <Link to="/login" className="text-orange-600 font-bold hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
