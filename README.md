# Thiệp Đưa nàng về dinh

Đây là bản phục hồi từ các tệp tĩnh. Tên biến, hàm và chú thích được suy luận từ cách sử dụng. Không có source map hay cấu hình build gốc.

## Chạy trên máy

Trong thư mục chứa README này, chạy `python3 -m http.server 8080 --bind 127.0.0.1` rồi mở [trang thiệp](http://127.0.0.1:8080/). Không cần chạy Bun.

## Chỉnh sửa

- `config/wedding-config.js` chứa dữ liệu hiển thị. Kiểm tra thông tin cá nhân trước khi chia sẻ.
- `index.html` chứa cấu trúc các trang, một số style và script nội tuyến.
- `styles.css` chứa CSS đã định dạng. Giữ nguyên thứ tự rule khi chỉnh sửa.
- `app.js` điều khiển mở thiệp và phát lại.
- `journey.js` điều khiển menu, chuyển trang, thao tác vuốt và hiệu ứng.
- `renderer.js` đưa dữ liệu vào giao diện và xử lý các thao tác với album, lời chúc, RSVP và quà mừng.
- `party-size.js` thêm ô số người nếu biểu mẫu chưa có sẵn.
- `catalogue-autoscroll.js` điều khiển cuộn tự động.

## Giới hạn đã biết

Bản gốc thiếu `assets/moi-duyen-vang.mp3`. HTML đã chứa sẵn ô số người nên hàm attachPartySize thoát sớm. Ô vẫn hiển thị khi chọn không tham dự. Bản này giữ hành vi đó. Chưa kiểm thử gửi dữ liệu tới dịch vụ bên ngoài.
