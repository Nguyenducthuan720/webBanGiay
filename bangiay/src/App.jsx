import { AuthProvider } from './context/AuthContext'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import About from "./pages/About";
import ChinhSachBaoHanh from "./pages/ChinhSachBaoHanh";
import Giaynam from "./pages/Giaynam";
import Giaychaybo from "./pages/Giaychaybo";
import Giaynu from "./pages/Giaynu";
import Giaysneakers from "./pages/Giaysneakers";
import Phukien from "./pages/Phukien";
import Sale from "./pages/sale";
import Contact from "./pages/Contact";
import Features from "./pages/Features";
import StoreLocations from "./component/StoreLocations";
import ChonSize from "./pages/ChonSize";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { CartProvider } from "./context/CartContext";
import ProductCart from "./component/ProductCart";
import Cart from "./pages/Cart";
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/chinhsachbaohanh" element={<ChinhSachBaoHanh />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/Sale" element={<Sale />} />
            <Route path="/giaynam" element={<Giaynam />} />
            <Route path="/giaynu" element={<Giaynu />} />
            <Route path="/giaysneaker" element={<Giaysneakers />} />
            <Route path="/giaychaybo" element={<Giaychaybo />} />
            <Route path="/phukien" element={<Phukien />} />
            <Route path="/features" element={<Features />} />
            <Route path="/storeLocations" element={<StoreLocations />} />
            <Route path="/chonsize" element={<ChonSize />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/productcart" element={<ProductCart />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/checkout" element={<Checkout />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}