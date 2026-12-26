# Thiệp Đưa nàng về dinh

Đây là bản phục hồi từ các tệp tĩnh. Tên biến, hàm và chú thích được suy luận từ cách sử dụng. Không có source map hay cấu hình build gốc.

## Chạy trên máy

Trong thư mục chứa README này, chạy `python3 -m http.server 8080 --bind 127.0.0.1` rồi mở [trang thiệp](http://127.0.0.1:8080/). Không cần chạy Bun.

## Dùng Google Sheets trên Vercel

Vẫn dùng một dự án web tĩnh. Google Apps Script xử lý đăng nhập và đọc ghi bảng tính. Khi chưa điền URL trong [config/google.js](config/google.js), website chạy ở chế độ tĩnh như cũ.

1. Nếu đã nhập khách trên máy, vào **Tổng quan → Sao lưu riêng** trước khi bật online. Giữ tệp JSON ngoài thư mục web.
2. Tạo một [Google Sheet riêng tư](https://sheets.new). Vào **Tiện ích mở rộng → Apps Script**, thay nội dung Code.gs bằng [mã trong dự án](google-apps-script/Code.gs) và lưu.
3. Trong **Cài đặt dự án → Thuộc tính tập lệnh (Script Properties)** thêm `ADMIN_PASSWORD` với mật khẩu riêng từ 12 ký tự. Tài khoản là `lamvanthai`. Mật khẩu tĩnh `1` không có quyền truy cập Sheets. Không đặt mật khẩu hoặc mã phiên trong mã web.
4. Trở lại trình chỉnh sửa, chọn hàm `setup`, nhấn **Chạy** rồi cấp quyền. Kiểm tra bốn trang **Config**, **Guests**, **RSVP**, **Wishes**. Giữ nguyên tên và tiêu đề cột. Dùng Admin để sửa dữ liệu, tránh sắp xếp các đoạn JSON trong Config.
5. Chọn **Triển khai → Lần triển khai mới → Ứng dụng web**. Chọn thực thi bằng tài khoản của bạn và cho phép **Bất kỳ ai** truy cập Web App. Giữ bảng tính riêng tư. Nếu tài khoản tổ chức chặn khách ẩn danh, cần dùng tài khoản cho phép truy cập này.
6. Dán URL dạng `https://script.google.com/macros/s/.../exec` vào `window.THIEP_SCRIPT_URL` trong [config/google.js](config/google.js). Đăng thư mục gốc lên Vercel kèm [vercel.json](vercel.json). Không đưa các thư mục khách cũ từng xuất từ ZIP lên web. Khi địa chỉ web là localhost hoặc IP nội bộ, Admin tạo link dạng `/nha-trai/?id=<id>` và `/nha-gai/?id=<id>` để chạy trên Live Server. Trên Vercel, điền tên miền chính thức ở Tổng quan trước khi gửi khách.
7. Mở `/admin`, đăng nhập, chọn **Nhập bản sao / cấu hình** nếu có, kiểm tra địa chỉ website và lịch hai bên rồi **Lưu online**. Trước lần lưu đầu tiên, thiệp online chưa có dữ liệu. Dùng đường dẫn ảnh, mã QR và nhạc đã đăng trên web. Thay tệp nhúng trong bản sao cũ bằng đường dẫn trước khi lưu.
8. Vào **Khách mời**, thêm khách hoặc nhập Excel/CSV. Thêm, sửa, xóa và nhập khách sẽ tự lưu cả cấu hình đang sửa. Chờ thông báo đồng bộ rồi copy link `/nha-trai/<id>` hoặc `/nha-gai/<id>`. Giữ ID khi nhập lại Excel. Khi đổi bên, gửi link mới cho khách.
9. Thử mở link riêng ở cửa sổ ẩn danh, gửi hồi đáp và lời chúc. Trong Admin chọn **Tải lại → Tổng quan** để xem thống kê, xuất Excel hồi đáp và ẩn hoặc hiện lời chúc. Tải lại sẽ hỏi trước khi bỏ thay đổi chưa lưu.

Link chung chỉ xem thiệp và lời chúc. Người giữ link riêng có thể đọc và sửa phản hồi của khách đó. Mỗi khách gửi tối đa 3 lời chúc, thiệp hiển thị tối đa 100 lời chúc công khai gần nhất. Không ghi thông tin bí mật trong cấu hình thiệp hoặc lời chúc. Xóa khách sẽ vô hiệu hóa link riêng, lịch sử phản hồi vẫn còn trong Sheets. Bản sao JSON không chứa RSVP và lời chúc, hãy sao lưu cả bảng tính nếu cần.

Admin online tự kiểm tra lại phiên với Apps Script và mở lại mục đang xem sau F5. Mặc định mã phiên nằm trong sessionStorage của tab. Chọn **Ghi nhớ đăng nhập** trên thiết bị riêng để lưu tên tài khoản và mã phiên trong localStorage cho các tab cùng địa chỉ web. Mã này có thể được đọc bởi JavaScript cùng nguồn. Website không lưu mật khẩu. Phiên kéo dài tối đa 2 giờ kể từ khi đăng nhập, có thể hết sớm. **Đăng xuất** xóa phiên đã lưu. Lưu thay đổi trước khi tải lại trang. Nếu có xung đột khi lưu từ hai máy, tải **Sao lưu riêng** trước khi nạp lại. Khi cập nhật Code.gs, triển khai phiên bản mới trong lần triển khai hiện có để giữ URL.

## Cập nhật website đang dùng Sheets

1. Sao lưu bảng tính hiện tại. Dán [Code.gs](google-apps-script/Code.gs) vào đúng dự án Apps Script gắn với bảng cũ rồi lưu. Giữ nguyên `BOOK_ID`, `ADMIN_PASSWORD` và các ID khách. Nếu đã chạy `setup` thành công ở bản trước, không cần chạy lại.
2. Chạy **installDailyBackup** một lần bằng tài khoản chủ sở hữu, sau khi đã lưu thiệp online. Cấp quyền tạo bảng tính và lịch chạy. Kiểm tra đường dẫn bản sao đầu tiên trong **Execution log** và lịch **backupWedding** trong **Triggers**. Chạy lại hàm cài đặt bằng cùng tài khoản sẽ không nhân đôi lịch.
3. Chọn **Deploy → Manage deployments → Edit → New version → Deploy** cho Web App hiện tại. Giữ nguyên URL kết thúc bằng `/exec`. Nếu đổi URL thì cập nhật `config/google.js`.
4. Đăng lại website trên Vercel kèm các tệp WebP và M4A mới. Kiểm tra link riêng của mỗi bên, thử gửi và sửa RSVP bằng khách thử. Khi chưa triển khai Apps Script mới, Admin vẫn dùng cách lưu toàn bộ của bản cũ.
5. Kiểm tra cấu hình dự phòng trước khi gửi thiệp. Từ Tổng quan, chọn **Xuất cấu hình** rồi cập nhật `config/wedding-config.js` trên hosting khi đổi lịch. Không đưa bản sao khách mời lên hosting.

### Cache, gửi phản hồi và dự phòng

- Apps Script lưu tạm cấu hình tối đa 6 giờ, thông tin từng khách 1 giờ, RSVP và lời chúc 5 phút. Khi Admin ghi dữ liệu, khách phản hồi hoặc có chỉnh sửa ô trực tiếp, phiên bản cache tương ứng được thay đổi. Ưu tiên sửa bằng Admin. Nếu thay dữ liệu bằng công cụ khác, chạy lại `setup` sau khi kiểm tra các tiêu đề và khi không có ai đang ghi.
- Trình duyệt chỉ lưu phần cấu hình công khai cho khách, không lưu tên riêng của khách, RSVP, lời chúc hay thông tin chuyển khoản trong cache này. Link chung dùng bản dưới 5 phút trong khi kiểm tra cập nhật. Link cá nhân luôn xác thực ID và bên mời khi mở.
- Khi dịch vụ lỗi tạm thời, trang thử đọc lại một lần nếu có mạng. Nếu không thành công, khách xem bản dự phòng theo bên mời từ cache dưới 6 giờ hoặc cấu hình đi kèm website. Bản này hiện cảnh báo, ẩn quà mừng, lời chúc và RSVP. Link bị từ chối không chuyển sang bản dự phòng. Trang vẫn cần tải được các tệp trên hosting.
- Thao tác ghi không tự gửi lại. Nếu gửi lỗi, khách có thể kiểm tra nội dung còn trong biểu mẫu rồi gửi lại trước khi tải lại trang. Admin kiểm tra thống kê mỗi 90 giây khi Tổng quan đang hiển thị và không có chỉnh sửa. Khi có xung đột, giữ bản sao riêng trước khi tải lại.

### Sao lưu và khôi phục

Mỗi ngày trong khung 3–4 giờ sáng theo giờ Việt Nam, lịch sao lưu chép bốn tab vào tệp trên Drive của chủ sở hữu. Bảy tệp luân phiên theo thứ trong tuần, liên kết ID nằm ở `BACKUP_0` đến `BACKUP_6` trong Script Properties. Giữ chúng riêng tư và đừng sửa các tab do lịch tạo. Có thể chạy **backupWedding** thủ công để cập nhật bản của ngày hôm đó. Kiểm tra **Executions** nếu lịch gặp lỗi hoặc tài khoản hết dung lượng. Xóa lịch **backupWedding** trong **Triggers** để dừng.

Khi cần khôi phục, ngừng thao tác ghi, tạo bản sao riêng của trạng thái hiện tại rồi sao chép bốn tab từ đúng ngày về bảng gốc. Giữ nguyên tên tab, thứ tự cột và ID. Chạy `setup` để làm mới cache và kiểm tra lại link trước khi sử dụng.

## Tạo link mời theo từng nhà ở chế độ tĩnh

1. Mở [Admin](admin.html), đăng nhập và điền địa chỉ gốc của website ở **Tổng quan**. Nếu thiệp nằm ở `https://example.com/cuoi/`, nhập cả phần `/cuoi/`.
2. Kiểm tra riêng **Nhà trai** và **Nhà gái**. Giờ nhập theo Việt Nam. Đếm ngược, lịch tải xuống và biến `{ngay}` của tin nhắn dùng ngày lễ, kể cả khi buổi tiệc diễn ra vào ngày khác.
3. Vào **Khách mời** để thêm tên, xưng hô, bên mời và lời mời riêng. Có thể nhập CSV UTF-8 hoặc XLSX với dữ liệu trên trang tính đầu, dùng hàng tiêu đề của **Mẫu CSV**. ID trống sẽ tạo khách mới. Khi nhập lại danh sách đã xuất, giữ ID để cập nhật khách cũ.
4. Chọn **Xem** ở dòng khách để kiểm tra thiệp. Lời nhắn trên thiệp ưu tiên nội dung của khách, sau đó đến bên mời rồi đến mẫu chung. Mẫu Zalo hỗ trợ `{khach}`, `{ten}`, `{ben}`, `{ngay}`, `{link}`.
5. **Lưu nháp** trên trình duyệt và tải **Sao lưu riêng** ở Tổng quan để chuyển máy. Không đưa file sao lưu hoặc bảng danh sách khách lên hosting.
6. **Xuất gói web** tạo ZIP cập nhật cho website này. Giải nén vào thư mục gốc của bản web, ghi đè cấu hình và gộp thư mục ảnh tải lên. Thay toàn bộ hai thư mục `nha-trai/`, `nha-gai/` để gỡ các link đã xóa hoặc đổi bên. Đăng lại thư mục website lên hosting tĩnh có hỗ trợ `index.html` trong thư mục con. Không cần quy tắc chuyển hướng.
7. Mở thử đường dẫn đã đăng trước khi dùng **Copy link** hoặc **Copy lời mời**. Trang gốc hiển thị hai nhà. Link `/nha-trai/`, `/nha-gai/` dành cho khách chung của từng bên. Link `/nha-gai/<id>/` hoặc `/nha-trai/<id>/` hiển thị thiệp riêng.

Đăng nhập phía trình duyệt chỉ hạn chế truy cập thông thường. Có thể giữ các tệp `admin*` trên máy quản lý và chỉ đăng phần thiệp công khai. Ai có link khách đều có thể đọc trang đó. Ẩn thông tin bên còn lại trên giao diện không làm dữ liệu trong cấu hình chung trở thành bí mật. Website tĩnh không tự ghi phản hồi của khách lên máy chủ.

## Chỉnh sửa

- `config/wedding-config.js` chứa dữ liệu hiển thị. Kiểm tra thông tin cá nhân trước khi chia sẻ.
- `index.html` chứa 13 trang thiệp, các hộp thoại và ô chọn số người tham dự.
- `styles.css` và `responsive.css` định dạng giao diện. `responsive.js` chuyển biểu mẫu lời chúc theo hướng màn hình.
- `theme.js` và `theme-green.css` điều khiển màu thiệp và nền tre sen. Mặc định là xanh lá mạ, có thể đổi trong Admin.
- `compatibility.js` đo kích thước trang bằng ResizeObserver khi trình duyệt thiếu đơn vị cqw/cqh. Các trình duyệt cũ dùng chuyển cảnh nhẹ và hộp thoại dự phòng. Khi cập nhật hosting, đăng cả tệp này cùng các tệp HTML, CSS và JavaScript mới.
- `app.js`, `book.js` và `book.css` điều khiển mở, lật và khép thiệp.
- `journey.js` điều khiển menu, chuyển trang, thao tác vuốt và hiệu ứng.
- `renderer.js` đưa dữ liệu vào giao diện và xử lý các thao tác với album, lời chúc, RSVP và quà mừng.
- `guest.js` nhận dữ liệu riêng của khách trước khi hiển thị. `config/wedding-runtime.js` xử lý định dạng sau khi nạp cấu hình. Mục `loveStory` chứa các mốc của trang Chuyện chúng mình.
- `catalogue-autoscroll.js` điều khiển cuộn tự động.

## Giới hạn đã biết

- Album khai báo 9 ảnh nhưng thư mục `assets/story/` hiện thiếu `anh-06.webp` đến `anh-09.webp`.
- Trang Quà mừng tham chiếu hai tệp chưa có trong `assets/` là `qr-groom.svg` và `qr-bride.svg`.
- Kiểm tra gửi thật sau khi kết nối Apps Script. Thời gian phản hồi và hạn mức phụ thuộc tài khoản Google.
