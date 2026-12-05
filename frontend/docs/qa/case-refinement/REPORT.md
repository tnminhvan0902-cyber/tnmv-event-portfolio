# Home và ba Main Experience — 6/12/2026

## Thay đổi

- Bỏ ba mục Introduction / My approach / In the field ở chân hero. Thay bằng một dòng **Scroll for more / Cuộn để xem thêm**, đặt giữa, có thể bấm để chuyển phần.
- Giảm chiều dài hero từ 310 xuống 220svh trên desktop, từ 280 xuống 215svh trên mobile. Quãng cuộn giữa các phần giảm khoảng 43% / 36%. Chữ và bullet phần kỹ năng vẫn tĩnh.
- Behind the scenes dùng khung sticky dưới navbar và vùng cuộn cho bốn cảnh. Cuộn chuột, trackpad, vuốt và thanh cuộn đều dùng cùng một tiến trình. Không còn phụ thuộc vào việc dừng chính xác tại một tọa độ để khóa document. Khung chỉ rời màn hình ở đầu/cuối; ảnh chuyển trong 850ms. Phím mũi tên, Page Up/Down, Home/End và các nút chọn sự kiện vẫn dùng được.
- Main Experience có nền gần đen, sắc amber chuyển dần sang xanh lạnh theo scroll. Các lớp chỉ cập nhật theo scroll bằng rAF, không có vòng lặp chạy liên tục. Reduced motion giữ một nền tĩnh.
- TBA: tiêu đề trực tiếp, bỏ folder trang trí trùng ở hero, bỏ các tiêu đề/phần kết văn vẻ. Folder hồ sơ tự mở khi đi vào vùng nhìn; bỏ hộp kính bên ngoài, giữ đủ 12 hạng mục Kim Oanh và 10 Gemadept. Vẫn có đóng/mở, Escape và điều hướng tab bằng bàn phím. Phần hồ sơ và quy trình dùng ít khung, chữ gọn hơn.
- UEHG: điều hướng Overview / Team leadership / Featured Projects có trạng thái hiện tại; ảnh nhóm và hai dự án dùng bố cục ảnh trên, nội dung dưới. Tiêu đề không bị thanh điều hướng che trên mobile.
- CHOO: dùng tên chiến dịch và các tiêu đề công việc cụ thể; gọn typography, bỏ các hộp kính ở hero, tăng độ tối sau chữ trên mobile. Giữ toàn bộ journey, ảnh, gallery, credits, số liệu và aftermovie hiện có. Giữ Event Coordinator trong bản VI.
- Cả ba case có liên kết sang case kế tiếp và quay lại Main Experience.

Các file dữ liệu dự án, asset, hai CV PDF, About, BOATS và hai case NBD/HTTYT không thay đổi.

## Video TBA: bị chặn bởi nguồn

Đã kiểm tra trực tiếp [iframe Facebook người dùng cung cấp](https://www.facebook.com/plugins/video.php?height=314&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1622318215487632%2F&show_text=false&width=560&t=0&autoplay=true&mute=1&loop=true) trong Chrome độc lập. Facebook trả **Unavailable** và thông báo không cho nhúng vì video có thể chứa nội dung thuộc bên khác. Không có thẻ video/playback được tạo.

Vì vậy **autoplay/loop nền chưa thực hiện được với URL này**. Hero hiện dùng ảnh có sẵn và đường dẫn xem Reel trên Facebook, không đưa iframe lỗi vào giao diện. Cần file MP4 hoặc URL khác cho phép nhúng để hoàn tất yêu cầu video. Không tải lại hoặc vượt hạn chế nhúng của Facebook.

Đã đối chiếu [tài liệu Embedded Video](https://developers.facebook.com/docs/plugins/embedded-video-player/) và [Player API](https://developers.facebook.com/docs/plugins/embedded-video-player/api). Việc thêm tham số autoplay không bỏ qua hạn chế của nguồn.

## Kiểm tra

- `npm run lint`: đạt.
- `npm test`: **90 đạt**, không fail/skip.
- `npm run build`: đạt. Còn cảnh báo bundle lớn và cấu hình `__dirname` của Vite đã có từ trước.
- 92 bản ghi QA EN/VI tại 1440×900, 768×1024, 390×844; thêm 74 bản ghi kiểm tra bản sửa cuối, bao gồm 1280×578. Không lỗi runtime, không thiếu bản dịch, không tràn ngang.
- Kiểm tra cuộn nhanh vào vùng sticky, vuốt thật bằng chuỗi touch start/move/end, chọn cả bốn cảnh, thoát cảnh cuối, bàn phím, route và Back/Forward.
- Folder tự mở, 12/10 hạng mục, tab bàn phím, Escape, quy trình hồ sơ; nhãn phần hiện tại và focus ở đích điều hướng.
- Reduced motion: bốn dự án theo dòng trang, folder không animation, gradient không đổi theo scroll.
- Đọc lại ảnh chụp desktop/mobile; sửa khoảng dừng UEHG bị CSS cũ ghi đè và tăng độ tối sau chữ trên mobile.
- CV EN/VI giữ nguyên SHA-256 so với main trước thay đổi.

## Ảnh nghiệm thu

- [Home: cue cuộn mới](home-mobile.png)
- [Main Experience: đầu trang](main-top.png)
- [Main Experience: cuối trang](main-bottom.png)
- [Folder tự mở, không hộp kính](folder-mobile-vi.png)
- [UEHG: dự án và điều hướng mobile](uehg-mobile-vi.png)

## Tham khảo

Tham khảo cách tổ chức danh mục, tên dự án và đường dẫn rõ ràng ở [Adham Dannaway](https://www.adhamdannaway.com/portfolio), cùng cách trình bày vai trò/nội dung kinh nghiệm ngắn gọn ở [Brittany Chiang](https://brittanychiang.com/). Áp dụng vào bố cục và nội dung đã có của portfolio; không sao chép thương hiệu hay tài sản của các trang tham khảo.
