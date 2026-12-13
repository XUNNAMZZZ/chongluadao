# KẾ HOẠCH NÂNG CẤP TOÀN DIỆN V2: DIGITAL SHIELD — LÁ CHẮN SỐ HÓA

> **Dự án:** Digital Shield — Lá Chắn Số Hóa (Rebrand & UI/UX Reconstruction)  
> **Phiên bản:** 3.5 Cyber Command Center with 3D Interactive Threat Globe  
> **Tiêu chuẩn chất lượng:** Quality Gates (Plan → Approve → Code → Self-test → Report)  

---

## 1. MỤC TIÊU & YÊU CẦU ĐÃ HOÀN THIỆN ĐẦY ĐỦ

### 1.1. Nhận Diện Thương Hiệu & Nội Dung
- **Tên thương hiệu:** Đổi toàn bộ trên web thành `Digital Shield — Lá Chắn Số Hóa` (loại bỏ hoàn toàn tên gọi cũ "Lá Chắn Số").
- **Tiêu đề Hero & Khẩu hiệu:**
  - `"Kiểm trước — Tin sau"` ➔ `"Kiểm chứng để an toàn"`.
  - `"Mắt Thấy! Tin Chưa?"` ➔ `"Kiểm chứng nào!"`.
  - `"Cẩm nang số gia đình"` ➔ `"Giải pháp an toàn cho cả nhà"`.
- **Dải chỉ số tin cậy (Trust Metrics):**
  - `100%` — Ứng dụng công nghệ đối soát tự động.
  - `9 lớp AI` — Kiểm tra qua 9 lớp AI & kho dữ liệu lớn.
  - `1.462+` — Lượt kiểm tra an toàn hôm nay.
  - *(Bỏ hoàn toàn mục 99,86% Đối chiếu dữ liệu NCSC & BCA theo yêu cầu)*.

### 1.2. Thanh Điều Hướng (Navbar) Toàn Màn Hình
- Navbar toàn màn hình (`w-full`) tràn viền, cố định trên cùng, đường viền đáy sắc nét.
- Toàn bộ menu nằm trên **1 dòng duy nhất** (`whitespace-nowrap`), không bao giờ rớt dòng:
  - `Trang chủ` · `Bản đồ lừa đảo 3D` · `Kiểm chứng nào!` · `Giải pháp an toàn cho cả nhà` · `Quản trị viên` · Nút nổi bật `Kiểm tra ngay →`

### 1.3. Bảng Màu Mới (Red-White & Midnight Navy)
- **Chế độ Sáng (Light Mode):** Đỏ rực (`#DC2626` / `#E11D48`) trên nền trắng tinh khiết (`#FFFFFF`), chữ đen tuyền (`#0F172A`), nút tương phản nổi bật.
- **Chế độ Tối (Dark Mode):** Xanh tím than bóng đêm (Midnight Navy `#0A0F1D` / `#0D1527` / `#131D35`) kết hợp chữ trắng tuyền (`#FFFFFF`) và điểm nhấn đỏ san hô (`#EF4444`).

### 1.4. Tái Cấu Trúc Toàn Bộ Bố Cục (Tách biệt khỏi lachansovn.com)
- Chuyển sang bố cục **Trung Tâm Chỉ Huy An Ninh Số (Cyber Command Center)**:
  - Live Threat Intelligence Ticker băng chuyền thời gian thực.
  - Interactive Terminal Scanner với giao diện công nghệ bảo mật cao cấp.
  - Grid tính năng dạng thẻ kiểm soát bảo mật tương phản cao.

### 1.5. Thuật Toán Bóc Tách Tên Miền Thông Minh & Cảnh Báo Cờ Bạc
- **Phát hiện cờ bạc:** Nhận diện và cảnh báo đỏ với các tên miền cờ bạc, tài xỉu, chẵn lẻ MoMo/Zalo (`chanlemomo`, `socdiamomo`, `baucuazalo`, `f88zd12`, `sunwin`, `go88`, `kubet`, `taixiu`, `nohu`, `fb88`, `b52`,...). Cảnh báo rõ hành vi vi phạm pháp luật và nguy cơ bị thao túng kết quả, khóa tiền nạp.
- **Bóc tách sâu tên miền:** Tách subdomain, domain chính, TLD, từ khóa nhạy cảm, Levenshtein brand matching, nhận diện Punycode/homograph/leetspeak.

### 1.6. Hệ Thống Điểm Tin Cậy & Tiêu Chí Thực Tế (Khớp Ảnh Mẫu Bạn Gửi)
- Áp dụng hệ thống tiêu chí cộng/trừ điểm minh bạch:
  - Tên miền cố tình viết nhầm thương hiệu lớn: `-38 điểm`
  - Đuôi tên miền rủi ro, giá rẻ (`.top`, `.xyz`, `.buzz`, `.cfd`): `-30 điểm`
  - Tên miền không tìm thấy bản ghi đăng ký RDAP: `-15 điểm`
  - Tên miền lạ, chưa có trong danh bạ tin cậy: `-8 điểm`
  - Cấu hình DNS tối giản (thiếu SPF/DMARC/MX): `-8 điểm`
  - Bảo mật kết nối hợp lệ (HTTPS): `+10 điểm`
  - Cổng thông tin chính thức (.gov.vn): `+40 điểm`
  - Đạt chứng nhận Tín nhiệm mạng (Tinnhiemmang.vn): `+5 điểm`
  - Điểm cờ bạc online: `-60 điểm`

