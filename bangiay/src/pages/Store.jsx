import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  SlidersHorizontal,
  Truck,
  Tag,
  Check,
  ShoppingBag,
  Ruler,
} from "lucide-react";
import { currency, money, useData, date } from "../api";
import { productImage } from "../productImage";
import { State, Title } from "../ui";
const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replaceAll("đ", "d");
function Hero() {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="eyebrow">
          <span /> Bộ sưu tập chạy bộ
        </div>
        <h1>
          Bứt tốc trên
          <br />
          từng <em>bước chạy.</em>
        </h1>
        <Link to="/giaychaybo" className="btn orange">
          Khám phá ngay <ArrowRight size={19} />
        </Link>
      </div>
    </section>
  );
}
export default function Store({ home = false, sale = false, category = "" }) {
  const [params, set] = useSearchParams();
  const [filters, show] = useState(!home);
  const [copied, copy] = useState("");
  const catalog = useData("/products"),
    groups = useData("/categories"),
    promos = useData("/promotions");
  const get = (k) => params.get(k) || "";
  const cat = params.get("cat") ?? category;
  function change(k, v) {
    const next = new URLSearchParams(params);
    next.set(k, v);
    set(next, { replace: true });
  }
  if (!catalog.data || !groups.data || !promos.data)
    return <State error={catalog.error || groups.error || promos.error} />;
  const deals = (p) => promos.data.filter((d) => !d.product_id || String(d.product_id) === p._id);
  const sizes = [...new Set(catalog.data.flatMap((p) => p.variants.map((v) => v.size)))]
    .filter((s) => s !== "Free")
    .sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const products = catalog.data
    .filter(
      (p) =>
        (!sale || deals(p).length) &&
        (!cat || cat === p.category) &&
        fold(p.name).includes(fold(get("q").trim())),
    )
    .map((p) => {
      const variants = p.variants.filter(
        (v) =>
          (!get("size") || (v.size === get("size") && v.stock > 0)) &&
          (!get("min") || currency(v, p) >= Number(get("min"))) &&
          (!get("max") || currency(v, p) <= Number(get("max"))),
      );
      const chosen = variants.find((v) => v.stock > 0) || variants[0];
      return {
        ...p,
        chosen,
        visible: !!chosen || (!p.variants.length && !get("min") && !get("max") && !get("size")),
        display: currency(chosen, p),
      };
    })
    .filter((p) => p.visible);
  if (get("sort")) products.sort((a, b) => (a.display - b.display) * (get("sort") === "asc" ? 1 : -1));
  const title = sale ? "Khuyến mãi" : home ? "Khám phá sản phẩm" : "Tất cả sản phẩm";
  return (
    <>
      {home && <Hero />}
      <main className="wrap content">
        {home ? (
          <div className="line spread">
            <h2 className="big">{title}</h2>
            <Link className="textlink" to="/products">
              Xem tất cả <ArrowUpRight size={17} />
            </Link>
          </div>
        ) : (
          <Title title={title} />
        )}
        {sale && (
          <div className="deals">
            {promos.data.map((d) => (
              <article className="deal" key={d.id}>
                <Tag />
                <div>
                  <b>
                    Giảm {d.percent}% · {d.code}
                  </b>
                  <p>
                    {catalog.data.find((p) => Number(p._id) === d.product_id)?.name || "Toàn cửa hàng"} ·
                    đến {date(d.ends_at)}
                  </p>
                </div>
                <button
                  className="btn small"
                  onClick={() => {
                    sessionStorage.setItem("coupon", d.code);
                    copy(d.code);
                  }}
                >
                  {copied === d.code ? "Đã lưu" : "Lưu mã"}
                </button>
              </article>
            ))}
          </div>
        )}
        <div className="filterbar">
          <div className="tabs">
            {[{ code: "", label: "Tất cả" }, ...groups.data].map((c) => (
              <button
                className={cat === c.code ? "chosen" : ""}
                onClick={() => change("cat", c.code)}
                key={c.code}
              >
                {c.label}
              </button>
            ))}
          </div>
          <button className="btn outline" onClick={() => show(!filters)}>
            <SlidersHorizontal size={16} />
            Bộ lọc
          </button>
        </div>
        {filters && (
          <div className="filters">
            <label className="searchbox">
              <Search size={18} />
              <input
                placeholder="Tìm theo tên…"
                aria-label="Tìm theo tên"
                value={get("q")}
                onChange={(e) => change("q", e.target.value)}
              />
            </label>
            <select
              aria-label="Size"
              value={get("size")}
              onChange={(e) => change("size", e.target.value)}
            >
              <option value="">Tất cả size</option>
              {sizes.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {["min", "max"].map((k, i) => (
              <input
                key={k}
                aria-label={i ? "Giá đến" : "Giá từ"}
                type="number"
                min="0"
                placeholder={i ? "Giá đến (₫)" : "Giá từ (₫)"}
                value={get(k)}
                onChange={(e) => change(k, e.target.value)}
              />
            ))}
            <select
              aria-label="Sắp xếp"
              value={get("sort")}
              onChange={(e) => change("sort", e.target.value)}
            >
              <option value="">Mới nhất</option>
              <option value="asc">Giá tăng dần</option>
              <option value="desc">Giá giảm dần</option>
            </select>
            <button className="textlink" onClick={() => set({ cat: "" })}>
              Xóa lọc
            </button>
          </div>
        )}
        {!products.length && (
          <State empty>
            {sale && !promos.data.length
              ? "Chưa có ưu đãi đang diễn ra."
              : "Không tìm thấy sản phẩm phù hợp."}
            <button className="btn" onClick={() => set({ cat: "" })}>
              Xóa bộ lọc
            </button>
          </State>
        )}
        <div className="cards">
          {products.slice(0, home ? 8 : undefined).map((p) => {
            const deal = deals(p).sort((a, b) => b.percent - a.percent)[0];
            return (
              <Link
                className="card"
                to={"/product/" + p._id + (p.chosen ? "?v=" + p.chosen.id : "")}
                key={p._id}
              >
                <div className="card-photo">
                  <img src={productImage(p.chosen?.image || p.image)} alt={p.name} />
                  {!p.chosen?.stock ? (
                    <span className="badge">Hết hàng</span>
                  ) : (
                    deal && <span className="badge">Mã giảm {deal.percent}%</span>
                  )}
                  <span className="round">
                    <ArrowUpRight size={19} />
                  </span>
                </div>
                <div className="meta">
                  {p.label} {p.chosen && " / " + p.chosen.color}
                </div>
                <div className="line spread">
                  <h3>{p.name}</h3>
                  <b>{money(p.display)}</b>
                </div>
              </Link>
            );
          })}
        </div>
        {home && (
          <div className="benefits">
            <span>
              <Truck />
              Miễn phí giao đơn trên 500.000 ₫
            </span>
            <Link to="/chonsize">
              <Ruler />
              Hướng dẫn chọn size
            </Link>
            <Link to="/orders">
              <ShoppingBag />
              Tra cứu đơn mua
            </Link>
          </div>
        )}
        {copied && (
          <p className="notice">
            <Check size={16} /> Đã lưu mã {copied} cho lần thanh toán tới.
          </p>
        )}
      </main>
    </>
  );
}
