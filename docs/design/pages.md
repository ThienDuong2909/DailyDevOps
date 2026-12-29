# Thêm trang hoặc tính năng mới

Các bước và khung mã để một trang mới khớp với phần còn lại của site. Quy tắc nằm
ở [`DESIGN.md`](../../DESIGN.md), từng thành phần ở [`components.md`](components.md).

## Chọn khung

| Loại nội dung            | Bề rộng                      | Trang mẫu trong code                            | Ảnh                                   |
| ------------------------ | ---------------------------- | ----------------------------------------------- | ------------------------------------- |
| Giới thiệu, form         | `max-w-[1056px]`, hai cột    | `app/(main)/contact/contact-page-content.tsx`   | [contact](images/page-contact.webp)   |
| Chữ dài, chính sách      | `max-w-[720px]`, một cột     | `app/(main)/privacy-policy/`                    | [privacy](images/page-privacy.webp)   |
| Danh sách có cột phụ     | `max-w-[1056px]`, cột 280px  | `components/blog/blog-listing-content.tsx`      | [category](images/page-category.webp) |
| Danh sách có bộ lọc trái | `max-w-[1056px]`, cột 248px  | `app/(main)/search/search-page-client.tsx`      | [search](images/page-search.webp)     |
| Bài viết                 | cột chữ 720px, mục lục 280px | `app/(main)/blog/[slug]/blog-detail-client.tsx` | [article](images/page-article.webp)   |
| Một việc duy nhất        | `max-w-[480px]`, giữa trang  | `app/login/page.tsx`                            | [login](images/page-login.webp)       |

`1056px` là khung trang `1120px` trừ lề hai bên. `app/(main)/layout.tsx` đã có
header, footer, `.brush`, lề và `<main>`; trang mới chỉ trả về một `div` nội dung.

## Trang nội dung

Hai file: `page.tsx` lo metadata, `*-page-content.tsx` lo giao diện. Trang chỉ có
chữ thì để server component, không thêm `"use client"`.

```tsx file=app/(main)/lo-trinh/page.tsx
import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/i18n/server";
import { RoadmapPageContent } from "./roadmap-page-content";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();

  return {
    title: locale === "en" ? "DevOps roadmap" : "Lộ trình học DevOps",
    // Mặc định không index; chủ repo quyết định khi nào mở
    robots: { index: false, follow: true },
  };
}

export default async function RoadmapPage() {
  return <RoadmapPageContent locale={await getRequestLocale()} />;
}
```

