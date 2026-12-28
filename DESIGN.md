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
- **Góc vuông, ranh giới rõ (Phase 9).** Mọi thành phần có góc 0. Phần bấm
  được nhận ra nhờ viền mảnh, cạnh dưới 2px, gạch chân, accent, nền hover rất
  nhạt và shadow mờ theo cấp, không nhờ bo góc. Quy tắc viền này nay chỉ còn
  áp cho khu quản trị; mọi trang công khai thay viền bằng nét bút lông, xem §5.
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
  --text-faint: #6f6f69; /* chữ phụ nhỏ nhất, vẫn đạt AA trên --bg */
  --border: #e5e5e0;
  --border-strong: #d4d4ce;
  --accent: #1d4ed8;
  --accent-hover: #1e40af;
  --accent-soft: rgba(29, 78, 216, 0.08); /* nền hover/selected */
  --focus: #1d4ed8;
  --action: #1d4ed8; /* nền nút chính, luôn đi với chữ trắng */
  --action-hover: #1e40af;
  --action-edge: #172f86; /* cạnh dưới nút chính */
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

  /* Góc, cạnh dưới, shadow theo cấp, chuyển động */
  --radius: 0; /* token radius duy nhất, luôn bằng 0 */
  --edge: 2px;
  --shadow-control: 0 4px 14px rgba(28, 28, 26, 0.06);
  --shadow-control-hover: 0 8px 22px rgba(28, 28, 26, 0.09);
  --shadow-primary: 0 6px 16px rgba(29, 78, 216, 0.16);
  --shadow-primary-hover: 0 10px 24px rgba(29, 78, 216, 0.2);
  --shadow-panel: 0 18px 50px rgba(0, 0, 0, 0.14);
  --shadow-field-focus: 0 0 0 3px rgba(29, 78, 216, 0.12);
  --duration-ui: 140ms;
}