### 1.7. Cửa Sổ Phân Tích Mô Phỏng MacBook & Thanh Tiến Trình Động
- Khi bấm "Kiểm tra ngay", hiện cửa sổ **MacBook Terminal** với 3 chấm tròn Đỏ - Vàng - Xanh.
- Log tiến trình thời gian thực (`CONNECT :: Gateway`, `PARSE :: Punycode & Typosquatting`, `GAMBLING_HEURISTIC :: Checking betting database`, `AI_INSPECT :: GPT-4o-mini Deep Analysis`,...).
- Thanh % chạy mượt: tăng dần theo thời gian AI xử lý, khi nhận kết quả từ backend sẽ vọt thẳng lên mức ngẫu nhiên `>80%` (VD: `84%`), rồi nhanh chóng cán mốc `100%` và mở kết quả.

### 1.8. Khung Xem Thử Web Trực Tiếp (Live Web Sandbox Stream)
- Tích hợp khung **Live Web Sandbox Browser** cách ly an toàn ngay trong phần kết quả phân tích website, cho phép quan sát giao diện thực tế mà không lo bị kích hoạt mã độc.

### 1.9. Nâng Cấp Threat Map Thành Hình Địa Cầu 3D Xoay 360 Độ (MỚI)
- Sử dụng thư viện `d3-geo` (đã có sẵn trong dự án) với phép chiếu Orthographic 3D Projection:
  - **Quả địa cầu 3D tương tác:** Kéo chuột/cảm ứng để xoay 360 độ tự do theo mọi góc độ (yaw & pitch).
  - **Nút bật/tắt tự động xoay:** Tự quay quanh trục mượt mà ở tốc độ 60 FPS khi không thao tác.
  - **Hiển thị tên các quốc gia & lục địa:** Việt Nam, Trung Quốc, Nga, Campuchia, Singapore, Nhật Bản, Hoa Kỳ,...
  - **Lưới tọa độ 3D (Graticule):** Đường kinh tuyến và vĩ tuyến uốn cong theo bề mặt hình cầu.
  - **Icon Máy chủ phát tán (Màu Đỏ):** Pin phát sáng kèm icon máy chủ tại các nguồn tấn công (Bắc Kinh, Viễn Đông Nga, Phnom Penh, Hồng Kông,...).
  - **Icon Mục tiêu bị tấn công (Màu Xanh / Cyan):** Pin bảo vệ hình lá chắn tại các thành phố trọng điểm của Việt Nam (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ).
  - **Quỹ đạo tên lửa đạn đạo 3D (3D Ballistic Arcs):** Cung vòng cung 3D Great Circle uốn cong trên bề mặt địa cầu với các hạt ánh sáng chuyển động thời gian thực từ máy chủ phát tán tới đích đến Việt Nam.
  - **Bảng thanh trinh sát (Inspector):** Bấm vào điểm tấn công để xem IP máy chủ, ASN, địa chỉ đích đến cụ thể và loại mã độc/chiến dịch lừa đảo.

---

## 2. KẾ HOẠCH TRIỂN KHAI THEO THỨ TỰ TỪNG FILE

1. `app/globals.css`: Thiết lập tokens Đỏ - Trắng & Xanh tím than - Trắng, hiệu ứng 3D Globe và MacBook window.
2. `components/navbar.tsx`: Xây dựng Navbar toàn màn hình (`w-full`), fix rớt dòng 1 hàng chữ, đổi tên `Digital Shield — Lá Chắn Số Hóa`.
3. `lib/domain-analyzer.ts`: Module bóc tách tên miền, nhận diện cờ bạc (`chanlemomo`, `f88zd12`,...), chấm điểm tiêu chí thực tế.
4. `components/macbook-scanner-modal.tsx`: Cửa sổ MacBook với thanh tiến trình % động vọt lên >80% rồi 100% kèm log terminal.
5. `components/web-sandbox-stream.tsx`: Khung sandbox xem trước website cách ly an toàn.
6. `components/scoring-breakdown.tsx`: Danh sách tiêu chí thực tế (+10, -38, -30, -15,...).
7. `components/threat-globe-3d.tsx`: **Quả địa cầu 3D xoay 360 độ** tương tác với các nguồn phát tán, đích đến và quỹ đạo tấn công cong theo hình cầu.
8. `components/threat-map-client.tsx`: Tích hợp Threat Globe 3D vào trang bản đồ mối đe dọa.
9. `components/omni-scanner.tsx`: Kết nối toàn bộ modal MacBook, scoring breakdown, gambling alerts và web sandbox stream.
10. `app/page.tsx`: Tái cấu trúc toàn bộ bố cục trang chủ (slogan mới, stats mới, tách khỏi phong cách lachansovn).
11. `components/footer.tsx`: Cập nhật thương hiệu `Digital Shield — Lá Chắn Số Hóa`, giữ nguyên tác giả Vũ Xuân Nam.
12. `app/advisories/page.tsx`, `app/family-shield/page.tsx`, `app/threat-map/page.tsx`: Đồng bộ rebrand và bảng màu mới.

---

## 3. TIÊU CHÍ KIỂM THỬ BẮT BUỘC (QUALITY GATES)
1. **Gate 1:** `npx tsc --noEmit` đạt 0 lỗi.
2. **Gate 2:** `npm run lint` đạt 0 lỗi, 0 cảnh báo.
3. **Gate 3:** `npx tsx scripts/verify-system.ts` đạt 10/10 PASS.
4. **Gate 4:** `npm run build` biên dịch thành công 30/30 routes.
5. **Gate 5:** Khởi chạy `npm run dev` và test tương tác:
   - Xoay địa cầu 3D 360 độ bằng chuột.
   - Nhập domain cờ bạc `chanlemomo.com`, `f88zd12.cc` kiểm tra cảnh báo và bảng tiêu chí trừ điểm.
   - Kiểm tra thanh loading modal MacBook nhảy từ từ rồi vọt >80% đến 100%.
   - Kiểm tra khung xem thử web live sandbox.
