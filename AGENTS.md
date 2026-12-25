# AGENTS.md — DailyDevOps

Hướng dẫn luôn bật cho mọi coding agent làm việc trong repo DailyDevOps
(`dailydevops.blog`). Đọc file này và `DESIGN.md` ở root repo trước mọi
thay đổi giao diện hoặc refactor.

## Bối cảnh dự án

- DailyDevOps là blog kỹ thuật về DevOps, CI/CD, Kubernetes, automation và
  vận hành production. Người đọc chính là kỹ sư; ưu tiên đọc nhanh, tra cứu
  nhanh, nội dung đáng tin hơn hiệu ứng trình diễn.
- Site production chạy trên Cloudflare Workers: `devopsdaily-web` phục vụ
  `dailydevops.blog` và `www.dailydevops.blog`, `devopsdaily-api` phục vụ
  `api.dailydevops.blog`.
- Đợt việc hiện tại: refactor và redesign giao diện theo hướng minimalism,
  được mô tả đầy đủ trong `DESIGN.md`.
- Antigravity là coding agent chính của đợt redesign này. Skill của project
  nằm ở `.agents/skills/<tên-skill>/SKILL.md`.

## Skill được phép dùng

Chỉ dùng các skill đã cài trong project khi task khớp:

- `ui-ux-pro-max` — design system, typography, spacing, màu, UX review.
- `workers-best-practices` — viết/review code và cấu hình Cloudflare Workers.
- `web-perf` — audit Core Web Vitals, Lighthouse, LCP/INP/CLS, network chain.
- `wrangler` — cấu hình, preview và deploy Workers bằng Wrangler.
- `codebase-design`, `improve-codebase-architecture` — ranh giới module khi
  refactor.
- `tdd`, `code-review`, `diagnosing-bugs` — test, review diff và debug.

Không tự cài thêm skill, plugin, MCP server hoặc thư viện UI mới. Nếu thấy
thiếu, dừng lại, nêu lý do, chi phí và phương án không cần cài thêm, rồi chờ
chủ repo duyệt. Không chồng nhiều skill design/quy trình lên nhau.

### Skill legacy trong `.agents/skills/` (không kích hoạt)

Các thư mục có sẵn từ trước trong `.agents/skills/` gồm `find-skills`,
`frontend-design`, `impeccable`, `vercel-react-best-practices` và
`web-design-guidelines` là **legacy** (được giữ nguyên, chưa xóa khi chưa
được duyệt) và **không được kích hoạt** trong đợt redesign này. Đặc biệt
không dùng `frontend-design`, `impeccable` hoặc `web-design-guidelines`
chồng lên `ui-ux-pro-max` và `DESIGN.md` (chi tiết xem
`.agents/skills/README.md`).

## Nguyên tắc không được phá

1. **Không đổi URL.** Giữ nguyên slug, route, cấu trúc `/category/...`,
   trang bài viết, search và tag hiện có. Nếu bắt buộc đổi, phải có redirect
   301 và danh sách URL bị ảnh hưởng để chủ repo duyệt trước.
2. **Không làm hỏng SEO.** Giữ canonical, title, meta description, Open
   Graph, structured data, sitemap và robots.txt hiện có, trừ khi task nói rõ
   phải sửa. Chỉ category và bài viết cần index; giữ `Disallow: /tag`.
3. **Không đổi nền tảng trong đợt redesign.** Không migrate framework, API,
   database, hosting, không chuyển từ Wrangler sang `cf`, không nâng cấp
   major version thư viện trong cùng một thay đổi với redesign.
4. **Không deploy production** khi chưa có preview để chủ repo duyệt và chưa
   qua checklist kiểm chứng ở dưới. Không sửa DNS, WAF, cache rule hoặc
   cấu hình Cloudflare ngoài repo nếu chưa được yêu cầu rõ ràng.
5. **Không hy sinh hiệu năng vì giao diện.** Mọi thay đổi phải giữ hoặc cải
   thiện LCP, INP, CLS, dung lượng trang và CPU của Worker. Không thêm
   animation, webfont, thư viện hoặc ảnh nặng chỉ để trang trông “hiện đại”.
6. **Không bịa API, lệnh hay cấu hình.** Đọc `package.json`, file cấu hình
   Wrangler/Worker và code hiện có trước; dùng đúng script và phiên bản repo
   đang dùng. Tài liệu thư viện phải tra cứu khi không chắc.
7. **Không commit secret.** Không đưa token, API key, mật khẩu, file `.env`
   thật hoặc dữ liệu cá nhân vào code, skill, tài liệu hay log.

## Cách làm việc

### 1. Khảo sát trước khi sửa

- Đọc cấu trúc repo, route, component/template, CSS hiện có và cách dữ liệu
  được render (SSR/CSR) trước khi đề xuất.
- Lập baseline: screenshot desktop/mobile của trang chủ, một trang category,
  một bài viết dài, trang search; Lighthouse hoặc Unlighthouse cho các trang
  đó; ghi lại dung lượng trang và lỗi console/network nếu có.
- Trình bày kế hoạch theo bước nhỏ, mỗi bước sửa được và kiểm chứng được độc
  lập. Chờ chủ repo duyệt hướng thiết kế trước khi sửa hàng loạt.

### 2. Refactor theo lát cắt dọc

