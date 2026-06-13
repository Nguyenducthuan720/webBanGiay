import React from "react";
import { useCart } from "../context/CartContext";

export default function ProductCard({ name, oldPrice, newPrice, discount, image }) {
  const { addToCart } = useCart(); //
// Hàm thêm sản phẩm vào giỏ hàng
  const handleAddToCart = () => {
    const product = { 
    id: Date.now(), // Tạo id tạm thời, trong thực tế nên dùng id từ backend
    name, 
    newPrice: Number(newPrice.replace(/[^0-9]/g, "")), // Chuyển đổi giá thành số
    image,
    quantity: 1
  };


    addToCart(product);
    alert("🛒 Đã thêm vào giỏ hàng!");
  };

  return (
    <div className="bg-white shadow-md rounded-xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
      <div className="relative">
        <img
          src={image}
          alt={name}
          className="w-full h-60 object-cover"
        />

        {discount && (
          <span className="absolute top-3 left-3 bg-red-600 text-white text-sm px-3 py-1 rounded-lg font-semibold">
            {discount}
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          {name}
        </h3>

        <div className="flex items-center space-x-2">
          {oldPrice && (
            <span className="text-gray-400 line-through text-sm">
              {oldPrice}
            </span>
          )}
          <span className="text-orange-600 font-bold text-lg">
            {newPrice}
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          className="mt-4 w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-semibold transition-all duration-300"
        >
          Thêm vào giỏ hàng
        </button>
      </div>
    </div>
  );
}
