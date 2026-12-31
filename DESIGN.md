# DESIGN.md — DailyDevOps

Nguồn sự thật duy nhất về giao diện `dailydevops.blog`. Người hoặc AI thêm trang,
thêm tính năng hay sửa giao diện đều theo file này. Đề xuất đẹp nhưng trái quy tắc
ở đây thì quy tắc thắng; muốn đổi quy tắc phải được chủ repo duyệt và sửa file này
trong cùng thay đổi.

| Cần gì                                   | Mở file                                                  |
| ---------------------------------------- | -------------------------------------------------------- |
| Quy tắc chung, màu, chữ, bố cục          | File này                                                 |
| Đoạn mã nút, form, menu, danh sách       | [`docs/design/components.md`](docs/design/components.md) |
| Khung trang mới và các bước đăng ký URL  | [`docs/design/pages.md`](docs/design/pages.md)           |
| Nét vẽ, khung ảnh, biểu tượng, cách sinh | [`docs/design/assets.md`](docs/design/assets.md)         |

## 1. Nhìn trước khi làm

Mở các ảnh sau để thấy phong cách trước khi viết dòng mã đầu tiên:

- [Trang chủ](docs/design/images/page-home.webp),
  [danh sách bài](docs/design/images/page-home-posts.webp),
  [nền tối](docs/design/images/page-home-dark.webp)
- [Bài viết](docs/design/images/page-article.webp),
  [thân bài](docs/design/images/page-article-body.webp),
  [thân bài nền tối](docs/design/images/page-article-dark.webp)
- [Bảng tìm kiếm](docs/design/images/page-palette.webp),
  [mobile](docs/design/images/mobile.webp)
- [Thành phần](docs/design/images/components-1-light.webp),
  [nét vẽ](docs/design/images/assets-strokes-light.webp)

Site có hai ngôn ngữ hình ảnh, không trộn vào nhau:

| Khu vực                                        | Phong cách                            | Nhận biết trong code                |
| ---------------------------------------------- | ------------------------------------- | ----------------------------------- |
| Trang công khai, đăng nhập, 404, bảng tìm kiếm | Vệt bút lông: không viền, không khung | Có phần tử cha mang class `brush`   |
| Khu quản trị `app/(admin)`                     | Góc vuông, viền mảnh (mục 10)         | Không có class `brush` ở bất kỳ đâu |

### Luật nhanh

1. Dùng lại class `ui-*`, `brush-*` và component có sẵn. Trong `.brush` chúng tự
   thành nét bút. Không tạo kiểu nút, thẻ hay ô nhập mới.
2. Trên trang công khai không dùng `border`, `rounded-*`, `shadow-*`, gradient hay
   nền màu hình chữ nhật. Phân tách bằng khoảng trắng, rồi mới tới `brush-rule`.
3. Màu chỉ lấy từ token. Không viết mã hex trong component.
4. Một khối chỉ có một nút chính. Một trang chỉ có một `h1`.
5. Trạng thái đặt bằng thuộc tính ARIA; CSS bám vào chính thuộc tính đó.
6. Chữ có đủ bản `vi` và `en`. Link nội bộ đi qua `withLocale()`.
7. Không thêm webfont, thư viện UI, thư viện animation hay bộ icon khác.
8. Kiểm tra ở 360, 768, 1280px, nền sáng và tối, dùng bàn phím, rồi mới báo xong.

## 2. Tinh thần

Blog kỹ thuật cho kỹ sư DevOps, đọc như một cuốn sổ tay được biên tập kỹ và ghi chú
bằng bút lông.

- **Nội dung là nhân vật chính.** Cỡ chữ, khoảng trắng và thứ bậc làm phần lớn công
  việc. Nét bút đánh dấu chỗ bấm được và chỗ cần chú ý, không trang trí.
- **Một màu nhấn.** Xanh `#1d4ed8`. Màu riêng của từng công cụ chỉ nằm trong biểu
  tượng và vệt của sáu chặng ở trang chủ.
