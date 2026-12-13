import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./component/navbar";
import Footer from "./component/footer";
import Store from "./pages/Store";
import Detail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import { AuthPage, Addresses, ChangePassword } from "./pages/Account";
import Contact from "./pages/Contact";
import Orders from "./pages/Orders";
import Admin from "./pages/AdminDashboard";
import About from "./pages/About";
import ChonSize from "./pages/ChonSize";
import ChinhSachBaoHanh from "./pages/ChinhSachBaoHanh";
import Features from "./pages/Features";
import StoreLocations from "./component/StoreLocations";
function Guard({ admin = false }) {
  const { user, isAdmin } = useAuth();
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to={"/login?next=" + encodeURIComponent(pathname + search)} replace />;
  if (admin && !isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
function Shell() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, location.search]);
  return (
    <div className="shop">
      <Navbar key={location.pathname} />
      <Routes>
        <Route path="/" element={<Store home />} />
        <Route path="/products" element={<Store />} />
        <Route path="/sale" element={<Store sale />} />
        {Object.entries({
          giaynam: "Giay_Nam",
          giaynu: "Giay_Nu",
          giaychaybo: "Giay_Chay",
          giaysneaker: "Sneaker",
          phukien: "Phu_Kien",
        }).map(([k, category]) => (
          <Route path={"/" + k} key={k} element={<Store category={category} />} />
        ))}
        <Route path="/product/:id" element={<Detail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/productcart" element={<Navigate to="/cart" replace />} />
        <Route path="/contact" element={<Contact />} />
        {["login", "register", "forgot", "reset"].map((mode) => (
          <Route key={mode} path={"/" + mode} element={<AuthPage mode={mode} key={mode} />} />
        ))}
        <Route element={<Guard />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/account/password" element={<ChangePassword />} />
          <Route path="/addresses" element={<Addresses />} />
        </Route>
        <Route element={<Guard admin />}>
          <Route path="/admin/:tab?" element={<Admin />} />
        </Route>
        <Route path="/about" element={<About />} />
        <Route path="/chonsize" element={<ChonSize />} />
        <Route path="/chinhsachbaohanh" element={<ChinhSachBaoHanh />} />
        <Route path="/features" element={<Features />} />
        <Route path="/storeLocations" element={<StoreLocations />} />
        <Route
          path="*"
          element={
            <main className="blank">
              Không tìm thấy trang.
              <Link to="/" className="btn">
                Về trang chủ
              </Link>
            </main>
          }
        />
      </Routes>
      {!location.pathname.startsWith("/admin") && <Footer />}
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Shell />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
