# Tử Vi AVH (`tuviAVH.pages.dev`)

Ứng dụng web **Tử Vi Đẩu Số Nam Phái + Phi Tinh Tứ Hóa + đối chiếu Bát Tự (Tứ Trụ)** hoàn toàn miễn phí, được thiết kế theo phong cách cổ thư **Ngọc Bích Cổ Thư** (AVH Jade & Giấy dó), sẵn sàng triển khai lên **Cloudflare Pages** tại tên miền `https://tuviavh.pages.dev`.

## Tính năng chính
- **100% miễn phí, không đăng nhập, không paywall**: Mở trọn bộ 13 chương luận giải + Lá số 12 cung tương tác + Biểu đồ vận hạn 10 năm + Bát Tự Dụng Thần + In / xuất PDF + chia sẻ liên kết trực tiếp `/report/<token>`.
- **Động cơ an sao thiên văn tất định**:
  - Đổi Dương–Âm lịch thiên văn (1900–2100), xử lý tháng nhuận, tách rõ **Giờ Tý sớm (0h–1h)** & **Giờ Tý muộn (23h–24h)**, hỗ trợ múi giờ lịch sử miền Nam VN 1960–1975 (`UTC+8`).
  - Đủ 14 Chính tinh (kèm Miếu/Vượng/Đắc/Bình/Hãm), ~95 Phụ tinh, Tuần/Triệt, Vòng Trường Sinh, Đại vận, Lưu niên, Nguyệt hạn và **Phi Tinh Tứ Hóa 3 tầng**.
  - Đối chiếu **Bát Tự (Tứ Trụ)** theo Tiết Khí (Lập Xuân) để xác định Nhật Chủ, Vượng/Nhược, **Dụng Thần / Hỷ Thần / Kỵ Thần**.
  - Tự động nhận diện hơn 20 **Cách cục kinh điển** (Tử Phủ Vũ Tướng, Sát Phá Lang, Cơ Nguyệt Đồng Lương, Cự Nhật, Vô Chính Diệu, Lộc Mã Giao Trì, Phi Tinh Song Kỵ/Song Lộc...).
- **Khảo thời định giờ sinh**: Dành cho người không nhớ chính xác canh giờ sinh.
- **Lá số 4×4 tương tác trực quan**: Chạm vào bất kỳ cung nào để nối đường SVG **Tam phương tứ chính**, tô màu Ngũ hành từng sao và xem chi tiết Đại vận / Lưu niên.
- **Sẵn sàng nâng cấp AI (tùy chọn)**: Hoạt động mượt ngay cả khi chưa gắn API key nhờ Bộ máy Cổ thư tất định; khi thêm API key sẽ kích hoạt **Viết sâu từng chương bằng AI** và **Hỏi đáp Thầy AI AVH** dựa trên Fact Sheet đã kiểm chứng (chống bịa sao).

## Cấu hình API Key AI (Để bật chế độ AI nâng cao)

### 1. Chạy thử trên máy (Local)
Sao chép `.env.example` thành `.env.local` và điền key (khuyến nghị Google Gemini):
```env
GEMINI_API_KEY=AIzaSy...
```
*(Hoặc dùng `OPENAI_API_KEY=...` / `OPENROUTER_API_KEY=...`, tùy chọn ghi đè `AI_MODEL=...`)*

### 2. Gắn API Key trên Cloudflare Pages (`tuviAVH.pages.dev`)
1. Đăng nhập **Cloudflare Dashboard** → **Workers & Pages** → chọn project **`tuviavh`**.
2. Vào **Settings** → **Variables and Secrets** → **Add**.
3. Chọn **Type: Secret (Encrypted)**:
   - **Variable name**: `GEMINI_API_KEY` (hoặc `OPENAI_API_KEY` / `OPENROUTER_API_KEY`)
   - **Value**: Dán API key của bạn.
4. Lưu lại và **Retry deployment** (hoặc deploy bản mới) để Cloudflare Pages Functions (`/api/status`, `/api/interpret`, `/api/ask`) nhận key ngay lập tức.

## Chạy & Triển khai (Windows PowerShell)
```powershell
npm.cmd install
npm.cmd run test       # Kiểm chứng bộ test Tử Vi & Bát Tự
npm.cmd run dev        # Chạy local dev (tự nạp .env.local cho /api/*)
npm.cmd run build      # Build production ra thư mục dist/
```

Deploy trực tiếp lên Cloudflare Pages (`tuviavh.pages.dev`):
```powershell
npx.cmd wrangler pages deploy dist --project-name=tuviavh
```
Hoặc kết nối repository GitHub với Cloudflare Pages:
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Functions directory**: `functions` (tự động nhận diện)