- Ưu tiên thứ tự: design tokens và layout nền → header/footer → danh sách
  bài viết → trang bài viết → category/search/tag → newsletter và các khối
  phụ.
- Mỗi thay đổi chỉ chạm phạm vi cần thiết. Không format lại toàn repo, không
  đổi tên file/component hàng loạt nếu không phục vụ trực tiếp mục tiêu.
- Tách rõ thay đổi giao diện, thay đổi logic và thay đổi cấu hình thành các
  commit riêng khi có thể.
- Giữ nguyên hành vi hiện có trừ khi `DESIGN.md` hoặc task yêu cầu đổi.
  Đặc biệt không làm search hiện kết quả sai tạm thời, không làm sidebar
  “Đọc nhiều nhất” quay lại render chậm phía client nếu đang SSR.
- Component mới phải dùng design token trong `DESIGN.md`; không hard-code
  màu, khoảng cách, bo góc, shadow tùy tiện trong từng component.

### 3. Hiệu năng và Cloudflare Workers

- Ảnh bìa/hero phải có kích thước hiển thị rõ ràng, `width`/`height` hoặc
  `aspect-ratio`, `srcset`/`sizes` khi phù hợp, định dạng WebP/AVIF và
  lazy-load nếu nằm dưới fold. Không phục vụ ảnh gốc vài MB cho khung hiển
  thị nhỏ; không resize ảnh nặng bằng CPU của Worker trong request.
- Giữ cache headers và hành vi edge cache hiện có; kiểm tra HEAD và GET cho
  cùng một URL không trả `Cache-Control` mâu thuẫn nhau.
- Tránh gọi API qua public edge nếu có thể gọi nội bộ/service binding theo
  kiến trúc hiện có; không thêm vòng gọi mạng không cần thiết trong SSR.
- Không thêm JavaScript phía client cho nội dung tĩnh. Ưu tiên HTML/CSS,
  giảm hydration và thư viện không cần thiết.
- Mục tiêu ngân sách ban đầu, đo trên preview và so với baseline:
  - LCP ≤ 2,5s, INP ≤ 200ms, CLS ≤ 0,1 ở điều kiện đo đã ghi rõ.
  - Không tăng tổng dung lượng trang chủ/bài viết so với baseline nếu chưa
    được duyệt; ảnh hero hiển thị đầu trang nên dưới 200KB ở kích thước
    phục vụ thực tế.
  - Không làm tăng CPU P50 của `devopsdaily-web`; ghi lại số đo trước/sau
    khi có quyền truy cập số liệu.

### 4. SEO và nội dung

- Mỗi trang chỉ có một `h1`; thứ tự heading phản ánh cấu trúc nội dung,
  không chọn heading chỉ vì cỡ chữ.
- Link nội bộ dùng text mô tả rõ; ảnh có `alt` có nghĩa, ảnh trang trí để
  `alt=""`.
- Không ẩn nội dung quan trọng sau tương tác client nếu nội dung đó cần
  index hoặc cần đọc ngay.
- Hai việc SEO đang chờ quyết định của chủ repo, không tự xử lý trong đợt
  redesign nếu chưa được yêu cầu: redirect http → https và chặn crawl
  `/?search=`. Nếu task yêu cầu, xử lý thành thay đổi riêng và kiểm chứng
  bằng curl/robots.txt sau deploy.

## Kiểm chứng bắt buộc

Trước khi báo xong, chạy các kiểm tra repo đang có (đọc `package.json` để
biết lệnh thật) và ghi lại kết quả:

- Build/typecheck/lint/test hiện có của repo.
- Mở preview và kiểm tra tối thiểu: trang chủ, một category, một bài viết
  dài có code block/bảng/ảnh, search có kết quả, search không kết quả, tag,
  newsletter form, trang 404.
- Kiểm tra responsive ở khoảng 360px, 768px, 1280px; không tràn ngang,
  không chữ chồng, menu/search dùng được bằng bàn phím.
- Kiểm tra light mode và dark mode nếu site hỗ trợ; focus state nhìn thấy rõ;
  tôn trọng `prefers-reduced-motion`.
- Chạy Lighthouse/Unlighthouse hoặc `web-perf` cho trang chủ và một bài
  viết; so sánh với baseline, nêu rõ trang nào regress và vì sao.
- Kiểm tra console không có lỗi mới, network không có request 4xx/5xx mới,
  canonical/robots/sitemap không đổi ngoài ý muốn.
- Review diff cuối cùng: không file thừa, không secret, không thay đổi
  ngoài phạm vi, không skill/thư viện mới chưa được duyệt.

Nếu không chạy được một kiểm tra nào, nói rõ kiểm tra nào, lý do và rủi ro
còn lại. Không báo “đã xong” dựa chỉ trên việc code biên dịch được.

## Báo cáo khi kết thúc task

Báo cáo ngắn gọn theo cấu trúc:

1. Đã thay đổi gì, ở file/khu vực nào.
2. Ảnh hưởng tới URL, SEO, hiệu năng và hành vi người dùng.
3. Đã kiểm chứng bằng cách nào, kết quả đo trước/sau nếu có.
4. Việc còn tồn, rủi ro hoặc quyết định cần chủ repo duyệt.
5. Link preview hoặc hướng dẫn mở preview; không tự deploy production.
