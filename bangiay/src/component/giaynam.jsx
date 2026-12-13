import { productImage } from "../productImage";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";

export default function Product() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  // 🧩 Gọi API từ backend (ví dụ: Express chạy cổng 5000)
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/products`);
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Lỗi khi tải sản phẩm:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const openPopup = (product) => {
    setSelectedProduct(product);
    setSelectedSize(null);
  };

  const confirmAdd = () => {
    if (!selectedSize) {
      alert("Vui lòng chọn size!");
      return;
    }
    addToCart(selectedProduct, selectedSize);
    setSelectedProduct(null);
    alert("✅ Đã thêm vào giỏ hàng!");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  // 🌀 Hiển thị khi đang tải
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <p className="text-gray-500 text-lg animate-pulse">
          Đang tải sản phẩm...
        </p>
      </div>
    );
  }

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* =================== PHẦN DANH SÁCH SẢN PHẨM =================== */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-3">
            Danh sách sản phẩm
          </h2>
          <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
            các sản phẩm của chúng tôi.
          </p>
        </motion.div>

        {/* GRID SẢN PHẨM */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {products.map((product) => (
            <motion.div
              key={product._id}
              variants={itemVariants}
              className="group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all duration-300"
            >
              <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                <img
                  src={productImage(product.image)}
                  alt={product.name}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-4 sm:p-5 text-center">
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">
                  {product.name}
                </h3>
                <p className="text-red-600 font-semibold mb-3 text-sm sm:text-base">
                  {product.price.toLocaleString("vi-VN")}₫
                </p>
                <button
                  className="btn-primary w-full"
                  onClick={() => openPopup(product)}
                >
                  Thêm vào giỏ
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ✅ POPUP CHỌN SIZE */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-80 text-center shadow-xl">
            <h3 className="text-lg font-semibold mb-4">
              Chọn size: {selectedProduct.name}
            </h3>

            <div className="grid grid-cols-4 gap-2 mb-4">
              {[36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((size) => (
                <button
                  key={size}
                  className={`border p-2 rounded ${
                    selectedSize === size
                      ? "bg-black text-white"
                      : "bg-white hover:bg-gray-100"
                  }`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              className="btn-primary w-full mb-2"
              onClick={confirmAdd}
            >
              Xác nhận thêm
            </button>
            <button
              className="btn-outline w-full"
              onClick={() => setSelectedProduct(null)}
            >
              Hủy
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
