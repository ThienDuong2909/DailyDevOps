# Danh mục asset

Mọi nét vẽ, khung ảnh và biểu tượng đang có. Tìm ở đây trước khi vẽ thêm.

- Nét, mực, màu: [sáng](images/assets-strokes-light.webp),
  [tối](images/assets-strokes-dark.webp)
- Khung ảnh, biểu tượng công cụ: [sáng](images/assets-art-light.webp),
  [tối](images/assets-art-dark.webp)

## Dáng nét

Biến CSS trong `components/ui/brush/strokes.css`, dùng làm `--shape`. Màu do `--ink`
quyết định nên một dáng dùng được cho cả hai nền.

| Biến                                             | Dáng                    | Đang dùng cho                           |
| ------------------------------------------------ | ----------------------- | --------------------------------------- |
| `--stroke-under`, `-under2`, `-under3`           | Gạch chân mảnh, ba dáng | Điều hướng, `brush-tag`, vạch số liệu   |
| `--stroke-line`                                  | Dòng kẻ dài             | `brush-rule`, `hr`, ô tìm trên header   |
| `--stroke-dab`, `--stroke-dab2`                  | Vệt ngắn, đuôi xơ       | Nút icon, chip, dòng menu, công tắc     |
| `--stroke-btn`                                   | Vệt đầy                 | Nút chính, nút xóa                      |
| `--stroke-btn2`                                  | Vệt đầy, mép êm hơn     | Nút phụ, mục đang chọn, focus, skeleton |
| `--stroke-wide`                                  | Vệt rộng, đuôi dài      | `brush-mark`                            |
| `--stroke-panel`                                 | Mảng sơn                | `ui-popover`, `brush-note`, toast       |
| `--stroke-blob`                                  | Chấm mực                | `brush-blob`, `ui-spinner`              |
| `--stroke-sheet-top`, `-sheet-mid`, `-sheet-end` | Ba mảnh của tấm sơn     | `ui-panel`, trích dẫn, khối code        |

`--stroke-panel` bị kéo giãn theo khung nên chỉ hợp khối nhỏ. Khối cao tùy ý dùng
`ui-panel`.

## Mực pha sẵn

Cho chỗ chỉ dùng được `background-image`. Có sẵn hai màu cho hai nền.

| Biến           | Dùng cho                               |
| -------------- | -------------------------------------- |
| `--ink-title`  | Gạch chân link, tiêu đề bài, `ui-mark` |
| `--ink-line`   | Dòng kẻ ô nhập, dưới hàng tiêu đề bảng |
| `--ink-active` | Ô nhập đang focus                      |
| `--ink-error`  | Ô nhập có lỗi                          |
| `--ink-focus`  | Link đang focus bằng bàn phím          |
| `--ink-code`   | Nền code trong dòng của bài viết       |

## Khung ảnh

| Class                               | Tỉ lệ | File                               | Dùng cho                    |
| ----------------------------------- | ----- | ---------------------------------- | --------------------------- |
| `brush-photo brush-photo-0`         | 3:2   | `components/ui/brush/photo-0.svg`  | Bài nổi bật trang chủ       |
| `brush-photo brush-photo-1` tới `3` | 3:2   | `components/ui/brush/photo-1.svg`… | Danh sách, qua `photoShape` |
| `brush-photo brush-photo-cover`     | 16:9  | Nhúng trong `strokes.css`          | Ảnh bìa bài viết            |

Class đặt ở thẻ bọc, ảnh là con trực tiếp. `photoShape(index)` nằm ở
`components/ui/brush/photo-shape.ts`.

## Biểu tượng công cụ

Tám công cụ, mỗi công cụ hai bản, trong `components/blog/home/brush/`:
`tool-<tên>.svg` là bản khối có vệt nền, `flat-<tên>.svg` là bản phẳng.

| Tên          | Màu chính | Chuyên mục (slug) đang dùng                |
| ------------ | --------- | ------------------------------------------ |
| `git`        | `#f05033` | Mặc định khi chuyên mục chưa có biểu tượng |
| `docker`     | `#1488dc` | `docker`                                   |
| `sonarqube`  | `#17a567` | `security`                                 |
| `argocd`     | `#f27a42` | `cicd`                                     |
| `kubernetes` | `#326ce5` | `kubernetes`                               |
| `grafana`    | `#f46800` | `monitoring`                               |
| `ansible`    | `#d7263d` | `automation`                               |
| `devops`     | `#12a594` | `devops`                                   |

Dùng ở trang khác qua component có sẵn, luôn kèm tên bằng chữ:

