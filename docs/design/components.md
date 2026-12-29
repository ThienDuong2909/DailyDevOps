# Thành phần dùng lại

Đoạn mã chép được ngay cho trang công khai. Quy tắc và lý do nằm ở
[`DESIGN.md`](../../DESIGN.md). Hình từng mục theo đúng thứ tự dưới đây:

- Từ “Nút” tới “Công tắc”: [sáng](images/components-1-light.webp),
  [tối](images/components-1-dark.webp)
- Từ “Lời nhắn” tới “Đang tải”: [sáng](images/components-2-light.webp),
  [tối](images/components-2-dark.webp)

Mọi đoạn đánh dấu `tsx preview` đã được render thật để chụp các ảnh trên. Các
biến `locale`, `post`, `posts`, `on`, `setOn` là dữ liệu của trang.

```tsx imports
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Search,
  Settings,
  X,
} from "lucide-react";
import { NewsletterSignupForm } from "@/components/blog/newsletter-signup-form";
import { PostCard } from "@/components/blog/post-card";
import { Skeleton } from "@/components/shared/skeleton";
import { Badge } from "@/components/ui/badge";
import { photoShape } from "@/components/ui/brush/photo-shape";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { withLocale } from "@/lib/i18n/config";
import { cn, getImageUrl } from "@/lib/utils";
```

## Nút

Một khối chỉ có một nút chính. `Button` cho hành động, `buttonVariants` cho link
trông như nút. Nét vẽ lấn ra ngoài chữ nên khoảng cách giữa hai nút ít nhất `gap-6`.

```tsx preview
<div className="flex flex-wrap items-center gap-x-8 gap-y-4">
  <Button>Lưu thay đổi</Button>
  <Button variant="outline">Để sau</Button>
  <Button variant="ghost">Xem chi tiết</Button>
  <Button variant="destructive">Xóa tài khoản</Button>
  <Button loading>Đang lưu</Button>
  <Button disabled>Chưa đủ thông tin</Button>
  <Button size="sm" variant="outline">
    Nút nhỏ
  </Button>
  <Link
    href={withLocale("/category", locale)}
    className={buttonVariants({ variant: "default" })}
  >
    Đọc bài mới nhất
    <ArrowRight className="size-4" aria-hidden="true" />
  </Link>
</div>
```

Hành động nguy hiểm nhưng không phải bước cuối: `ui-btn ui-btn-danger-outline`.
Nút giãn hết bề ngang: thêm `className="w-full"`, CSS tự chừa lề cho nét.

## Nút icon

Luôn có `aria-label` và `title`. Bản `-bordered` có sẵn vệt nền, bản thường chỉ
hiện vệt khi hover.

```tsx preview
<div className="flex items-center gap-4">
  <button
    type="button"
    className="ui-icon-btn ui-icon-btn-bordered"
    aria-label="Cài đặt"
    title="Cài đặt"
  >
    <Settings className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
  </button>
  <button type="button" className="ui-icon-btn" aria-label="Đóng" title="Đóng">
    <X className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
  </button>
</div>
```

## Link

| Class           | Dùng cho                                                           |
| --------------- | ------------------------------------------------------------------ |
| `ui-link`       | Link trong câu hoặc link đứng riêng, luôn có vệt gạch chân         |
| `ui-link-quiet` | Chân trang, breadcrumb, chuyên mục: vệt chỉ hiện khi hover         |
| `ui-link-title` | Tiêu đề bài; tự hiện vệt khi phần tử cha có class `group` bị hover |

```tsx preview
<p className="max-w-[58ch] text-base leading-[1.7] text-text-muted">
  Bài này nối tiếp{" "}
  <Link className="ui-link font-medium" href={withLocale("/category", locale)}>
    loạt bài về Kubernetes
  </Link>
  , còn đây là{" "}
  <Link className="ui-link-quiet" href={withLocale("/about", locale)}>
    link yên lặng
  </Link>
  .
</p>
```

## Tab và bộ lọc

Thẻ quyết định hình dáng: `a.ui-tab` là điều hướng, có vệt gạch dưới;
`button.ui-tab` là bộ lọc, có vệt đầy phía sau chữ. Trạng thái đang chọn đặt bằng
thuộc tính ARIA, không đặt bằng class.

```tsx preview
<div className="space-y-6">
  <nav
    aria-label="Chuyên mục"
    className="scrollbar-hide relative flex items-center overflow-x-auto sm:flex-wrap"
  >
    <Link href="#tab" className="ui-tab" aria-current="page">
      Tất cả
    </Link>
    <Link href="#tab" className="ui-tab">
      Docker
    </Link>
    <Link href="#tab" className="ui-tab">
      Kubernetes
    </Link>
  </nav>
  <div
    role="group"
    aria-label="Sắp xếp"
    className="inline-flex w-fit items-center gap-2"
  >
    <button type="button" className="ui-tab" aria-pressed="true">
      Mới nhất
    </button>
    <button type="button" className="ui-tab" aria-pressed="false">
      Đọc nhiều
    </button>
    <button type="button" className="ui-tab" aria-pressed="false">
      Cũ nhất
    </button>
  </div>
</div>
```

