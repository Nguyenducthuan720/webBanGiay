import { useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";

export default function Phukien() {
  const { addToCart } = useCart();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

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
    setSelectedProduct(null); // đóng popup
    alert("Đã thêm vào giỏ hàng!");
  };
  const featuredProducts = [
    {
      id: 1,
      name: "Steve Madden 10 Pair Womens Quarter Socks",
      price: "2.490.000₫",
      image: "/images/pk1.jpg",
    },
    {
      id: 2,
      name: "Nike Brasilia JDI Mini Sustainable Mini Backpack",
      price: "3.290.000₫",
      image: "/images/pk2.jpg",
    },
    {
      id: 3,
      name: "Nike Brasilia JDI Mini Sustainable Mini redpack",
      price: "2.190.000₫",
      image: "/images/pk3.jpg",
    },
    {
      id: 4,
      name: "Nike Adult Unisex Metallic Swoosh Cap",
      price: "1.590.000₫",
      image: "/images/pk4.jpg",
    },
  ];

  const regularProducts = [
    {
      id: 5,
      name: "FireSide Women's Cozy Lodge Crew Socks",
      price: "1.290.000₫",
      image: "/images/pk5.jpg",
    },
    {
      id: 6,
      name: "Nike Adult Unisex Metallic Swoosh Cap",
      price: "2.190.000₫",
      image: "/images/pk6.jpg",
    },
    {
      id: 7,
      name: "Nike Swoosh Repeat Beanie Set",
      price: "2.390.000₫",
      image: "/images/pk7.jpg",
    },
    {
      id: 8,
      name: "Adidas Mens Ultimate 2.0 Ball Cap",
      price: "3.090.000₫",
      image: "/images/pk8.jpg",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* =================== PHẦN SẢN PHẨM NỔI BẬT =================== */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-3">
            Phụ kiện
          </h2>
          <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
            Khám phá các mẫu giày thể thao được yêu thích nhất hiện nay
          </p>
        </motion.div>

        {/* Grid sản phẩm nổi bật */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {featuredProducts.map((product) => (
            <motion.div
              key={product.id}
              variants={itemVariants}
              className="group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all duration-300"
            >
              <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-4 sm:p-5 text-center">
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">
                  {product.name}
                </h3>
                <p className="text-red-600 font-semibold mb-3 text-sm sm:text-base">
                  {product.price}
                </p>
                <button className="btn-primary w-full" onClick={() => openPopup(product)}>
                  Thêm vào giỏ
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* =================== PHẦN SẢN PHẨM THƯỜNG =================== */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-3">
            Sản phẩm thường
          </h2>
          <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
            Các mẫu giày phổ biến, dễ phối đồ và phù hợp với nhiều phong cách
          </p>
        </motion.div>

        {/* Grid sản phẩm thường */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {regularProducts.map((product) => (
            <motion.div
              key={product.id}
              variants={itemVariants}
              className="group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md hover:border-gray-200 transition-all duration-300"
            >
              <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-4 sm:p-5 text-center">
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2">
                  {product.name}
                </h3>
                <p className="text-red-500 font-semibold mb-3 text-sm sm:text-base">
                  {product.price}
                </p>
                <button className="btn-primary w-full" onClick={() => openPopup(product)}>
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
            <h3 className="text-lg font-semibold mb-4">Chọn số lượng: {selectedProduct.name}</h3>

            <div className="grid grid-cols-4 gap-2 mb-4">
              {[1,2,3,4,5,6,7,8,9,10].map((size) => (
                <button
                  key={size}
                  className={`border p-2 rounded ${selectedSize === size ? "bg-black text-white" : "bg-white"}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>

            <button className="btn-primary w-full mb-2" onClick={confirmAdd}>Xác nhận thêm</button>
            <button className="btn-outline w-full" onClick={() => setSelectedProduct(null)}>Hủy</button>
          </div>
        </div>
      )}
    </section>
  );
}
