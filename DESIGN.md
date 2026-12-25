# DESIGN.md — DailyDevOps Minimalism

Hệ thiết kế cho đợt refactor/redesign `dailydevops.blog`. Mọi thay đổi giao
diện phải bám file này. Nếu một đề xuất đẹp nhưng phá các nguyên tắc dưới
đây, nguyên tắc thắng.

## 1. Định hướng

DailyDevOps là blog kỹ thuật cho kỹ sư DevOps. Minimalism ở đây không phải
là trống rỗng hay lạnh lẽo, mà là:

- **Nội dung là nhân vật chính.** Typography, khoảng trắng và thứ bậc thông
  tin tạo cảm giác chuyên nghiệp; không dùng gradient, glassmorphism, blob,
  shadow nặng hay animation phô diễn.
- **Đọc như tài liệu kỹ thuật tốt.** Quét nhanh được tiêu đề, mục lục, code,
  bảng, cảnh báo và kết luận. Trang bài viết phải dễ đọc liên tục 10–20 phút.
- **Ít màu, dùng có kỷ luật.** Nền trung tính, chữ gần đen/trắng, một màu
  accent duy nhất cho link, trạng thái active và điểm nhấn nhỏ.
- **Nhanh là một phần của thiết kế.** Không webfont nặng, không thư viện UI
  lớn, không ảnh trang trí vài MB, không JavaScript cho việc CSS làm được.
- **Tiếng Việt phải đẹp.** Font và line-height phải hiển thị tốt dấu tiếng
  Việt; không để dấu bị cắt, không dùng letter-spacing âm quá mức cho tiêu đề
  tiếng Việt.

Từ khóa cảm giác: _tĩnh, rõ, chính xác, đáng tin, giống một cuốn sổ tay kỹ
thuật được biên tập kỹ_. Tránh cảm giác: landing page SaaS, dashboard quản
trị, trang tin tức dày đặc, blog cá nhân màu mè.

## 2. Design tokens

Dùng CSS custom properties làm nguồn sự thật duy nhất. Tên token có thể map
sang hệ thống hiện có của repo, nhưng giá trị phải giữ đúng tinh thần dưới
đây và không hard-code rải rác trong component.

```css
:root {
  /* Màu — light */
  --bg: #fbfbfa;
  --surface: #ffffff;
  --surface-muted: #f4f4f2;
  --text: #1c1c1a;
  --text-muted: #5f5f5a;
  --text-faint: #8a8a84;
  --border: #e5e5e0;
  --border-strong: #d4d4ce;
  --accent: #1d4ed8;
  --accent-hover: #1e40af;
  --accent-soft: #eff4ff;
  --code-bg: #f4f4f2;
  --success: #15803d;
  --warning: #b45309;
  --danger: #b91c1c;

  /* Chữ */
  --font-sans:
    system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial,
    sans-serif;
  --font-mono:
    ui-monospace, "SF Mono", "Cascadia Code", Consolas, "Liberation Mono",
    monospace;

  /* Khoảng cách — thang 4/8px */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;
  --space-9: 96px;

  /* Khung nội dung */
  --width-page: 1120px;
  --width-article: 720px;
  --width-wide: 880px; /* bảng, ảnh, code cần rộng hơn cột chữ */
  --gutter: 20px;

  /* Bo góc và viền */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #111110;
    --surface: #171716;
    --surface-muted: #1e1e1c;
    --text: #ececea;
    --text-muted: #a8a8a2;
    --text-faint: #7c7c76;
    --border: #2a2a27;
    --border-strong: #3a3a36;
    --accent: #7aa7ff;
    --accent-hover: #a8c2ff;
    --accent-soft: #1a2438;
    --code-bg: #1e1e1c;
    --success: #4ade80;
    --warning: #fbbf24;
    --danger: #f87171;
  }
}
```

Quy tắc màu:

- Accent chỉ dùng cho link, mục đang active, focus ring, nút chính và điểm
  nhấn rất nhỏ. Không dùng accent làm nền cho cả section lớn.
- Phân tách bằng khoảng trắng và đường viền 1px `--border` trước khi nghĩ
  tới shadow. Shadow, nếu có, chỉ cho phần tử nổi thật sự như menu/dropdown
  và phải rất nhẹ.
- Không gradient. Không màu trang trí thứ hai. Màu success/warning/danger
  chỉ cho trạng thái và callout có nghĩa.
- Mọi cặp chữ/nền phải đạt tương phản WCAG AA: chữ thường ≥ 4.5:1, chữ lớn
  và thành phần giao diện ≥ 3:1.

## 3. Typography

Ưu tiên font hệ thống để nhanh và hiển thị dấu tiếng Việt ổn định. Chỉ thêm
webfont khi có lý do thương hiệu rõ ràng, self-host, subset tiếng Việt,
`font-display: swap` và đo lại LCP/CLS.