## Nhãn

`ui-chip` và `brush-tag` bấm được. `Badge` chỉ để đọc, không gắn `onClick` hay
bọc trong link.

```tsx preview
<div className="space-y-5">
  <div className="flex flex-wrap gap-2.5">
    <Link href="#chip" className="ui-chip">
      # docker
    </Link>
    <Link href="#chip" className="ui-chip">
      # gitops
    </Link>
    <Link href="#chip" className="ui-chip" aria-current="page">
      # đang chọn
    </Link>
  </div>
  <div className="flex flex-wrap gap-x-9 gap-y-1.5">
    <Link href="#tag" className="brush-tag">
      Prometheus
    </Link>
    <Link href="#tag" className="brush-tag">
      Terraform
    </Link>
    <Link href="#tag" className="brush-tag">
      Argo CD
    </Link>
  </div>
  <div className="flex flex-wrap items-center gap-5">
    <Badge>Bản nháp</Badge>
    <Badge variant="accent">Mới</Badge>
    <Badge className="text-success">Đang chạy</Badge>
    <Badge className="text-danger">Lỗi</Badge>
  </div>
</div>
```

## Ô nhập

`Input` tự nối nhãn, `aria-invalid` và `aria-describedby`. `select` và `textarea`
dùng thẳng class `ui-field`. Placeholder không thay nhãn.

```tsx preview
<div className="grid max-w-3xl gap-x-10 gap-y-6 sm:grid-cols-2">
  <Input label="Tên của bạn" placeholder="Nguyễn Văn A" autoComplete="name" />
  <Input
    label="Email"
    type="email"
    defaultValue="ban@"
    error="Email chưa đúng định dạng."
  />
  <div className="flex flex-col gap-1.5">
    <label htmlFor="demo-topic" className="text-sm font-medium text-text">
      Chủ đề
    </label>
    <select id="demo-topic" className="ui-field">
      <option>Góp ý bài viết</option>
      <option>Hợp tác</option>
    </select>
  </div>
  <div className="relative self-end">
    <label htmlFor="demo-search" className="sr-only">
      Tìm bài viết
    </label>
    <Search
      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-faint"
      aria-hidden="true"
    />
    <input
      id="demo-search"
      type="search"
      className="ui-field pl-9 pr-10"
      placeholder="Tìm bài viết"
    />
  </div>
  <div className="flex flex-col gap-1.5 sm:col-span-2">
    <label htmlFor="demo-message" className="text-sm font-medium text-text">
      Nội dung
    </label>
    <textarea id="demo-message" className="ui-field min-h-[120px] py-2.5" />
  </div>
</div>
```

## Công tắc

Dùng cho lựa chọn bật/tắt có hiệu lực ngay. `ui-check` và `ui-radio` hiện chỉ dùng
trong khu quản trị và chưa có nét bút; trang công khai chọn một trong nhiều thì
dùng nhóm `button.ui-tab`.

```tsx preview
<div className="flex items-center justify-between gap-6 sm:max-w-md">
  <span id="demo-switch" className="text-sm font-medium text-text">
    Nhận email khi có bài mới
  </span>
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-labelledby="demo-switch"
    onClick={() => setOn(!on)}
    className="ui-switch"
  />
</div>
```

## Lời nhắn

`brush-note` pha nền từ chính màu chữ, nên chỉ cần đổi class màu chữ. Lỗi dùng
`role="alert"`, thông tin dùng `role="status"`. Luôn có chữ, không chỉ đổi màu.
Thông báo nổi gọi `toast.success(...)` hoặc `toast.error(...)` của
`react-hot-toast`; khung đã cấu hình ở `app/layout.tsx`.

```tsx preview
<div className="grid gap-7 sm:grid-cols-3">
  <div role="status" className="brush-note px-3.5 py-2.5 text-sm text-success">
    Đã gửi. Chúng mình sẽ phản hồi sớm.
  </div>
  <div
    role="alert"
    className="brush-note flex items-start gap-2 px-3.5 py-2.5 text-sm text-danger"
  >
    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <span>Chưa gửi được. Vui lòng thử lại.</span>
  </div>
  <div className="brush-note px-3.5 py-2.5 text-sm text-warning">
    Lệnh này xóa dữ liệu trong namespace.
  </div>
</div>
```

## Tấm sơn

`ui-panel` chỉ dành cho khối cần tách khỏi trang: form, trạng thái rỗng, bộ lọc.
Danh sách và mục giới thiệu không cần tấm sơn. Tấm sơn lấn ra ngoài khung
12–22px, nên hai tấm cạnh nhau cách ít nhất `gap-12`.

```tsx preview
<div className="ui-panel px-6 py-10 text-center sm:max-w-xl">
  <h3 className="text-base font-semibold text-text">Chưa có bài phù hợp</h3>
  <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
    Thử từ khóa ngắn hơn hoặc bỏ bớt bộ lọc.
  </p>
  <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
    <button type="button" className="ui-btn ui-btn-secondary">
      Xóa bộ lọc
    </button>
  </div>
</div>
```

