import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Loader2, CreditCard, Truck, CheckCircle } from "lucide-react";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    note: "",
    paymentMethod: "cod"
  });

  // Redirect khi đặt hàng thành công
  useEffect(() => {
    if (orderSuccess) {
      const timer = setTimeout(() => {
        navigate("/");
      }, 4000); // 4 giây đúng

      return () => clearTimeout(timer);
    }
  }, [orderSuccess, navigate]);

  // Tính tổng tiền
  const totalPrice = cart.reduce((total, item) => {
    return total + (item.newPrice || item.price || 0) * item.quantity;
  }, 0);

  const shippingFee = totalPrice > 500000 ? 0 : 30000;
  const finalTotal = totalPrice + shippingFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert("Giỏ hàng trống!");

    setLoading(true);

    // Giả lập thanh toán thành công
    setTimeout(() => {
      setLoading(false);
      setOrderSuccess(true);
      clearCart(); // Xóa giỏ
    }, 2000);
  };

  // Trang sau khi đặt hàng thành công
  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white p-10 rounded-2xl shadow-2xl text-center max-w-md">
          <CheckCircle size={80} className="text-green-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-green-600 mb-4">
            Đặt hàng thành công!
          </h1>
          <p className="text-gray-600 mb-6">
            Cảm ơn bạn đã mua sắm tại NTShoeShop ❤️
          </p>
          <p className="text-sm text-gray-500">Đang chuyển về trang chủ...</p>
        </div>
      </div>
    );
  }

  // Trang checkout chính
  return (
    <div className="min-h-screen bg-gray-50 pt-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-orange-600 text-center mb-10">
          Thanh Toán Giỏ Hàng
        </h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* FORM */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Truck size={28} className="text-orange-600" />
              Thông tin giao hàng
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                placeholder="Họ và tên"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />

              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />

              <input
                type="tel"
                placeholder="Số điện thoại"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />

              <input
                type="text"
                placeholder="Địa chỉ giao hàng"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />

              <textarea
                placeholder="Ghi chú (tùy chọn)"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                rows="3"
              />

              {/* PAYMENT */}
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={form.paymentMethod === "cod"}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="w-5 h-5 text-orange-600"
                  />
                  <span className="text-lg">Thanh toán khi nhận hàng (COD)</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="bank"
                    checked={form.paymentMethod === "bank"}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="w-5 h-5 text-orange-600"
                  />
                  <span className="text-lg">Chuyển khoản ngân hàng</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || cart.length === 0}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white py-4 rounded-lg font-bold text-xl flex items-center justify-center gap-3 transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={24} />
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <CreditCard size={24} />
                    XÁC NHẬN ĐẶT HÀNG
                  </>
                )}
              </button>
            </form>
          </div>

          {/* TÓM TẮT */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6">Tóm tắt đơn hàng</h2>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-4 border-b pb-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-gray-600">Size: {item.selectedSize}</p>
                    <p className="text-sm">Số lượng: {item.quantity}</p>
                  </div>

                  <p className="font-bold text-orange-600">
                    {((item.newPrice || item.price) * item.quantity).toLocaleString()}₫
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t mt-6 pt-6 space-y-3">
              <div className="flex justify-between text-lg">
                <span>Tạm tính</span>
                <span>{totalPrice.toLocaleString()}₫</span>
              </div>

              <div className="flex justify-between text-lg">
                <span>Phí vận chuyển</span>
                <span className={shippingFee === 0 ? "text-green-600" : ""}>
                  {shippingFee === 0 ? "Miễn phí" : shippingFee.toLocaleString() + "₫"}
                </span>
              </div>

              <div className="flex justify-between text-2xl font-bold text-orange-600 border-t pt-4">
                <span>Tổng cộng</span>
                <span>{finalTotal.toLocaleString()}₫</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
