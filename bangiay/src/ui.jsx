import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, LoaderCircle, PackageOpen } from "lucide-react";
export function State({ error, empty, children }) {
  if (error)
    return (
      <p role="alert" className="notice bad">
        {error}
      </p>
    );
  if (empty)
    return (
      <div className="blank">
        <PackageOpen size={34} />
        {children || "Chưa có dữ liệu."}
      </div>
    );
  return (
    <div className="blank">
      <LoaderCircle className="animate-spin" />
      Đang tải…
    </div>
  );
}
export function Title({ title, children }) {
  return (
    <>
      <div className="crumb">
        <Link to="/">Trang chủ</Link>
        <ChevronRight size={14} />
        {title}
      </div>
      <div className="line spread">
        <h1>{title}</h1>
        {children}
      </div>
    </>
  );
}
export function Feedback({ action }) {
  return action.error ? (
    <p className="notice bad" role="alert">
      {action.error}
    </p>
  ) : action.message ? (
    <p className="notice" role="status">
      {action.message}
    </p>
  ) : null;
}
export function useAction() {
  const [state, set] = useState({});
  async function run(fn) {
    if (state.busy) return;
    set({ busy: true });
    try {
      const message = await fn();
      set({ message: typeof message === "string" ? message : "" });
    } catch (e) {
      set({ error: e.message });
    }
  }
  return { ...state, run, reset: () => set({}) };
}
export function Delivery({ data = {} }) {
  return (
    <>
      <label>
        Người nhận
        <input required maxLength={100} name="recipient" defaultValue={data.recipient} />
      </label>
      <label>
        Số điện thoại
        <input required name="phone" type="tel" defaultValue={data.phone} />
      </label>
      <label>
        Địa chỉ giao hàng
        <input
          required
          name="address"
          maxLength={500}
          placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
          defaultValue={data.address}
        />
      </label>
    </>
  );
}
export function Panel({ title, children, extra }) {
  return (
    <section className="box">
      <div className="line spread">
        <h2>{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}