- **Nét có người vẽ.** Có đầu bút đậm, đuôi xơ, thân uốn cong. Hai nét cạnh nhau
  phải khác dáng hoặc khác cỡ. Không kéo nét thành thanh thẳng đều.
- **Nhanh là một phần của thiết kế.** CSS làm được thì không dùng JavaScript.
- **Tiếng Việt phải đẹp.** Dấu không bị cắt, letter-spacing âm tối đa `-0.015em`
  hoặc `tracking-tight`.

Tránh cảm giác landing page SaaS, dashboard, trang tin dày đặc.

## 3. Màu

Giá trị gốc nằm ở `app/globals.css` (token chung) và
`components/ui/brush/brush.css` (màu nét). Tailwind đã nối sẵn: `text-text`,
`text-text-muted`, `bg-bg`, `text-accent`, `bg-action`, `text-danger`...

| Token          | Sáng      | Tối       | Dùng cho                                         |
| -------------- | --------- | --------- | ------------------------------------------------ |
| `--bg`         | `#fbfbfa` | `#111110` | Nền trang                                        |
| `--text`       | `#1c1c1a` | `#f4f4f0` | Chữ chính, mực focus                             |
| `--text-muted` | `#5f5f5a` | `#a8a8a0` | Đoạn dẫn, mô tả                                  |
| `--text-faint` | `#6f6f69` | `#8f8f88` | Ngày, số đếm, nhãn nhỏ                           |
| `--accent`     | `#1d4ed8` | `#7aa7ff` | Chữ của link và chuyên mục                       |
| `--action`     | `#1d4ed8` | `#2563eb` | Nền nút chính và mục đang chọn, đi với chữ trắng |
| `--success`    | `#166534` | `#4ade80` | Chữ báo thành công                               |
| `--warning`    | `#92400e` | `#fbbf24` | Chữ cảnh báo                                     |
| `--danger`     | `#b91c1c` | `#f87171` | Chữ báo lỗi                                      |

`--success` và `--warning` ở bảng là giá trị trong `.brush`; ngoài `.brush` nền sáng
dùng `#15803d` và `#b45309`.

| Màu nét           | Sáng       | Tối       | Dùng cho                               |
| ----------------- | ---------- | --------- | -------------------------------------- |
| `--brush-wash`    | `#a9c0ff`  | `#2347a8` | Hover, tô tiêu đề, dòng menu           |
| `--brush-soft`    | `#d3defc`  | `#1f3468` | Nút đăng nhập, hover nút phụ và icon   |
| `--brush-neutral` | `#e4e5e0`  | `#2b2c2a` | Nút phụ, chip, vạch ngăn               |
| `--brush-panel`   | `#e9effe`  | `#1a2542` | Tấm sơn: form, bộ lọc, trạng thái rỗng |
| `--brush-popover` | `#dae4fd`  | `#223155` | Menu nổi, thông báo cookie             |
| `--brush-code`    | `#eeefeb`  | `#1f201e` | Khối code                              |
| `--brush-edge`    | trong suốt | `#2f55b8` | Lớp sơn lót ló ra sau ảnh              |

- Chữ trắng chỉ đặt trên `--action`, không đặt trên `--accent`: ở nền tối accent là
  màu sáng.
- Chữ thường đạt tương phản 4.5:1, chữ lớn và phần bấm được 3:1, cả hai nền.
- Không truyền đạt trạng thái chỉ bằng màu; luôn có chữ.

## 4. Chữ

Font hệ thống (`--font-sans`, `--font-mono`), không tải webfont.