| Vai trò        | Cỡ chữ                           | Line-height | Weight  | Ghi chú                                   |
| -------------- | -------------------------------- | ----------- | ------- | ----------------------------------------- |
| H1 trang chủ   | clamp(2rem, 5vw, 3rem)           | 1.15        | 700     | Ngắn, không khẩu hiệu dài                 |
| H1 bài viết    | clamp(1.875rem, 4.5vw, 2.625rem) | 1.2         | 700     | Tối đa khoảng 3 dòng desktop              |
| H2             | 1.5rem                           | 1.3         | 650–700 | Margin trên lớn hơn margin dưới           |
| H3             | 1.25rem                          | 1.35        | 650     |                                           |
| H4             | 1.0625rem                        | 1.4         | 650     |                                           |
| Body bài viết  | 1.0625rem–1.125rem               | 1.75        | 400     | Cột tối đa 720px                          |
| Body giao diện | 1rem                             | 1.6         | 400     |                                           |
| Meta/caption   | 0.875rem                         | 1.5         | 400–500 | Màu `--text-muted`                        |
| Label/eyebrow  | 0.75rem                          | 1.4         | 600     | Uppercase, letter-spacing 0.06em, dùng ít |
| Code inline    | 0.925em                          | —           | 400     | Font mono, nền `--code-bg`                |
| Code block     | 0.875rem–0.9375rem               | 1.65        | 400     | Cuộn ngang, không bẻ dòng lệnh            |

- Không căn đều hai bên (justify) cho bài viết; căn trái, ragged right.
- Đoạn văn cách nhau bằng margin, không thụt đầu dòng.
- Link trong bài: màu accent, gạch chân offset rõ ràng; hover đậm hơn,
  không chỉ đổi màu. Link đã thăm có thể giữ nguyên để tránh nhiễu thị giác.
- Số liệu, ngày tháng, thời gian đọc dùng tabular numbers nếu font hỗ trợ.

## 4. Layout

- Khung trang tối đa `1120px`, gutter `20px` mobile và `32px` từ tablet trở
  lên. Nội dung không chạm mép màn hình.
- Trang bài viết: một cột chữ `720px` căn giữa. Ảnh, bảng, code block dài
  có thể mở rộng tới `880px` nhưng không vượt khung trang.
- Trang chủ/category: danh sách bài là trục chính. Sidebar chỉ giữ nếu nó
  giúp điều hướng thật; trên mobile sidebar xếp xuống dưới nội dung chính,
  không chen trước danh sách bài.
- Khoảng trắng dọc theo thang token. Section lớn cách nhau 64–96px desktop,
  48px mobile. Không nén mọi thứ vào card.
- Ưu tiên danh sách có đường kẻ phân tách hơn lưới card dày đặc. Card chỉ
  dùng khi nội dung thật sự là một đơn vị độc lập cần đóng khung.
- Header gọn: logo/tên site, điều hướng chính, search. Header không cao quá
  64px desktop, không chứa banner quảng cáo hay nhiều nút kêu gọi.
- Footer tối giản: mô tả một dòng, link category chính, RSS/liên hệ nếu có,
  copyright. Không lặp lại toàn bộ sitemap.

## 5. Thành phần

### Danh sách bài viết

Mỗi mục gồm, theo thứ tự ưu tiên: category (label nhỏ), tiêu đề, mô tả ngắn
1–2 dòng nếu có, meta (ngày, thời gian đọc). Ảnh thumbnail là tùy chọn;
nếu dùng, tỉ lệ cố định 16:9 hoặc 4:3, bo góc `--radius-md`, không phóng
to khi hover gây nhảy layout.

- Tiêu đề là link chính, vùng bấm đủ lớn; không biến toàn bộ card thành link
  nếu bên trong còn link khác.
- Hover chỉ đổi màu tiêu đề hoặc hiện gạch chân; không nâng card, không đổ
  bóng mạnh, không scale ảnh.
- Bài nổi bật đầu trang chủ được nhấn bằng cỡ chữ và khoảng trắng, không
  bằng nền màu lớn hay badge lòe loẹt.

### Trang bài viết

- Mở đầu: category, H1, mô tả ngắn (standfirst) màu muted, meta, ảnh bìa
  nếu có kèm caption/credit.
- Mục lục cho bài dài: danh sách link tĩnh, rõ cấp bậc; trên desktop có thể
  đặt cạnh cột chữ nếu không làm hẹp cột đọc, trên mobile đặt trước nội dung
  và thu gọn được.
- Code block: nền `--code-bg`, viền 1px, bo góc `--radius-md`, nút copy
  nhỏ ở góc, nhãn ngôn ngữ nếu có. Không dùng theme syntax màu mè; tối đa
  vài màu trầm và vẫn đọc được ở dark mode.
- Bảng: viền ngang nhẹ, header weight 600, cuộn ngang trên mobile, số căn
  phải khi là số liệu.
- Callout (lưu ý/cảnh báo/kết luận): viền trái 3px theo màu trạng thái,
  nền muted rất nhẹ, tiêu đề ngắn. Không dùng icon lớn trang trí.
