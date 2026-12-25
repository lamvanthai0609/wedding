# Thiệp Đưa nàng về dinh

Đây là bản phục hồi từ các tệp tĩnh. Tên biến, hàm và chú thích được suy luận từ cách sử dụng. Không có source map hay cấu hình build gốc.

## Chạy trên máy

Trong thư mục chứa README này, chạy `python3 -m http.server 8080 --bind 127.0.0.1` rồi mở [trang thiệp](http://127.0.0.1:8080/). Không cần chạy Bun.

## Chỉnh sửa

- `config/wedding-config.js` chứa dữ liệu hiển thị. Kiểm tra thông tin cá nhân trước khi chia sẻ.
- `index.html` chứa 13 trang thiệp, các hộp thoại và ô chọn số người tham dự.
- `styles.css` và `responsive.css` định dạng giao diện. `responsive.js` chuyển biểu mẫu lời chúc theo hướng màn hình.
- `theme.js` và `theme-green.css` điều khiển màu thiệp và nền tre sen. Bản hiện tại cố định màu xanh lá mạ và ẩn bộ chọn màu.
- `app.js`, `book.js` và `book.css` điều khiển mở, lật và khép thiệp.
- `journey.js` điều khiển menu, chuyển trang, thao tác vuốt và hiệu ứng.
- `renderer.js` đưa dữ liệu vào giao diện và xử lý các thao tác với album, lời chúc, RSVP và quà mừng.
- Mục `loveStory` trong cấu hình chứa các mốc của trang Chuyện chúng mình. Bộ đếm và tệp lịch dùng `sides.groom.startsAt`.
- `catalogue-autoscroll.js` điều khiển cuộn tự động.

## Giới hạn đã biết

- Album khai báo 9 ảnh nhưng thư mục `assets/story/` hiện thiếu `anh-06.webp` đến `anh-09.webp`.
- Trang Quà mừng tham chiếu hai tệp chưa có trong `assets/` là `qr-groom.svg` và `qr-bride.svg`.
- Ô số người vẫn hiển thị khi chọn không tham dự. Chưa kiểm thử gửi dữ liệu tới dịch vụ bên ngoài.
