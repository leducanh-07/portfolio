# Hướng Dẫn Public Portfolio Lên Internet

## 1. Cập nhật thông tin cá nhân trước khi Public
Mở và thay thế thông tin thật của bạn tại:
- `src/data/profile.ts`: tên, role, email (`lducanh2707@gmail.com`), GitHub, LinkedIn, X/Twitter, Instagram, lịch sử `timeline`, kỹ năng `skills`.
- `src/data/projects.ts`: đường dẫn `liveUrl`, `repoUrl`, số liệu và mô tả dự án thật của bạn.

---

## 2. Kích hoạt gửi email thật cho Form Contact (Miễn phí)
Form Liên hệ (`ContactSection.tsx`) đã sẵn sàng gửi JSON thực tế qua **Web3Forms** hoặc **Formspree** mà không cần tự viết backend:

### Cách A: Web3Forms (nhanh nhất, miễn phí)
1. Vào <https://web3forms.com>, nhập email nhận thư của bạn và lấy **Access Key**.
2. Tạo file `.env.local` (khi test local) hoặc thêm Environment Variable trên Vercel/Cloudflare:
   ```env
   NEXT_PUBLIC_WEB3FORMS_KEY=your_access_key_here
   ```

### Cách B: Formspree
1. Tạo form mới tại <https://formspree.io> và copy Endpoint URL (ví dụ `https://formspree.io/f/xxxxxxx`).
2. Thêm biến môi trường:
   ```env
   NEXT_PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/xxxxxxx
   ```

> **Lưu ý:** Nếu để trống cả 2 biến trên, form vẫn xác thực dữ liệu và hiển thị màn hình "Đã nhận được tin nhắn!" ở chế độ demo.

---

## 3. Đưa code lên GitHub
Mở terminal tại thư mục dự án (`portfolio`) và chạy:
```bash
git init
git add .
git commit -m "feat: portfolio ready for production"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

---

## 4. Chọn nền tảng Public miễn phí

### Phương án 1: Vercel (Khuyên dùng — tối ưu gốc cho Next.js 16)
1. Đăng nhập <https://vercel.com> bằng tài khoản GitHub.
2. Nhấn **Add New Project** → chọn repository `portfolio`.
3. Thêm Environment Variables (nếu dùng):
   - `NEXT_PUBLIC_SITE_URL`: URL thật của bạn (ví dụ `https://ducanh.vercel.app` hoặc tên miền riêng).
   - `NEXT_PUBLIC_WEB3FORMS_KEY` hoặc `NEXT_PUBLIC_FORMSPREE_ENDPOINT`.
4. Nhấn **Deploy**. Mọi lần `git push` sau này sẽ tự động cập nhật site.

### Phương án 2: Cloudflare Pages (Băng thông miễn phí không giới hạn)
Rất phù hợp nếu có nhiều lượt nghe file nhạc MP3 (`public/audio/earrings.mp3`, ~6.1 MB):
1. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Cấu hình Build:
   - **Build command:** `STATIC_EXPORT=true npm run build` (trên Windows PowerShell: `$env:STATIC_EXPORT='true'; npm run build`).
   - **Build output directory:** `out`
3. Thêm Environment Variables: `STATIC_EXPORT=true`, `NEXT_PUBLIC_SITE_URL=...` (và key form nếu có).
4. Nhấn **Save and Deploy**.

### Phương án 3: GitHub Pages
1. Xuất bản tĩnh bằng `STATIC_EXPORT=true npm run build` để sinh thư mục `out/`.
2. Nếu deploy vào domain gốc (`https://<username>.github.io`), upload nội dung `out/` lên nhánh `gh-pages` hoặc GitHub Actions Pages.
3. Nếu deploy dưới sub-path (`https://<username>.github.io/portfolio`), hãy thêm `basePath: '/portfolio'` vào `next.config.ts` và kiểm tra đường dẫn `/audio/earrings.mp3`.
