import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, formData, useData } from "../api";
import { clearStoredSession, useAuth } from "../context/AuthContext";
import { Title, Panel, State, Delivery, Feedback, useAction } from "../ui";
export function AuthPage({ mode }) {
  const { login, logout } = useAuth();
  const [params] = useSearchParams(),
    go = useNavigate(),
    action = useAction();
  const title = {
    login: "Đăng nhập",
    register: "Tạo tài khoản",
    forgot: "Quên mật khẩu",
    reset: "Đặt lại mật khẩu",
  }[mode];
  const next = params.get("next");
  function submit(e) {
    e.preventDefault();
    const data = formData(e);
    action.run(async () => {
      if (mode === "login") {
        const user = await login(data.email, data.password);
        go(/^\/[a-zA-Z0-9]/.test(next) ? next : user.role === "admin" ? "/admin" : "/products", {
          replace: true,
        });
        return;
      }
      if (mode === "reset") data.token = window.location.hash.slice(1);
      const result = await api("/auth/" + mode, "POST", data);
      if (mode === "forgot") return result.message;
      if (mode === "reset") logout();
      go("/login?done=" + mode + (next ? "&next=" + encodeURIComponent(next) : ""), { replace: true });
    });
  }
  return (
    <main className="wrap content narrow">
      <Panel title={title}>
        <form className="stack" onSubmit={submit}>
          {mode === "login" && params.get("done") && (
            <p className="notice">
              {params.get("done") === "reset" ? "Đã đổi mật khẩu." : "Đã đăng ký thành công."}
            </p>
          )}
          {mode === "register" && (
            <label>
              Họ và tên
              <input name="name" maxLength={50} required />
            </label>
          )}
          {mode !== "reset" && (
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
          )}
          {mode !== "forgot" && (
            <label>
              {mode === "reset" ? "Mật khẩu mới" : "Mật khẩu"}
              <input
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </label>
          )}
          <Feedback action={action} />
          <button className="btn orange wide" disabled={action.busy}>
            {mode === "forgot" ? "Gửi liên kết" : title}
          </button>
        </form>
        {mode === "login" ? (
          <div className="line spread">
            <Link className="textlink" to="/forgot">
              Quên mật khẩu?
            </Link>
            <Link
              to={"/register" + (next ? "?next=" + encodeURIComponent(next) : "")}
              className="textlink"
            >
              Đăng ký
            </Link>
          </div>
        ) : (
          <Link to="/login" className="textlink">
            Về đăng nhập
          </Link>
        )}
      </Panel>
    </main>
  );
}
export function ChangePassword() {
  const { user } = useAuth();
  const action = useAction();
  const [show, toggle] = useState(false);
  const type = show ? "text" : "password";
  function submit(e) {
    e.preventDefault();
    const { currentPassword, password, confirmation } = formData(e);
    action.run(async () => {
      if (password !== confirmation) throw Error("Mật khẩu xác nhận chưa khớp.");
      await api("/auth/change-password", "POST", { currentPassword, password });
      clearStoredSession();
      window.location.replace("/login?done=reset");
    });
  }
  return (
    <main className="wrap content narrow">
      <Panel title="Đổi mật khẩu">
        <p>
          {user.email} · {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
        </p>
        <form className="stack" onSubmit={submit}>
          <input type="hidden" name="username" autoComplete="username" value={user.email} />
          <label>
            Mật khẩu hiện tại
            <input type={type} name="currentPassword" required autoComplete="current-password" />
          </label>
          <label>
            Mật khẩu mới
            <input type={type} name="password" required minLength={6} autoComplete="new-password" />
          </label>
          <label>
            Xác nhận mật khẩu mới
            <input type={type} name="confirmation" required minLength={6} autoComplete="new-password" />
          </label>
          <label className="line">
            <input type="checkbox" checked={show} onChange={(e) => toggle(e.target.checked)} />
            Hiện mật khẩu
          </label>
          <p className="muted">
            Dùng ít nhất 6 ký tự. Sau khi lưu, bạn cần đăng nhập lại trên các thiết bị.
          </p>
          <Feedback action={action} />
          <button className="btn orange wide" disabled={action.busy}>
            Lưu mật khẩu mới
          </button>
          <Link className="textlink" to={user.role === "admin" ? "/admin" : "/orders"}>
            Quay lại
          </Link>
        </form>
      </Panel>
    </main>
  );
}
export function Addresses() {
  const [rev, update] = useState(0),
    [edit, select] = useState({});
  const { data, error } = useData("/addresses", rev),
    action = useAction();
  function save(method, id, values) {
    action.run(async () => {
      await api("/addresses" + (id ? "/" + id : ""), method, values);
      update((n) => n + 1);
      select({});
      return "Đã cập nhật sổ địa chỉ.";
    });
  }
  return (
    <main className="wrap content">
      <Title title="Sổ địa chỉ">
        <Link className="textlink" to="/orders">
          Đơn mua
        </Link>
      </Title>
      <div className="split">
        <section className="stack">
          {!data ? (
            <State error={error} />
          ) : !data.length ? (
            <State empty>Chưa lưu địa chỉ nào.</State>
          ) : (
            data.map((a) => (
              <Panel
                key={a.id}
                title={a.recipient}
                extra={a.is_default && <span className="pill">Mặc định</span>}
              >
                <p>
                  {a.phone} · {a.address}
                </p>
                <div className="line">
                  <button className="textlink" onClick={() => select(a)}>
                    Sửa
                  </button>
                  {!a.is_default && (
                    <button
                      className="textlink"
                      onClick={() => save("POST", null, { ...a, is_default: true })}
                    >
                      Đặt mặc định
                    </button>
                  )}
                  <button onClick={() => confirm("Xóa địa chỉ này?") && save("DELETE", a.id)}>
                    Xóa
                  </button>
                </div>
              </Panel>
            ))
          )}
        </section>
        <Panel title={edit.id ? "Sửa địa chỉ" : "Thêm địa chỉ"}>
          <form
            className="stack"
            key={rev + "-" + edit.id}
            onSubmit={(e) => {
              e.preventDefault();
              const d = formData(e);
              save("POST", null, { ...d, id: edit.id, is_default: !!d.is_default });
            }}
          >
            <Delivery data={edit} />
            <label className="line">
              <input type="checkbox" name="is_default" defaultChecked={edit.is_default} /> Đặt mặc định
            </label>
            <button className="btn" disabled={action.busy}>
              Lưu địa chỉ
            </button>
            {edit.id && (
              <button type="button" onClick={() => select({})}>
                Hủy
              </button>
            )}
          </form>
          <Feedback action={action} />
        </Panel>
      </div>
    </main>
  );
}
