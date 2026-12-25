import test from "node:test";
import assert from "node:assert/strict";
import {
  computeWordCount,
  sanitizePublicArticlePost,
  sanitizeSummaryPost,
} from "../../lib/post-payload";

test("computeWordCount strips HTML tags safely and counts plain-text words", () => {
  assert.equal(computeWordCount(""), 0);
  assert.equal(computeWordCount(null), 0);
  assert.equal(
    computeWordCount(
      "<h2>Tìm hiểu Ansible</h2><p>Quản lý hạ tầng tự động.</p>",
    ),
    9,
  );
  assert.equal(
    computeWordCount("<pre><code>ansible-playbook site.yml</code></pre>"),
    2,
  );
});

test("sanitizePublicArticlePost strips translations, contentJson, and duplicate content while preserving contentHtml and wordCount", () => {
  const raw = {
    id: "post-1",
    title: "Tìm hiểu về Ansible",
    slug: "tim-hieu-ve-ansible",
    locale: "vi",
    content: "<p>Ansible giúp tự động hóa cấu hình máy chủ.</p>",
    contentHtml: "<p>Ansible giúp tự động hóa cấu hình máy chủ.</p>",
    contentJson: { type: "doc", content: [{ type: "paragraph" }] },
    translations: [
      {
        id: "tr-1",
        locale: "en",
        content: "<p>Ansible automates server configuration.</p>",
        contentHtml: "<p>Ansible automates server configuration.</p>",
      },
    ],
    availableLocales: ["vi", "en"],
    localeAlternates: {
      vi: "tim-hieu-ve-ansible",
      en: "understanding-ansible",
    },
    readingTime: 10,
    author: { id: "a1", firstName: "DevOps", lastName: "Team" },
    tags: [{ id: "t1", name: "Ansible", slug: "ansible" }],
    comments: [],
  };

  const result = sanitizePublicArticlePost(raw);

  assert.equal(result.contentHtml, raw.contentHtml);
  assert.equal(result.content, "");
  assert.equal("contentJson" in result, false);
  assert.equal("translations" in result, false);
  assert.equal(result.wordCount, 9);
  assert.deepEqual(result.availableLocales, ["vi", "en"]);
  assert.deepEqual(result.localeAlternates, raw.localeAlternates);
  assert.deepEqual(result.tags, raw.tags);
});

test("sanitizePublicArticlePost falls back to content when legacy post lacks contentHtml", () => {
  const legacy = {
    id: "post-legacy",
    title: "Legacy Post",
    slug: "legacy-post",
    content: "<p>Old post body only in content column.</p>",
    contentHtml: "",
    contentJson: null,
  };

  const result = sanitizePublicArticlePost(legacy);
  assert.equal(
    result.contentHtml,
    "<p>Old post body only in content column.</p>",
  );
  assert.equal(result.content, "");
  assert.equal(result.wordCount, 7);
});

test("sanitizePublicArticlePost preserves server-provided wordCount when present", () => {
  const fromSlimApi = {
    id: "post-slim",
    title: "Slim API Post",
    slug: "slim-api-post",
    content: "",
    contentHtml: "<p>Short sample</p>",
    wordCount: 420,
  };

  const result = sanitizePublicArticlePost(fromSlimApi);
  assert.equal(result.wordCount, 420);
  assert.equal(result.contentHtml, "<p>Short sample</p>");
});

test("sanitizeSummaryPost drops content, contentHtml, contentJson, and translations for cards", () => {
  const card = {
    id: "p2",
    title: "Docker Guide",
    slug: "tim-hieu-ve-docker",
    excerpt: "Intro to Docker",
    featuredImage: "/api/v1/media/object?key=docker.webp",
    content: "<p>Heavy body</p>",
    contentHtml: "<p>Heavy body</p>",
    contentJson: { type: "doc" },
    translations: [{ locale: "en", content: "Heavy EN" }],
  };

  const result = sanitizeSummaryPost(card);
  assert.equal(result.title, "Docker Guide");
  assert.equal(result.featuredImage, card.featuredImage);
  assert.equal(result.content, "");
  assert.equal(result.contentHtml, "");
  assert.equal("contentJson" in result, false);
  assert.equal("translations" in result, false);
});
