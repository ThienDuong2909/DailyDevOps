import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeContentHeadings,
  optimizeImagesInHtml,
  slugifyHeading,
  transformPostContent,
} from "../../lib/content-transform";

test("optimizeImagesInHtml injects loading='lazy' and decoding='async' into img tags", () => {
  const rawHtml = '<p>Hello</p><img src="/test.png" alt="Test"><p>World</p>';
  const result = optimizeImagesInHtml(rawHtml);

  assert.match(result, /loading="lazy"/);
  assert.match(result, /decoding="async"/);
  assert.match(result, /src="\/test\.png"/);
});

test("optimizeImagesInHtml does not duplicate existing loading or decoding attributes", () => {
  const rawHtml =
    '<img src="/hero.png" loading="eager" decoding="sync" alt="Hero">';
  const result = optimizeImagesInHtml(rawHtml);

  assert.equal(
    result,
    '<img src="/hero.png" loading="eager" decoding="sync" alt="Hero">',
  );
});

test("transformPostContent strips H1 and injects lazy loading into content images", () => {
  const rawContent = '<h1>Main Title</h1><p>Text</p><img src="/diagram.png">';
  const result = transformPostContent(rawContent);

  assert.equal(result.includes("<h1>Main Title</h1>"), false);
  assert.match(
    result,
    /<img\s+src="\/diagram\.png"\s+loading="lazy"\s+decoding="async">/,
  );
});

test("normalizeContentHeadings works isomorphically without DOMParser/window and builds TOC + anchor links", () => {
  assert.equal(typeof (globalThis as { window?: unknown }).window, "undefined");

  const input =
    '<h2>Cài đặt &amp; Cấu hình <code>Ansible</code></h2><p>Body</p><h3 id="old">Bước 1: Chạy Playbook</h3>';
  const result = normalizeContentHeadings(input);

  const expectedId0 = `${slugifyHeading("Cài đặt & Cấu hình Ansible")}-0`;
  const expectedId1 = `${slugifyHeading("Bước 1: Chạy Playbook")}-1`;

  assert.equal(result.toc.length, 2);
  assert.deepEqual(result.toc[0], {
    id: expectedId0,
    text: "Cài đặt & Cấu hình Ansible",
    level: 2,
  });
  assert.deepEqual(result.toc[1], {
    id: expectedId1,
    text: "Bước 1: Chạy Playbook",
    level: 3,
  });
  assert.ok(
    result.html.includes(
      `<h2 id="${expectedId0}">Cài đặt &amp; Cấu hình <code>Ansible</code><a href="#${expectedId0}" class="heading-anchor-link" aria-label="Jump to Cài đặt &amp; Cấu hình Ansible">#</a></h2>`,
    ),
  );
  assert.ok(
    result.html.includes(
      `<h3 id="${expectedId1}">Bước 1: Chạy Playbook<a href="#${expectedId1}" class="heading-anchor-link" aria-label="Jump to Bước 1: Chạy Playbook">#</a></h3>`,
    ),
  );
});
