# NTShoeShop · 21 use case

Cửa hàng dùng một kho PostgreSQL 19. [Cấu trúc và dữ liệu mẫu](database/webbangiay_pg19.sql) có thể nhập trực tiếp bằng [pgAdmin](database/README.md). Khách có thể chọn hàng trước khi đăng nhập. Đặt và tra cứu đơn yêu cầu tài khoản. Tài khoản quản trị truy cập được các màn hình dưới `/admin`. Xem [hướng dẫn chạy và cấu hình](README.md).

Đã triển khai UC01–UC20 trên ứng dụng cục bộ. UC13 dùng hộp thư thử trên máy khi thiếu SMTP. UC21 có tích hợp VNPAY Sandbox, đã kiểm tra thông báo bằng chữ ký thử cục bộ. Cần cấu hình tài khoản sandbox và địa chỉ nhận IPN để kiểm chứng với cổng bên ngoài. Các thao tác giao hàng và chuyển tiền hoàn do shop thực hiện rồi xác nhận trên hệ thống.

## 12 use case cốt lõi

Khách vãng lai chưa đăng nhập, thành viên đã đăng nhập và quản trị viên phụ trách vận hành. Thành viên cũng dùng được các chức năng xem hàng của khách vãng lai.

| Mã | Tác nhân | Mục tiêu | Màn hình | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| UC01 | Khách vãng lai | Đăng ký tài khoản | `/register` | Email trùng bị từ chối kể cả khác chữ hoa. Đăng ký thông thường chỉ tạo tài khoản khách. |
| UC02 | Thành viên, quản trị viên | Đăng nhập và đăng xuất | `/login` | Đăng nhập đúng vai trò. Đăng xuất xóa phiên trên trình duyệt. Tại `/account/password`, đổi mật khẩu yêu cầu mật khẩu hiện tại và vô hiệu hóa các phiên cũ. Tài khoản khách không gọi được API quản trị. |
| UC03 | Khách vãng lai | Duyệt sản phẩm theo danh mục | `/products` | Trang chủ, danh mục và trang sản phẩm dùng chung nguồn PostgreSQL. Shop ẩn một mẫu thì mẫu đó biến mất ở mọi danh sách bán. |
| UC04 | Khách vãng lai | Tìm đôi giày phù hợp | `/products` | Tìm theo tên, lọc đồng thời khoảng giá và size còn hàng, sắp xếp theo giá. Có nút xóa bộ lọc khi không có kết quả. |
| UC05 | Khách vãng lai | Xem chi tiết và chọn màu, size | `/product/:id` | Ảnh, giá, trạng thái kho thay đổi theo lựa chọn. Chỉ size còn hàng mới chọn được. Phụ kiện không bắt buộc chọn size giày. |
| UC06 | Khách vãng lai, thành viên | Quản lý giỏ hàng | `/cart` | Thêm, tăng giảm, xóa và tải lại vẫn đúng. Hai size khác nhau tách riêng. Không tăng vượt kho. Đăng nhập giữ giỏ vừa chọn và không lộ giỏ của người khác. |
| UC07 | Thành viên | Đặt hàng COD | `/checkout` | Khách nhập người nhận, số điện thoại, địa chỉ và xem tổng tiền. Máy chủ xác minh giá, phí giao, tồn, sau đó lưu đúng một đơn và trả mã. Lỗi thì giữ giỏ. |
| UC08 | Thành viên | Tra cứu lịch sử và theo dõi giao hàng | `/orders` | Lọc theo ngày đặt tại Việt Nam và trạng thái. Tra cứu mã đơn hoặc mã đổi trả. Xem được sản phẩm, size, giá lúc mua và lịch sử trạng thái. Có thể in phiếu hoặc lưu PDF từ chi tiết đơn. Nhập mã của khách khác không xem được. |
| UC09 | Thành viên | Hủy đơn đang chờ xác nhận | `/orders` | Nhập lý do, nhận kết quả và xem đơn đã hủy. Hoàn đúng số lượng cho từng size một lần. Từ chối khi shop đã xác nhận. |
| UC10 | Quản trị viên | Quản lý danh mục và sản phẩm | `/admin/products` | Tạo, sửa, gán danh mục, ảnh và giá. Ẩn mẫu đã có đơn để giữ lịch sử. Kiểm tra dữ liệu cả tại API. |
| UC11 | Quản trị viên | Nhập và điều chỉnh tồn theo màu, size | `/admin/stock` | Mỗi biến thể có mã SKU riêng. Ghi số lượng thay đổi, lý do, thời điểm và người thao tác. Kho không âm. |
| UC12 | Quản trị viên | Xử lý đơn từ tiếp nhận đến giao hàng | `/admin/orders` | Lọc và tìm đơn, xác nhận, giao, ghi mã vận chuyển, hoàn tất hoặc ghi nhận giao thất bại. Trạng thái thu tiền COD được theo dõi riêng. |

