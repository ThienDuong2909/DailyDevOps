# Skills trong repo `client` (`DailyDevOps`)

Thư mục này chứa cả **9 skill được phép dùng** trong đợt refactor/redesign minimalism theo `AGENTS.md` & `DESIGN.md`, lẫn **5 skill legacy** đã tồn tại sẵn trong repo từ trước (được giữ nguyên, chưa xóa để tránh thay đổi ngoài phạm vi duyệt).

## 9 skill được phép dùng trong đợt redesign

Chỉ kích hoạt các skill dưới đây khi task khớp (không chồng nhiều skill design/quy trình lên nhau):

- `ui-ux-pro-max` — design system, typography, spacing, màu, UX review (bám `DESIGN.md` làm nguồn sự thật).
- `workers-best-practices` — viết/review code và cấu hình Cloudflare Workers.
- `web-perf` — audit Core Web Vitals, Lighthouse, LCP/INP/CLS, network chain.
- `wrangler` — cấu hình, preview và deploy Workers bằng Wrangler.
- `codebase-design` — ranh giới module khi refactor.
- `improve-codebase-architecture` — cấu trúc kiến trúc khi refactor.
- `tdd` — test-driven development và kiểm thử.
- `code-review` — review diff theo chuẩn và spec.
- `diagnosing-bugs` — điều tra và khoanh vùng lỗi/hiệu năng.

## 5 skill legacy (KHÔNG kích hoạt trong đợt redesign này)

Các thư mục sau là **legacy**, được giữ nguyên hiện trạng trên đĩa/repo và **không kích hoạt** trong đợt redesign minimalism này:

- `find-skills`
- `frontend-design`
- `impeccable`
- `vercel-react-best-practices`
- `web-design-guidelines`

**Quy tắc tránh xung đột:**

- Tuyệt đối **không** dùng `frontend-design`, `impeccable` hoặc `web-design-guidelines` chồng lên `ui-ux-pro-max` và `DESIGN.md`.
- `DESIGN.md` ở root repo `client` là nguồn sự thật duy nhất cho hướng thiết kế minimalism.
- Chỉ xóa các thư mục legacy trên khi có yêu cầu duyệt riêng của chủ repo.
