import { useRef, useState } from "react";
import { NavLink, Link, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Boxes,
  Truck,
  RefreshCcw,
  BadgePercent,
  MessagesSquare,
  Plus,
  ArrowUpRight,
  Download,
} from "lucide-react";
import { api, useData, money, date, formData, labels } from "../api";
import { Feedback, Panel, State, useAction } from "../ui";
import { productImage } from "../productImage";
import Orders from "./Orders";
const links = [
  ["overview", "Tổng quan", LayoutDashboard],
  ["products", "Sản phẩm", Package],
  ["stock", "Kho hàng", Boxes],
  ["orders", "Đơn hàng", Truck],
  ["returns", "Đổi trả", RefreshCcw],
  ["promotions", "Khuyến mãi", BadgePercent],
  ["tickets", "Hỗ trợ", MessagesSquare],
];
export default function Admin() {
  const { tab = "overview" } = useParams();
  const [rev, set] = useState(0);
  const props = { rev, reload: () => set((n) => n + 1) };
  return (
    <div className="admin">
      <aside>
        <h3>Quản trị cửa hàng</h3>
        {links.map(([key, name, icon]) => {
          const Icon = icon;
          return (
            <NavLink key={key} end to={"/admin" + (key === "overview" ? "" : "/" + key)}>
              <Icon size={18} />
              {name}
            </NavLink>
          );
        })}
      </aside>
      <main>
        <h1>{links.find((l) => l[0] === tab)?.[1]}</h1>
        {tab === "overview" ? (
          <Overview />
        ) : tab === "orders" ? (
          <Orders admin />
        ) : tab === "products" ? (
          <Products {...props} />
        ) : tab === "stock" ? (
          <Stock {...props} />
        ) : tab === "promotions" ? (
          <Promotions {...props} />
        ) : (
          <Inbox key={tab} returns={tab === "returns"} {...props} />
        )}
      </main>
    </div>
  );
}
function exportRevenue(payments, from, to) {
  const rows = [
    ["Ngày (Việt Nam)", "Đơn hàng", "Loại", "Số tiền (VND)"],
    ...payments.map((p) => [
      p.day,
      "NT" + p.order_id,
      p.amount < 0 ? "Hoàn tiền" : "Thu tiền",
      p.amount,
    ]),
    ["", "", "Thực thu", payments.reduce((sum, p) => sum + p.amount, 0)],
  ];
  const csv = rows.map((row) => row.join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "NTShoeShop-" + from + "-" + to + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Overview() {
  const payments = useRef(null),
    completed = useRef(null),
    stock = useRef(null);
  function show(ref) {
    const section = ref.current;
    if (!section) return;
    if (section.tagName === "DETAILS") section.open = true;
    section.scrollIntoView({ behavior: "smooth", block: "center" });
    section.focus({ preventScroll: true });
  }
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
  const [from, start] = useState(today.slice(0, 8) + "01"),
    [to, end] = useState(today);
  const { data, error } = useData("/admin/report?from=" + from + "&to=" + to);
  const sums = {};
  for (const p of data?.payments || []) sums[p.day] = (sums[p.day] || 0) + p.amount;
  const peak = Math.max(1, ...Object.values(sums).map(Math.abs));
  const link = (id) => (
    <Link className="textlink" to={"/admin/orders?order=" + id}>
      NT{id} <ArrowUpRight size={15} />
    </Link>
  );
  return (
    <div className="stack">
      <div className="line flex-wrap">
        <label>
          Từ ngày
          <input type="date" value={from} onChange={(e) => start(e.target.value)} />
        </label>
        <label>
          Đến ngày
          <input type="date" value={to} onChange={(e) => end(e.target.value)} />
        </label>
        <button
          className="btn outline small"
          disabled={!data?.payments.length}
          onClick={() => exportRevenue(data.payments, from, to)}
        >
          <Download size={16} />
          Xuất doanh thu CSV
        </button>
      </div>
      {!data ? (
        <State error={error} />
      ) : (
        <>
          <div className="metrics">
            {[
              ["Thực thu sau hoàn", money(data.payments.reduce((s, p) => s + p.amount, 0)), payments],
              ["Đơn đã giao", data.delivered.length, completed],
              ["SKU còn tối đa 2", data.low.length, stock],
            ].map(([k, v, ref]) => (
              <button className="box metric" key={k} type="button" onClick={() => show(ref)}>
                {k}
                <span className="line spread">
                  <strong>{v}</strong>
                  <ArrowUpRight size={18} />
                </span>
              </button>
            ))}
          </div>
          <div className="split">
            <Panel title="Thực thu theo ngày">
              {!data.payments.length ? (
                <p>Chưa có giao dịch trong khoảng ngày này.</p>
              ) : (
                Object.entries(sums).map(([day, total]) => (
                  <div key={day}>
                    <div className="line spread">
                      {day}
                      <b>{money(total)}</b>
                    </div>
                    <div
                      className="bar"
                      style={{
                        width: (100 * Math.abs(total)) / peak + "%",
                        background: total < 0 ? "#b52b23" : undefined,
                      }}
                    />
                  </div>
                ))
              )}
              <details ref={payments} tabIndex={-1}>
                <summary>Giao dịch nguồn</summary>
                {!data.payments.length && <p>Chưa ghi nhận thu hoặc hoàn tiền.</p>}
                {data.payments.map((p) => (
                  <p key={p.reference}>
                    {link(p.order_id)} · {date(p.created_at || p.day)} · {money(p.amount)}
                  </p>
                ))}
              </details>
            </Panel>
            <Panel title="Bán chạy theo số đã giao">
              {data.top.map((p) => (
                <div key={p.name} className="line spread">
                  {p.name}
                  <b>{p.quantity}</b>
                </div>
              ))}
              {!data.top.length && <p>Chưa có đơn đã giao.</p>}
              <div ref={completed} tabIndex={-1} className="line flex-wrap">
                <strong>Đơn đã giao ({data.delivered.length})</strong>
                {data.delivered.map((o) => (
                  <span key={o.order_id}>{link(o.order_id)}</span>
                ))}
              </div>
            </Panel>
          </div>
          <Panel
            title={
              <span ref={stock} tabIndex={-1}>
                Sắp hết hàng
              </span>
            }
            extra={
              <Link className="textlink" to="/admin/stock">
                Nhập kho
              </Link>
            }
          >
            {data.low.map((v) => (
              <div key={v.id} className="line spread row">
                <span>
                  {v.name} · {v.color} · {v.size}
                </span>
                <span className="pill">{v.stock} còn lại</span>
              </div>
            ))}
            {!data.low.length && <p>Tồn kho ổn định.</p>}
          </Panel>
        </>
      )}
    </div>
  );
}
function Products({ rev, reload }) {
  const products = useData("/admin/products", rev),
    cats = useData("/categories", rev),
    action = useAction();
  const [current, set] = useState(null),
    [query, search] = useState("");
  function save(path, method, body) {
    action.run(async () => {
      await api(path, method, body);
      set(null);
      reload();
      return "Đã lưu thay đổi.";
    });
  }
  if (!products.data || !cats.data) return <State error={products.error || cats.error} />;
  return (
    <div className="stack">
      <div className="line spread">
        <input placeholder="Tìm tên sản phẩm" value={query} onChange={(e) => search(e.target.value)} />
        <button
          className="btn orange"
          onClick={() => {
            set({});
            action.reset();
          }}
        >
          <Plus size={16} />
          Thêm mẫu
        </button>
      </div>
      <details className="box">
        <summary>Quản lý danh mục</summary>
        <div className="stack">
          {[{}, ...cats.data].map((c) => (
            <form
              key={c.code || "new"}
              className="line"
              onSubmit={(e) => {
                e.preventDefault();
                save("/admin/categories", "POST", { code: c.code, ...formData(e) });
                if (!c.code) e.currentTarget.reset();
              }}
            >
              <input name="label" required defaultValue={c.label} placeholder="Tên danh mục mới" />
              <button className="btn small" disabled={action.busy}>
                {c.code ? "Đổi tên" : "Thêm danh mục"}
              </button>
            </form>
          ))}
        </div>
      </details>
      <Feedback action={action} />
      {current && (
        <ProductForm
          key={current._id || "new"}
          product={current}
          cats={cats.data}
          close={() => set(null)}
          save={save}
          busy={action.busy}
        />
      )}
      <div className="box">
        {products.data
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .map((p) => (
            <div className="row line flex-wrap" key={p._id}>
              <img className="thumb" src={productImage(p.image)} alt="" />
              <div className="grow">
                <h3>{p.name}</h3>
                <p>
                  {p.label} · {p.variants.length} SKU · {money(p.price)}
                </p>
              </div>
              <button
                className="textlink"
                onClick={() => {
                  set(p);
                  action.reset();
                  window.scrollTo(0, 0);
                }}
              >
                Sửa
              </button>
              <button
                className="btn small outline"
                onClick={() => save("/admin/products/" + p._id, "PUT", { active: !p.active })}
              >
                {p.active ? "Ẩn mẫu" : "Đăng lại"}
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
function ProductForm({ product: p, cats, close, save, busy }) {
  const [image, set] = useState(p.image || "");
  const [error, fail] = useState("");
  function upload(e) {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return fail("Ảnh tối đa 5 MB.");
    const reader = new FileReader();
    reader.onload = () => {
      set(reader.result);
      fail("");
    };
    reader.readAsDataURL(f);
  }
  function submit(e) {
    e.preventDefault();
    const d = formData(e);
    const body = {
      name: d.name,
      image,
      category: d.category,
      price: Number(d.price),
      description: d.description,
      gallery: d.gallery
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
    };
    if (!p._id) {
      const sizes =
        d.category === "Phu_Kien"
          ? ["Free"]
          : d.sizes
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
      if (!sizes.length) return fail("Cần ít nhất một size.");
      body.variants = sizes.map((size) => ({
        size,
        color: d.color,
        sku: d.sku + "-" + size,
        stock: Number(d.stock),
      }));
    }
    save("/admin/products" + (p._id ? "/" + p._id : ""), p._id ? "PUT" : "POST", body);
  }
  return (
    <Panel title={p._id ? "Sửa mẫu" : "Thêm sản phẩm"} extra={<button onClick={close}>Đóng</button>}>
      <form className="stack" onSubmit={submit}>
        <div className="formgrid">
          <label>
            Tên sản phẩm
            <input name="name" required defaultValue={p.name} />
          </label>
          <label>
            Giá gốc (₫)
            <input type="number" name="price" min="1" required defaultValue={p.price} />
          </label>
          <label>
            Danh mục
            <select name="category" defaultValue={p.category}>
              {cats.map((c) => (
                <option value={c.code} key={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ảnh từ thiết bị
            <input type="file" accept="image/jpeg,image/webp,image/png,image/gif" onChange={upload} />
          </label>
        </div>
        <div className="line">
          {image && <img className="thumb" src={productImage(image)} alt="Xem trước" />}
          <input
            placeholder="Đường dẫn ảnh chính"
            value={image.startsWith("data:") ? "" : image}
            onChange={(e) => set(e.target.value)}
            required={!image}
          />
        </div>
        <label>
          Ảnh bổ sung, mỗi dòng một URL
          <textarea name="gallery" defaultValue={p.gallery?.join("\n")} />
        </label>
        <label>
          Mô tả
          <textarea name="description" defaultValue={p.description} />
        </label>
        {!p._id && (
          <div className="formgrid">
            <label>
              Tiền tố SKU
              <input name="sku" required placeholder="NT01" />
            </label>
            <label>
              Màu
              <input name="color" required />
            </label>
            <label>
              Các size
              <input name="sizes" defaultValue="38,39,40,41,42" />
            </label>
            <label>
              Tồn mỗi size
              <input name="stock" type="number" min="0" defaultValue="0" />
            </label>
          </div>
        )}
        {error && <p className="danger">{error}</p>}
        <button className="btn" disabled={busy}>
          Lưu sản phẩm
        </button>
      </form>
    </Panel>
  );
}
function Stock({ rev, reload }) {
  const products = useData("/admin/products", rev),
    history = useData("/admin/stock", rev),
    action = useAction();
  const [pid, select] = useState(""),
    [variant, edit] = useState({});
  if (!products.data) return <State error={products.error} />;
  const product = products.data.find((p) => p._id === pid) || products.data[0];
  if (!product) return <State empty>Thêm sản phẩm trước khi nhập kho.</State>;
  const save = (e, path, variantForm = false) => {
    e.preventDefault();
    const d = formData(e);
    const body = variantForm
      ? { ...d, id: variant.id, stock: Number(d.stock) || 0, price: d.price ? Number(d.price) : null }
      : { reason: d.reason, delta: Number(d.delta) };
    action.run(async () => {
      await api(path, "POST", body);
      reload();
      edit({});
      return "Đã cập nhật kho.";
    });
  };
  return (
    <div className="stack">
      <select
        value={product._id}
        onChange={(e) => {
          select(e.target.value);
          edit({});
          action.reset();
        }}
      >
        {products.data.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name}
          </option>
        ))}
      </select>
      <Feedback action={action} />
      <Panel
        title={variant.id ? "Sửa biến thể" : "Thêm màu hoặc size"}
        extra={variant.id && <button onClick={() => edit({})}>Hủy</button>}
      >
        <form
          className="stack"
          key={product._id + "-" + variant.id + "-" + rev}
          onSubmit={(e) => save(e, "/admin/variants/" + product._id, true)}
        >
          <div className="formgrid">
            <label>
              Mã SKU
              <input name="sku" required defaultValue={variant.sku} />
            </label>
            <label>
              Màu
              <input name="color" required defaultValue={variant.color} />
            </label>
            <label>
              Size
              <input
                name="size"
                required
                defaultValue={variant.size || (product.category === "Phu_Kien" ? "Free" : "")}
              />
            </label>
            <label>
              Giá riêng (₫)
              <input
                name="price"
                type="number"
                min="0"
                placeholder="Dùng giá gốc"
                defaultValue={variant.price ?? ""}
              />
            </label>
            <label>
              URL ảnh màu
              <input name="image" defaultValue={variant.image || ""} />
            </label>
            {!variant.id && (
              <label>
                Số lượng đầu kỳ
                <input name="stock" type="number" min="0" defaultValue="0" />
              </label>
            )}
          </div>
          <button className="btn" disabled={action.busy}>
            Lưu biến thể
          </button>
        </form>
      </Panel>
      <Panel title="Tồn theo SKU">
        <p>Dùng số dương khi nhập hàng, số âm khi xuất kho.</p>
        {product.variants.map((v) => (
          <form
            key={v.id + "-" + rev}
            className="row stockrow"
            onSubmit={(e) => save(e, "/admin/stock/" + v.id)}
          >
            <div>
              <b>
                {v.color} · {v.size} · Còn {v.stock}
              </b>
              <p>
                {v.sku} · {money(v.price ?? product.price)}{" "}
                <button
                  type="button"
                  className="textlink"
                  onClick={() => {
                    edit(v);
                    window.scrollTo(0, 0);
                  }}
                >
                  Sửa
                </button>
              </p>
            </div>
            <input placeholder="± SL" name="delta" type="number" required />
            <input name="reason" placeholder="Lý do" required />
            <button className="btn small" disabled={action.busy}>
              Cập nhật
            </button>
          </form>
        ))}
      </Panel>
      <Panel title="Lịch sử kho gần đây">
        {history.data
          ?.filter((m) => product.variants.some((v) => v.id === m.variant_id))
          .map((m) => (
            <p key={m.id} className="row">
              {date(m.created_at)} · {m.sku} ·{" "}
              <b>
                {m.delta > 0 ? "+" : ""}
                {m.delta}
              </b>{" "}
              · {m.reason} · {m.name || "Hệ thống"}
            </p>
          ))}
      </Panel>
    </div>
  );
}
function Promotions({ rev, reload }) {
  const products = useData("/admin/products", rev),
    promos = useData("/admin/promotions", rev),
    action = useAction();
  return (
    <div className="stack">
      <Panel title="Tạo mã giảm">
        <form
          className="stack"
          key={rev}
          onSubmit={(e) => {
            e.preventDefault();
            const d = formData(e);
            action.run(async () => {
              await api("/admin/promotions", "POST", {
                ...d,
                percent: Number(d.percent),
                max_uses: Number(d.max_uses),
                starts_at: new Date(d.starts_at).toISOString(),
                ends_at: new Date(d.ends_at).toISOString(),
              });
              reload();
              return "Đã tạo mã.";
            });
          }}
        >
          <div className="formgrid">
            <label>
              Mã
              <input name="code" required />
            </label>
            <label>
              Mẫu áp dụng
              <select name="product_id">
                <option value="">Toàn bộ</option>
                {products.data?.map((p) => (
                  <option value={p._id} key={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Giảm (%)
              <input type="number" min="1" max="90" required name="percent" />
            </label>
            <label>
              Số lượt
              <input type="number" min="1" required name="max_uses" />
            </label>
            <label>
              Bắt đầu
              <input name="starts_at" type="datetime-local" required />
            </label>
            <label>
              Kết thúc
              <input type="datetime-local" name="ends_at" required />
            </label>
          </div>
          <button disabled={action.busy} className="btn">
            Tạo mã
          </button>
        </form>
      </Panel>
      <Feedback action={action} />
      {!promos.data?.length && <State empty={!!promos.data} error={promos.error} />}
      {promos.data?.map((p) => (
        <Panel
          key={p.id}
          title={p.code + " · " + p.percent + "%"}
          extra={
            <button
              className="textlink"
              onClick={() =>
                action.run(async () => {
                  await api("/admin/promotions/" + p.id, "PATCH", { active: !p.active });
                  reload();
                })
              }
            >
              {p.active ? "Tạm dừng" : "Kích hoạt"}
            </button>
          }
        >
          <p>
            {date(p.starts_at)} – {date(p.ends_at)} · Đã dùng {p.used}/{p.max_uses}
          </p>
        </Panel>
      ))}
    </div>
  );
}
function Inbox({ returns, rev, reload }) {
  const path = returns ? "/admin/returns" : "/admin/tickets";
  const { data, error } = useData(path, rev),
    action = useAction();
  return (
    <div className="stack">
      <Feedback action={action} />
      {!data?.length && <State empty={!!data} error={error} />}
      {data?.map((t) => (
        <Panel
          key={t.id}
          title={
            returns
              ? "ĐT" + t.id + " · NT" + t.order_id + " · " + labels[t.status]
              : t.code + " · " + (t.closed ? "Đã đóng" : "Đang xử lý")
          }
        >
          <small>{date(t.created_at)}</small>
          {returns ? (
            <p>
              {t.name} · {t.color} · {t.size} × {t.quantity} →{" "}
              {t.target
                ? "Size " + t.target
                : "Trả hàng · " + money(t.status === "completed" ? t.refund : t.estimate)}{" "}
              · {t.reason}
            </p>
          ) : (
            <>
              <strong>
                {t.name} · {t.email}
              </strong>
              <p>{t.message}</p>
            </>
          )}
          {t.replies?.length
            ? t.replies.map((r, i) => (
                <p className="notice" key={i}>
                  {date(r.at)} · {r.message}
                </p>
              ))
            : t.reply && <p className="notice">{t.reply}</p>}
          {(returns ? ["requested", "approved"].includes(t.status) : !t.closed) && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const d = formData(e);
                if (
                  d.status === "completed" &&
                  !confirm("Đã kiểm tra, nhận lại hàng và hoàn tiền hoặc gửi size mới cho khách?")
                )
                  return;
                action.run(async () => {
                  await api(path + "/" + t.id, "PATCH", { ...d, closed: !!d.closed });
                  reload();
                  return "Đã lưu phản hồi.";
                });
              }}
            >
              <textarea
                name="reply"
                required
                placeholder="Phản hồi hoặc lý do"
                defaultValue={returns ? t.reply || "" : ""}
              />
              {returns ? (
                <select name="status">
                  {t.status === "requested" ? (
                    <option value="approved">Duyệt yêu cầu</option>
                  ) : (
                    <option value="completed">Đã nhận hàng, hoàn tất đổi trả</option>
                  )}
                  <option value="rejected">Từ chối</option>
                </select>
              ) : (
                <label className="line">
                  <input type="checkbox" name="closed" />
                  Đóng yêu cầu
                </label>
              )}
              <button disabled={action.busy} className="btn">
                Lưu phản hồi
              </button>
            </form>
          )}
        </Panel>
      ))}
    </div>
  );
}