| Vai trò                  | Class hoặc giá trị                                                  |
| ------------------------ | ------------------------------------------------------------------- |
| H1 trang chủ             | `text-[clamp(2.375rem,5vw,3.5rem)] font-bold leading-[1.12]`        |
| H1 trang giới thiệu      | `text-[clamp(1.875rem,4vw,2.625rem)] font-bold leading-[1.18]`      |
| H1 danh sách, chính sách | `text-[clamp(1.875rem,4vw,2.5rem)] font-bold leading-[1.18]`        |
| H1 bài viết              | `text-[clamp(1.875rem,4.5vw,2.625rem)] font-bold leading-[1.2]`     |
| H1 trang một việc        | `text-2xl font-bold leading-tight sm:text-[1.75rem]`                |
| H2 mục trang chủ         | `text-xl font-bold tracking-tight sm:text-2xl` (`SectionHeading`)   |
| H2 trong trang           | `text-lg` hoặc `text-xl`, `font-semibold tracking-tight`            |
| Đoạn dẫn                 | `max-w-[58ch] text-base leading-[1.7] text-text-muted`              |
| Mô tả ngắn               | `text-sm leading-relaxed text-text-muted`                           |
| Ngày, thời gian đọc      | `text-xs text-text-faint tabular-nums`                              |
| Nhãn nhỏ                 | `text-xs font-semibold uppercase tracking-[0.06em] text-text-faint` |
| Thân bài viết            | `1.0625rem`, dòng 1.75; mobile `1rem`. Nằm trong `.article-copy`    |

- Căn trái, không justify. Dòng chữ dài tối đa khoảng 65 ký tự.
- Nhãn nhỏ viết hoa dùng cho tên cột phụ và chuyên mục, không đặt trên mọi mục.
- Thứ tự heading theo cấu trúc nội dung, không chọn vì cỡ chữ.

## 5. Bố cục

- Khung trang `1120px`, lề `20px` mobile và `32px` từ tablet. Nội dung bên trong
  `max-w-[1056px]`, cột chữ `max-w-[720px]`, ảnh hoặc bảng rộng tối đa `880px`.
- Header cao `64px`, dính trên đầu. Neo và phần tử `sticky` phải chừa khoảng này.
- Khoảng cách theo thang 4, 8, 12, 16, 24, 32, 48, 64, 96px. Các khối trong một
  trang cách nhau `gap-12`; các mục của trang chủ cách `gap-20 md:gap-24`.
- Nét bút lấn ra ngoài phần tử: nút khoảng 9–13px, tấm sơn 12–22px, menu nổi
  14–18px. Hai nút cạnh nhau cách ít nhất `gap-6`, hai tấm sơn ít nhất `gap-12`.
- Danh sách là trục chính, cột phụ đứng sau trong HTML nên tự xếp xuống dưới trên
  mobile. Không dựng lưới thẻ dày cho mọi thứ.
- Không đặt hai vạch ngăn liền nhau. Tiêu đề đã có vạch thì bỏ vạch giữa hai khối.
- Bảng và code dài cuộn trong khung của nó; trang không bao giờ cuộn ngang.

## 6. Nét bút hoạt động thế nào

Mỗi phần bấm được là một hình SVG dùng làm `mask` trên `::before`, tô bằng biến màu.
Bốn biến điều khiển tất cả:

| Biến      | Ý nghĩa                                                             |
| --------- | ------------------------------------------------------------------- |
| `--ink`   | Màu nét, ví dụ `var(--brush-wash)`                                  |
| `--shape` | Dáng nét, ví dụ `var(--stroke-dab)`                                 |
| `--at`    | Vị trí nét so với phần tử, viết như `inset`; số âm là lấn ra ngoài  |
| `--cut`   | `100%` là chưa vẽ, `0%` là vẽ đủ. Hover đưa về `0%` nên nét quét ra |

Muốn chỉnh tại chỗ thì đổi biến bằng `style`, và chỉ với phần tử không bấm được:

```tsx
<span
  className="brush-note pl-3 text-xs text-accent"
  style={{ "--at": "2px -4px" } as React.CSSProperties}
>
  Docker
</span>
```

- Class kiểu `[--at:2px_-4px]` không có tác dụng vì `.brush .brush-note` ưu tiên cao
  hơn. Phần tử bấm được mà đặt `--ink` bằng `style` thì mất luôn màu hover và focus;
  trường hợp đó viết luật trong `brush.css`.
