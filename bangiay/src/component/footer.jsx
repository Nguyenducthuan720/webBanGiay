import { Link } from "react-router-dom";
import { Brand } from "./navbar";
export default function Footer() {
  return (
    <footer className="bottom">
      <div className="wrap foot">
        <div>
          <Brand />
          <p>TP. Hồ Chí Minh · Việt Nam</p>
          <a href="mailto:ntshoeshop@gmail.com">ntshoeshop@gmail.com</a>
        </div>
        <div>
          <strong>Mua sắm</strong>
          <Link to="/products">Tất cả sản phẩm</Link>
          <Link to="/sale">Khuyến mãi</Link>
          <Link to="/orders">Theo dõi đơn</Link>
        </div>
        <div>
          <strong>Trợ giúp</strong>
          <Link to="/chonsize">Hướng dẫn chọn size</Link>
          <Link to="/chinhsachbaohanh">Chính sách bảo hành</Link>
          <Link to="/contact">Liên hệ và hỗ trợ</Link>
        </div>
        <div>
          <strong>NTShoeShop</strong>
          <Link to="/about">Về chúng tôi</Link>
          <Link to="/storeLocations">Chi nhánh</Link>
          <Link to="/features">Dịch vụ</Link>
        </div>
      </div>
    </footer>
  );
}
