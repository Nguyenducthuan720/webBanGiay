import { Heart, Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'Về chúng tôi', href: '/About' },
    { name: 'Chính sách bảo hành', href: '/ChinhSachBaoHanh' },
    { name: 'Hướng dẫn chọn size', href: '/ChonSize' },
    { name: 'Các chi nhánh', href: '/StoreLocations' },
    { name: 'Thông tin giao hàng', href: '/Features' },
  
  ];

  const categories = [
    { name: 'Giày nam', href: '/giaynam' },
    { name: 'Giày nữ', href: '/giaynu' },
    { name: 'Giày chạy bộ', href: '/giaychaybo' },
    { name: 'Giày sneaker', href: '/giaysneaker'},
    { name: 'Phụ kiện giày', href: 'phukien' },
    
  ];

  const socialLinks = [
    { icon: Facebook, href: 'https://www.facebook.com/share/g/1Qg5vQrYR8/', label: 'Facebook' },
    { icon: Instagram, href: 'https://www.instagram.com/', label: 'Instagram' },
    { icon: Phone, href: '/Contact', label: 'Hotline' },
  ];

  return (
    <footer className="bg-slate-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Nội dung chính của footer */}
        <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo và mô tả */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center mb-4">
              <img 
                src="/logo1.png" 
                alt="NT ShoeShop Logo" 
                className="h-12 brightness-0 invert"
              />
            </div>
            <p className="text-gray-400 text-sm mb-6">
              NT ShoeShop – cửa hàng giày chính hãng, phong cách và chất lượng. Cam kết mang đến trải nghiệm tốt nhất cho khách hàng.
            </p>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-orange-600" />
                <span>TpHCM, Việt Nam</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-orange-600" />
                <span>+84 342894631</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-orange-600" />
                <span>ntshoeshop@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Danh mục sản phẩm */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">Danh mục</h4>
            <ul className="space-y-3">
              {categories.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="hover:text-orange-500 transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Chính sách */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">Chính sách</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="hover:text-orange-500 transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Liên kết mạng xã hội */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">Kết nối với chúng tôi</h4>
            <div className="flex gap-4 mb-6">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                // nếu là Hotline thì dùng <Link> thay vì <a>
                if (social.label === "Hotline") {
                  return (
                    <Link
                      key={social.label}
                      to="/Contact"
                      className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-orange-600 transition"
                    >
                      <Icon size={20} className="text-gray-300 hover:text-white" />
                    </Link>
                  );
                }
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-orange-600 transition"
                  >
                    <Icon size={20} className="text-gray-300 hover:text-white" />
                  </a>
                );
              })}
            </div>
            <p className="text-gray-400 text-sm">
              Theo dõi chúng tôi để không bỏ lỡ các ưu đãi mới nhất!
            </p>
          </div>
        </div>

        {/* Đường kẻ chia */}
        <div className="border-t border-gray-800 my-8"></div>

        {/* Bản quyền */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between">
          <p className="text-gray-500 text-sm">
            © {currentYear} NTShoeShop. Bảo lưu mọi quyền.
          </p>

          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <span>Made with</span>
            <Heart size={14} className="text-orange-600 fill-orange-600 animate-pulse" />
            <span>by NT Team</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