- Toàn bộ luật nằm trong `components/ui/brush/brush.css` và chỉ có hiệu lực bên
  trong `.brush`. Các file `strokes.css` và `*.svg` do script sinh, không sửa tay.
- `.brush` đã gắn ở `app/(main)/layout.tsx`, các trang đăng nhập và đăng ký,
  `not-found.tsx` và bảng tìm kiếm. Trang trong `app/(main)` không gắn lại.
- Phần tử nằm ngoài cây của `.brush`, như hộp thoại render ra `body`, phải tự có
  class `brush` ở phần tử ngoài cùng.
- `ui-popover` phải có `absolute` hoặc `fixed`, nếu không mảng sơn phủ cả trang.
- `<input>` không có `::before`, nên ô nhập vẽ nét bằng nền (`--ink-line`,
  `--ink-active`, `--ink-error`).
- Thêm primitive mới: thêm tên class vào các danh sách `:is(...)` ở phần “Cơ chế
  chung” của `brush.css`, rồi khai báo bốn biến. Không chép lại đoạn mask.

## 7. Thành phần

Đoạn mã đầy đủ ở [`components.md`](docs/design/components.md).

| Việc                     | Dùng                                                      | Khi chọn, bật hoặc lỗi        |
| ------------------------ | --------------------------------------------------------- | ----------------------------- |
| Hành động chính          | `<Button>` / `ui-btn ui-btn-primary`                      | `loading`, `disabled`         |
| Hành động phụ            | `<Button variant="outline">` / `ui-btn-secondary`         |                               |
| Hành động nhẹ            | `<Button variant="ghost">` / `ui-btn-ghost`               |                               |
| Xóa, không hoàn tác      | `<Button variant="destructive">`, `ui-btn-danger-outline` |                               |
| Nút icon                 | `ui-icon-btn`, `ui-icon-btn-bordered`                     | `aria-label`, `aria-expanded` |
| Link                     | `ui-link`, `ui-link-quiet`, `ui-link-title`               |                               |
| Điều hướng, chuyên mục   | `a.ui-tab`                                                | `aria-current="page"`         |
| Bộ lọc, sắp xếp          | `button.ui-tab`                                           | `aria-pressed`                |
| Tag, phân trang          | `ui-chip`                                                 | `aria-current="page"`         |
| Nhãn chỉ để đọc          | `<Badge>`                                                 |                               |
| Ô nhập, select, textarea | `<Input>`, `ui-field`                                     | `aria-invalid`                |
| Công tắc                 | `ui-switch` với `role="switch"`                           | `aria-checked`                |
| Lời nhắn trong trang     | `brush-note` kèm class màu chữ                            | `role="alert"` / `"status"`   |
| Form, trạng thái rỗng    | `ui-panel`                                                |                               |
| Menu nổi                 | `ui-popover` chứa `ui-item`                               | `aria-checked`                |
| Vạch ngăn                | `brush-rule`, `brush-rule-top`, `hr`                      |                               |
| Ảnh bài viết             | `photoShape(i)`, `brush-photo brush-photo-cover`          |                               |
| Ảnh đại diện, chấm icon  | `brush-blob`                                              |                               |
| Danh sách bài            | `<PostCard variant="row">`, `variant="card"`              |                               |
| Bản tin                  | `<NewsletterSignupForm>`                                  |                               |
| Đang tải                 | `<Skeleton>`                                              | `aria-busy` ở khối cha        |
| Nút liên hệ nổi          | `<ContactFab>`, đã gắn sẵn ở `app/(main)/layout.tsx`      | `aria-expanded`               |

- Vùng bấm tối thiểu 40px trên desktop, 44px trên mobile; các class trên đã đủ.
- Hover quét nét trong 240ms và không đẩy bố cục. Không nâng thẻ, không phóng ảnh.
- Focus bàn phím là vệt mực đậm nhất và chữ đảo màu, đã có sẵn. Không tắt.
- Nút đang tải giữ nguyên kích thước.
- Không dùng `components/home/hero-shell.tsx`, `components/blog/header.tsx`,
  `components/blog/footer.tsx`: bản cũ, không trang nào còn gọi.

