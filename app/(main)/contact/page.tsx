"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { apiClient } from "@/lib/api";
import { useLocale } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const englishCopy = {
  breadcrumbHome: "Home",
  channels: [
    {
      title: "Editorial and feedback",
      description:
        "Reach the team for article ideas, corrections, or content suggestions.",
      actionLabel: "Editorial workflow",
    },
    {
      title: "Partnerships",
      description:
        "Discuss collaborations, sponsorship ideas, or long-form technical campaigns.",
      actionLabel: "Partnership requests",
    },
    {
      title: "Newsletter support",
      description:
        "Need help with subscription state, delivery, or newsletter preferences?",
      actionLabel: "Subscriber help",
    },
  ],
  successFallback: "Your message has been sent. We will get back to you soon.",
  errorFallback:
    "Unable to send your message right now. Please try again later.",
  eyebrow: "Contact",
  title: "Start with the right channel, and we will keep the loop short",
  intro:
    "Use the contact form for editorial questions, partnership interest, or subscriber support. Messages are delivered directly to the DevOps Daily inbox configured in the backend. We usually reply within 1-2 business days.",
  sendLabel: "Send a message",
  nameLabel: "Your name",
  emailLabel: "Your email",
  subjectLabel: "Subject",
  messageLabel: "Message",
  namePlaceholder: "Your name",
  emailPlaceholder: "Your email",
  subjectPlaceholder: "Subject",
  messagePlaceholder: "Tell us what you need help with",
  helpText:
    "Use this form for editorial questions, partnerships, and subscriber support. For account access issues, include the email tied to your account.",
  sending: "Sending message...",
  sendButton: "Send message",
  contactPath: "Contact path",
  relatedRoutes: "Related routes",
  newsletter: "Newsletter",
  about: "About",
  privacy: "Privacy",
};

const vietnameseCopy = {
  breadcrumbHome: "Trang chủ",
  channels: [
    {
      title: "Biên tập và phản hồi",
      description:
        "Liên hệ đội ngũ về ý tưởng bài viết, đính chính hoặc gợi ý nội dung.",
      actionLabel: "Luồng biên tập",
    },
    {
      title: "Hợp tác",
      description:
        "Trao đổi về tài trợ, hợp tác nội dung hoặc chiến dịch kỹ thuật dài hạn.",
      actionLabel: "Yêu cầu hợp tác",
    },
    {
      title: "Hỗ trợ bản tin",
      description:
        "Cần hỗ trợ về trạng thái đăng ký, việc gửi mail hay tùy chọn newsletter?",
      actionLabel: "Hỗ trợ subscriber",
    },
  ],
  successFallback:
    "Tin nhắn của bạn đã được gửi. Chúng mình sẽ phản hồi sớm nhất có thể.",
  errorFallback: "Hiện chưa thể gửi tin nhắn. Vui lòng thử lại sau.",
  eyebrow: "Liên hệ",
  title: "Bắt đầu từ đúng kênh, và chúng mình sẽ giữ vòng trao đổi ngắn gọn",
  intro:
    "Hãy dùng form liên hệ cho câu hỏi biên tập, nhu cầu hợp tác hoặc hỗ trợ subscriber. Tin nhắn sẽ được chuyển thẳng tới inbox Daily DevOps trên backend. Chúng mình thường phản hồi trong 1-2 ngày làm việc.",
  sendLabel: "Gửi tin nhắn",
  nameLabel: "Tên của bạn",
  emailLabel: "Email của bạn",
  subjectLabel: "Chủ đề",
  messageLabel: "Nội dung",
  namePlaceholder: "Tên của bạn",
  emailPlaceholder: "Email của bạn",
  subjectPlaceholder: "Chủ đề",
  messagePlaceholder: "Hãy cho chúng mình biết bạn đang cần hỗ trợ điều gì",
  helpText:
    "Hãy dùng form này cho câu hỏi biên tập, hợp tác và hỗ trợ subscriber. Nếu liên quan đến tài khoản, vui lòng ghi kèm email đang dùng.",
  sending: "Đang gửi...",
  sendButton: "Gửi tin nhắn",
  contactPath: "Lối liên hệ",
  relatedRoutes: "Các trang liên quan",
  newsletter: "Bản tin",
  about: "Giới thiệu",
  privacy: "Quyền riêng tư",
};

