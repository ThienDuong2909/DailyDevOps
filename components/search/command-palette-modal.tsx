"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileText,
  Folder,
  Hash,
  Loader2,
  Search,
  X,
} from "lucide-react";
import {
  getSearchEngine,
  highlightText,
  loadSearchIndex,
  type GroupedSearchResults,
} from "@/lib/search/search-engine";
import {
  INITIAL_SELECTED_INDEX,
  getNextSelectedIndex,
  resolveEnterSelectedIndex,
} from "@/lib/search/command-palette-nav";
import { withLocale } from "@/lib/i18n/config";
import type { SiteLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: SiteLocale;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

interface SelectableItem {
  id: string;
  type: "category" | "tag" | "post" | "view-all";
  title: string;
  href: string;
}

export function CommandPaletteModal({
  isOpen,
  onClose,
  locale,
  returnFocusRef,
}: CommandPaletteModalProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const modalRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  const [isMounted, setIsMounted] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);

  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<GroupedSearchResults>({
    posts: [],
    categories: [],
    tags: [],
    totalMatches: 0,
  });
  const [selectedIndex, setSelectedIndex] = useState(INITIAL_SELECTED_INDEX);

  const restoreFocus = useCallback(() => {
    const target = returnFocusRef?.current ?? previousActiveRef.current;
    if (target && typeof target.focus === "function") {
      requestAnimationFrame(() => target.focus());
    }
  }, [returnFocusRef]);

  const handleClose = useCallback(
    (shouldRestoreFocus = true) => {
      setIsAnimating(false);
      setTimeout(() => {
        setIsMounted(false);
        setQuery("");
        setSelectedIndex(INITIAL_SELECTED_INDEX);
        onClose();
        if (shouldRestoreFocus) {
          restoreFocus();
        }
      }, 150);
    },
    [onClose, restoreFocus],
  );

  useEffect(() => {
    if (isOpen) {
      if (document.activeElement instanceof HTMLElement) {
        previousActiveRef.current = document.activeElement;
      }
      setIsMounted(true);
      const frame1 = requestAnimationFrame(() => {
        const frame2 = requestAnimationFrame(() => {
          setIsAnimating(true);
        });
        return () => cancelAnimationFrame(frame2);
      });
      return () => cancelAnimationFrame(frame1);
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => {
        setIsMounted(false);
        setQuery("");
        setSelectedIndex(INITIAL_SELECTED_INDEX);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isAnimating) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [isAnimating]);

  // Click outside detection
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        handleClose(true);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen, handleClose]);

  // Global Escape + Tab focus trap while dialog is open
  useEffect(() => {
    if (!isOpen) return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose(true);
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen, handleClose]);

  // Initialize and preload the search index
  useEffect(() => {
    if (!isOpen) return;

    let isMountedLocal = true;
    const engine = getSearchEngine();

    if (!engine.isReady() || engine.getLocale() !== locale) {
      setIsLoading(true);
      loadSearchIndex(locale)
        .then(() => {
          if (isMountedLocal) {
            setIsLoading(false);
            if (query.trim()) {
              setResults(engine.search(query, { limit: 8 }));
            }
          }
        })
        .catch(() => {
          if (isMountedLocal) setIsLoading(false);
        });
    }

    return () => {
      isMountedLocal = false;
    };
  }, [isOpen, locale, query]);

  // Execute in-memory search on query change
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ posts: [], categories: [], tags: [], totalMatches: 0 });
      setSelectedIndex(INITIAL_SELECTED_INDEX);
      return;
    }

    const engine = getSearchEngine();
    if (engine.isReady()) {
      const searchRes = engine.search(trimmed, { limit: 8 });
      setResults(searchRes);
      setSelectedIndex(INITIAL_SELECTED_INDEX);
    }
  }, [query]);

  const selectableItems = useMemo<SelectableItem[]>(() => {
    const items: SelectableItem[] = [];

    for (const cat of results.categories) {
      items.push({
        id: `cat-${cat.slug}`,
        type: "category",
        title: cat.name,
        href: withLocale(`/category/${cat.slug}`, locale),
      });
    }

    for (const tag of results.tags) {
      items.push({
        id: `tag-${tag.slug}`,
        type: "tag",
        title: `#${tag.name}`,
        href: withLocale(`/search?tag=${encodeURIComponent(tag.name)}`, locale),
      });
    }

    for (const post of results.posts) {
      items.push({
        id: `post-${post.id}`,
        type: "post",
        title: post.title,
        href: withLocale(`/${post.slug}`, locale),
      });
    }

    if (query.trim()) {
      items.push({
        id: "action-view-all",
        type: "view-all",
        title:
          locale === "vi"
            ? `Xem tất cả kết quả cho "${query.trim()}"`
            : `View all results for "${query.trim()}"`,
        href: withLocale(
          `/search?q=${encodeURIComponent(query.trim())}`,
          locale,
        ),
      });
    }

    return items;
  }, [results, query, locale]);

  const handleSelectItem = useCallback(
    (item: SelectableItem) => {
      handleClose(false);
      startTransition(() => {
        router.push(item.href);
      });
    },
    [handleClose, router],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose(true);
        return;
      }

      if (selectableItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          getNextSelectedIndex(prev, selectableItems.length, "down"),
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          getNextSelectedIndex(prev, selectableItems.length, "up"),
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        const targetIndex = resolveEnterSelectedIndex(
          selectedIndex,
          selectableItems.length,
        );
        const selected = selectableItems[targetIndex];
        if (selected) {
          handleSelectItem(selected);
        }
      }
    },
    [selectableItems, selectedIndex, handleSelectItem, handleClose],
  );

  const popularKeywords = [
    "Docker",
    "Kubernetes",
    "CI/CD",
    "Terraform",
    "Prometheus",
    "Linux",
  ];

  if (!isMounted || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className={cn(
          "fixed inset-0 z-[9998] bg-black/40 transition-opacity duration-150 dark:bg-black/60",
          isAnimating
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        onClick={() => handleClose(true)}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[9999] flex justify-center px-4 pt-14 sm:px-6 sm:pt-20"
        role="dialog"
        aria-modal="true"
        aria-label={locale === "vi" ? "Tìm kiếm bài viết" : "Search articles"}
      >
        <div
          ref={modalRef}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "pointer-events-auto relative z-[10000] flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-border-strong bg-surface shadow-sm transition-all duration-150 ease-out",
            isAnimating
              ? "translate-y-0 opacity-100"
              : "-translate-y-2 opacity-0 pointer-events-none",
          )}
          onKeyDown={handleKeyDown}
        >
          {/* Search Input Bar */}
          <div className="relative flex items-center border-b border-border px-4 py-3 sm:px-5">
            <Search
              className="size-[18px] shrink-0 text-text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <label htmlFor="command-palette-input" className="sr-only">
              {locale === "vi" ? "Tìm kiếm bài viết" : "Search articles"}
            </label>
            <input
              id="command-palette-input"
              ref={inputRef}
              type="text"
              className="flex-1 border-none bg-transparent px-3 text-base font-normal text-text placeholder:text-text-faint focus:outline-none focus:ring-0"
              placeholder={
                locale === "vi"
                  ? "Tìm kiếm bài viết, chuyên mục, công nghệ..."
                  : "Search articles, categories, tools..."
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            {isLoading ? (
              <Loader2
                className="mr-2 size-4 animate-spin text-text-muted"
                aria-hidden="true"
              />
            ) : null}

            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="mr-2 inline-flex size-8 items-center justify-center rounded text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={locale === "vi" ? "Xóa tìm kiếm" : "Clear search"}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => handleClose(true)}
              className="hidden items-center rounded border border-border bg-surface-muted px-2 py-1 font-mono text-[11px] font-medium text-text-muted transition-colors duration-150 hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:inline-flex"
              aria-label={
                locale === "vi"
                  ? "Đóng tìm kiếm (Escape)"
                  : "Close search (Escape)"
              }
            >
              ESC
            </button>
          </div>

          {/* Scrollable Results Area */}
          <div
            ref={listRef}
            className="custom-scrollbar flex-1 overflow-y-auto p-2 sm:p-3"
          >
            {/* Default State: Popular Keywords */}
            {!query.trim() ? (
              <div className="p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {locale === "vi" ? "Chủ đề phổ biến" : "Popular Topics"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {popularKeywords.map((keyword) => (
                    <button
                      key={keyword}
                      type="button"
                      onClick={() => {
                        setQuery(keyword);
                        inputRef.current?.focus();
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded border border-border bg-surface-muted px-3 py-1.5 text-xs font-medium text-text transition-colors duration-150 hover:border-border-strong hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span className="text-text-faint" aria-hidden="true">
                        #
                      </span>
                      <span>{keyword}</span>
                    </button>
                  ))}
                </div>

                <p className="mt-5 text-xs text-text-faint">
                  {locale === "vi"
                    ? "Gõ từ khóa để tìm bài viết, chuyên mục hoặc công cụ DevOps."
                    : "Type a keyword to search articles, categories, or DevOps tools."}
                </p>
              </div>
            ) : null}

            {/* Group 1: Categories */}
            {results.categories.length > 0 ? (
              <div className="mb-3">
                <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {locale === "vi" ? "Chuyên mục" : "Categories"}
                </p>
                <div className="flex flex-col gap-0.5">
                  {results.categories.map((category) => {
                    const itemIndex = selectableItems.findIndex(
                      (i) => i.id === `cat-${category.slug}`,
                    );
                    const isSelected = itemIndex === selectedIndex;
                    const nameParts = highlightText(category.name, query);

                    return (
                      <button
                        key={category.slug}
                        type="button"
                        onClick={() =>
                          handleSelectItem({
                            id: `cat-${category.slug}`,
                            type: "category",
                            title: category.name,
                            href: withLocale(
                              `/category/${category.slug}`,
                              locale,
                            ),
                          })
                        }
                        className={cn(
                          "flex min-h-[40px] w-full items-center justify-between rounded px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isSelected
                            ? "border-l-2 border-accent bg-surface-muted font-medium text-text"
                            : "text-text hover:bg-surface-muted",
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Folder
                            className="size-4 shrink-0 text-text-muted"
                            aria-hidden="true"
                          />
                          <span className="truncate">
                            {nameParts.map((part, idx) =>
                              part.match ? (
                                <mark
                                  key={idx}
                                  className="rounded bg-accent-soft px-0.5 font-semibold text-accent"
                                >
                                  {part.text}
                                </mark>
                              ) : (
                                <span key={idx}>{part.text}</span>
                              ),
                            )}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs text-text-faint">
                          {locale === "vi" ? "Chuyên mục" : "Category"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Group 2: Tags */}
            {results.tags.length > 0 ? (
              <div className="mb-3">
                <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {locale === "vi" ? "Thẻ bài viết" : "Tags"}
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5 px-2">
                  {results.tags.map((tag) => {
                    const itemIndex = selectableItems.findIndex(
                      (i) => i.id === `tag-${tag.slug}`,
                    );
                    const isSelected = itemIndex === selectedIndex;
                    const nameParts = highlightText(tag.name, query);

                    return (
                      <button
                        key={tag.slug}
                        type="button"
                        onClick={() =>
                          handleSelectItem({
                            id: `tag-${tag.slug}`,
                            type: "tag",
                            title: `#${tag.name}`,
                            href: withLocale(
                              `/search?tag=${encodeURIComponent(tag.name)}`,
                              locale,
                            ),
                          })
                        }
                        className={cn(
                          "inline-flex min-h-[34px] items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isSelected
                            ? "border-accent bg-accent-soft font-semibold text-accent"
                            : "border-border bg-surface-muted text-text hover:border-border-strong",
                        )}
                      >
                        <Hash className="size-3 shrink-0" aria-hidden="true" />
                        <span>
                          {nameParts.map((part, idx) =>
                            part.match ? (
                              <mark
                                key={idx}
                                className="rounded bg-accent-soft px-0.5 font-semibold text-accent"
                              >
                                {part.text}
                              </mark>
                            ) : (
                              <span key={idx}>{part.text}</span>
                            ),
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Group 3: Posts */}
            {results.posts.length > 0 ? (
              <div>
                <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-faint">
                  {locale === "vi" ? "Bài viết liên quan" : "Articles"}
                </p>
                <div className="flex flex-col gap-0.5">
                  {results.posts.map((post) => {
                    const itemIndex = selectableItems.findIndex(
                      (i) => i.id === `post-${post.id}`,
                    );
                    const isSelected = itemIndex === selectedIndex;
                    const titleParts = highlightText(post.title, query);
                    const excerptParts = highlightText(
                      post.excerpt || "",
                      query,
                    );

                    return (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() =>
                          handleSelectItem({
                            id: `post-${post.id}`,
                            type: "post",
                            title: post.title,
                            href: withLocale(`/${post.slug}`, locale),
                          })
                        }
                        className={cn(
                          "flex w-full flex-col rounded px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          isSelected
                            ? "border-l-2 border-accent bg-surface-muted"
                            : "hover:bg-surface-muted",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <FileText
                              className="size-4 shrink-0 text-text-muted"
                              aria-hidden="true"
                            />
                            <span className="truncate text-sm font-medium text-text">
                              {titleParts.map((part, idx) =>
                                part.match ? (
                                  <mark
                                    key={`t-${idx}`}
                                    className="rounded bg-accent-soft px-0.5 font-semibold text-accent"
                                  >
                                    {part.text}
                                  </mark>
                                ) : (
                                  <span key={`t-${idx}`}>{part.text}</span>
                                ),
                              )}
                            </span>
                          </div>

                          {post.category ? (
                            <span className="shrink-0 rounded border border-border bg-surface px-1.5 py-0.5 text-[11px] font-medium text-text-muted">
                              {post.category.name}
                            </span>
                          ) : null}
                        </div>

                        {post.excerpt ? (
                          <p className="mt-1 line-clamp-1 pl-6 text-xs text-text-muted">
                            {excerptParts.map((part, idx) =>
                              part.match ? (
                                <mark
                                  key={`e-${idx}`}
                                  className="rounded bg-accent-soft px-0.5 font-medium text-accent"
                                >
                                  {part.text}
                                </mark>
                              ) : (
                                <span key={`e-${idx}`}>{part.text}</span>
                              ),
                            )}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Empty Search Results */}
            {query.trim() && results.totalMatches === 0 && !isLoading ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-semibold text-text">
                  {locale === "vi"
                    ? `Không tìm thấy kết quả nào cho "${query}"`
                    : `No results found for "${query}"`}
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  {locale === "vi"
                    ? "Thử từ khóa ngắn hơn hoặc thuật ngữ DevOps khác."
                    : "Try a shorter term or a different DevOps keyword."}
                </p>
              </div>
            ) : null}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between border-t border-border bg-surface-muted px-4 py-2.5 text-xs text-text-muted">
            <div className="hidden items-center gap-4 sm:flex">
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-surface px-1 py-0.5 font-mono text-[10px] text-text-faint">
                  ↑
                </kbd>
                <kbd className="rounded border border-border bg-surface px-1 py-0.5 font-mono text-[10px] text-text-faint">
                  ↓
                </kbd>
                <span>{locale === "vi" ? "Di chuyển" : "Navigate"}</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-faint">
                  ↵
                </kbd>
                <span>{locale === "vi" ? "Mở" : "Select"}</span>
              </span>
            </div>

            {query.trim() ? (
              <button
                type="button"
                onClick={() => {
                  handleClose(false);
                  router.push(
                    withLocale(
                      `/search?q=${encodeURIComponent(query.trim())}`,
                      locale,
                    ),
                  );
                }}
                className={cn(
                  "ml-auto inline-flex items-center gap-1.5 rounded px-2 py-1 font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  selectableItems[selectedIndex]?.type === "view-all" &&
                    "bg-accent-soft underline",
                )}
              >
                <span>
                  {locale === "vi" ? "Xem tất cả kết quả" : "View all results"}
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            ) : (
              <span className="ml-auto text-[11px] text-text-faint">
                DailyDevOps Search
              </span>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
