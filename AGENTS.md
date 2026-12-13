<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## QUALITY GATES — Bắt buộc trước khi bàn giao bất kỳ feature nào

### Quy trình bắt buộc
1. PLAN trước — viết ra các bước sẽ làm, hỏi xác nhận trước khi code
2. CODE — implement theo plan đã được approve
3. SELF-TEST — tự chạy test trước khi báo xong
4. REPORT — báo cáo kết quả test, không chỉ nói "done"

### Testing không được bỏ qua
- Chạy TOÀN BỘ test suite, không chỉ test liên quan trực tiếp
- Bao gồm: happy path, error handling, edge cases
- Nếu không có test → tự viết test trước khi implement (TDD)
- KHÔNG được báo "tests passed" nếu chưa chạy đủ

### Code quality
- Mỗi function một trách nhiệm duy nhất
- Không để TODO hoặc placeholder trong code bàn giao
- Không hardcode giá trị — dùng constants hoặc config
- Mọi API call phải có error handling
- Contrast màu UI tối thiểu 4.5:1 (WCAG AA)

### Khi gặp lỗi
- Dùng chain-of-thought: giải thích lỗi → nguyên nhân → fix → verify fix
- Không fix symptom, fix root cause
- Sau khi fix, chạy lại TOÀN BỘ test để chắc không break thứ khác

### Báo cáo hoàn thành — bắt buộc ghi rõ
- Đã test những gì
- Kết quả test (pass/fail count)
- Điều gì chưa được test và lý do
- Known issues nếu có
