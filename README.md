# Văn thư số thành phố Đà Nẵng

Ứng dụng web và bộ cài đặt Offline trên Windows hỗ trợ soạn thảo, rà soát thể thức văn bản hành chính (**Nghị định 30/2020/NĐ-CP**) và văn bản Đảng (**Hướng dẫn 05-HD/VPTW**), tối ưu tệp Word (`.docx`), đổi tên hồ sơ hàng loạt và xử lý PDF cục bộ trên thiết bị.

---

## 1. Kiến trúc mã nguồn & Vai trò từng tệp

Hệ thống sử dụng kiến trúc **Vanilla JS + HTML5 nguyên bản** (không cần bundler phức tạp), giúp dễ dàng bảo trì, chỉnh sửa trực tiếp và đóng gói chạy Offline 100% trên Windows.

### Giao diện & Xử lý phía trình duyệt (theo thứ tự nạp)
| Tệp | Vai trò chính |
| :--- | :--- |
| `index.html` | Khung giao diện 9 phân hệ, CSS sáng/tối, định nghĩa mẫu văn bản (`BD`, `TYH`), bộ dựng bố cục xem trước A4 (`build()`, `render()`) và bộ xuất `.docx` (`docXml()`, `makeDocx()`). |
| `patch.js` | Lớp mở rộng lõi: đồng bộ đơn vị/phòng ban mặc định (`DEF`), danh bạ phân nhóm 4 cấp, Phiếu trình tự điền, quản lý Lịch sử theo thư mục & trạng thái, sao lưu/khôi phục `.json`/AES-256, Chế độ riêng tư, Thư viện Quy chuẩn (`#tra`) và Rà soát Studio 3 cột (`#ra`). |
| `features.js` | Hồ sơ cá nhân hóa (`vts-profiles-v1`), tối ưu `.docx`, Trợ lý AI biên tập & tổng hợp bám sát nguồn tài liệu (mô hình NotebookLM, tự ẩn PII / hỗ trợ Ollama nội bộ) và Đánh giá (`/api/reviews`). |
| `tools.js` | Nhận dạng chữ OCR tiếng Việt (`Tesseract.js`), Đổi tên hàng loạt xuất `.ZIP`, Bộ công cụ PDF v2.0 cục bộ (Thêm/Chèn vị trí, Ảnh → PDF, Nén thông minh, Đặt mật khẩu AES-256, Gắn nhận diện DDIF, Trích xuất/Tách trang), hộp thoại giới thiệu và menu `⚙ Tiện ích & App`. |
| `huong-dan.html` | Trang **Tài liệu hướng dẫn sử dụng** chuẩn A4 (`Times New Roman` 14pt, Header/Logo chìm DNIC, Footer số trang), hỗ trợ xuất 1 tệp `.pdf` và cập nhật nội dung trực tiếp. |
| `manual-data.js` | Kho dữ liệu mặc định của tài liệu hướng dẫn (`window.VTS_MANUAL_DEFAULT`), tách riêng nội dung để dễ cập nhật khi nâng cấp quy trình. |
| `cai-dat.html` | Trang tải bộ cài đặt Windows (`VanThuSo_DaNang_Setup_Windows.zip` kèm trình cài shortcut Desktop & đồng bộ cập nhật), cài PWA và cấu hình QR Góp ý (`/api/feedback-config`). |
| `privacy.html` | Trang Chính sách quyền riêng tư & nguyên tắc xử lý dữ liệu cục bộ. |
| `sw.js` | Service Worker (Network-First cho mã ứng dụng, Stale-While-Revalidate cho thư viện xử lý cục bộ, Cache-First cho `/icons/*`). |
| `manifest.webmanifest` | Khai báo PWA & Microsoft Store package. |

