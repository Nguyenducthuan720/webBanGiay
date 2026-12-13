import { useState } from "react";
import { api, formData, date } from "../api";
import { Title, Panel, Feedback, useAction } from "../ui";
export default function Contact() {
  const [ticket, set] = useState(null),
    [code, change] = useState("");
  const send = useAction(),
    search = useAction();
  return (
    <main className="wrap content">
      <Title title="Liên hệ và hỗ trợ" />
      <div className="split">
        <Panel title="Gửi yêu cầu">
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const data = formData(e);
              send.run(async () => {
                const result = await api("/tickets", "POST", data);
                change(result.code);
                return "Đã tiếp nhận. Lưu mã " + result.code + " để tra cứu phản hồi.";
              });
            }}
          >
            <label>
              Họ và tên
              <input required name="name" />
            </label>
            <label>
              Email
              <input required type="email" name="email" />
            </label>
            <label>
              Nội dung
              <textarea required rows={5} name="message" />
            </label>
            <button className="btn orange" disabled={send.busy}>
              Gửi liên hệ
            </button>
            <Feedback action={send} />
          </form>
        </Panel>
        <Panel title="Tra cứu phản hồi">
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const d = formData(e);
              set(null);
              search.run(async () => set(await api("/tickets/find", "POST", d)));
            }}
          >
            <label>
              Mã yêu cầu
              <input name="code" required value={code} onChange={(e) => change(e.target.value)} />
            </label>
            <label>
              Email đã gửi
              <input required type="email" name="email" />
            </label>
            <button className="btn" disabled={search.busy}>
              Tra cứu
            </button>
            <Feedback action={search} />
          </form>
          {ticket && (
            <div className="notice">
              <b>{ticket.closed ? "Đã đóng" : "Đang xử lý"}</b>
              <p>{ticket.message}</p>
              {ticket.replies.length ? (
                ticket.replies.map((r, i) => (
                  <p key={i}>
                    {date(r.at)} · {r.message}
                  </p>
                ))
              ) : (
                <p>{ticket.reply || "Đang chờ cửa hàng trả lời."}</p>
              )}
            </div>
          )}
        </Panel>
      </div>
    </main>
  );
}
