/**
 * Content transformation utilities for blog post HTML.
 * Handles code block styling and heading normalization.
 */

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface HeadingNormalizationResult {
  html: string;
  toc: TocItem[];
}

const NON_HEADING_SLUG_CHARACTERS_REGEX = /[^a-z0-9\u00C0-\u024f\s-]/gi;
const HEADING_WHITESPACE_REGEX = /\s+/g;
const HEADING_REPEATED_HYPHENS_REGEX = /-+/g;
const TITLE_HEADING_REGEX = /<h1[^>]*>[\s\S]*?<\/h1>/gi;
const CODE_BLOCK_REGEX =
  /<pre([^>]*)>\s*<code([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/gi;
const IMG_TAG_REGEX = /<img\b([^>]*)>/gi;

export function optimizeImagesInHtml(html: string): string {
  if (!html) return "";
  return html.replaceAll(IMG_TAG_REGEX, (_m, attrs) => {
    let newAttrs = attrs;
    if (!/\bloading\s*=/i.test(newAttrs)) {
      newAttrs += ' loading="lazy"';
    }
    if (!/\bdecoding\s*=/i.test(newAttrs)) {
      newAttrs += ' decoding="async"';
    }
    return `<img${newAttrs}>`;
  });
}

export function slugifyHeading(value: string) {
  let slug = value
    .toLowerCase()
    .trim()
    .replaceAll(NON_HEADING_SLUG_CHARACTERS_REGEX, "")
    .replaceAll(HEADING_WHITESPACE_REGEX, "-")
    .replaceAll(HEADING_REPEATED_HYPHENS_REGEX, "-");

  while (slug.startsWith("-")) {
    slug = slug.slice(1);
  }

  while (slug.endsWith("-")) {
    slug = slug.slice(0, -1);
  }

  return slug;
}

const HEADING_TAG_REGEX = /<h([1-3])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi;
const HTML_TAG_STRIP_REGEX = /<[^>]+>/g;
const ID_ATTR_REGEX = /\bid\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i;

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, entity: string) => {
      const lower = entity.toLowerCase();
      if (lower.startsWith("#x")) {
        const code = Number.parseInt(lower.slice(2), 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      if (lower.startsWith("#")) {
        const code = Number.parseInt(lower.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      return NAMED_HTML_ENTITIES[lower] ?? match;
    },
  );
}

function escapeHtmlAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stripHtmlTags(value: string): string {
  return decodeHtmlEntities(value.replaceAll(HTML_TAG_STRIP_REGEX, ""));
}

/**
 * Isomorphic heading normalization: runs identically on SSR (Node / Workers)
 * and client hydration without relying on DOMParser/window, eliminating
 * React hydration error #418 on article pages while also SSR-rendering TOC & anchors.
 */
export function normalizeContentHeadings(
  html: string,
): HeadingNormalizationResult {
  if (!html || !html.trim()) {
    return { html, toc: [] };
  }

  const toc: TocItem[] = [];
  let headingIndex = 0;

  const normalizedHtml = html.replace(
    HEADING_TAG_REGEX,
    (fullMatch, levelStr: string, rawAttrs: string, innerHtml: string) => {
      const currentIndex = headingIndex;
      headingIndex += 1;

      const text = stripHtmlTags(innerHtml).trim();
      if (!text) {
        return fullMatch;
      }

      const numericLevel = Number(levelStr);
      const id = `${slugifyHeading(text) || "heading"}-${currentIndex}`;
      const attrsWithId = ID_ATTR_REGEX.test(rawAttrs)
        ? rawAttrs.replace(ID_ATTR_REGEX, `id="${id}"`)
        : `${rawAttrs} id="${id}"`;

      if (numericLevel === 1) {
        return `<h1${attrsWithId}>${innerHtml}</h1>`;
      }

      const level = numericLevel === 3 ? 3 : 2;
      toc.push({ id, text, level });
      const anchorHtml = `<a href="#${id}" class="heading-anchor-link" aria-label="Jump to ${escapeHtmlAttribute(text)}">#</a>`;
      return `<h${numericLevel}${attrsWithId}>${innerHtml}${anchorHtml}</h${numericLevel}>`;
    },
  );

  return {
    html: normalizedHtml,
    toc,
  };
}

/**
 * Transforms raw post content HTML:
 * - Strips the first H1 (already in the page title)
 * - Wraps code blocks in macOS-style mockup containers
 */
export function transformPostContent(primaryContent: string): string {
  if (!primaryContent) return "";
  const withoutTitleHeading = primaryContent.replaceAll(
    TITLE_HEADING_REGEX,
    "",
  );
  const withOptimizedImages = optimizeImagesInHtml(withoutTitleHeading);
  return withOptimizedImages.replaceAll(
    CODE_BLOCK_REGEX,
    (_m, preAttrs, codeAttrs, content) => {
      const extractAttributeValue = (source: string, attributeName: string) => {
        const normalizedSource = String(source || "");
        const marker = `${attributeName}=`;
        const attributeIndex = normalizedSource.toLowerCase().indexOf(marker);

        if (attributeIndex === -1) {
          return "";
        }

        const valueStart = attributeIndex + marker.length;
        const quote = normalizedSource[valueStart];
        if (quote !== '"' && quote !== "'") {
          return "";
        }

        const valueEnd = normalizedSource.indexOf(quote, valueStart + 1);
        if (valueEnd === -1) {
          return "";
        }

        return normalizedSource.slice(valueStart + 1, valueEnd);
      };
      const matchRegex = (value: string, regex: RegExp) => regex.exec(value);

      const preLanguageMatch =
        matchRegex(String(preAttrs), /data-language=["']([^"']+)["']/i) ||
        matchRegex(String(preAttrs), /data-lang=["']([^"']+)["']/i);
      const codeClassValue = extractAttributeValue(String(codeAttrs), "class");
      const codeLanguageFromClass = codeClassValue
        .split(/\s+/)
        .find((className) => className.startsWith("language-"))
        ?.slice("language-".length);
      const codeLanguageMatch =
        matchRegex(String(codeAttrs), /data-language=["']([^"']+)["']/i) ||
        matchRegex(String(codeAttrs), /data-lang=["']([^"']+)["']/i);
      const language = (
        preLanguageMatch?.[1] ||
        codeLanguageMatch?.[1] ||
        codeLanguageFromClass ||
        "plaintext"
      ).toLowerCase();
      const withClass = codeAttrs.includes("class=")
        ? codeAttrs.replace(
            /class=["'](.*?)["']/,
            'class="$1 macos-code-content"',
          )
        : `${codeAttrs} class="macos-code-content"`;
      return `<div class="macos-mockup" data-language="${language}"><div class="macos-titlebar"><div class="macos-window-dots" aria-hidden="true"><span class="macos-dot macos-dot-red"></span><span class="macos-dot macos-dot-yellow"></span><span class="macos-dot macos-dot-green"></span></div><div class="macos-window-actions"><span class="macos-language">${language}</span><button class="copy-code-btn" type="button" aria-label="Copy code">Copy</button></div></div><div class="code-wrapper-scroll"><pre><code${withClass}>${content}</code></pre></div></div>`;
    },
  );
}
