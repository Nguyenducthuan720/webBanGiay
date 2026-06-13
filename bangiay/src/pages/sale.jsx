import React from "react";
import Navbar from "../component/navbar";
import Footer from "../component/footer";

export default function Sale() {
  const saleProducts = [
    {
      id: 1,
      name: "Nike Air Force 1 '07",
      oldPrice: "2,590,000₫",
      newPrice: "1,990,000₫",
      discount: "-23%",
      image: "/images/product9.jpg",
    },
    {
      id: 2,
      name: "Adidas Stan Smith",
      oldPrice: "2,290,000₫",
      newPrice: "1,690,000₫",
      discount: "-26%",
      image: "/images/product10.jpg",
    },
    {
      id: 3,
      name: "Puma Cali Star",
      oldPrice: "2,190,000₫",
      newPrice: "1,490,000₫",
      discount: "-32%",
      image: "/images/product11.jpg",
    },
  ];

  return (
    <>
    <Navbar/>
    <section className="pt-28 pb-16 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 text-center">
        {/* Tiêu đề */}
        
        <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
          🔥 Khuyến mãi đặc biệt
        </h1>
        <p className="text-gray-500 mb-10">
          Săn ngay những đôi giày hot nhất với mức giá siêu ưu đãi!
        </p>

        {/* Danh sách sản phẩm giảm giá */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {saleProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white shadow-md rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300"
            >
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-64 object-cover"
                />
                <span className="absolute top-3 left-3 bg-red-600 text-white text-sm px-3 py-1 rounded-lg font-semibold">
                  {product.discount}
                </span>
              </div>

              <div className="p-5 text-left">
                <h3 className="text-lg font-semibold text-gray-800 mb-1">
                  {product.name}
                </h3>
                <div className="flex items-center space-x-3">
                  <span className="text-gray-400 line-through text-sm">
                    {product.oldPrice}
                  </span>
                  <span className="text-orange-600 font-bold text-lg">
                    {product.newPrice}
                  </span>
                </div>
                <button className="mt-4 w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-semibold transition-all duration-300">
                  Mua ngay
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
        <Footer />
    </section>
    </>
  );
}
