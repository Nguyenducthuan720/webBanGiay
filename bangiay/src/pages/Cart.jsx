import { useCart } from "../context/CartContext";
import Navbar from "../component/navbar";
import Footer from "../component/footer";
import { Link } from "react-router-dom"; // THÊM DÒNG NÀY

export default function Cart() {
  const { cart, setCart } = useCart();

  const increaseQty = (id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQty = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalPrice = cart.reduce(
    (total, item) => total + (item.newPrice || item.price || 0) * (item.quantity || 1),
    0
  );

  return (
    <>
      <Navbar />
      <section className="pt-28 pb-16 min-h-screen bg-gray-50 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
            Giỏ hàng của bạn
          </h1>

          {cart.length === 0 ? (
            <p className="text-center text-gray-500 text-lg">
              Giỏ hàng đang trống...
            </p>
          ) : (
            <div className="space-y-6">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center bg-white p-4 rounded-xl shadow-md"
                >
                  <img
                    src={`${import.meta.env.VITE_API_URL}${item.image}`}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />

                  <div className="ml-4 flex-1">
                    <h2 className="text-lg font-semibold text-gray-800">{item.name}</h2>
                    <p className="text-sm text-gray-600">Size: {item.selectedSize}</p>
                    <p className="text-orange-600 font-bold text-xl">
                      {(item.newPrice || item.price || 0).toLocaleString('vi-VN')} đ
                    </p>
                    <div className="flex items-center mt-2">
                      <button
                        onClick={() => decreaseQty(item.id)}
                        className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
                      >
                        -
                      </button>
                      <span className="px-4 font-medium">{item.quantity}</span>
                      <button
                        onClick={() => increaseQty(item.id)}
                        className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 font-semibold hover:text-red-700 ml-4"
                  >
                    Xóa
                  </button>
                </div>
              ))}

              <div className="text-right pt-6 border-t-2 border-gray-300">
                <p className="text-2xl font-bold text-gray-800">
                  Tổng cộng:{' '}
                  <span className="text-orange-600 text-3xl">
                    {totalPrice.toLocaleString('vi-VN')} đ
                  </span>
                </p>

                {/* NÚT THANH TOÁN – THÊM VÀO ĐÂY */}
                <Link
                  to="/checkout"
                  className="inline-block mt-4 bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all"
                >
                  Thanh toán ngay
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}