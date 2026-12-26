"use client";

import { MessageCircle, Send, Share2, UserCircle2 } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

function formatCommentDate(value: string | Date, locale: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

/**
 * Post comments section: displays the comment form and existing approved comments.
 * Preserves existing API, auth, validation, and moderation behavior.
 */
export function PostComments({
  post,
  isAuthenticated,
  user,
  form,
  setForm,
  submitting,
  handleCommentSubmit,
  handleShare,
}: any) {
  const locale = useLocale();
  const isVi = locale === "vi";
  const approvedCount = post.comments?.length || 0;

  return (
    <section
      aria-label={isVi ? "Thảo luận" : "Discussion"}
      className="mt-14 border-t border-border pt-10"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-text sm:text-2xl">
            {isVi ? "Thảo luận" : "Discussion"}
          </h2>
          <p className="mt-1 text-sm text-text-muted tabular-nums">
            {isVi
              ? `${approvedCount} bình luận đã duyệt trên bài viết này.`
              : `${approvedCount} approved comment${approvedCount === 1 ? "" : "s"} on this article.`}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => {
            handleShare(
              typeof navigator.share === "function" ? "native" : "copy",
            );
          }}
        >
          <Share2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
          <span>{isVi ? "Chia sẻ" : "Share"}</span>
        </Button>
      </div>

      <div className="mb-8 rounded-md border border-border bg-surface p-5 sm:p-6">
        {isAuthenticated ? (
          <div className="mb-4 flex items-center gap-2 text-sm text-text-muted">
            <UserCircle2
              className="size-4 shrink-0 text-text-muted"
              aria-hidden="true"
            />
            <span>{isVi ? "Bình luận với tư cách" : "Commenting as"}</span>
            <span className="font-semibold text-text">
              {user?.firstName} {user?.lastName}
            </span>
          </div>
        ) : (
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="comment-author-name" className="sr-only">
                {isVi ? "Tên của bạn" : "Your name"}
              </label>
              <input
                id="comment-author-name"
                type="text"
                className="h-10 min-h-[40px] w-full rounded border border-border-strong bg-bg px-3.5 py-2 text-sm text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                placeholder={isVi ? "Tên của bạn" : "Your name"}
                value={form.authorName}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, authorName: e.target.value }))
                }
              />
            </div>
            <div>
              <label htmlFor="comment-author-email" className="sr-only">
                {isVi ? "Email của bạn" : "Your email"}
              </label>
              <input
                id="comment-author-email"
                type="email"
                className="h-10 min-h-[40px] w-full rounded border border-border-strong bg-bg px-3.5 py-2 text-sm text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                placeholder={isVi ? "Email của bạn" : "Your email"}
                value={form.authorEmail}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, authorEmail: e.target.value }))
                }
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="comment-content" className="sr-only">
            {isVi ? "Nội dung bình luận" : "Comment"}
          </label>
          <textarea
            id="comment-content"
            className="w-full rounded border border-border-strong bg-bg px-3.5 py-2.5 text-sm leading-relaxed text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
            placeholder={
              isVi ? "Viết bình luận của bạn..." : "Leave a comment..."
            }
            rows={4}
            value={form.content}
            onChange={(e) =>
              setForm((p: any) => ({ ...p, content: e.target.value }))
            }
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            onClick={() => {
              handleCommentSubmit();
            }}
            disabled={submitting}
            loading={submitting}
          >
            <Send className="size-4" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {submitting
                ? isVi
                  ? "Đang gửi..."
                  : "Sending..."
                : isVi
                  ? "Gửi bình luận"
                  : "Post Comment"}
            </span>
          </Button>
          <p className="text-xs text-text-faint">
            {isVi
              ? "Bình luận được kiểm duyệt trước khi hiển thị."
              : "Comments are moderated before publishing."}
          </p>
        </div>
      </div>

      {approvedCount > 0 ? (
        <ol className="divide-y divide-border border-t border-border">
          {post.comments.map((comment: any) => {
            const displayName = comment.user
              ? `${comment.user.firstName} ${comment.user.lastName}`.trim()
              : comment.authorName || (isVi ? "Ẩn danh" : "Anonymous");

            return (
              <li key={comment.id} className="flex gap-3.5 py-5">
                <div
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted font-mono text-xs font-semibold text-text-muted"
                >
                  {getInitials(displayName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-sm font-semibold text-text">
                      {displayName}
                    </span>
                    <time
                      dateTime={comment.createdAt || undefined}
                      className="text-xs text-text-faint tabular-nums"
                    >
                      {formatCommentDate(comment.createdAt, locale)}
                    </time>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-text-muted">
                    {comment.content}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="flex flex-col items-center rounded-md border border-border bg-surface py-10 text-center">
          <MessageCircle
            className="mb-2.5 size-7 text-text-faint"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="text-sm text-text-muted">
            {isVi
              ? "Chưa có bình luận nào. Hãy chia sẻ góc nhìn của bạn."
              : "No comments yet. Be the first to share your thoughts."}
          </p>
        </div>
      )}
    </section>
  );
}
