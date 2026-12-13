export function productImage(src) {
  if (!src || /^(https?:|data:|blob:)/i.test(src)) return src;
  return `${import.meta.env.VITE_API_URL}/${src.replace(/^\/+/, "")}`;
}

export const categories = {
  Giay_Nam: "Giày nam", Giay_Nu: "Giày nữ", Sneaker: "Sneaker",
  Giay_Chay: "Giày chạy bộ", Phu_Kien: "Phụ kiện",
};
