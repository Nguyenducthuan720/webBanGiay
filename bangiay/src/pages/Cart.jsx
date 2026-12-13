import { Link } from "react-router-dom";
import { Trash2, ArrowRight, Minus, Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { money } from "../api";
import { productImage } from "../productImage";
import { Title, Panel, State } from "../ui";
export function Lines({ editable = false, prices }) {
  const { cart, change } = useCart();
  return cart.map((i) => (
    <div className="cartline" key={i.id}>
      {i.image && <img src={productImage(i.image)} alt="" />}
      <div className="flex-1">
        <Link
          className="font-bold"
          to={i.product ? "/product/" + i.product + "?v=" + i.id : "/products"}
        >
          {i.name}
        </Link>
        <p className="muted">
          {i.color} {i.size && i.size !== "Free" ? " · Size " + i.size : ""}
        </p>
        {i.quantity > i.stock && (
          <small className="danger">{i.product ? "Chỉ còn " + i.stock : "Đã ngừng bán"}</small>
        )}
        {editable ? (
          <div className="line qty">
            <button
              aria-label="Giảm"
              disabled={i.quantity === 1}
              onClick={() => change(i.id, i.quantity - 1)}
            >
              <Minus size={14} />
            </button>
            {i.quantity}
            <button
              disabled={i.quantity >= i.stock}
              aria-label="Tăng"
              onClick={() => change(i.id, i.quantity + 1)}
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <small>× {i.quantity}</small>
        )}
      </div>
      <div className="text-right">
        <b>{money((prices?.find((l) => l.id === i.id)?.price ?? i.price) * i.quantity)}</b>
        {editable && (
          <button className="block ml-auto mt-3" aria-label="Xóa" onClick={() => change(i.id, 0)}>
            <Trash2 size={17} />
          </button>
        )}
      </div>
    </div>
  ));
}
export function Totals({ bill }) {
  return (
    <div className="stack">
      <div className="line spread">
        Tạm tính <b>{money(bill.subtotal)}</b>
      </div>
      <div className="line spread">
        Phí vận chuyển <b>{bill.shipping ? money(bill.shipping) : "Miễn phí"}</b>
      </div>
      {!!bill.discount && (
        <div className="line spread price">
          Ưu đãi <b>−{money(bill.discount)}</b>
        </div>
      )}
      <div className="line spread total">
        Tổng cộng <strong>{money(bill.total)}</strong>
      </div>
    </div>
  );
}
export default function Cart() {
  const { cart, error, loading } = useCart();
  const subtotal = cart.reduce((n, i) => n + i.price * i.quantity, 0),
    shipping = subtotal > 500000 ? 0 : 30000;
  const valid = cart.every((i) => i.quantity <= i.stock);
  return (
    <main className="wrap content">
      <Title title="Giỏ hàng" />
      {loading ? (
        <State error={error} />
      ) : !cart.length ? (
        <State empty>
          Giỏ hàng đang trống
          <Link className="btn" to="/products">
            Chọn giày
          </Link>
        </State>
      ) : (
        <div className="split">
          <Panel title="Sản phẩm">
            <Lines editable />
            <Link className="textlink" to="/products">
              Tiếp tục mua sắm
            </Link>
          </Panel>
          <Panel title="Tạm tính">
            <Totals bill={{ subtotal, shipping, total: subtotal + shipping }} />
            {valid ? (
              <Link className="btn orange wide" to="/checkout">
                Thanh toán <ArrowRight size={18} />
              </Link>
            ) : (
              <p className="notice bad">Vui lòng cập nhật sản phẩm vượt tồn.</p>
            )}
          </Panel>
        </div>
      )}
    </main>
  );
}
