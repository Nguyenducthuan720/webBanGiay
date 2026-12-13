import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { api, date, money, labels, useData, formData } from "../api";
import { productImage } from "../productImage";
import { Panel, Title, Feedback, State, useAction } from "../ui";
import { Totals } from "./Cart";
const transitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping"],
  shipping: ["delivered", "failed"],
  failed: ["shipping", "returned"],
};
export default function Orders({ admin = false }) {
  const [rev, update] = useState(0);
  const { data, error } = useData(admin ? "/admin/orders" : "/orders", rev);
  const [params, set] = useSearchParams();
  const [status, filter] = useState(""),
    [query, search] = useState("");
  const [day, selectDay] = useState("");
  const list = data?.filter(
    (o) =>
      (!day || o.placed_day === day) &&
      (!status || o.status === status) &&
      (
        "nt" +
        o.id +
        " " +
        o.recipient +
        " " +
        o.phone +
        " " +
        date(o.created_at) +
        " " +
        o.items.map((i) => [i.name, i.size, ...i.returns.map((r) => "ĐT" + r.id)].join(" ")).join(" ")
      )
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  // Only use the redirect to identify the order. Payment state always comes from the API.
  const returned = !admin && /^NT\d+$/.test(params.get("vnp_TxnRef") || "");
  const selected = returned ? params.get("vnp_TxnRef").slice(2) : params.get("order"),
    order = data?.find((o) => String(o.id) === selected);
  const waiting =
    returned && order?.method === "vnpay" && order.status === "pending" && order.payment === "unpaid";
  useEffect(() => {
    if (!waiting) return;
    let attempts = 0;
    const timer = setInterval(() => {
      update((n) => n + 1);
      if (++attempts >= 10) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [waiting, selected]);
  const body = !data ? (
    <State error={error} />
  ) : selected ? (
    <>
      <button className="textlink" onClick={() => set({})}>
        ← Tất cả đơn hàng
      </button>
      {waiting && (
        <div className="notice line spread" role="status">
          Đang chờ VNPAY xác nhận. Hãy kiểm tra trạng thái trước khi thanh toán lại.
          <button className="textlink" onClick={() => update((n) => n + 1)}>
            Kiểm tra lại
          </button>
        </div>
      )}
      {order ? (
        <Order key={order.id} o={order} admin={admin} reload={() => update((n) => n + 1)} />
      ) : (
        <State empty>Không tìm thấy đơn hàng.</State>
      )}
    </>
  ) : (
    <>
      <div className="line flex-wrap">
        <input
          className="grow"
          aria-label="Tìm đơn hàng"
          placeholder="Mã đơn, mã đổi trả, sản phẩm, người nhận"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Trạng thái" value={status} onChange={(e) => filter(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {["pending", "confirmed", "shipping", "delivered", "failed", "returned", "cancelled"].map(
            (s) => (
              <option key={s} value={s}>
                {labels[s]}
              </option>
            ),
          )}
        </select>
        <label>
          Ngày đặt
          <input type="date" value={day} onChange={(e) => selectDay(e.target.value)} />
        </label>
        {(query || day || status) && (
          <button
            className="textlink"
            onClick={() => {
              search("");
              selectDay("");
              filter("");
            }}
          >
            Xóa lọc
          </button>
        )}
      </div>
      {!list.length ? (
        <State empty>Chưa có đơn phù hợp.</State>
      ) : (
        list.map((o) => (
          <button key={o.id} className="box orderrow" onClick={() => set({ order: o.id })}>
            <img className="thumb" src={productImage(o.items[0].image)} alt="" />
            <div className="grow">
              <h3>
                NT{o.id} · {o.recipient}
              </h3>
              <p>
                {date(o.created_at)} · {o.items.length} mặt hàng
              </p>
            </div>
            <div>
              <b>{money(o.total)}</b>
              <p>{labels[o.payment]}</p>
            </div>
            <span className="pill">{labels[o.status]}</span>
          </button>
        ))
      )}
    </>
  );
  return admin ? (
    <div className="stack">{body}</div>
  ) : (
    <main className="wrap content">
      <Title title="Đơn mua">
        <Link to="/addresses" className="textlink">
          Sổ địa chỉ
        </Link>
      </Title>
      <div className="stack">{body}</div>
    </main>
  );
}
function PrintOrder({ order }) {
  return createPortal(
    <article className="print-order">
      <header>
        <b>NTShoeShop</b>
        <span>{date(order.created_at)}</span>
      </header>
      <h1>Phiếu đặt hàng NT{order.id}</h1>
      <p>
        {labels[order.status]} · {order.method.toUpperCase()} · {labels[order.payment]}
      </p>
      <h2>Thông tin giao hàng</h2>
      <p>
        {order.recipient} · {order.phone}
      </p>
      <p>{order.address}</p>
      {order.tracking && <p>Mã vận chuyển · {order.tracking}</p>}
      {order.note && <p>Ghi chú · {order.note}</p>}
      <table>
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>SL</th>
            <th>Đơn giá</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.id}>
              <td>
                {i.name}
                <br />
                {i.color} · {i.size}
              </td>
              <td>{i.quantity}</td>
              <td>{money(i.price)}</td>
              <td>{money(i.price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer>
        <p>
          Tạm tính <b>{money(order.subtotal)}</b>
        </p>
        {order.discount > 0 && (
          <p>
            Ưu đãi {order.code} <b>−{money(order.discount)}</b>
          </p>
        )}
        <p>
          Phí vận chuyển <b>{money(order.shipping)}</b>
        </p>
        <p>
          Tổng đơn <b>{money(order.total)}</b>
        </p>
        {order.transactions.map((p, i) => (
          <p key={i}>
            {p.amount < 0 ? "Đã hoàn" : "Đã thu"} · {date(p.created_at)}{" "}
            <b>{money(Math.abs(p.amount))}</b>
          </p>
        ))}
      </footer>
    </article>,
    document.body,
  );
}
function Order({ o, admin, reload }) {
  const action = useAction();
  function handle(e) {
    e.preventDefault();
    const d = formData(e);
    action.run(async () => {
      if (
        ["paid", "refund"].includes(d.status) &&
        !confirm("Xác nhận giao dịch đã hoàn tất bên ngoài hệ thống?")
      )
        return;
      await api(
        (admin ? "/admin" : "") + "/orders/" + o.id + (admin ? "" : "/cancel"),
        admin ? "PATCH" : "POST",
        admin ? d : { reason: d.note },
      );
      reload();
      return "Đã cập nhật đơn hàng.";
    });
  }
  let options = admin ? transitions[o.status] || [] : o.status === "pending" ? ["cancelled"] : [];
  if (admin && o.status === "pending" && o.method === "vnpay" && o.payment === "unpaid")
    options = ["cancelled"];
  if (admin && o.status === "delivered" && o.payment === "unpaid" && o.method === "cod")
    options = ["paid"];
  if (admin && o.payment === "refund_due") options = ["refund"];
  return (
    <div className="split">
      <div className="stack">
        <Panel title={"Đơn NT" + o.id} extra={<span className="pill">{labels[o.status]}</span>}>
          <p>
            {date(o.created_at)} · {o.method.toUpperCase()} · {labels[o.payment]}{" "}
            {o.code && "· " + o.code}
          </p>
          {o.items.map((item) => (
            <section key={item.id}>
              <div className="cartline">
                <img className="thumb" src={productImage(item.image)} alt="" />
                <div className="grow">
                  <b>{item.name}</b>
                  <p>
                    {item.color} · {item.size} · × {item.quantity}
                  </p>
                </div>
                <b>{money(item.price * item.quantity)}</b>
              </div>
              {item.returns.map((r) => (
                <p className="notice" key={r.id}>
                  ĐT{r.id} · {r.target ? "Đổi sang size " + r.target : "Trả hàng"} × {r.quantity} ·{" "}
                  {labels[r.status]} · {r.reason} {r.reply && "— " + r.reply}{" "}
                  {r.refund > 0 && money(r.refund)}
                </p>
              ))}
              {!admin && o.status === "delivered" && ["paid", "partial"].includes(o.payment) && (
                <ReturnForm item={item} order={o.id} reload={reload} />
              )}
            </section>
          ))}
          <Totals bill={o} />
          <PrintOrder order={o} />
          <button type="button" className="textlink" onClick={() => window.print()}>
            <Printer size={16} />
            In phiếu đặt hàng
          </button>
          {o.transactions.length > 0 && (
            <details>
              <summary>Lịch sử thu và hoàn tiền</summary>
              {o.transactions.map((p, i) => (
                <div className="line spread row" key={i}>
                  <span>
                    {date(p.created_at)} · {p.amount < 0 ? "Hoàn tiền" : "Đã thu"}
                  </span>
                  <b>{money(p.amount)}</b>
                </div>
              ))}
            </details>
          )}
          {o.payUrl && (
            <a className="btn orange" href={o.payUrl}>
              Tiếp tục thanh toán VNPAY
            </a>
          )}
          {options.length > 0 && (
            <form key={o.status + o.payment} className="stack" onSubmit={handle}>
              <select name="status" aria-label="Thao tác đơn hàng">
                {options.map((s) => (
                  <option key={s} value={s}>
                    {s === "paid"
                      ? "Xác nhận đã thu COD"
                      : s === "refund"
                        ? "Xác nhận đã hoàn tiền"
                        : s === "cancelled"
                          ? "Hủy đơn"
                          : labels[s]}
                  </option>
                ))}
              </select>
              {options.includes("shipping") && (
                <input
                  name="tracking"
                  placeholder="Mã vận chuyển khi giao hàng"
                  defaultValue={o.tracking || ""}
                />
              )}
              <input
                name="note"
                placeholder="Ghi chú hoặc lý do hủy, giao thất bại, nhận hoàn"
                required={!admin}
              />
              <button className="btn" disabled={action.busy}>
                {admin ? "Cập nhật đơn" : "Xác nhận hủy đơn"}
              </button>
            </form>
          )}
          <Feedback action={action} />
        </Panel>
      </div>
      <div className="stack">
        <Panel title="Giao đến">
          <strong>
            {o.recipient} · {o.phone}
          </strong>
          <p>{o.address}</p>
          <p>{o.note}</p>
          {o.tracking && <b>Mã vận chuyển · {o.tracking}</b>}
        </Panel>
        <Panel title="Lịch sử xử lý">
          {[...o.history].reverse().map((h) => (
            <div key={h.id} className="timeline">
              <strong>{labels[h.status]}</strong>
              <p>{h.note}</p>
              <small>{date(h.created_at)}</small>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
function ReturnForm({ item, order, reload }) {
  const { data } = useData("/products/" + item.product_id),
    action = useAction();
  const remaining =
    item.quantity -
    item.returns.filter((r) => r.status !== "rejected").reduce((n, r) => n + r.quantity, 0);
  if (!remaining) return null;
  return (
    <details>
      <summary>Đổi size hoặc trả hàng</summary>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const d = formData(e);
          action.run(async () => {
            await api("/orders/" + order + "/returns", "POST", {
              ...d,
              item_id: item.id,
              quantity: Number(d.quantity),
              replacement_id: Number(d.replacement_id) || null,
            });
            reload();
            return "Đã gửi yêu cầu.";
          });
        }}
      >
        <select name="replacement_id">
          <option value="">Trả hàng</option>
          {data?.variants
            .filter((v) => v.color === item.color && v.id !== item.variant_id && v.stock)
            .map((v) => (
              <option key={v.id} value={v.id}>
                Đổi sang size {v.size}
              </option>
            ))}
        </select>
        <label>
          Số lượng
          <input name="quantity" type="number" defaultValue={1} min="1" max={remaining} />
        </label>
        <input name="reason" required placeholder="Lý do" />
        <button className="btn" disabled={action.busy}>
          Gửi yêu cầu
        </button>
        <Feedback action={action} />
      </form>
    </details>
  );
}