/* Class .dark trên <html>, do theme toggle điều khiển */
.dark {
  --bg: #111110;
  --surface: #171716;
  --surface-muted: #1e1e1c;
  --text: #f4f4f0;
  --text-muted: #a8a8a0;
  --text-faint: #8f8f88;
  --border: #2c2c29;
  --border-strong: #45453f;
  --accent: #7aa7ff; /* chữ, viền, gạch chân */
  --accent-hover: #a8c2ff;
  --accent-soft: rgba(122, 167, 255, 0.12);
  --focus: #7aa7ff;
  --action: #2563eb; /* tối hơn accent để chữ trắng đạt AA */
  --action-hover: #1d4ed8;
  --action-edge: #93b4ff;
  --code-bg: #1e1e1c;
  --success: #4ade80;
  --warning: #fbbf24;
  --danger: #f87171;
  --shadow-control: 0 4px 14px rgba(0, 0, 0, 0.28);
  --shadow-control-hover: 0 8px 22px rgba(0, 0, 0, 0.36);
  --shadow-primary: 0 6px 16px rgba(0, 0, 0, 0.32);
  --shadow-primary-hover: 0 10px 24px rgba(0, 0, 0, 0.4);
  --shadow-panel: 0 18px 50px rgba(0, 0, 0, 0.5);
  --shadow-field-focus: 0 0 0 3px rgba(122, 167, 255, 0.2);
}
```

Quy tắc màu:

- Accent chỉ dùng cho link, mục đang active, focus ring, nút chính và điểm
  nhấn rất nhỏ. Không dùng accent làm nền cho cả section lớn.
- Phân tách bằng khoảng trắng và đường viền 1px `--border` trước khi nghĩ
  tới shadow. Shadow chỉ dùng theo ba cấp: `control` (nút phụ, control),
  `primary` (nút chính) và `panel` (menu, dropdown, modal, toast, cookie
  banner). Không tự viết giá trị shadow trong component.
- Không đặt chữ trắng trên `--accent` ở dark mode; nền đi với chữ trắng luôn
  là `--action`.
- Không gradient. Không màu trang trí thứ hai. Màu success/warning/danger
  chỉ cho trạng thái và callout có nghĩa.
- Mọi cặp chữ/nền phải đạt tương phản WCAG AA: chữ thường ≥ 4.5:1, chữ lớn
  và thành phần giao diện ≥ 3:1.

Quy tắc góc vuông:

- Radius của toàn bộ UI là 0: nút, input, chip, tag, badge, card, panel,
  modal, dropdown, toast, avatar, thumbnail, checkbox, radio, switch, thanh
  tiến trình, skeleton, spinner, code block.
- `tailwind.config.js` chỉ còn `rounded` và `rounded-none`, đều bằng 0; các
  class `rounded-md`, `rounded-full`... không còn sinh CSS. Không thêm lại, không
  dùng giá trị tùy ý kiểu `rounded-[12px]`.
- Không che lỗi bằng `* { border-radius: 0 !important }`. Sửa tại token,
  primitive hoặc component.
- Ngoại lệ: nét cong bên trong logo, favicon, icon, ảnh; captcha/iframe của
  bên thứ ba; control native không style được.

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

### Nét bút lông (mọi trang công khai)

Trang công khai và bảng tìm kiếm không có viền, không khung, không bo góc; phần
bấm được là một nét bút lông. Khu quản trị giữ góc vuông. Khi một mục khác của
tài liệu này nói tới viền, cạnh dưới 2px hay shadow, mục đó chỉ mô tả khu quản
trị; trang công khai theo mục này.

- Mọi luật nằm trong `components/ui/brush/brush.css` và chỉ có hiệu lực bên trong
  class `.brush`. Class này vẽ lại chính các primitive `ui-*`, nên component không
  cần biến thể mới. File được nạp ở `app/layout.tsx` vì Next không gắn CSS riêng
  của `not-found.tsx`. `.brush` được gắn ở `app/(main)/layout.tsx`, từng trang đăng
  nhập và đăng ký, `not-found.tsx` và bảng tìm kiếm. Không gắn trong `app/(admin)`.
- Nét là SVG dùng làm `mask`, màu lấy từ biến. Nét phải uốn cong, có đầu bút đậm
  và đuôi xơ; các nét cạnh nhau phải khác dáng hoặc khác cỡ. Không kéo một nét
  thành thanh thẳng đều.
- Không vẽ tay SVG: sửa thông số trong `scripts/brush-art.py` rồi chạy lại. Script
  sinh toàn bộ `strokes.css`, `photo-*.svg`, `tool-*.svg`, `flat-*.svg`,
  `pipeline.svg` và `models.json`.
- Ngoài các `ui-*`, dùng thêm: `brush-rule`, `brush-rule-top` và `hr` cho vạch ngăn;
  `brush-note` cho lời nhắn hoặc khối phụ, tự pha từ màu chữ; `brush-blob` cho ảnh
  đại diện và icon; `brush-photo` cho ảnh bài viết, `brush-photo-cover` cho ảnh bìa.
- `ui-panel`, trích dẫn và khối code là một tấm sơn ghép từ ba mảnh, thân lặp theo
  chiều dọc nên cao bao nhiêu cũng không méo nét.
- Không đặt hai vạch ngăn liền nhau; tiêu đề đã có vạch thì bỏ vạch giữa hai khối.

| Màu nét           | Sáng      | Tối       | Dùng cho                              |
| ----------------- | --------- | --------- | ------------------------------------- |
| `--action`        | `#1d4ed8` | `#2563eb` | Nút chính, mục đang chọn, ô đang nhập |
| `--brush-wash`    | `#a9c0ff` | `#2347a8` | Hover, vệt tô tiêu đề, dòng kẻ ô nhập |
| `--brush-soft`    | `#d3defc` | `#1f3468` | Đăng nhập, hover của nút phụ và icon  |
| `--brush-neutral` | `#e4e5e0` | `#2b2c2a` | Nút phụ, nút icon, nhãn công cụ       |
| `--brush-panel`   | `#e9effe` | `#1a2542` | Tấm sơn: form, bộ lọc, bảng tìm kiếm  |
| `--brush-popover` | `#dae4fd` | `#223155` | Menu nổi, thông báo cookie            |
| `--brush-code`    | `#eeefeb` | `#1f201e` | Khối code                             |
| `--brush-edge`    | không     | `#2f55b8` | Lớp sơn lót ló ra sau ảnh ở nền tối   |