export default function ContactPage() {
  const locale = useLocale();
  const copy = locale === "en" ? englishCopy : vietnameseCopy;

  const nameId = useId();
  const emailId = useId();
  const subjectId = useId();
  const messageId = useId();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      const response = await apiClient.post<{ message?: string }>(
        "/api/v1/contact",
        formData,
      );

      setStatus("success");
      setFeedback(response?.message || copy.successFallback);
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch (error: unknown) {
      const serverMsg =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: unknown } } })
          .response?.data?.message === "string"
          ? (
              error as { response: { data: { message: string } } }
            ).response.data.message.trim()
          : "";

      setStatus("error");
      setFeedback(
        serverMsg &&
          serverMsg.length <= 240 &&
          !/prisma|sql|stack|econnrefused/i.test(serverMsg)
          ? serverMsg
          : copy.errorFallback,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClassName =
    "min-h-[40px] w-full rounded-sm border border-border-strong bg-bg px-3.5 py-2 text-sm text-text placeholder:text-text-faint transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25";

  return (
    <div className="flex w-full max-w-[1056px] flex-col gap-12 pb-8">
      {/* ── Editorial Intro + Contact Form ── */}
      <section className="grid gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-start lg:gap-12">
        <div className="space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-text-muted"
          >
            <Link
              href={withLocale("/", locale)}
              className="rounded transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copy.breadcrumbHome}
            </Link>
            <ChevronRight
              className="size-3.5 text-text-faint"
              aria-hidden="true"
            />
            <span className="font-medium text-text" aria-current="page">
              {copy.eyebrow}
            </span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.eyebrow}
          </p>

          <h1 className="max-w-[22ch] text-[clamp(1.875rem,4vw,2.625rem)] font-bold leading-[1.18] tracking-[-0.015em] text-text">
            {copy.title}
          </h1>

          <p className="max-w-[58ch] text-base leading-[1.7] text-text-muted">
            {copy.intro}
          </p>
        </div>

        <form
          className="rounded-md border border-border bg-surface p-6"
          onSubmit={handleSubmit}
        >
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
            {copy.sendLabel}
          </h2>

          <div className="mt-5 grid gap-4">
            <div>
              <label
                htmlFor={nameId}
                className="mb-1.5 block text-xs font-medium text-text-muted"
              >
                {copy.nameLabel}
              </label>
              <input
                id={nameId}
                autoComplete="name"
                className={inputClassName}
                onChange={(event) =>
                  setFormData({ ...formData, name: event.target.value })
                }
                placeholder={copy.namePlaceholder}
                required
                type="text"
                value={formData.name}
              />
            </div>

            <div>
              <label
                htmlFor={emailId}
                className="mb-1.5 block text-xs font-medium text-text-muted"
              >
                {copy.emailLabel}
              </label>
              <input
                id={emailId}
                autoComplete="email"
                className={inputClassName}
                onChange={(event) =>
                  setFormData({ ...formData, email: event.target.value })
                }
                placeholder={copy.emailPlaceholder}
                required
                type="email"
                value={formData.email}
              />
            </div>

            <div>
              <label
                htmlFor={subjectId}
                className="mb-1.5 block text-xs font-medium text-text-muted"
              >
                {copy.subjectLabel}
              </label>
              <input
                id={subjectId}
                className={inputClassName}
                onChange={(event) =>
                  setFormData({ ...formData, subject: event.target.value })
                }
                placeholder={copy.subjectPlaceholder}
                required
                type="text"
                value={formData.subject}
              />
            </div>

            <div>
              <label
                htmlFor={messageId}
                className="mb-1.5 block text-xs font-medium text-text-muted"
              >
                {copy.messageLabel}
              </label>
              <textarea
                id={messageId}
                className={cn(inputClassName, "min-h-[140px] py-2.5")}
                onChange={(event) =>
                  setFormData({ ...formData, message: event.target.value })
                }
                placeholder={copy.messagePlaceholder}
                required
                value={formData.message}
              />
            </div>

            {/* Honeypot field preserved for spam protection */}
            <input
              aria-hidden="true"
              autoComplete="off"
              className="hidden"
              onChange={(event) =>
                setFormData({ ...formData, website: event.target.value })
              }
              tabIndex={-1}
              value={formData.website}
            />

            {feedback ? (
              <div
                role={status === "error" ? "alert" : "status"}
                aria-live={status === "error" ? "assertive" : "polite"}
                className={cn(
                  "rounded-sm border px-3.5 py-2.5 text-sm leading-relaxed",
                  status === "success"
                    ? "border-success/30 bg-surface-muted text-success"
                    : "border-danger/30 bg-surface-muted text-danger",
                )}
              >
                {feedback}
              </div>
            ) : null}

            <p className="text-xs leading-5 text-text-muted">{copy.helpText}</p>

            <Button
              className="min-h-[42px] w-full rounded-sm"
              disabled={isSubmitting}
              loading={isSubmitting}
              type="submit"
            >
              {isSubmitting ? copy.sending : copy.sendButton}
            </Button>
          </div>
        </form>
      </section>

      {/* ── Channels ── */}
      <section className="grid gap-8 md:grid-cols-3 md:gap-10">
        {copy.channels.map((channel) => (
          <article
            key={channel.title}
            className="space-y-2.5 border-t border-border pt-6 md:border-t-0 md:pt-0"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
              {copy.contactPath}
            </p>
            <h2 className="text-lg font-semibold tracking-tight text-text">
              {channel.title}
            </h2>
            <p className="text-sm leading-relaxed text-text-muted">
              {channel.description}
            </p>
            <p className="pt-1 text-xs font-medium text-text-faint">
              {channel.actionLabel}
            </p>
          </article>
        ))}
      </section>

      {/* ── Related Routes ── */}
      <section className="border-t border-border pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
          {copy.relatedRoutes}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <Link
            className="inline-flex min-h-[36px] items-center rounded text-sm font-medium text-accent underline-offset-4 transition-colors duration-150 hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            href={withLocale("/newsletter", locale)}
          >
            {copy.newsletter}
          </Link>
          <Link
            className="inline-flex min-h-[36px] items-center rounded text-sm font-medium text-accent underline-offset-4 transition-colors duration-150 hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            href={withLocale("/about", locale)}
          >
            {copy.about}
          </Link>
          <Link
            className="inline-flex min-h-[36px] items-center rounded text-sm font-medium text-accent underline-offset-4 transition-colors duration-150 hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            href={withLocale("/privacy-policy", locale)}
          >
            {copy.privacy}
          </Link>
        </div>
      </section>
    </div>
  );
}
