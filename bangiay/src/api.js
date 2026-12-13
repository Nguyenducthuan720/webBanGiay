import { useState, useEffect } from "react";
export const money = (n) => Number(n).toLocaleString("vi-VN") + " ₫";
export const date = (t) =>
  new Date(t).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
export const currency = (v, p) => v?.price ?? p.price;
export const formData = (e) => Object.fromEntries(new FormData(e.currentTarget));
export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const response = await fetch(import.meta.env.VITE_API_URL + "/api" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw Error("Không kết nối được máy chủ. Vui lòng thử lại.");
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token === localStorage.getItem("token"))
      window.dispatchEvent(new Event("session-ended"));
    throw Error(result.error || result.message || "Không thể thực hiện yêu cầu.");
  }
  return result;
}
export function useData(path, version = 0) {
  const [state, set] = useState({});
  useEffect(() => {
    let active = true;
    if (!path) return;
    api(path)
      .then((data) => {
        if (active) set({ data, path });
      })
      .catch((e) => {
        if (active) set({ error: e.message, path });
      });
    return () => {
      active = false;
    };
  }, [path, version]);
  return state.path === path ? state : {};
}
export const labels = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  failed: "Giao thất bại",
  returned: "Đã nhận hàng hoàn",
  cancelled: "Đã hủy",
  paid: "Đã thu tiền",
  unpaid: "Chưa thu tiền",
  refund_due: "Cần hoàn tiền",
  refunded: "Đã hoàn tiền",
  partial: "Đã hoàn một phần",
  refund: "Hoàn tiền",
  requested: "Chờ duyệt đổi trả",
  rejected: "Đã từ chối",
  approved: "Đã duyệt",
  completed: "Hoàn tất đổi trả",
};
