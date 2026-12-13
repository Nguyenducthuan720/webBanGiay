# Nhập NTShoeShop bằng pgAdmin 4

## Xem ngay database shop đang chạy

Chọn **Servers → Register → Server** và đặt tên **NTShoeShop PG19**. Trong **Connection** nhập các giá trị sau.

| Trường | Giá trị |
|---|---|
| Host name/address | `127.0.0.1` |
| Port | `5432` |
| Maintenance database | `NTShoeShop` |
| Username | Giá trị của `PGUSER` trong `backend/.env` |
| Password | Giá trị của `PGPASSWORD` trong `backend/.env` |

Chọn **Save → Databases → NTShoeShop → Schemas → public → Tables**. Database đã có 14 bảng. Không cần chạy lại SQL. Bản cũ ở cổng 5433 lưu dữ liệu riêng.

## Cài mới trên một database trống

Chỉ làm theo các bước này khi cài mới. Dùng một tài khoản PostgreSQL riêng cho shop.

1. Trong **Servers**, mở máy chủ PostgreSQL 19 ở cổng **5432** bằng tài khoản quản trị của bạn.
2. Vào **Login/Group Roles → Create → Login/Group Role**. Đặt **Name** là `webbangiay`, điền mật khẩu tại **Definition**, bật **Can login?** tại **Privileges** và lưu. Đặt mật khẩu riêng cho tài khoản ứng dụng. Không cần cấp quyền superuser. Nếu đã có tài khoản riêng của shop, giữ nguyên tài khoản đó.
3. Vào **Databases → Create → Database**. Nhập `NTShoeShop`, chọn **Owner** là `webbangiay`, chọn mã hóa UTF8 và lưu. Chọn tên database trống khác nếu đã có dữ liệu cần giữ.
4. Đăng ký kết nối riêng tới `127.0.0.1`, cổng `5432`, database `NTShoeShop` bằng tài khoản `webbangiay` vừa tạo. Mở **Query Tool** của database đó. Chạy bằng tài khoản này để shop sở hữu các bảng.
5. Chọn **Open File** và mở [webbangiay_pg19.sql](./webbangiay_pg19.sql), sau đó chạy toàn bộ bằng **F5**. Trên database trống, kết quả cuối cùng có **8 sản phẩm** và **88 biến thể**. Nhấn **Refresh** trên **Schemas → public → Tables** để xem 14 bảng.
6. Khi muốn web dùng bản vừa nhập, dừng API, chỉnh `PGPORT=5432` trong `backend/.env` và cập nhật `PGDATABASE`, `PGUSER`, `PGPASSWORD` nếu có thay đổi. Mở lại bằng `npm.cmd --prefix backend run start:local`. Kiểm tra [trạng thái API](http://localhost:5000/) để thấy port 5432.

**Lưu ý về dữ liệu** — File SQL tạo cấu trúc và hàng mẫu. Lần đầu API chạy, tài khoản quản trị web được tạo từ `ADMIN_EMAIL` và `ADMIN_PASSWORD` nếu email chưa tồn tại. File SQL không mang theo tài khoản, mật khẩu, đơn hàng hoặc dữ liệu riêng. Hai cổng lưu dữ liệu độc lập. Nếu đã nhận đơn thật trên cổng 5433, hãy chuyển bằng bản sao lưu đầy đủ của database thay vì dùng file mẫu.

## Kiểm tra nhanh

```sql
SELECT current_database(), current_user, inet_server_port(), version();
SELECT p.name, v.color, v.size, v.stock
FROM products p JOIN product_variants v ON v.product_id = p.id
ORDER BY p.name, v.color, v.size;
```

Khi cập nhật cấu trúc bảng hoặc dữ liệu mẫu, chạy `npm.cmd --prefix backend run export:sql` để tạo lại file SQL từ `backend/config`. Lệnh này không truy cập dữ liệu riêng của shop.
