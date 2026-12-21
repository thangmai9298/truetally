# TrueTally Trend Discovery & Media Provenance Workflow

Quy trình phát hiện chủ đề so sánh và thu thập tư liệu hình ảnh hợp pháp cho **TrueTally**:

1. **Trend & Pain-Point Research:**
   - Dùng `sansan0/TrendRadar` theo dõi RSS/chủ đề công nghệ, bảo mật và thiết bị văn phòng đang tăng lượt thảo luận.
   - Dùng `apify/crawlee` thu thập câu hỏi thường gặp từ các diễn đàn cộng đồng (không sao chép bài viết gốc — chỉ tổng hợp góc so sánh, tiêu chí chấm `TallyScore`, và FAQ thực tế).
2. **Sourcing ảnh hợp pháp:**
   - Chạy `node scripts/fetch-wikimedia-specs.mjs --query "ergonomic office chair"` để lấy ảnh/sơ đồ CC/Public Domain từ Wikimedia Commons.
   - Kiểm tra license từng file và ghi provenance đầy đủ vào `content/media-provenance.json`.
   - Chạy `npm run media:commons` để xác thực sổ cái ảnh nội bộ trước khi build.