### Máy chủ, Build & API
| Tệp / Thư mục | Vai trò chính |
| :--- | :--- |
| `server.js` | Máy chủ Node.js/Express (cổng mặc định `3000`), kiểm soát danh sách tài nguyên công khai `PUBLIC_FILES`, bảo mật CSP headers và các endpoint `/api/*`. |
| `ai-helper.mjs` | Xử lý prompt chuẩn NĐ 30/HD 05, che thông tin định danh (CCCD/SĐT/Email/STK/MST) và kết nối nhà cung cấp AI phía máy chủ. |
| `functions/api/` | Các endpoint tương thích Cloudflare Pages Functions (`ai/polish.js`, `feedback-config.js`, `reviews.js`, `visits.js`). |
| `build.mjs` | Script đóng dấu hash phiên bản (`?v=...`) vào `index.html`, cập nhật `version.json` và `CACHE_VER` trong `sw.js`. |
| `icons/` | Toàn bộ icon ứng dụng, logo Thành phố Đà Nẵng (`logo-danang.png`) và logo Trung tâm Đổi mới sáng tạo (`logo-dnic.png`). |

---

## 2. Yêu cầu môi trường & Cấu hình

- **Node.js**: `>= 18`
- Sao chép `.env.example` thành `.env` (không đưa `.env` lên Git), hoặc cấu hình tương ứng trên **Cloudflare Pages (Settings → Environment variables & KV Binding `REVIEWS_KV`)**:
  - `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GROQ_API_KEY`: khóa API cho Trợ lý AI phía máy chủ (tùy chọn).
  - `ADMIN_USERNAME`, `ADMIN_PASSCODE` (hoặc `ADMIN_PASSCODE_HASH`): tài khoản đăng nhập Cổng Quản trị (`/quan-tri.html`).
  - `ADMIN_TOKEN_SECRET`, `OWNER_TOKEN_SECRET`: chuỗi ký token phiên quản trị (tự sinh/lưu KV nếu bỏ trống).
  - `OWNER_PASSCODE`: mã quản trị dự phòng cho Link/QR góp ý trên `/cai-dat.html`.

---

## 3. Lệnh vận hành & Kiểm tra chuẩn

```bash
# 1. Cài đặt gói phụ thuộc Node.js
npm install

# 2. Kiểm tra cú pháp toàn bộ tệp JS/MJS và script nhúng trong HTML
npm run lint

# 3. Đóng dấu phiên bản mới vào index.html, version.json và sw.js (chạy sau mọi chỉnh sửa)
npm run build

# 4. Khởi chạy máy chủ tại http://0.0.0.0:3000
npm start
```

---

## 4. Hướng dẫn nhanh khi chuyển giao & bảo trì

1. **Chỉnh sửa mẫu văn bản & thể thức**:
   - Mẫu nội dung mặc định: sửa tại `BD` và `TYH` trong `index.html`.
   - Bố cục đoạn, khoảng cách `before`/`after` (đơn vị OpenXML twips: `20 twips = 1pt`, cỡ chữ `sz: 28 = 14pt`) và thứ tự thành phần: sửa đồng bộ tại `build()`, `render()` và `docXml()` trong `index.html` (và lớp mở rộng `patch.js` nếu liên quan đến `Phiếu trình` hoặc `Quy chế/Quy định`).
2. **Cập nhật cơ cấu đơn vị / phòng ban mặc định**:
   - Sửa mảng `DEF` và hàm `migrateOrg()` trong `patch.js`.
3. **Cập nhật Tài liệu hướng dẫn sử dụng**:
   - Chỉnh sửa trực tiếp dữ liệu trong `manual-data.js`, hoặc dùng nút **✏ Cập nhật nội dung hướng dẫn** trên `/huong-dan.html` rồi xuất JSON chép vào `manual-data.js`.
4. **Phát hành bản mới cho người dùng cuối**:
   - Luôn chạy `npm run lint && npm run build` trước khi khởi động lại máy chủ hoặc đẩy mã lên hosting.
   - Bản Web tự nhận diện qua `version.json`; bản Windows cài đặt trên máy sẽ tự đồng bộ khi người dùng bấm **⚙ Tiện ích & App → 🔄 Cập nhật phần mềm**; gói `.ZIP` tại `/cai-dat.html` luôn tự đóng gói từ phiên bản mới nhất trên máy chủ.