- Cuối bài: tag dạng text link, bài liên quan dạng danh sách gọn, newsletter
  chỉ một khối duy nhất.

### Search

- Ô search rõ ràng, có label cho screen reader, focus ring accent 2px.
- Trạng thái đang tải, không có kết quả và có kết quả phải phân biệt rõ;
  tuyệt đối không hiện “0 bài viết” tạm thời khi dữ liệu chưa tải xong.
- Kết quả dùng cùng mẫu danh sách bài viết; từ khóa được nhấn nhẹ, không
  bôi vàng toàn bộ.

### Newsletter

- Một khối yên tĩnh cuối trang chủ/cuối bài: tiêu đề một dòng, mô tả một
  câu, một ô email và một nút. Không popup, không đếm ngược, không hứa hẹn
  quá mức.
- Trạng thái thành công/lỗi hiện ngay tại form, đọc được bằng screen reader
  (`aria-live`).

### Nút và form

- Nút chính: nền accent, chữ trắng, bo góc `--radius-sm`, cao tối thiểu
  40px. Nút phụ: nền trong suốt/`--surface`, viền `--border-strong`.
- Chỉ một nút chính trong một khối. Không dùng nút dạng pill cho mọi thứ;
  pill chỉ dành cho tag/filter thật sự.
- Input cao tối thiểu 40px, viền rõ, placeholder không thay label.

## 6. Hình ảnh và icon

- Ảnh bìa phục vụ đúng kích thước hiển thị bằng `srcset`/`sizes`, định dạng
  WebP/AVIF, có `width`/`height` hoặc `aspect-ratio` để không gây CLS.
  Ảnh đầu trang không lazy-load nếu là LCP; ảnh dưới fold lazy-load.
- Không dùng ảnh stock trang trí không liên quan nội dung kỹ thuật. Sơ đồ,
  screenshot terminal/dashboard phải đọc được ở kích thước hiển thị; nếu
  chữ trong ảnh quá nhỏ, thay bằng bảng/code/text.
- Icon: một bộ icon đường nét nhất quán, cỡ 16–20px, stroke mảnh. Không
  dùng emoji làm icon giao diện. Icon trang trí phải `aria-hidden`.

## 7. Chuyển động

- Chuyển động chỉ để giải thích thay đổi trạng thái: mở menu, mở mục lục,
  hover/focus. Thời lượng 120–200ms, easing đơn giản.
- Không parallax, không scroll-triggered reveal cho nội dung chính, không
  animation chạy vô hạn, không hiệu ứng gõ chữ ở hero.
- Tôn trọng `prefers-reduced-motion: reduce`: tắt animation/transition
  không thiết yếu.

## 8. Responsive và accessibility

- Kiểm tra tại 360px, 768px và 1280px. Không tràn ngang ở bất kỳ trang nào,
  kể cả bài có bảng/code dài.
- Vùng bấm tối thiểu khoảng 40×40px cho điều hướng và nút chính.
- Toàn bộ thao tác chính dùng được bằng bàn phím; thứ tự tab logic; focus
  ring luôn nhìn thấy; có skip link tới nội dung chính nếu header dài.
- Heading đúng thứ bậc, landmark rõ (`header`, `nav`, `main`, `footer`),
  label đầy đủ cho form và nút icon.
- Không truyền đạt thông tin chỉ bằng màu sắc; trạng thái lỗi/thành công
  phải có text.

## 9. Việc không làm

- Không hero toàn màn hình, khẩu hiệu lớn chiếm hết fold đầu tiên.
- Không gradient, glassmorphism, neon, shadow nhiều lớp, bo góc quá lớn.
- Không lưới card dày đặc cho mọi nội dung; không badge/tag màu mè.
- Không carousel, popup newsletter, thanh thông báo cố định che nội dung.
- Không thêm thư viện animation/UI chỉ cho một hiệu ứng nhỏ.
- Không sao chép nguyên xi nhận diện của một blog/sản phẩm khác; học nguyên
  tắc, không lấy brand.

## 10. Checklist duyệt thiết kế

Trước khi merge một thay đổi giao diện, tự trả lời:

- [ ] Bỏ màu accent đi, trang còn rõ thứ bậc nhờ chữ và khoảng trắng không?
- [ ] Người đọc quét 5 giây có biết trang này về gì và đọc tiếp ở đâu không?
- [ ] Bài viết dài có đọc thoải mái trên mobile, dấu tiếng Việt có rõ không?
- [ ] Code block, bảng, ảnh và callout có tràn hoặc gây nhảy layout không?
- [ ] Light/dark mode, focus bàn phím và reduced motion đã kiểm tra chưa?
- [ ] LCP/INP/CLS và dung lượng trang có giữ hoặc tốt hơn baseline không?
- [ ] Có thành phần nào chỉ để trang trí mà bỏ đi vẫn không mất thông tin
      không? Nếu có, bỏ nó.
