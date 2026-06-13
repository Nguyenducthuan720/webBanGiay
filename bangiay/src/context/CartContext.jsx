import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // Load giỏ hàng từ localStorage khi mở trang
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Lưu vào localStorage mỗi khi cart thay đổi
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);
// Thêm sản phẩm vào giỏ hàng
  const addToCart = (product, size) => {
    setCart((prevCart) => {
      const uniqueId = `${product._id}-${size}`;
      const exists = prevCart.find((item) => item.id === uniqueId);

      if (exists) {
        // Tăng số lượng nếu trùng id + size
        return prevCart.map((item) =>
          item.id === uniqueId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      // Thêm sản phẩm mới
      return [
        ...prevCart,
        {
          ...product,
          id: uniqueId,
          selectedSize: size,
          quantity: 1,
        },
      ];
    });
  };
// xóa giỏ hàng
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const value = {
    cart,
    addToCart,
    clearCart,
    setCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
