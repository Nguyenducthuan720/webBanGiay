import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { api, useData, formData } from "../api";
import { Title, State, Delivery, Panel, Feedback, useAction } from "../ui";
import { Lines, Totals } from "./Cart";
export default function Checkout() {
  const { user } = useAuth(),
    { cart, loading, error, clearCart } = useCart();
  const addresses = useData("/addresses"),
    methods = useData("/payments/options");
  const [selected, choose] = useState(null),
    [code, setCode] = useState(sessionStorage.getItem("coupon") || "");
  const [coupon, apply] = useState(code),
    [rev, update] = useState(0);
  const [quote, set] = useState({});
  const action = useAction(),
    go = useNavigate();
  const address =
    selected === null ? addresses.data?.[0] : addresses.data?.find((a) => String(a.id) === selected);
  const request = JSON.stringify({
    items: cart.map(({ id, quantity }) => ({ id, quantity })),
    code: coupon,
  });
  useEffect(() => {
    if (loading || !cart.length) return;
    let live = true;
    api("/quote", "POST", JSON.parse(request))
      .then((bill) => {
        if (live) set({ request, bill });
      })
      .catch((e) => {
        if (live) set({ request, error: e.message });
      });
    return () => {
      live = false;
    };
  }, [request, loading, rev, cart.length]);
  const bill = quote.request === request && quote.bill;
  function refresh(value) {
    if (!value.trim()) sessionStorage.removeItem("coupon");
    set({});
    apply(value.trim());
    update((n) => n + 1);
    action.reset();
  }
  function submit(e) {
    e.preventDefault();
    const data = formData(e);
    if (!bill) return;
    action.run(async () => {
      const keyName = "nt-checkout:" + user.id + ":" + bill.stamp;
      const key = sessionStorage.getItem(keyName) || crypto.randomUUID();
      sessionStorage.setItem(keyName, key);
      const result = await api("/orders", "POST", {
        ...JSON.parse(request),
        ...data,
        key,
        stamp: bill.stamp,
      });
      sessionStorage.removeItem(keyName);
      sessionStorage.removeItem("coupon");
      clearCart();
      go("/orders?order=" + result.id, { replace: true });
      if (result.payUrl) window.location.assign(result.payUrl);
    });
  }
  if (loading || !addresses.data || !methods.data)
    return <State error={error || addresses.error || methods.error} />;
  if (!cart.length)
    return (
      <State empty>
        Chưa có sản phẩm
        <Link to="/products" className="btn">
          Tiếp tục mua
        </Link>
      </State>
    );
  return (
    <main className="wrap content">
      <Title title="Thanh toán" />
      <form className="split" onSubmit={submit}>
        <Panel
          title="Địa chỉ nhận hàng"
          extra={
            <Link className="textlink" to="/addresses">
              Sổ địa chỉ
            </Link>
          }
        >
          {addresses.data.length > 0 && (
            <select
              aria-label="Địa chỉ đã lưu"
              value={address?.id || ""}
              onChange={(e) => choose(e.target.value)}
            >
              {addresses.data.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.address}
                </option>
              ))}
              <option value="">Nhập địa chỉ khác</option>
            </select>
          )}
          <Delivery key={address?.id || 0} data={address || { recipient: user.name }} />
          <label>
            Ghi chú
            <textarea name="note" maxLength={500} />
          </label>
          <h3>Phương thức thanh toán</h3>
          <label className="line">
            <input type="radio" name="method" defaultChecked value="cod" />
            Thanh toán khi nhận hàng (COD)
          </label>
          {methods.data.online && (
            <label className="line">
              <input type="radio" name="method" value="vnpay" />
              VNPAY · môi trường thử nghiệm
            </label>
          )}
        </Panel>
        <Panel
          title="Đơn của bạn"
          extra={
            <Link to="/cart" className="textlink">
              Sửa giỏ
            </Link>
          }
        >
          <Lines prices={bill?.lines} />
          <div className="line">
            <input
              placeholder="Mã giảm giá"
              aria-label="Mã giảm giá"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <button type="button" className="btn" onClick={() => refresh(code)}>
              Áp dụng
            </button>
          </div>
          {coupon && (
            <button
              className="textlink"
              type="button"
              onClick={() => {
                setCode("");
                refresh("");
              }}
            >
              Bỏ mã {coupon} ×
            </button>
          )}
          {bill ? <Totals bill={bill} /> : <State error={quote.error} />}
          {bill && bill.lines.some((l) => cart.find((i) => i.id === l.id)?.price !== l.price) && (
            <p className="notice">Giá đã thay đổi. Kiểm tra tổng mới trước khi đặt.</p>
          )}
          <Feedback action={action} />
          {(action.error || quote.error) && (
            <button className="textlink" type="button" onClick={() => refresh(code)}>
              Cập nhật tổng
            </button>
          )}
          <button disabled={!bill || action.busy || coupon !== code.trim()} className="btn orange wide">
            {action.busy ? "Đang lưu…" : "Xác nhận đặt hàng"}
          </button>
        </Panel>
      </form>
    </main>
  );
}