- Hover quét nét từ trái sang phải trong 240ms bằng `clip-path`, không đẩy layout.
- Focus bàn phím: nét mực đậm nhất (`--text`) và chữ đảo màu; tiêu đề và link trong
  dòng chỉ gạch chân mực. Chế độ tương phản cao trả lại outline chuẩn.
- Ảnh bài viết: khung 3:2 nằm trong một vệt to, bốn dáng thay phiên; ảnh bìa đầu
  bài giữ 16:9. Vệt cắt mép ảnh, nên ảnh bìa mới không đặt chữ sát mép.

### Trang chủ

- Thứ tự: hero → bài viết → chuyên mục → đọc nhiều nhất → công cụ → newsletter.
- Hero: `h1` cố định của trang, hai nút, cảnh pipeline và hàng sáu chặng. Mỗi chặng
  ghi tên công cụ bằng chữ và link tới một chuyên mục có thật.
- Bài viết: một bài nổi bật, rồi lưới 3 cột (2 cột tablet, 1 cột mobile), tối
  đa 6 bài có ảnh; các bài tiếp theo chỉ có chữ để giữ link mà không tải thêm ảnh.
- Số liệu (số bài, lượt xem) lấy từ dữ liệu thật, không đặt số minh họa.
- Trang chủ nằm trong chunk riêng (`home-entry.tsx`): JS và CSS nét bút không được
  lọt vào các trang khác.

### Thành phần 3D (three.js)

Chỉ có hai: cảnh pipeline ở hero và biểu tượng của từng ô chuyên mục. Hình do
`scripts/brush-art.py` sinh một lần cho cả SVG tĩnh lẫn three.js; bố cục và góc nhìn
nằm trong `components/blog/home/scene/models.ts`.

- Mỗi khối phải là biểu tượng nhận ra được của một công cụ thật (Git, Docker,
  SonarQube, Argo CD, Kubernetes, Grafana, Ansible), dựng bằng nét cọ đùn dày, có
  màu riêng và có tên bằng chữ. Không dùng khối trừu tượng, không dùng bệ vuông.
- Màu công cụ khai báo trong `scripts/brush-art.py`, chỉ dùng cho hình và vệt của
  sáu chặng. Nút, link và trạng thái đang chọn vẫn chỉ dùng accent.
- Nút hình khối trên header trang chủ bật/tắt chế độ 3D, nhớ trong
  `localStorage.scene3d`. Khi tắt, thẻ `html` có class `no-3d`: trang dùng biểu
  tượng phẳng và không tải three.js.
- Lần vẽ đầu dùng SVG cùng góc nhìn. Trang phải đủ nội dung và đẹp khi không
  có three.js; lỗi WebGL thì giữ nguyên SVG.
- `scene/stage.ts` là file duy nhất import `three` và `models.json`, chỉ được nạp
  bằng `import()`. Tự tải khi người dùng bắt đầu rê chuột, cuộn hoặc bấm phím, và:
  chế độ 3D đang bật, màn hình ≥ 1024px có chuột, không bật giảm chuyển động hay
  tiết kiệm dữ liệu, trang đã tải xong và luồng chính rảnh.
  Trên mobile chỉ tải khi người dùng bấm “Chạy pipeline”.
- Một WebGL context cho cả trang. Không có vòng lặp thường trực: chuyển động
  chạy một lần dưới 5 giây rồi dừng `requestAnimationFrame`.
- Hình 3D luôn `aria-hidden`; mọi thông tin và link có bản HTML đi kèm.
- Thêm cảnh 3D mới phải bỏ một cảnh cũ hoặc được chủ repo duyệt.

### Danh sách bài viết

Mỗi mục gồm, theo thứ tự ưu tiên: category (label nhỏ), tiêu đề, mô tả ngắn
1–2 dòng nếu có, meta (ngày, thời gian đọc). Ảnh thumbnail là tùy chọn;
nếu dùng, tỉ lệ cố định 16:9 hoặc 4:3, góc vuông, không phóng to khi hover
gây nhảy layout.

