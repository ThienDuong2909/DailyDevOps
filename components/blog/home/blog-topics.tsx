import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { withLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

interface TopicOption {
  readonly label: string;
  readonly value: string;
}

interface BlogTopicsProps {
  isLoading?: boolean;
  selectedTopic: string;
  topics: readonly TopicOption[];
  onSelect: (topic: string) => void;
}

export function BlogTopics({
  isLoading,
  selectedTopic,
  topics,
  onSelect,
}: Readonly<BlogTopicsProps>) {
  const locale = useLocale();
  const dictionary = useDictionary();
  const activeTopicOption =
    selectedTopic !== "all"
      ? topics.find((t) => t.value === selectedTopic)
      : undefined;

  return (
    <section
      aria-label={dictionary.blog.topics}
      className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div
        role="group"
        aria-label={dictionary.blog.topics}
        className="flex items-center gap-1 overflow-x-auto whitespace-nowrap scrollbar-hide sm:flex-wrap sm:overflow-visible"
      >
        <span className="mr-2 shrink-0 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
          {dictionary.blog.topics}
        </span>

        {isLoading
          ? Array.from({ length: 6 }, (_, i) => (
              <Skeleton
                key={i}
                className="h-9 rounded"
                style={{ width: 64 + (i % 3) * 18 }}
              />
            ))
          : topics.map((topic) => {
              const active = selectedTopic === topic.value;
              return (
                <button
                  key={topic.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(topic.value)}
                  className={cn(
                    "relative inline-flex min-h-[40px] shrink-0 items-center rounded px-2.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                    active
                      ? "font-semibold text-text after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-accent"
                      : "font-medium text-text-muted hover:bg-surface-muted hover:text-text",
                  )}
                >
                  {topic.label}
                </button>
              );
            })}
      </div>

      {activeTopicOption ? (
        <Link
          href={withLocale(`/category/${activeTopicOption.value}`, locale)}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 self-start rounded text-xs font-medium text-accent transition-colors duration-150 hover:text-accent-hover hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:self-auto"
        >
          <span>
            {locale === "vi"
              ? `Trang chuyên mục ${activeTopicOption.label}`
              : `${activeTopicOption.label} archive`}
          </span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}
