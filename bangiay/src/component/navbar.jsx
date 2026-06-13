import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { Menu, X, LogIn, ChevronDown, User, LogOut, Shield } from 'lucide-react';
import { ShoppingCart } from 'lucide-react';
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext"; // THÊM DÒNG NÀY

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProductMenuOpen, setIsProductMenuOpen] = useState(false);

  const { cart } = useCart();
  const { user, logout } = useAuth(); // LẤY USER VÀ LOGOUT

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  const totalItems = Array.isArray(cart)
    ? cart.reduce((total, item) => total + (item.quantity || 1), 0)
    : 0;

  const navLinks = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Sản phẩm', path: '/products' },
    { name: 'Khuyến mãi', path: '/sale' },
    { name: 'Liên hệ', path: '/contact' },
  ];

  const productCategories = [
    { name: 'Giày nam', path: '/giaynam' },
    { name: 'Giày nữ', path: '/giaynu' },
    { name: 'Giày sneaker', path: '/giaysneaker' },
    { name: 'Giày chạy bộ', path: '/giaychaybo' },
    { name: 'Phụ kiện giày', path: '/phukien' },
  ];

  return (
    <nav
      className={`fixed w-full top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-lg py-2' : 'bg-white py-4'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">

          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <img
              src="/images/logo1.jpg"
              alt="SneakerZone Logo"
              className="h-12 sm:h-14 w-auto group-hover:scale-105 transition-transform duration-300"
            />
            <span className="ml-2 font-extrabold text-xl text-gray-800">
              NT<span className="text-orange-600">ShoeShop</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-gray-600 hover:text-orange-600 font-medium transition-colors"
              >
                {link.name}
              </Link>
            ))}

            {/* Dropdown - Sản phẩm */}
            {/* <div
              className="relative group"
              onMouseEnter={() => setIsProductMenuOpen(true)}
              onMouseLeave={() => setTimeout(() => setIsProductMenuOpen(false), 1500)}
            >
              <button className="text-gray-600 hover:text-orange-600 font-medium flex items-center space-x-1">
                <span>Sản phẩm</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${isProductMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <div
                className={`absolute top-full left-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-gray-100 py-2 z-50 transition-opacity duration-200 ${
                  isProductMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
                }`}
              >
                {productCategories.map((category) => (
                  <Link
                    key={category.name}
                    to={category.path}
                    className="block px-4 py-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div> */}
          </div>

          {/* CTA + User Info + Menu Icon */}
          <div className="flex items-center space-x-2 sm:space-x-4">

            {/* Giỏ hàng */}
            <Link
              to="/cart"
              className="relative flex items-center bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold transition-all duration-300"
            >
              <ShoppingCart size={20} className="mr-2" />
              Giỏ hàng
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* HIỂN THỊ USER ĐÃ ĐĂNG NHẬP */}
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex items-center bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg font-semibold">
                  <User size={18} className="mr-2" />
                  <span className="max-w-32 truncate">{user.name || user.email}</span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    alert("Đã đăng xuất!");
                  }}
                  className="hidden sm:flex items-center bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
                >
                  <LogOut size={18} className="mr-2" />
                  Thoát
                </button>
                {/* NÚT ADMIN - CHỈ HIỆN KHI LÀ ADMIN */}
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    className="hidden sm:flex items-center bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
                  >
                    <Shield size={18} className="mr-2" />
                    Admin
                  </Link>
                )}
              </div>
            ) : (
              /* Nút Đăng nhập khi chưa đăng nhập */
              <Link
                to="/login"
                className="hidden sm:flex items-center bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300"
              >
                <LogIn size={18} className="mr-2" />
                Đăng nhập
              </Link>
            )}

            {/* Mobile menu icon */}
            <button
              onClick={toggleMenu}
              className="md:hidden text-gray-600 hover:text-orange-600 transition-colors p-2"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 mt-4 pt-4 pb-4 rounded-b-xl shadow-md animate-fadeIn">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block py-3 px-4 text-gray-600 hover:text-orange-600 hover:bg-orange-50 font-medium rounded-lg transition-colors"
                >
                  {link.name}
                </Link>
              ))}

              {/* Mobile Dropdown */}
              <div className="px-4">
                <button
                  onClick={() => setIsProductMenuOpen(!isProductMenuOpen)}
                  className="w-full text-left py-3 text-gray-600 hover:text-orange-600 font-medium flex justify-between items-center"
                >
                  Sản phẩm
                  <ChevronDown size={16} className={`transition-transform ${isProductMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {isProductMenuOpen && (
                  <div className="ml-4 space-y-1 mt-2">
                    {productCategories.map((category) => (
                      <Link
                        key={category.name}
                        to={category.path}
                        onClick={() => setIsOpen(false)}
                        className="block py-2 text-gray-600 hover:text-orange-600"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile User Info */}
              <div className="px-4 mt-4 space-y-3">
                {user ? (
                  <>
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 px-4 rounded-lg text-center font-semibold">
                      <User size={18} className="inline mr-2" />
                      {user.name || user.email}
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsOpen(false);
                        alert("Đã đăng xuất!");
                      }}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center"
                    >
                      <LogOut size={18} className="mr-2" />
                      Đăng xuất
                    </button>
                    // 3. Trong Mobile - sau nút "Đăng xuất"
                    {user.role === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center"
                      >
                        <Shield size={18} className="mr-2" />
                        Quản trị
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-semibold"
                  >
                    <LogIn size={18} className="mr-2" />
                    Đăng nhập
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}