```tsx file=app/(main)/lo-trinh/roadmap-page-content.tsx
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { SiteLocale } from "@/lib/i18n/config";
import { withLocale } from "@/lib/i18n/config";

const vietnameseCopy = {
  home: "Trang chủ",
  name: "Lộ trình",
  title: "Học DevOps theo đúng thứ tự một ứng dụng lên production",
  intro:
    "Mỗi chặng là một nhóm bài viết. Đọc lần lượt, hoặc bắt đầu từ chặng bạn đang làm.",
  start: "Bắt đầu với Docker",
  steps: [
    {
      title: "Đóng gói",
      body: "Viết Dockerfile và chạy ứng dụng bằng Compose.",
    },
    {
      title: "Tự động hóa",
      body: "Dựng pipeline build, test và quét mã nguồn.",
    },
    {
      title: "Vận hành",
      body: "Triển khai lên Kubernetes và theo dõi hệ thống.",
    },
  ],
  moreTitle: "Đọc tiếp",
  more: "Xem tất cả bài viết",
};

const englishCopy: typeof vietnameseCopy = {
  home: "Home",
  name: "Roadmap",
  title: "Learn DevOps in the order an app reaches production",
  intro:
    "Each stage is a group of articles. Read them in order, or start with the stage you are working on.",
  start: "Start with Docker",
  steps: [
    {
      title: "Package",
      body: "Write a Dockerfile and run the app with Compose.",
    },
    {
      title: "Automate",
      body: "Build a pipeline that builds, tests and scans code.",
    },
    { title: "Operate", body: "Deploy to Kubernetes and monitor the system." },
  ],
  moreTitle: "Keep reading",
  more: "Browse all articles",
};

export function RoadmapPageContent({
  locale,
}: Readonly<{ locale: SiteLocale }>) {
  const copy = locale === "en" ? englishCopy : vietnameseCopy;

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-12 pb-8">
      <header className="brush-rule space-y-5 pb-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-text-muted"
        >
          <Link
            href={withLocale("/", locale)}
            className="ui-link-quiet -my-2 shrink-0 py-2"
          >
            {copy.home}
          </Link>
          <ChevronRight
            className="size-3.5 text-text-faint"
            aria-hidden="true"
          />
          <span className="font-medium text-text" aria-current="page">
            {copy.name}
          </span>
        </nav>

        <h1 className="max-w-[24ch] text-[clamp(1.875rem,4vw,2.625rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
          {copy.title}
        </h1>
        <p className="max-w-[58ch] text-base leading-[1.7] text-text-muted">
          {copy.intro}
        </p>
        <Link
          href={withLocale("/category/docker", locale)}
          className={buttonVariants({ variant: "default" })}
        >
          {copy.start}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </header>

      <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
        {copy.steps.map((step, index) => (
          <li key={step.title} className="space-y-2.5">
            <span
              aria-hidden="true"
              className="block text-2xl font-bold text-text-faint tabular-nums"
            >
              {index + 1}
            </span>
            <h2 className="text-lg font-semibold tracking-tight text-text">
              {step.title}
            </h2>
            <p className="text-sm leading-relaxed text-text-muted">
              {step.body}
            </p>
          </li>
        ))}
      </ol>

      <section className="brush-rule-top space-y-3 pt-10">
        <h2 className="text-lg font-semibold tracking-tight text-text">
          {copy.moreTitle}
        </h2>
        <Link
          href={withLocale("/category", locale)}
          className="ui-link inline-flex min-h-[40px] items-center text-sm font-medium"
        >
          {copy.more}
        </Link>
      </section>
    </div>
  );
}
```

Kết quả của đúng hai file này: [desktop và mobile](images/page-new.webp).

## Danh sách có cột phụ

Cột phụ đứng sau trong HTML nên tự xếp xuống dưới trên mobile, lúc đó mới có vạch
ngăn. Khung ngoài vẫn là `flex w-full max-w-[1056px] flex-col gap-12 pb-8`.

```tsx preview
<div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
  <section aria-labelledby="demo-results" className="min-w-0">
    <h2 id="demo-results" className="sr-only">
      Kết quả
    </h2>
    {posts.slice(0, 2).map((item) => (
      <PostCard key={item.id} post={item} variant="row" />
    ))}
  </section>
  <aside className="brush-rule-top min-w-0 pt-8 lg:pt-0 lg:before:hidden">
    <div className="space-y-8 lg:sticky lg:top-24">
      <section aria-labelledby="demo-tags">
        <h2
          id="demo-tags"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint"
        >
          Chủ đề
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link href="#chip" className="ui-chip">
            # docker
          </Link>
          <Link href="#chip" className="ui-chip">
            # kubernetes
          </Link>
        </div>
      </section>
    </div>
  </aside>
</div>
```

## Trang một việc

Trang nằm ngoài `app/(main)` không có header và không có `.brush`, phải tự gắn cả
hai lớp ngoài cùng, thêm `min-h-screen` ở lớp đầu tiên.

