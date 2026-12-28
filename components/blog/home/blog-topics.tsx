import Link from "next/link";
import { useDictionary, useLocale } from "@/components/i18n/locale-provider";
import { Skeleton } from "@/components/shared/skeleton";
import { withLocale } from "@/lib/i18n/config";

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
    <div className="flex min-w-0 flex-col gap-x-8 gap-y-2 lg:flex-row lg:items-center lg:justify-between">
      <div
        role="group"
        aria-label={dictionary.blog.topics}
        // Chừa chỗ cho mép vệt bút loang ra ngoài nút
        className="-mx-2 flex min-w-0 items-center gap-x-2 overflow-x-auto whitespace-nowrap px-2 py-1 scrollbar-hide sm:flex-wrap"
      >
        {isLoading
          ? Array.from({ length: 6 }, (_, i) => (
              <Skeleton
                key={i}
                className="my-1 h-9"
                style={{ width: 64 + (i % 3) * 18 }}
              />
            ))
          : topics.map((topic) => (
              <button
                key={topic.value}
                type="button"
                aria-pressed={selectedTopic === topic.value}
                onClick={() => onSelect(topic.value)}
                data-label={topic.label}
                className="ui-tab"
              >
                {topic.label}
              </button>
            ))}
      </div>

      {activeTopicOption ? (
        <Link
          href={withLocale(`/category/${activeTopicOption.value}`, locale)}
          className="ui-link shrink-0 self-start py-2 text-sm font-medium lg:self-auto"
        >
          {locale === "vi"
            ? `Trang chuyên mục ${activeTopicOption.label}`
            : `${activeTopicOption.label} archive`}
        </Link>
      ) : null}
    </div>
  );
}
