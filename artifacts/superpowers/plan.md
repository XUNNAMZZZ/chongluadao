# Kế Hoạch Đồng Bộ Toàn Bộ Web Theo Design System "Emerald & Lime Neo-Glass" 60fps

## Goal
Đồng bộ toàn diện UI/UX của toàn bộ trang web (`/` Trang chủ, `/advisories` Kiểm chứng nào!, `/family-shield` Lá chắn gia đình, `/threat-map` Bản đồ tấn công mạng, `Navbar`, `Footer`) theo phong cách **Emerald & Lime Neo-Glass**, sửa triệt để lỗi trùng màu chữ ở chế độ Light/Dark và hoạt ảnh cuộn, thay thế sticker chữ cũ bằng hệ thống vật thể 3D (Ổ khóa 3D, Chìa khóa 3D, Terminal, Code Log, link `luadao.org` bôi đỏ) dao động êm ái, và nâng cấp Đèn Edison kéo dây vật lý chân thực.

## Plan Steps
1. **Step 1 — Fix Tailwind v4 `@theme inline`, Unlayered Transition Override & CSS Tokens (`app/globals.css`)**: Bổ sung `@theme inline` để Tailwind v4 sinh toàn bộ semantic utilities (`bg-primary`, `bg-card`, `text-foreground`, v.v.); đưa base transitions vào `@layer base`; định nghĩa `.bg-section-emerald`, `.bg-section-tech`, và `@keyframes bobEquilibrium` 60fps GPU.
2. **Step 2 — Xây dựng Bộ Vật Thể Trang Trí 3D (`components/cyber-floating-props.tsx`)**: Tạo các thành phần 3D bắt mắt (Ổ khóa 3D, Chìa khóa 3D, Biểu tượng Terminal, Đoạn Log mã, Đoạn link `luadao.org` bôi đỏ) với dao động lên xuống mượt mà tại vị trí cân bằng cố định (`z-0`, `pointer-events-none`).
3. **Step 3 — Nâng cấp Đèn Edison & Dây Kéo Vật Lý Tự Nhiên (`components/realistic-edison-bulb.tsx`)**: Thêm chuyển động con lắc tự nhiên, dây bi kim loại giãn dài mượt mà theo thao tác kéo thả từ bất kỳ điểm nào trên dây/quả tạ, lực cản lò xo, hiển thị tiến trình kéo, âm thanh click cơ học và hiệu ứng bung sáng 0.85s + mờ dần 0.5s.
4. **Step 4 — Sửa Hoạt Ảnh Cuộn, Độ Tương Phản Light Mode & Cập Nhật Trang `/advisories` (`components/kiem-chung-interactive.tsx`, `components/advisories-client.tsx`)**: Fix `RevealSection` (`duration-[750ms]`, `threshold: 0.04`), kiểm tra toàn bộ màu chữ nền Light/Dark, gắn các vật thể 3D mới và mũi tên vẽ tay.
5. **Step 5 — Đồng Bộ Toàn Web (`Navbar`, `Footer`, `/`, `/family-shield`, `/threat-map`)**:
   - Fix lỗi tab trắng-trên-trắng ở `/family-shield` và tái thiết kế theo Emerald & Lime Neo-Glass.
   - Đồng bộ Homepage `/`, Rolling Stats, OmniScanner, Threat Map, Navbar, Footer sang nền xen kẽ Emerald (`#1F8A65` / Dark `#091E17`) và Tech White (`#F8FAFC` / Dark `#06120E`) kèm lưới 40px, tiêu đề H2 đổ bóng 3D + highlight `#BEF264`, nút `rounded-full` và các vật thể 3D trôi nổi.
6. **Step 6 — Chạy Quality Gates & Nghiệm Thu**: `npx tsc --noEmit`, `npm run lint`, `scripts/test-full-upgrade.ts`, `scripts/test-endpoints.ts`, `npm run build`, kiểm tra server chạy trên cổng 3000 và xuất `artifacts/superpowers/finish.md`.
