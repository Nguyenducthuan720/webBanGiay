import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import Navbar from "../component/navbar";
import Footer from "../component/footer";

export default function ProductDetail() {
  const { id } = useParams(); // lấy id từ URL
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);

  // 🧩 Gọi sản phẩm chi tiết từ backend
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error("Lỗi khi tải chi tiết sản phẩm:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Vui lòng chọn size trước khi thêm vào giỏ!");
      return;
    }
    addToCart({ ...product, size: selectedSize });
    alert("✅ Đã thêm vào giỏ hàng!");
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <p className="text-gray-500 text-lg animate-pulse">Đang tải chi tiết sản phẩm...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="text-center py-20">
          <p className="text-red-500 text-lg">Không tìm thấy sản phẩm!</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* ẢNH SẢN PHẨM */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-gray-50 rounded-2xl overflow-hidden shadow-sm flex justify-center items-center"
          >
            <img
              src={`${import.meta.env.VITE_API_URL}${product.image}`}
              alt={product.name}
              className="object-cover w-full h-full max-h-[500px] rounded-lg"
            />
          </motion.div>

          {/* THÔNG TIN SẢN PHẨM */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>
            <p className="text-gray-600 text-sm sm:text-base mb-6">
              {product.description}
            </p>

            <p className="text-2xl font-semibold text-red-600 mb-6">
              {product.price.toLocaleString("vi-VN")}₫
            </p>

            {/* CATEGORY */}
            <div className="mb-4">
              <span className="text-sm text-gray-500">Phân loại:</span>{" "}
              <span className="text-sm font-medium text-gray-800">{product.category}</span>
            </div>

            {/* SIZE */}
            <div className="mb-6">
              <h4 className="font-semibold mb-2">Chọn size</h4>
              <div className="grid grid-cols-5 gap-2">
                {[36, 37, 38, 39, 40, 41, 42, 43, 44].map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`border rounded-lg p-2 ${
                      selectedSize === size
                        ? "bg-black text-white"
                        : "bg-white hover:bg-gray-100"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* NÚT THÊM GIỎ */}
            <button
              onClick={handleAddToCart}
              className="btn-primary w-full py-3 rounded-lg font-semibold"
            >
              Thêm vào giỏ hàng
            </button>
          </motion.div>
        </div>
      </section>
      <Footer />
    </>
  );
}
