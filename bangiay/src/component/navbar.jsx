import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  UserRound,
  ShoppingBag,
  Menu,
  X,
  Search,
  LogOut,
  Package,
  LayoutDashboard,
  MapPin,
  KeyRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
export function Brand() {
  return (
    <Link to="/" className="brand">
      <i>NT</i>ShoeShop
    </Link>
  );
}
export default function Navbar() {
  const [menu, set] = useState("");
  const { user, logout, isAdmin } = useAuth(),
    { cart } = useCart();
  const go = useNavigate();
  const toggle = (m) => set(menu === m ? "" : m);
  const links = [
    ["/", "Trang chủ"],
    ["/products", "Sản phẩm"],
    ["/sale", "Khuyến mãi"],
    ["/chonsize", "Chọn size"],
    ["/contact", "Liên hệ"],
  ];
  return (
    <header className="top">
      <div className="wrap head">
        <button className="onlymobile" aria-label="Menu" onClick={() => toggle("nav")}>
          <Menu />
        </button>
        <Brand />
        <nav className={menu === "nav" ? "open" : ""}>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => set("")}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="icons">
          <button aria-label="Tìm kiếm" onClick={() => toggle("search")}>
            <Search />
          </button>
          {user ? (
            <button aria-label="Tài khoản" onClick={() => toggle("account")}>
              <UserRound />
            </button>
          ) : (
            <Link aria-label="Đăng nhập" to="/login">
              <UserRound />
            </Link>
          )}
          <Link to="/cart" aria-label="Giỏ hàng">
            <ShoppingBag />
            {cart.length > 0 && <b>{cart.reduce((n, i) => n + i.quantity, 0)}</b>}
          </Link>
          {menu && (
            <button aria-label="Đóng" onClick={() => set("")}>
              <X />
            </button>
          )}
        </div>
        {menu === "account" && user && (
          <section className="pop">
            <strong>{user.name}</strong>
            {isAdmin && (
              <Link to="/admin">
                <LayoutDashboard />
                Quản trị
              </Link>
            )}
            <Link to="/orders">
              <Package />
              Đơn mua
            </Link>
            <Link to="/addresses">
              <MapPin />
              Địa chỉ
            </Link>
            <Link to="/account/password">
              <KeyRound />
              Đổi mật khẩu
            </Link>
            <button
              onClick={() => {
                logout();
                set("");
                go("/");
              }}
            >
              <LogOut />
              Đăng xuất
            </button>
          </section>
        )}
        {menu === "search" && (
          <form
            className="pop line"
            onSubmit={(e) => {
              e.preventDefault();
              go("/products?q=" + encodeURIComponent(e.target.elements.q.value));
              set("");
            }}
          >
            <input autoFocus name="q" placeholder="Tìm tên giày…" />
            <button aria-label="Tìm">
              <Search />
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
