import { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { currency, useData } from "../api";
const CartContext = createContext();
export const useCart = () => useContext(CartContext);
const keyFor = (id) => "nt-cart:" + (id || "guest");
function read(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list.filter((i) => Number.isInteger(i.id) && i.quantity > 0) : [];
  } catch {
    return [];
  }
}
function merge(a, b) {
  const items = new Map(a.map((i) => [i.id, i]));
  for (const i of b) items.set(i.id, { ...i, quantity: i.quantity + (items.get(i.id)?.quantity || 0) });
  return [...items.values()];
}
export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = keyFor(user?.id);
  const [cache, setCache] = useState(() => ({ key, items: read(key) }));
  const location = useLocation();
  const { data: products, error } = useData("/products", key + location.pathname);
  // Persist only SKU references, never uploaded image files or credentials.
  let items = cache.items;
  if (cache.key !== key) {
    items = read(key);
    if (user && cache.key === keyFor()) items = merge(items, cache.items);
    setCache({ key, items });
  }
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(items));
    if (user) localStorage.removeItem(keyFor());
  }, [key, items, user]);
  function update(fn) {
    setCache((prev) => ({ key, items: fn(prev.items) }));
  }
  const cart = items.map((line) => {
    const p = products?.find((p) => p.variants.some((v) => v.id === line.id));
    const v = p?.variants.find((v) => v.id === line.id);
    return {
      ...line,
      name: p?.name || line.name,
      product: p?._id,
      size: v?.size,
      color: v?.color,
      price: p ? currency(v, p) : 0,
      image: v?.image || p?.image,
      stock: v?.stock || 0,
    };
  });
  function addToCart(product, v) {
    const count = items.find((i) => i.id === v.id)?.quantity || 0;
    if (count >= v.stock) throw Error("Số lượng trong giỏ đã đạt mức tồn kho.");
    update((list) => merge(list, [{ id: v.id, name: product.name, quantity: 1 }]));
  }
  function change(id, quantity) {
    update((list) =>
      quantity
        ? list.map((i) => (i.id === id ? { ...i, quantity } : i))
        : list.filter((i) => i.id !== id),
    );
  }
  function clearCart() {
    update(() => []);
  }
  return (
    <CartContext.Provider
      value={{ cart, addToCart, change, clearCart, loading: !products, error, products }}
    >
      {children}
    </CartContext.Provider>
  );
}
