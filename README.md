# NTShoeShop · PostgreSQL 19

## Chạy trên máy Windows đã cấu hình

Cửa hàng kết nối tới database `NTShoeShop` của dịch vụ PostgreSQL 19 trên `127.0.0.1:5432`. Bản cũ `webbangiay` ở cổng 5433 độc lập với database này, không đồng bộ giao dịch. Không cần mở cổng 5433 để chạy web.

Trong PowerShell ở thư mục dự án, kiểm tra kết nối và khởi động API.

```powershell
npm.cmd --prefix backend run db:check
npm.cmd --prefix backend run start:local
```

Trong cửa sổ PowerShell thứ hai ở cùng thư mục, mở giao diện.

```powershell
npm.cmd --prefix bangiay run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

- [Cửa hàng](http://127.0.0.1:5173/) · [Quản trị](http://127.0.0.1:5173/admin) · [Kiểm tra phiên bản và cổng PostgreSQL](http://localhost:5000/)
- [File SQL dùng cho Query Tool](database/webbangiay_pg19.sql) · [Hướng dẫn kết nối pgAdmin và nhập SQL vào cổng 5432](database/README.md)

Thông tin đăng nhập quản trị **website** ban đầu nằm trong `ADMIN_EMAIL` và `ADMIN_PASSWORD` của `backend/.env`. API chỉ tạo tài khoản nếu email chưa tồn tại. Đổi biến môi trường không đổi mật khẩu đã lưu trong database. Tài khoản PostgreSQL của ứng dụng dùng `PGUSER` và `PGPASSWORD`. Không chia sẻ `backend/.env` hay `.local`. Thư mục này chứa dữ liệu riêng và thông tin quản trị cụm cục bộ.

Để dừng web, nhấn Ctrl+C trong hai cửa sổ. Dịch vụ PostgreSQL 19 trên cổng 5432 do Windows quản lý.

## Đổi kết nối PostgreSQL và mật khẩu web

Sau khi nhập SQL vào PostgreSQL của bạn, cập nhật `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` và `PGPASSWORD` trong `backend/.env`. Ví dụ database mới tên `NTShoeShop` trên cổng `5432` cần đúng chữ hoa, chữ thường đã đặt trong pgAdmin. Đặt mật khẩu trong dấu nháy kép nếu có ký tự #. Nếu khai báo `DATABASE_URL`, kiểm tra cả giá trị này.

Chạy `npm.cmd --prefix backend run db:check` để kiểm tra cấu hình trước khi chuyển. Lệnh chỉ đọc, hiển thị tên database, cổng, số bảng, số sản phẩm và đơn hàng. Khi đúng database và đủ 14 bảng, dừng API cũ rồi chạy lại `npm.cmd --prefix backend run start:local`. API đang chạy không tự đọc lại file đã sửa.

Tại [trang đăng nhập](http://127.0.0.1:5173/login), dùng email quản trị web. Để thay mật khẩu, vào **Tài khoản → Đổi mật khẩu**. Mật khẩu mới chỉ lưu dạng băm trong database đang dùng. Đổi mật khẩu sẽ vô hiệu hóa các phiên đăng nhập và liên kết khôi phục cũ của tài khoản. Sau khi chuyển database, cần đăng nhập lại. Việc chuyển giữa hai cổng không đồng bộ đơn hàng hoặc mật khẩu web.

## Cài đặt trên máy mới

Dùng Node.js 22.20 hoặc phiên bản tương thích và một cơ sở dữ liệu PostgreSQL 19 trống. Tài khoản ứng dụng cần quyền tạo bảng trong cơ sở dữ liệu đó. Sao chép `backend/.env.example` thành `backend/.env`, điền các biến PG theo máy mới (thường dùng cổng 5432) hoặc đặt `DATABASE_URL`. Đặt `JWT_SECRET` ngẫu nhiên và cấu hình tài khoản quản trị nếu cần.

```powershell
npm.cmd --prefix backend ci
npm.cmd --prefix bangiay ci
npm.cmd --prefix backend run seed
npm.cmd --prefix backend start
```

Bỏ qua seed nếu đã nhập file SQL qua pgAdmin. Lệnh này tạo bảng và chỉ thêm 8 mẫu khi bảng sản phẩm trống. Tên, giá và mô tả là dữ liệu minh họa. API cũng tự tạo bảng khi khởi động. Dự án không tự nhập dữ liệu từ hệ thống cũ. Chạy giao diện bằng lệnh ở trên. Khi triển khai, cấu hình `VITE_API_URL` trỏ tới địa chỉ API mà trình duyệt khách truy cập được và dùng HTTPS cho cả giao diện lẫn API.

## Chức năng

[Xem các use case, luồng đặt hàng và tiêu chí nghiệm thu](./USE_CASES.md).

### Dùng thử cửa hàng

1. Đăng nhập quản trị và vào [Sản phẩm](http://127.0.0.1:5173/admin/products) để thêm mẫu kèm màu, size, tiền tố SKU và số lượng đầu kỳ. Phụ kiện có size mặc định là Free. Mục **Kho hàng** cho phép thêm màu, đặt giá riêng, điều chỉnh tồn và xem nhật ký. Tám mẫu demo dùng tồn minh họa cho size 36–46. Kiểm kê lại trước khi bán.
2. Mở cửa sổ riêng tư làm khách, chọn size và thêm vào giỏ. Khi thanh toán, đăng ký hoặc đăng nhập để tiếp tục. Máy chủ tính phí giao 30.000 ₫ cho đơn đến 500.000 ₫ và miễn phí cho đơn trên mức đó theo tiền hàng trước giảm. Nếu muốn thử ưu đãi, tạo mã trong **Khuyến mãi** rồi lưu mã ở trang /sale hoặc nhập khi đặt.
3. Theo dõi mã NT trong **Đơn mua**. Khách có thể hủy khi đơn còn chờ xác nhận. Tại **Quản trị → Đơn hàng**, xác nhận đơn, nhập mã vận chuyển, cập nhật giao hàng và xác nhận đã thu COD. Khi giao thất bại, chỉ nhập lại kho khi shop nhận lại hàng.
4. Đơn đã giao và đã thu tiền cho phép khách yêu cầu đổi size cùng màu hoặc trả hàng. Khi duyệt đổi, shop giữ size mới. Khi hoàn tất, shop kiểm tra hàng cũ, thực hiện gửi hàng thay thế hoặc trả tiền bên ngoài rồi ghi nhận trên web. Khoản trả tính theo giá mua sau giảm, không bao gồm phí giao. Tổng quan thống kê khoản đã thu trừ khoản đã hoàn theo ngày Việt Nam.
5. Mục **Liên hệ** nhận yêu cầu và trả mã HT. Khách cần mã và đúng email để xem lịch sử phản hồi của shop.

6. Tại chi tiết đơn, khách và quản trị viên có thể chọn **In phiếu đặt hàng** rồi chọn máy in hoặc lưu PDF. Trong **Tổng quan**, chọn khoảng ngày có giao dịch và nhấn **Xuất doanh thu CSV** để đối chiếu thu, hoàn và tổng thực thu theo đơn.

### Cấu hình thêm trong backend/.env

- `WEB_URL` là địa chỉ giao diện, ví dụ `http://127.0.0.1:5173`. Khi đặt biến này, API giới hạn CORS theo đúng địa chỉ đã chọn. Khởi động lại API sau mỗi lần đổi cấu hình.
- Đặt `SMTP_URL` và `MAIL_FROM` để gửi thư khôi phục mật khẩu. Khi phát triển và chưa cấu hình SMTP, mở tệp mới trong `.local/mail/` để lấy liên kết dùng một lần, hết hạn sau 15 phút. Không công khai thư mục này. Môi trường `NODE_ENV=production` không lưu thư ra đĩa.
- UC21 chỉ dùng [VNPAY Sandbox](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html). Điền `VNP_TMN_CODE`, `VNP_HASH_SECRET` và `VNP_RETURN_URL` trỏ đến trang /orders của giao diện. Đăng ký URL IPN trỏ tới đường dẫn `/api/payments/vnpay/ipn` trên API HTTPS mà cổng có thể truy cập. Địa chỉ localhost chỉ dùng kiểm thử cục bộ. Khi chưa cấu hình đủ, giao diện chỉ hiện COD.
- Trang quay về không tự xác nhận thanh toán. API kiểm tra chữ ký, mã đơn, số tiền và giao dịch. Liên kết trả tiền có hạn 15 phút. Hệ thống kiểm tra mỗi phút và hủy đơn chưa thu sau 20 phút để trả tồn. Cần đối soát với cổng nếu thông báo đến sau khi đơn đã hủy. Chưa kết nối tài khoản thu tiền thật hay tự động chuyển khoản hoàn.

## Kiểm tra

Lệnh test cần quyền tạo schema trong PostgreSQL. Bài kiểm thử tạo một schema riêng tên ngẫu nhiên, chạy API cổng tạm và dọn schema đó sau khi kết thúc. Thư và thông báo thanh toán dùng dữ liệu thử cục bộ.

```powershell
npm.cmd --prefix backend test
npm.cmd --prefix bangiay run lint
npm.cmd --prefix bangiay run build
```