- Tiêu đề là link chính, vùng bấm đủ lớn; không biến toàn bộ card thành link
  nếu bên trong còn link khác.
- Hover đổi màu và gạch chân tiêu đề; card có khung được tăng viền và thêm
  `--shadow-control`. Không nâng card, không scale ảnh.
- Bài nổi bật đầu trang chủ được nhấn bằng cỡ chữ và khoảng trắng, không
  bằng nền màu lớn hay badge lòe loẹt.

### Trang bài viết

- Mở đầu: category, H1, mô tả ngắn (standfirst) màu muted, meta, ảnh bìa
  nếu có kèm caption/credit.
- Mục lục cho bài dài: danh sách link tĩnh, rõ cấp bậc; trên desktop có thể
  đặt cạnh cột chữ nếu không làm hẹp cột đọc, trên mobile đặt trước nội dung
  và thu gọn được.
- Code block: nền `--code-bg`, viền 1px, góc vuông; header phẳng có đường kẻ
  dưới, nhãn ngôn ngữ bên trái, nút Copy dạng gạch chân bên phải. Không dùng theme syntax màu mè; tối đa
  vài màu trầm và vẫn đọc được ở dark mode.
- Bảng: viền ngang nhẹ, header weight 600, cuộn ngang trên mobile, số căn
  phải khi là số liệu.
- Callout (lưu ý/cảnh báo/kết luận): viền trái 3px theo màu trạng thái,
  nền muted rất nhẹ, tiêu đề ngắn. Không dùng icon lớn trang trí.
- Cuối bài: tag dạng chip vuông, bài liên quan dạng danh sách gọn, newsletter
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

### Nút, link và form

Primitive nằm trong `app/globals.css` (`ui-*`) và `components/ui`. Component
mới dùng lại chúng thay vì tự ghép class.

| Loại                    | Class                                       | Dấu hiệu bấm được                                            | Hover / active                                       |
| ----------------------- | ------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------- |
| Nút chính               | `ui-btn ui-btn-primary`                     | Nền `--action`, chữ trắng, cạnh dưới đậm, `--shadow-primary` | Đậm hơn, nhấc 1px; bấm thì hạ xuống                  |
| Nút phụ                 | `ui-btn ui-btn-secondary`                   | Viền 1px, cạnh dưới 2px, `--shadow-control`                  | Nền `--accent-soft`, cạnh dưới accent, nhấc 1px      |
| Nút chữ                 | `ui-btn ui-btn-ghost`                       | Gạch chân 1px                                                | Gạch chân accent 2px                                 |
| Nút nguy hiểm           | `ui-btn-danger[-outline]`                   | Như nút chính/phụ với màu danger                             | Như nút chính/phụ                                    |
| Nút icon                | `ui-icon-btn[-bordered]`                    | Ô vuông 40px, 44px trên mobile, có `aria-label` và `title`   | Nền `--accent-soft`, cạnh dưới accent                |
| Link                    | `ui-link`, `ui-link-quiet`, `ui-link-title` | Gạch chân mảnh hoặc ẩn tới khi hover                         | Chữ và gạch chân accent                              |
| Input, select           | `ui-field`                                  | Viền 1px, cạnh dưới 2px, cao 44px                            | Viền accent, `--shadow-field-focus`                  |
| Chip, tag               | `ui-chip`                                   | Viền 1px, cạnh dưới 2px                                      | Nền `--accent-soft`; đang chọn: chữ đậm, viền accent |
| Tab, bộ lọc             | `ui-tab`                                    | Chữ, cao 44px                                                | Đang chọn: chữ đậm, gạch dưới accent 2px             |
| Dòng menu               | `ui-item`                                   | Trải hết chiều ngang vùng chứa                               | Nền `--accent-soft`, thanh trái accent               |
| Badge thông tin         | `ui-badge`                                  | Không: chỉ viền mảnh, không shadow, không hover              | Không có                                             |
| Panel, popover          | `ui-panel`, `ui-popover`                    | Panel: hairline. Popover: hairline và `--shadow-panel`       | Không có                                             |
| Checkbox, radio, switch | `ui-check`, `ui-radio`, `ui-switch`         | Ô vuông; radio có ô vuông nhỏ bên trong; thumb vuông         | Nền `--action` khi bật                               |

