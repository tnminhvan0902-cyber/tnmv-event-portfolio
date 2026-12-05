# Portfolio frontend

Bản sao độc lập của frontend hiện tại, chuẩn bị để deploy lên Vercel. Source React, scene Three.js, giao diện và dữ liệu portfolio được giữ nguyên. Đây chưa phải bản triển khai các phase thiết kế mới.

Đã bỏ khai báo dev dependency trực tiếp `esbuild ^0.25.0` vì không được source sử dụng và xung đột peer dependency với Vite 8. Dependency bắc cầu cần thiết vẫn do npm quản lý trong lockfile. Không thêm thư viện vào ứng dụng.

## Deploy bằng GitHub và Vercel

1. Đưa project lên GitHub, bao gồm thư mục `frontend` và `frontend/package-lock.json`.
2. Trong Vercel, chọn **Add New → Project**, rồi import repository.
3. Đặt **Root Directory** là `frontend`.
4. Framework: **Vite**; Node.js: **22.x**; Install Command: `npm ci`; Build Command: `npm run build`; Output Directory: `dist`.
5. Chọn **Deploy**.

Nếu chỉ đưa nội dung bên trong `frontend` lên một repository riêng, giữ Root Directory mặc định `.`.

Các lệnh build/install và thư mục output đã có trong `vercel.json`. Tham khảo: [Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite).

## Chạy trên máy

Cần Node.js 22.12 trở lên thuộc nhánh 22.x và npm.

```powershell
cd frontend
npm ci
npm run dev
```

Kiểm tra kỹ thuật:

```powershell
npm run lint
npm test
npm run build
npm run preview
```

## Routing và tài nguyên

- Giữ nguyên hash routing: `/#/experience`, `/#/experience/tba`, `/#/experience/uehg`, `/#/experience/choo`.
- Không cần SPA rewrite cho các URL hash hiện tại. `/experience` không phải route của ứng dụng này.
- Frontend hiện không gọi Gemini hay backend, nên không cần API key hoặc biến môi trường để hiển thị website.
- Chưa có file CV hay ảnh minh chứng được nối vào dữ liệu. Nút chọn ảnh chỉ xem thử trên trình duyệt, không upload/lưu ảnh lên Vercel.
- Form Contact hiện chỉ đổi trạng thái hiển thị, chưa gửi email. Liên kết `mailto:` hoạt động độc lập.
- Đây là bản sao: khi sửa website về sau, cần sửa trong `frontend/src` nếu tiếp tục deploy từ thư mục này.

Build thành công chỉ xác nhận việc đóng gói; giao diện vẫn cần được review riêng trên desktop/mobile.

Đã kiểm tra trên Node 22.23.5: typecheck, 9 test sẵn có và production build đều thành công. Bundle JavaScript chính khoảng 1.25 MB (gzip 338.50 kB); Vite cảnh báo chunk lớn. Chưa nghiệm thu visual/FPS. Báo cáo kiến trúc và kế hoạch phase nằm ở `ARCHITECTURE_REVIEW.md` tại thư mục project gốc.