## 8. Các loại trang

### Trang chủ

Hero, bài viết, chuyên mục, đọc nhiều nhất, công cụ, bản tin, theo đúng thứ tự đó.
Một bài nổi bật, rồi lưới tối đa sáu bài có ảnh; các bài sau chỉ có chữ. Số liệu lấy
từ dữ liệu thật. JavaScript của trang chủ nằm trong chunk riêng (`home-entry.tsx`),
không import nó từ trang khác.

### Bài viết

Chuyên mục, H1, đoạn dẫn, tác giả và ngày, ảnh bìa 16:9, thân bài, tag, bài liên
quan, bình luận. Mục lục dính ở cột phải trên desktop, thu gọn trước nội dung trên
mobile. Kiểu của thân bài nằm trong `.article-copy` ở `blog-detail-client.tsx`: code
và trích dẫn là tấm sơn, inline code có vệt nền, bảng có dòng kẻ mảnh và cuộn ngang.

### Tìm kiếm và danh sách

Ô tìm có nhãn cho trình đọc màn hình. Đang tải, có kết quả, rỗng và lỗi phải khác
nhau rõ; không hiện “0 bài viết” khi dữ liệu chưa về. Từ khóa trùng dùng `ui-mark`.

### Hình 3D

Chỉ có ở trang chủ: cảnh pipeline và biểu tượng từng chuyên mục.

- Mỗi khối là biểu tượng nhận ra được của một công cụ thật, có tên bằng chữ bên cạnh.
  Không dùng khối trừu tượng.
- Trang phải đủ và đẹp khi không có three.js: lần vẽ đầu dùng SVG cùng góc nhìn, hình
  luôn `aria-hidden`.
- `scene/stage.ts` là file duy nhất import `three`, chỉ nạp bằng `import()`. Tự nạp
  sau khi người dùng rê chuột, cuộn hoặc bấm phím, trên màn hình từ 1024px có chuột,
  không bật giảm chuyển động hay tiết kiệm dữ liệu. Mobile chỉ nạp khi bấm “Chạy
  pipeline”.
- Một WebGL context cho cả trang, chuyển động chạy một lần dưới 5 giây rồi dừng.
- Nút trên header trang chủ bật tắt chế độ 3D (`localStorage.scene3d`, class `no-3d`
  trên `html`). Khi tắt, trang dùng biểu tượng phẳng.
- Thêm cảnh 3D mới phải bỏ một cảnh cũ hoặc được chủ repo duyệt.

## 9. Ảnh, icon, chuyển động, hiệu năng

- Ảnh có `width`, `height`, `alt` có nghĩa. Dưới màn hình đầu thì `loading="lazy"`;
  ảnh bìa đầu trang thì không lazy. Vệt cắt vào mép, nên ảnh mới không đặt chữ sát viền.
- Icon giao diện: `lucide-react`, cỡ 16–20px, `strokeWidth={1.75}`, `aria-hidden`.
  Không dùng emoji làm icon.
- Chuyển động chỉ giải thích trạng thái: màu trong 140ms, nét quét 240ms. Không hiện
  dần khi cuộn, không parallax, không lặp vô hạn. `prefers-reduced-motion` đã xử lý ở
  tầng base.
- Ngoại lệ duy nhất được lặp là nút liên hệ nổi, theo yêu cầu của chủ repo: bập bềnh
  nhẹ liên tục, cứ 3 giây lại diễn một lượt 5,6 giây (mực chạy hết vòng ∞, gật, ba giọt
  mực lượn sóng như đang gõ), chỉ dừng khi bảng đang mở. Không thêm chuyển động lặp
  thứ hai.
