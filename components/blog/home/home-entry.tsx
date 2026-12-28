"use client";

import dynamic from "next/dynamic";

/**
 * Trang chủ nằm trong chunk riêng (cả JS lẫn CSS nét bút): mọi trang công khai
 * chung một route nên import thẳng sẽ bắt trang bài viết tải theo. HTML vẫn
 * được render đầy đủ trên server.
 */
export const BlogHomeEntry = dynamic(
  () => import("./blog-home-content").then((m) => m.BlogHomeContent),
  { loading: () => <div className="min-h-screen" /> },
);