```tsx preview
<div className="brush flex flex-col bg-bg text-text">
  <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
    <div className="ui-panel w-full max-w-[480px]">
      <div className="flex flex-col items-center px-5 pb-6 pt-8 text-center sm:px-8">
        <div className="brush-blob mb-4 flex size-16 items-center justify-center">
          <Settings className="size-6 text-text" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold leading-tight tracking-tight text-text sm:text-[1.75rem]">
          Xác nhận email
        </h1>
        <p className="pt-2 text-base leading-relaxed text-text-muted">
          Nhập mã 6 số vừa gửi tới hộp thư của bạn.
        </p>
      </div>
      <form className="flex flex-col gap-5 px-5 pb-8 sm:px-8">
        <Input label="Mã xác nhận" inputMode="numeric" />
        <Button className="w-full" type="submit">
          Xác nhận
        </Button>
      </form>
    </div>
  </div>
</div>
```

## Các bước đăng ký một URL mới

`app/(main)/<slug>/page.tsx` là đủ để URL chạy ở cả hai ngôn ngữ. Trước khi đưa lên
production còn các việc sau; việc nào đổi SEO hoặc cache phải được chủ repo duyệt.

1. **Slug.** Bài viết cũng nằm ở `/<slug>`, nên kiểm tra không có bài nào trùng tên.
2. **`app/[locale]/[[...segments]]/page.tsx`.** Tám trang tĩnh hiện có đều được khai
   báo lại ở đây: thêm slug vào `KNOWN_STATIC_PAGES`, tiêu đề và mô tả vi/en vào
   `pageCopy`, và một nhánh `case` trong hàm render.
3. **Cache của Worker.** Mọi trang công khai được cache ở edge theo URL và ngôn ngữ.
   Trang có dữ liệu riêng của người đăng nhập phải thêm vào `BYPASS_CACHE_PREFIXES`
   trong `scripts/worker-cache-utils.js`, nếu không HTML của người này có thể tới tay
   người khác. Trang công khai thì thêm vào `STATIC_ROOT_PAGES` cùng file, và khai báo
   thư mục nguồn trong `routeCodeHashes` ở `scripts/patch-opennext-worker.js`. Test
   liên quan: `tests/unit/worker-cache-utils.test.mjs`.
4. **SEO.** Mặc định `robots: { index: false, follow: true }`. Danh sách chặn crawl là
   `ROBOTS_DISALLOWED_PATHS` trong `lib/seo/public-metadata.ts`.
5. **Trang nằm ngoài `(main)`** như đăng nhập: thêm tiền tố vào
   `PASSTHROUGH_PREFIXES` trong `middleware.ts` và vào biểu thức loại trừ của
   `rewrites()` trong `next.config.js`. Các trang này hiện chỉ có tiếng Anh.
6. **Lối vào.** Thêm link ở `components/layout/blog-header.tsx` hoặc
   `blog-footer.tsx`. Header đã có năm mục, ưu tiên đặt ở chân trang.

## Chữ và ngôn ngữ

- Mọi chữ có bản `vi` và `en`. Chữ riêng của trang đặt trong hai object cùng file
  như mẫu trên; chữ dùng ở nhiều trang đặt trong `lib/i18n/dictionaries.ts` và đọc
  bằng `useDictionary()`.
- Client component lấy ngôn ngữ bằng `useLocale()`, server component bằng
  `await getRequestLocale()`. Mọi link nội bộ đi qua `withLocale(path, locale)`.
- Ngày viết theo `Asia/Ho_Chi_Minh`, `vi-VN` hoặc `en-US`, dạng hai chữ số ngày và
  tháng. Nút ghi hành động cụ thể: “Gửi tin nhắn”, không ghi “OK”.

## Đủ trạng thái

Mỗi khối có dữ liệu cần bốn trạng thái: đang tải (`Skeleton` trong khối
`aria-busy`), có dữ liệu, rỗng (`ui-panel` kèm lối đi tiếp) và lỗi (`role="alert"`
kèm nút thử lại). Mẫu đủ cả bốn: `components/blog/blog-listing-content.tsx`.

## Kiểm tra trước khi báo xong

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Rồi mở trang ở 360, 768 và 1280px, cả nền sáng và nền tối, và soát danh sách ở mục
“Checklist” của [`DESIGN.md`](../../DESIGN.md).