## 9 use case mở rộng

| Mã | Tác nhân | Mục tiêu | Màn hình | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| UC13 | Thành viên | Khôi phục mật khẩu | `/forgot` và `/reset` | Gửi liên kết dùng một lần, có hạn sử dụng. Sau khi đổi, liên kết cũ hết hiệu lực. |
| UC14 | Thành viên | Quản lý địa chỉ giao hàng | `/addresses` | Lưu nhiều địa chỉ, chọn mặc định khi đặt hàng. Sửa sổ địa chỉ không đổi thông tin đơn cũ. |
| UC15 | Quản trị viên | Tạo chương trình giảm giá | `/admin/promotions` | Chọn sản phẩm áp dụng, khoảng thời gian, giá trị giảm và giới hạn lượt dùng. Trang khuyến mãi lấy chương trình đang hiệu lực. |
| UC16 | Thành viên | Áp dụng mã giảm giá | `/checkout` | Máy chủ kiểm tra điều kiện, hiển thị số tiền giảm trước khi xác nhận và ghi nhận lượt dùng khi lưu đơn thành công. |
| UC17 | Thành viên | Yêu cầu đổi size hoặc trả hàng | `/orders` | Chọn dòng hàng đã giao, số lượng, lý do và size mong muốn. Theo dõi kết quả bằng mã yêu cầu. |
| UC18 | Quản trị viên | Xử lý đổi trả | `/admin/returns` | Kiểm tra điều kiện, ghi lý do duyệt hoặc từ chối. Chỉ nhập lại hàng sau khi nhận và kiểm tra. Giữ đúng size thay thế khi duyệt đổi. |
| UC19 | Khách hàng, quản trị viên | Gửi và xử lý yêu cầu hỗ trợ | `/contact` và `/admin/tickets` | Khách nhận mã tiếp nhận. Shop xem, phản hồi, đóng yêu cầu và giữ lịch sử. |
| UC20 | Quản trị viên | Xem doanh thu và hàng sắp hết | `/admin` | Chọn khoảng ngày, xem tiền đã thu trừ hoàn tiền, số đơn hoàn tất và tồn theo size. Xuất CSV các khoản thu, hoàn và tổng thực thu trong khoảng ngày. Bấm vào thẻ để xem giao dịch hoặc các đơn đã giao, chọn mã NT để mở đơn nguồn. |
| UC21 | Thành viên, dịch vụ thanh toán | Thanh toán trực tuyến | `/checkout` · Sandbox | Liên kết giao dịch với đơn. Xác thực kết quả tại máy chủ, xử lý thông báo lặp, thất bại và hết hạn. Khi quay lại từ cổng, trang đơn hàng kiểm tra trạng thái từ API tối đa 10 lần trong 30 giây. Chỉ ghi thu khi có IPN hợp lệ. |

## Kịch bản trình diễn

| Đợt | Phạm vi | Kết quả cần trình diễn |
|---|---|---|
| 1A · Nền tảng bán hàng | Kiểm tra lại UC01–02, làm UC10–11 rồi UC03–06 | Shop nhập tồn cho hai size. Khách tìm đúng mẫu, thêm cả hai size và tải lại vẫn đủ hai dòng. |
| 1B · Đơn hàng | UC07–09, UC12 | Khách đặt COD, shop nhìn thấy đơn. Thử cả nhánh giao thành công và nhánh hủy hoàn tồn. Đây là mốc đủ 12 use case. |
| 2 · Chăm sóc khách và vận hành | UC13–14, UC17–20 | Khách tự đổi địa chỉ, gửi yêu cầu đổi size. Shop xử lý, đối chiếu kho và tiền đã thu. |
| 3 · Khuyến mãi và thanh toán | UC15–16, UC21 | Mã giảm chỉ dùng đúng giới hạn. Giao dịch thử nhận hai thông báo vẫn ghi tiền một lần. |

