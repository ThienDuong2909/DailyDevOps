/**
 * Public article payload sanitization helpers.
 *
 * Strips heavy editor-only / duplicate fields (`contentJson`, nested `translations`
 * bodies, duplicate `content`) before crossing the Server -> Client Component
 * (RSC Flight / `__next_f`) boundary, while preserving:
 * - Single canonical rendered HTML body in `contentHtml` (with fallback from `content`)
 * - Accurate `wordCount` for JSON-LD structured data
 * - All SEO, author, category, tag, comment, and locale alternate metadata
 */

export function computeWordCount(htmlOrText?: string | null): number {
  const raw = String(htmlOrText || "");
  if (!raw.trim()) return 0;

  let plainText = "";
  let inTag = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === "<") {
      inTag = true;
      plainText += " ";
    } else if (ch === ">") {
      inTag = false;
    } else if (!inTag) {
      plainText += ch;
    }
  }

  const trimmed = plainText.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function sanitizePublicArticlePost<T>(
  post: T,
): T extends object ? T & { wordCount?: number } : T {
  if (!post || typeof post !== "object") {
    return post as T extends object ? T & { wordCount?: number } : T;
  }

  const record = post as Record<string, unknown>;
  const resolvedHtml =
    (typeof record.contentHtml === "string" && record.contentHtml) ||
    (typeof record.content === "string" && record.content) ||
    "";

  const existingWordCount =
    typeof record.wordCount === "number" && record.wordCount > 0
      ? record.wordCount
      : undefined;
  const wordCount =
    existingWordCount ??
    (resolvedHtml ? computeWordCount(resolvedHtml) : undefined);

  const sanitized: Record<string, unknown> = { ...record };
  // Drop nested translation bodies (availableLocales & localeAlternates are preserved)
  delete sanitized.translations;
  // Drop editor-only Tiptap AST JSON
  delete sanitized.contentJson;
  // Keep a single canonical HTML copy; avoid duplicating body into `content`
  sanitized.content = "";
  sanitized.contentHtml = resolvedHtml;
  if (typeof wordCount === "number" && wordCount > 0) {
    sanitized.wordCount = wordCount;
  }

  return sanitized as T extends object ? T & { wordCount?: number } : T;
}

export function sanitizeSummaryPost<T>(post: T): T {
  if (!post || typeof post !== "object") {
    return post;
  }

  const sanitized: Record<string, unknown> = {
    ...(post as Record<string, unknown>),
  };
  delete sanitized.translations;
  delete sanitized.contentJson;
  sanitized.content = "";
  sanitized.contentHtml = "";

  return sanitized as T;
}
