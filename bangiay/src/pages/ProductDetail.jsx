import { useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Ruler, Truck } from "lucide-react";
import { useData, currency, money } from "../api";
import { useCart } from "../context/CartContext";
import { productImage } from "../productImage";
import { State } from "../ui";
export default function Detail() {
  const { id } = useParams();
  const product = useData("/products/" + id);
  return !product.data ? <State error={product.error} /> : <Item key={id} p={product.data} />;
}
function Item({ p }) {
  const [params] = useSearchParams();
  const { addToCart } = useCart();
  const available = p.variants.filter((v) => v.stock);
  const initial =
    available.find((v) => String(v.id) === params.get("v")) || available[0] || p.variants[0];
  const [color, setColor] = useState(initial?.color);
  const [size, setSize] = useState(initial?.size);
  const [photo, view] = useState("");
  const [msg, notify] = useState("");
  const options = p.variants.filter((v) => v.color === color);
  const selected = options.find((v) => v.size === size);
  const photos = [...new Set([selected?.image, p.image, ...p.gallery].filter(Boolean))];
  return (
    <main className="wrap content">
      <Link className="crumb" to="/products">
        <ArrowLeft size={16} />
        Tất cả sản phẩm
      </Link>
      <div className="detail">
        <section>
          <div className="stage">
            <img src={productImage(photo || photos[0])} alt={p.name} />
          </div>
          {photos.length > 1 && (
            <div className="line thumbs">
              {photos.map((img, i) => (
                <button key={i} onClick={() => view(img)}>
                  <img alt={"Góc " + (i + 1)} src={productImage(img)} />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="info">
          <div className="eyebrow">
            <span />
            {p.label}
          </div>
          <h1>{p.name}</h1>
          <h2 className="price">{money(currency(selected, p))}</h2>
          <p>{p.description}</p>
          {!!options.length && (
            <>
              <h3>Màu sắc</h3>
              <div className="tabs">
                {[...new Set(p.variants.map((v) => v.color))].map((c) => (
                  <button
                    className={c === color ? "chosen" : ""}
                    key={c}
                    onClick={() => {
                      setColor(c);
                      view("");
                      notify("");
                      setSize(
                        (available.find((v) => v.color === c) || p.variants.find((v) => v.color === c))
                          .size,
                      );
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {options.some((v) => v.size !== "Free") && (
                <>
                  <div className="line spread">
                    <h3>Chọn size</h3>
                    <Link to="/chonsize" className="textlink">
                      <Ruler size={17} />
                      Bảng size
                    </Link>
                  </div>
                  <div className="sizes">
                    {options.map((v) => (
                      <button
                        className={v.size === size ? "chosen" : ""}
                        disabled={!v.stock}
                        onClick={() => {
                          setSize(v.size);
                          notify("");
                          view("");
                        }}
                        key={v.id}
                      >
                        {v.size}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          <p className="muted">
            {selected?.stock ? "Còn " + selected.stock + " sản phẩm · " + selected.sku : "Tạm hết hàng"}
          </p>
          <button
            className="btn orange wide"
            disabled={!selected?.stock}
            onClick={() => {
              try {
                addToCart(p, selected);
                notify("Đã thêm vào giỏ.");
              } catch (e) {
                notify(e.message);
              }
            }}
          >
            <ShoppingBag size={19} /> Thêm vào giỏ hàng
          </button>
          {msg && (
            <div className="notice line spread" role="status">
              {msg}{" "}
              <Link className="textlink" to="/cart">
                Xem giỏ
              </Link>
            </div>
          )}
          <small className="line">
            <Truck size={18} />
            Miễn phí giao hàng cho đơn trên 500.000 ₫
          </small>
        </section>
      </div>
    </main>
  );
}
