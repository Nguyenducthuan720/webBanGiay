import { productImage, categories } from "../productImage";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

export default function Product() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const navigate = useNavigate();

  // Gọi API từ backend
  const fetchProducts = async (category = "all") => {
    try {
      setLoading(true);
      const baseUrl = import.meta.env.VITE_API_URL;
      const url =
        category === "all"
          ? `${baseUrl}/api/products`
          : `${baseUrl}/api/products?category=${encodeURIComponent(category)}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Không tải được danh sách");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Lỗi khi tải sản phẩm:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(selectedCategory);
  }, [selectedCategory]);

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
    alert("Đã thêm vào giỏ hàng!");
  };

  const viewDetail = (id) => {
    navigate(`/product/${id}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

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

        {/* DANH MỤC LỌC */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {["all", "Giay_Nam", "Giay_Nu", "Sneaker", "Giay_Chay"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full border font-medium text-sm transition-all duration-200 shadow-sm 
        ${selectedCategory === cat
                  ? "bg-orange-600 text-white border-orange-600 shadow-lg"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300"
                }`}
            >
              {cat === "all" ? "Tất cả" : categories[cat]}
            </button>
          ))}
        </div>


        {/* TIÊU ĐỀ */}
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
            Các sản phẩm chất lượng cao, giá tốt nhất thị trường.
          </p>
        </motion.div>

        {/* GRID SẢN PHẨM - ĐÃ THÊM TÊN + GIÁ */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {products.length > 0 ? (
            products.map((product) => (
              <motion.div
                key={product._id}
                variants={itemVariants}
                className="group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-xl hover:border-orange-300 transition-all duration-300 flex flex-col"
              >
                {/* Ảnh sản phẩm */}
                <div
                  className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer"
                  onClick={() => viewDetail(product._id)}
                >
                  <img
                    src={productImage(product.image)}
                    alt={product.name}
                    className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Thông tin: Tên + Giá */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 min-h-[3rem]">
                      {product.name}
                    </h3>
                    <p className="text-orange-600 font-bold text-lg mt-1">
                      {(product.newPrice ?? product.price ?? 0).toLocaleString('vi-VN')} đ
                    </p>
                  </div>

                  {/* Nút hành động */}
                  <div className="mt-4 space-y-2">
                    <button
                      className="w-full bg-black text-white py-2.5 rounded-lg font-medium hover:bg-gray-800 transition"
                      onClick={() => openPopup(product)}
                    >
                      Thêm vào giỏ
                    </button>
                    <button
                      className="w-full border border-gray-300 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition"
                      onClick={() => viewDetail(product._id)}
                    >
                      Xem chi tiết
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-full py-10">
              Không có sản phẩm nào trong danh mục này.
            </p>
          )}
        </motion.div>
      </div>

      {/* POPUP CHỌN SIZE */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-96 max-w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-center">
              Chọn size cho
            </h3>
            <p className="text-lg font-medium text-gray-700 mb-4 text-center">
              {selectedProduct.name}
            </p>

            <div className="grid grid-cols-5 gap-3 mb-6">
              {[36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((size) => (
                <button
                  key={size}
                  className={`border-2 rounded-lg py-3 font-medium transition-all ${selectedSize === size
                      ? "bg-black text-white border-black"
                      : "border-gray-300 hover:border-gray-500"
                    }`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <button
                className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition"
                onClick={confirmAdd}
              >
                Xác nhận thêm vào giỏ
              </button>
              <button
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
                onClick={() => {
                  setSelectedProduct(null);
                  setSelectedSize(null);
                }}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}