## Đặc tả trọng tâm cho UC07

**Điều kiện đầu vào** là thành viên đã đăng nhập và có ít nhất một biến thể trong giỏ.

1. Khách kiểm tra size, màu, số lượng, thông tin nhận hàng và phí giao.
2. Trình duyệt gửi mã biến thể, số lượng, thông tin giao hàng và một mã chống gửi trùng cho lần đặt này.
3. Máy chủ lấy giá và quy tắc vận chuyển từ dữ liệu shop. Nếu giá thay đổi, trả về tổng mới để khách xác nhận lại.
4. Trong một giao dịch PostgreSQL, máy chủ kiểm tra và trừ tồn khả dụng cho từng biến thể, tạo đơn, các dòng hàng và lịch sử trạng thái đầu tiên. Thiếu một size thì hủy toàn bộ giao dịch.
5. Sau khi lưu thành công, trả mã đơn. Giao diện xóa các dòng đã mua và mở UC08. Nếu mất kết nối sau khi lưu, gửi lại cùng mã chống trùng phải trả về đơn đã tạo.

**Trạng thái đơn hàng**

```mermaid
flowchart LR
  A[Chờ xác nhận] --> B[Đã xác nhận] --> C[Đang giao] --> D[Đã giao]
  A --> E[Đã hủy]
  C --> F[Giao thất bại]
  F --> C
  F --> G[Đã nhận hàng hoàn]
```

Khi hủy ở bước chờ xác nhận, hoàn tồn ngay. Giao thất bại chỉ hoàn tồn khi hàng đã về kho và được kiểm tra. Theo dõi thanh toán tách khỏi giao hàng để phân biệt đơn đã giao, tiền COD đã thu và khoản hoàn.

### Dữ liệu PostgreSQL

| Bảng | Vai trò |
|---|---|
| `categories`, `products` (cột `gallery`) | Danh mục, trạng thái đang bán, ảnh theo màu và thứ tự hiển thị. |
| `product_variants` | Mã SKU duy nhất, sản phẩm, màu, size, giá bán và tồn khả dụng không âm. |
| `inventory_movements` | Lịch sử nhập, trừ, hoàn và điều chỉnh kho, liên kết đơn hoặc tác nhân. |
| `orders`, `order_items` | Chủ đơn, người nhận, tiền hàng, phí giao, trạng thái, mã chống trùng. Lưu tên, màu, size và đơn giá tại thời điểm mua. |
| `order_history`, `payments` | Lịch sử xử lý, người đổi trạng thái, khoản đã thu và hoàn. |
| `addresses`, `returns`, `tickets`, `promotions`, `password_resets` | Sổ địa chỉ, yêu cầu đổi trả từng dòng, hỗ trợ, hạn mức mã, liên kết khôi phục. |

### Kiểm thử trước khi cho khách đặt hàng

- Hai khách cùng mua đôi size 40 cuối cùng. Chỉ một đơn thành công, tồn bằng 0, khách còn lại giữ giỏ.
- Khách nhấn xác nhận hai lần. Shop nhận một mã đơn và một lần trừ tồn.
- Đơn có hai size, một size hết sau khi thêm giỏ. Không tạo đơn dở dang và không trừ size còn lại.
- Khách sửa giá trong trình duyệt. Máy chủ vẫn tính theo giá đang bán và yêu cầu xác nhận khi tổng thay đổi.
- Khách hủy hai lần hoặc hủy cùng lúc shop xác nhận. Chỉ một chuyển trạng thái hợp lệ được ghi và tồn không bị cộng hai lần.
- Shop đổi tên hoặc ẩn sản phẩm. Đơn cũ vẫn hiển thị đúng tên, size và giá đã mua.
- Khách thay mã đơn trên URL hoặc gọi API quản trị. Hệ thống không trả dữ liệu của người khác và không thay đổi kho.
