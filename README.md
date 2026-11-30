# Văn thư số thành phố Đà Nẵng

Ứng dụng web và gói chạy Offline trên Windows hỗ trợ soạn thảo, rà soát thể thức văn bản hành chính (**Nghị định 30/2020/NĐ-CP**) và văn bản của Đảng (**Hướng dẫn 05-HD/VPTW**), tối ưu tệp Word (`.docx`), đổi tên hồ sơ hàng loạt và xử lý PDF cục bộ.

## 1. Kiến trúc mã nguồn

Frontend không dùng bundler phức tạp để đảm bảo đóng gói chạy Offline nguyên bản trên Windows qua `cai-dat.html`. Các tệp được nạp theo thứ tự:

1. `index.html` — Khung giao diện chính, biến CSS sáng/tối, cấu hình thể thức nền, xem trước A4 và các hàm lõi (`S`, `C`, `T`, `esc`, `msg`, `nav`, `render`).
2. `patch.js` — Lớp mở rộng lõi: xuất `.docx`/In A4, danh bạ đơn vị phân cấp, quản lý Lịch sử theo thư mục & trạng thái, sao lưu/khôi phục `.json`, Chế độ riêng tư, Thư viện Quy chuẩn (`#tra`) và phân hệ Rà soát Studio (`#ra`).
3. `features.js` — Hồ sơ cá nhân hóa thể thức (`vts-profiles-v1`), tối ưu hóa `.docx`, Trợ lý AI biên tập & tổng hợp theo nguồn tài liệu khép kín (kèm che thông tin định danh), và đánh giá trải nghiệm (`/api/reviews`).
4. `tools.js` — OCR tiếng Việt (Tesseract.js), Đổi tên hàng loạt & đóng gói `.ZIP`, Bộ công cụ PDF v2.0 (chèn vị trí, Ảnh -> PDF, nén tối ưu, mã hóa AES-256, gắn nhận diện DDIF), hộp thoại giới thiệu và menu `Tiện ích & App`.
5. `cai-dat.html` — Trang tải bộ cài đặt Windows Offline (`VanThuSo_DaNang_Setup_Windows.zip`), cài đặt PWA và cấu hình Link/QR góp ý của chủ sở hữu (`/api/feedback-config`).
6. `sw.js` — Service Worker (Network-First cho mã ứng dụng, Stale-While-Revalidate cho thư viện CDN xử lý cục bộ, Cache-First cho `/icons/*`).
7. `build.mjs` — Script đóng dấu hash phiên bản (`?v=...`) vào `index.html`, `version.json` và `sw.js`.

### Backend (hỗ trợ 2 chế độ triển khai song song)
- **Node.js / Express** (`server.js`, `ai-helper.mjs`): chạy trực tiếp tại cổng `3000` (chỉ mở các tài nguyên web công khai trong `PUBLIC_FILES` và `/icons/*`).
- **Cloudflare Pages Functions** (`functions/api/`): `ai/polish.js`, `feedback-config.js`, `reviews.js`, `visits.js` (dùng KV binding `REVIEWS_KV` nếu cấu hình trên Cloudflare).

## 2. Yêu cầu & Biến môi trường

- **Node.js**: `>= 18`
- Tạo tệp `.env` từ `.env.example` (không commit `.env` lên Git):
  - `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GROQ_API_KEY`: khóa API cho Trợ lý AI phía máy chủ (tùy chọn).
  - `OWNER_PASSCODE`: mã xác thực chủ sở hữu để cấu hình Link/QR góp ý tại `/cai-dat.html`.
  - `OWNER_TOKEN_SECRET`: chuỗi bí mật ký token phiên quản trị (tự sinh nếu bỏ trống).

## 3. Lệnh vận hành & kiểm tra

```bash
# Cài đặt thư viện Node.js
npm install

# Đóng dấu hash phiên bản mới vào index.html, version.json, sw.js (bắt buộc sau khi sửa HTML/JS)
npm run build

# Kiểm tra cú pháp toàn bộ tệp JS / ESM
npm run lint

# Khởi chạy máy chủ tại http://0.0.0.0:3000
npm start
```

## 4. Lưu ý khi bàn giao & bảo trì

- **Sau mỗi lần sửa `index.html`, `patch.js`, `features.js`, `tools.js`**, luôn chạy `npm run build` để `version.json` và `sw.js` cập nhật mã phiên bản mới, giúp trình duyệt và bản Desktop tự đồng bộ.
- **Tạo gói cài đặt máy tính Offline**: mở `/cai-dat.html` và bấm tải `VanThuSo_DaNang_Setup_Windows.zip` — tệp ZIP tự động đóng gói phiên bản mới nhất hiện tại cùng các thư viện xử lý cục bộ.
- **Bảo mật dữ liệu**: toàn bộ quá trình đọc/xuất `.docx`, xử lý PDF, OCR và lưu nháp/lịch sử diễn ra trực tiếp trên thiết bị người dùng (`localStorage` / RAM). Không đưa thông tin mật lên các công cụ AI bên ngoài.