```tsx
import { ToolArt } from "@/components/blog/home/scene/tool-art";

<ToolArt tool="docker" flat className="!w-16" />;
```

`ToolArt` chỉ là thẻ `img`, không kéo theo three.js. Không import
`components/blog/home/scene/stage.ts` ngoài trang chủ.

File còn lại trong thư mục: `pipeline.svg` là ảnh tĩnh của cảnh hero, `models.json`
là cùng các hình đó cho three.js.

## Nút liên hệ và biểu tượng kênh

[Ảnh mẫu](images/contact-fab.webp). Nằm trong `components/layout/contact-fab/`, hiện ở
mọi trang thuộc `app/(main)`, tự ẩn khi banner cookie đang mở.

| Hình trong `ink.json`                               | Ý nghĩa                                            |
| --------------------------------------------------- | -------------------------------------------------- |
| `bubble`, `loop`                                    | Bong bóng thoại chứa vòng lặp ∞ của DevOps         |
| `dots`                                              | Ba giọt mực lượn sóng như đang gõ                  |
| `trail`                                             | Vệt pipeline nối các kênh về nút                   |
| `close`                                             | Dấu đóng khi bảng đang mở                          |
| `facebook`, `zalo`, `email`, `linkedin`, `telegram` | Biểu tượng trắng trên một vệt quệt màu thương hiệu |

- Nút gồm bốn lớp cùng hình `bubble`: bóng đổ `--cast`, hai lớp mực `--tide-back` và
  `--tide-front` trôi lệch nhịp, rồi bong bóng. Màu khai báo đầu `contact-fab.css`.
- Sửa địa chỉ: mảng `CHANNELS` trong `contact-fab.tsx`.
- Thêm kênh: thêm màu vào `CONTACT`, nét vào `glyphs` và `drops` trong hàm `contact()`
  của `scripts/brush-art.py`, chạy script, rồi thêm một dòng vào `CHANNELS`.

## Nhận diện

| File                                                                | Cỡ        | Dùng cho                     |
| ------------------------------------------------------------------- | --------- | ---------------------------- |
| `public/logo.webp`                                                  | 96×96     | Header, footer, 404          |
| `public/logo.png`                                                   | 1024×1024 | Bản gốc, không đặt lên trang |
| `public/og-image.png`, `app/opengraph-image.png`                    | 1200×630  | Ảnh chia sẻ mạng xã hội      |
| `public/favicon-*`, `public/android-chrome-*`, `app/apple-icon.png` | 16–512px  | Icon trình duyệt, thiết bị   |

Icon giao diện lấy từ `lucide-react`, cỡ 16–20px, `strokeWidth={1.75}`.

## Thêm hoặc sửa asset

`scripts/brush-art.py` sinh toàn bộ nét, khung ảnh và biểu tượng. Script chỉ chạy khi
đổi hình, không thuộc build, cần Python với `numpy` và `Pillow`:

```bash
python scripts/brush-art.py
npx prettier --write components/blog/home/brush/models.json
```

Lệnh thứ hai đưa `models.json` về đúng định dạng của hook commit. Chạy cả hai khi chưa
sửa gì thì không file nào đổi, nên sau khi sửa, `git diff --stat` chỉ được có những
file mình định đổi.

**Thêm một dáng nét.** Thêm một dòng `ui(tên, rộng, cao, điểm, nửa bề dày, seed)` cạnh
các nét khác. Các điểm phải uốn cong; `pr` chỉnh lực nhấn, `dry` chỉnh độ xơ của đuôi.
Kết quả là biến `--stroke-<tên>`.

**Thêm biểu tượng công cụ.**

1. Trong `scripts/brush-art.py`: thêm màu vào `COLOR`, hình vào `icons()`, tên vào cuối
   `TOOL_ORDER`, rồi chạy script.
2. Trong `components/blog/home/scene/models.ts`: thêm tên vào kiểu `Tool`, nhãn vào
   `TOOL_LABEL`, và nối slug chuyên mục trong `TOPIC_TOOLS`.
3. Trong `components/blog/home/scene/tool-art.tsx`: import hai file SVG mới, thêm vào
   `SOLID` và `FLAT`.

Biểu tượng công cụ phải nhận ra được khi rộng 84px và không lẫn với các công cụ có sẵn.

## Cập nhật ảnh mẫu

Ảnh trong `docs/design/images/` là WebP chụp ở bề rộng 1280px hoặc 390px, không được
site phục vụ. Đổi giao diện thì chụp lại đúng ảnh bị ảnh hưởng, giữ nguyên tên file.
Lần chụp hiện tại: 29/12/2026, theo commit `4297b86`.