- Nút cao tối thiểu 44px; biến thể `-sm` cao 40px trên desktop và 44px trên
  mobile. Chỉ một nút chính trong một khối.
- Trạng thái đang chọn luôn có `aria-pressed`, `aria-current`, `aria-checked`
  hoặc `aria-selected`; CSS bám vào chính thuộc tính đó.
- Loading giữ nguyên kích thước và đặt `aria-busy`. Disabled bỏ shadow, bỏ nhấc,
  `cursor: not-allowed`.
- Input có label thật, placeholder không thay label. Lỗi gồm cạnh dưới danger,
  thông báo bằng chữ, `aria-invalid` và `aria-describedby`.
- Focus: outline vuông 2px `--focus`, cách 2px, đặt một lần ở tầng base. Không
  tắt outline trong component.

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
  hover/focus. Thời lượng 120–160ms (`--duration-ui`), easing đơn giản, chỉ
  cho màu, viền, shadow, gạch chân và transform.
- Không parallax, không scroll-triggered reveal cho nội dung chính, không
  animation chạy vô hạn, không hiệu ứng gõ chữ ở hero.
- Tôn trọng `prefers-reduced-motion: reduce`: tắt animation/transition
  không thiết yếu.

## 8. Responsive và accessibility

- Kiểm tra tại 360px, 768px và 1280px. Không tràn ngang ở bất kỳ trang nào,
  kể cả bài có bảng/code dài.
- Vùng bấm tối thiểu 40×40px trên desktop và 44×44px trên mobile cho điều
  hướng, nút, nút icon, tab, chip và phân trang.
- Toàn bộ thao tác chính dùng được bằng bàn phím; thứ tự tab logic; focus
  ring luôn nhìn thấy; có skip link tới nội dung chính nếu header dài.
- Heading đúng thứ bậc, landmark rõ (`header`, `nav`, `main`, `footer`),
  label đầy đủ cho form và nút icon.
- Không truyền đạt thông tin chỉ bằng màu sắc; trạng thái lỗi/thành công
  phải có text.

## 9. Việc không làm

- Không hero toàn màn hình, khẩu hiệu lớn chiếm hết fold đầu tiên.
- Không gradient, glassmorphism, neon, glow, shadow đậm, bo góc.
- Không lưới card dày đặc cho mọi nội dung; không badge/tag màu mè.
- Không carousel, popup newsletter, thanh thông báo cố định che nội dung.
- Không thêm thư viện animation/UI chỉ cho một hiệu ứng nhỏ. three.js chỉ dùng
  trong phạm vi ở mục “Thành phần 3D”.
- Không sao chép nguyên xi nhận diện của một blog/sản phẩm khác; học nguyên
  tắc, không lấy brand.

## 10. Checklist duyệt thiết kế

Trước khi merge một thay đổi giao diện, tự trả lời:

- [ ] Bỏ màu accent đi, trang còn rõ thứ bậc nhờ chữ và khoảng trắng không?
- [ ] Người đọc quét 5 giây có biết trang này về gì và đọc tiếp ở đâu không?
- [ ] Bài viết dài có đọc thoải mái trên mobile, dấu tiếng Việt có rõ không?
- [ ] Code block, bảng, ảnh và callout có tràn hoặc gây nhảy layout không?
- [ ] Light/dark mode, focus bàn phím và reduced motion đã kiểm tra chưa?
- [ ] Phần bấm được có nhận ra khi không hover không? Badge thông tin có bị
      nhầm thành nút không?
- [ ] LCP/INP/CLS và dung lượng trang có giữ hoặc tốt hơn baseline không?
- [ ] Có thành phần nào chỉ để trang trí mà bỏ đi vẫn không mất thông tin
      không? Nếu có, bỏ nó.