- Nút này cũng là phần duy nhất trên trang công khai có bóng đổ (`--cast`, cùng hình nét
  bút), vì nó nổi trên nội dung. Không dùng bóng này cho thành phần khác.
- Chuyển động chạy lâu chỉ dùng `transform` và `opacity`, mỗi phần tử một hoạt ảnh
  `transform`. Hai hoạt ảnh `transform` trên cùng phần tử thì GPU không nhận.
- Mặt nạ của ảnh lớn nhất màn hình đầu phải viết thẳng trong luật CSS. Đặt trong biến
  CSS hoặc file SVG riêng làm ảnh hiện trễ: trên bài viết, sửa điểm này đưa LCP từ
  khoảng 1,2 giây xuống 0,5 giây trong phép đo giới hạn băng thông.
- `strokes.css` nặng khoảng 43 KB, 8 KB sau nén, và nạp ở mọi trang. Thêm nét mới chỉ
  khi các dáng có sẵn không dùng được.
- Phần phụ nạp sau, như nút liên hệ nổi, dùng `import()` có bắt lỗi khi trang rảnh.
  `next/dynamic` với `ssr: false` làm cả trang thành trang lỗi nếu chunk tải hỏng.
- Mục tiêu: LCP ≤ 2,5s, INP ≤ 200ms, CLS ≤ 0,1. Đo trước và sau khi sửa trang chủ
  hoặc bài viết.

## 10. Khu quản trị

`app/(admin)` giữ phong cách góc vuông và dùng chung các class `ui-*`, nhưng nhận
kiểu gốc từ `app/globals.css`. Không gắn `.brush`, không dùng `brush-*` ở đây.

- Mọi góc bằng 0. `tailwind.config.js` chỉ còn `rounded` và `rounded-none`, đều bằng 0.
  Không viết `rounded-[12px]`, không dùng `* { border-radius: 0 !important }`.
- Phần bấm được có viền 1px `--border` và cạnh dưới 2px `--border-strong` hoặc
  accent. Hover: nền `--accent-soft`, cạnh dưới accent.
- Shadow chỉ có ba cấp: `--shadow-control` cho nút phụ, `--shadow-primary` cho nút
  chính, `--shadow-panel` cho menu, hộp thoại và toast. Không tự viết giá trị shadow.
- Focus là outline vuông 2px `--focus`, cách 2px.
- `ui-check`, `ui-radio`, `ui-peer-switch` hiện chỉ dùng ở khu này.

## 11. Không làm

- Không hero toàn màn hình, carousel, popup bản tin hay thanh thông báo che nội dung.
- Không gradient, glassmorphism, neon, glow, bóng đổ đậm, bo góc.
- Không badge nhiều màu, không số liệu minh họa.
- Không vẽ tay SVG nét bút; sửa `scripts/brush-art.py` rồi chạy lại.
- Không đổi URL, canonical, robots, sitemap hay cache trong một thay đổi giao diện.

## 12. Checklist

- [ ] Đặt ảnh chụp trang mới cạnh [trang chủ](docs/design/images/page-home.webp) và
      [liên hệ](docs/design/images/page-contact.webp): có cùng một site không?
- [ ] Không còn viền, bo góc, bóng đổ, nền chữ nhật hay mã hex tự viết trong phần mới?
- [ ] Bỏ màu nhấn đi, thứ bậc còn rõ không? Khi không hover, chỗ bấm được có nhận ra
      không?
- [ ] 360, 768, 1280px không cuộn ngang, nét bút không đè lên chữ bên cạnh?
- [ ] Nền tối, focus bàn phím, giảm chuyển động đều ổn?
- [ ] Đủ trạng thái tải, rỗng, lỗi; đủ bản tiếng Việt và tiếng Anh?
- [ ] `npm run lint`, `npx tsc --noEmit`, `npm run build` không có lỗi mới?
- [ ] LCP, CLS và dung lượng trang không tệ hơn trước?
- [ ] Thêm hoặc đổi thành phần, nét, token thì đã cập nhật tài liệu và ảnh mẫu?