## Menu nổi

Khung là `ui-popover`, mỗi dòng là `ui-item`. `ui-popover` bắt buộc có `absolute`
hoặc `fixed`; thiếu nó, mảng sơn sẽ phủ kín cả trang. Bên ngoài phải tự lo: nút mở có
`aria-expanded` và `aria-haspopup`, đóng bằng Escape và bấm ra ngoài, trả focus về
nút mở. Mẫu đủ hành vi: `LocaleSwitch` trong `components/layout/blog-header.tsx`.

```tsx preview
<div className="relative min-h-[170px]">
  <button
    type="button"
    aria-haspopup="menu"
    aria-expanded="true"
    className="ui-icon-btn ui-icon-btn-bordered w-auto px-2.5 text-xs font-semibold"
  >
    Ngôn ngữ
  </button>
  <div
    role="menu"
    aria-label="Ngôn ngữ"
    className="ui-popover absolute left-0 top-14 z-50 w-44"
  >
    <button
      type="button"
      role="menuitemradio"
      aria-checked="true"
      className="ui-item w-full justify-between gap-2 px-3 py-2 text-left text-sm text-text"
    >
      Tiếng Việt
    </button>
    <button
      type="button"
      role="menuitemradio"
      aria-checked="false"
      className="ui-item w-full justify-between gap-2 px-3 py-2 text-left text-sm text-text"
    >
      English
    </button>
  </div>
</div>
```

## Vạch ngăn và vệt nhấn

`brush-rule` kẻ dưới khối, `brush-rule-top` kẻ trên khối; `hr` tự thành vạch cọ.
Không đặt hai vạch liền nhau. `brush-mark` tô một từ trong `h1` của trang chủ, mỗi
trang tối đa một lần. `brush-blob` là chấm mực cho ảnh đại diện hoặc icon.

```tsx preview
<div className="space-y-8">
  <p className="brush-rule pb-6 text-2xl font-bold text-text">
    Từ máy local lên <span className="brush-mark">production</span>
  </p>
  <div className="flex items-center gap-4">
    <div className="brush-blob flex size-14 items-center justify-center font-mono text-sm font-semibold text-text">
      DD
    </div>
    <span
      aria-hidden="true"
      className="brush-line h-3.5 w-56"
      style={
        {
          "--ink": "var(--brush-wash)",
          "--shape": "var(--stroke-under2)",
        } as React.CSSProperties
      }
    />
  </div>
</div>
```

## Ảnh trong vệt bút

`photoShape(index)` trả class dáng vệt; ảnh liền nhau dùng số liền nhau để khác
dáng. Luôn ghi `width`, `height` và `loading`. Ảnh cắt mép nên không chọn ảnh có
chữ sát viền. Ảnh bìa đầu trang: `brush-photo brush-photo-cover`, không `lazy`.

```tsx preview
<div className="grid gap-x-9 gap-y-6 sm:grid-cols-3">
  {posts.slice(0, 3).map((item, index) => (
    <div key={item.id} className={cn("-ml-2.5", photoShape(index))}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getImageUrl(item.featuredImage)}
        alt={item.title}
        width={600}
        height={400}
        loading="lazy"
        decoding="async"
      />
    </div>
  ))}
</div>
```

## Danh sách bài viết

Không viết lại thẻ bài. `PostCard variant="row"` cho danh sách một cột,
`variant="card"` cho lưới. Riêng trang chủ dùng `PostTile` và `FeaturedPost` trong
`components/blog/home`.

```tsx preview
<PostCard post={post} variant="row" />
```

## Breadcrumb

```tsx preview
<nav
  aria-label="Breadcrumb"
  className="flex items-center gap-1.5 text-xs text-text-muted"
>
  <Link
    href={withLocale("/", locale)}
    className="ui-link-quiet -my-2 shrink-0 py-2"
  >
    Trang chủ
  </Link>
  <ChevronRight className="size-3.5 text-text-faint" aria-hidden="true" />
  <span className="font-medium text-text" aria-current="page">
    Trang hiện tại
  </span>
</nav>
```

## Đăng ký bản tin

Đã có sẵn gọi API, trạng thái chờ, lỗi và thành công. Không viết form thứ hai.

```tsx preview
<NewsletterSignupForm
  buttonLabel="Đăng ký"
  buttonClassName="justify-self-start"
  formClassName="grid min-w-0 grid-cols-1 items-end gap-x-8 gap-y-6 pb-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
  showLabels
  tone="surface"
/>
```

## Đang tải

Giữ đúng kích thước nội dung thật để trang không nhảy. Khối cha có `aria-busy`.
Không hiện “0 bài viết” khi dữ liệu chưa về.

```tsx preview
<div aria-busy="true" className="max-w-xl space-y-2.5">
  <Skeleton className="h-3.5 w-20" />
  <Skeleton className="h-5 w-4/5" />
  <Skeleton className="h-4 w-full" />
</div>
```
