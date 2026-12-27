import assert from "node:assert/strict";
import test from "node:test";
import {
  INDEXABLE_ROBOTS,
  ROBOTS_DISALLOWED_PATHS,
  buildContactMetadata,
  buildHomeMetadata,
  buildNotFoundMetadata,
  buildRootMetadata,
  buildTagMetadata,
  buildWebsiteJsonLd,
  humanizeTagSlug,
  normalizeTagSlug,
} from "../../lib/seo/public-metadata";

const SITE = "https://dailydevops.blog";

test("buildRootMetadata omits global canonical, robots, and openGraph.url to prevent leaking homepage metadata onto 404 routes", () => {
  const root = buildRootMetadata(SITE);
  assert.equal(root.metadataBase?.toString(), `${SITE}/`);
  assert.equal(root.alternates, undefined);
  assert.equal(root.robots, undefined);
  assert.equal(root.openGraph, undefined);
  assert.deepEqual(root.title, {
    default: "DevOps Blog - Automate Everything, Deploy Anywhere",
    template: "%s | DevOps Blog",
  });
  assert.equal(root.manifest, "/site.webmanifest");
});

test("buildHomeMetadata sets homepage canonical, og:url, and index/follow robots for vi and en", () => {
  const vi = buildHomeMetadata("vi", SITE);
  assert.equal(vi.title, "Daily DevOps — Automate Everything, Deploy Anywhere");
  assert.equal(vi.alternates?.canonical, SITE);
  assert.equal(vi.openGraph?.url, SITE);
  assert.deepEqual(vi.robots, INDEXABLE_ROBOTS);

  const en = buildHomeMetadata("en", SITE);
  assert.equal(en.title, "DevOps Blog - Automate Everything, Deploy Anywhere");
  assert.equal(en.alternates?.canonical, SITE);
  assert.equal(en.openGraph?.url, SITE);
  assert.deepEqual(en.robots, INDEXABLE_ROBOTS);
});

test("buildNotFoundMetadata enforces noindex/nofollow, canonical null, and no og:url", () => {
  const vi = buildNotFoundMetadata("vi");
  assert.equal(vi.title, "Không tìm thấy trang");
  assert.equal(vi.alternates?.canonical, null);
  assert.deepEqual(vi.robots, { index: false, follow: false });
  assert.equal(vi.openGraph, undefined);

  const en = buildNotFoundMetadata("en");
  assert.equal(en.title, "Page Not Found");
  assert.equal(en.alternates?.canonical, null);
  assert.deepEqual(en.robots, { index: false, follow: false });
  assert.equal(en.openGraph, undefined);
});

test("buildContactMetadata returns dedicated contact title, canonical, OG, and noindex/follow for vi and en", () => {
  const vi = buildContactMetadata("vi", SITE);
  assert.equal(vi.title, "Liên hệ Daily DevOps");
  assert.equal(vi.alternates?.canonical, `${SITE}/contact`);
  assert.equal(vi.openGraph?.url, `${SITE}/contact`);
  assert.deepEqual(vi.robots, { index: false, follow: true });

  const en = buildContactMetadata("en", SITE);
  assert.equal(en.title, "Contact Daily DevOps");
  assert.equal(en.alternates?.canonical, `${SITE}/contact`);
  assert.equal(en.openGraph?.url, `${SITE}/contact`);
  assert.deepEqual(en.robots, { index: false, follow: true });
});

test("buildTagMetadata returns tag-specific title, canonical, OG, and noindex/follow for valid tags", () => {
  const vi = buildTagMetadata({
    tag: { name: "Docker", slug: "docker" },
    locale: "vi",
    siteUrl: SITE,
  });
  assert.equal(vi.title, "Bài viết gắn thẻ #Docker");
  assert.equal(vi.alternates?.canonical, `${SITE}/tag/docker`);
  assert.equal(vi.openGraph?.url, `${SITE}/tag/docker`);
  assert.deepEqual(vi.robots, { index: false, follow: true });

  const leadingSlash = buildTagMetadata({
    tag: { name: "containerization", slug: "/containerization" },
    locale: "en",
    siteUrl: SITE,
  });
  assert.equal(leadingSlash.title, "#containerization Articles");
  assert.equal(
    leadingSlash.alternates?.canonical,
    `${SITE}/tag/containerization`,
  );
  assert.deepEqual(leadingSlash.robots, { index: false, follow: true });
});

test("buildTagMetadata returns not-found metadata with noindex/nofollow and suppresses root canonical when tag is missing", () => {
  const missingVi = buildTagMetadata({
    tag: null,
    locale: "vi",
    siteUrl: SITE,
  });
  assert.equal(missingVi.title, "Không tìm thấy thẻ");
  assert.equal(missingVi.alternates?.canonical, null);
  assert.deepEqual(missingVi.robots, { index: false, follow: false });

  const missingEn = buildTagMetadata({
    tag: null,
    locale: "en",
    siteUrl: SITE,
  });
  assert.equal(missingEn.title, "Tag Not Found");
  assert.equal(missingEn.alternates?.canonical, null);
  assert.deepEqual(missingEn.robots, { index: false, follow: false });
});

test("buildWebsiteJsonLd uses /search?q={search_term_string} and never emits /?search=", () => {
  const ld = buildWebsiteJsonLd(SITE);
  assert.equal(ld["@type"], "WebSite");
  assert.equal(ld.url, SITE);
  assert.equal(ld.potentialAction["@type"], "SearchAction");
  assert.equal(
    ld.potentialAction.target.urlTemplate,
    `${SITE}/search?q={search_term_string}`,
  );
  assert.equal(
    ld.potentialAction["query-input"],
    "required name=search_term_string",
  );
  assert.equal(JSON.stringify(ld).includes("/?search="), false);
});

test("ROBOTS_DISALLOWED_PATHS blocks /*?search= while preserving /tag, /tag/, and /search without blocking homepage", () => {
  const list: string[] = [...ROBOTS_DISALLOWED_PATHS];
  assert.ok(list.includes("/*?search="));
  assert.ok(list.includes("/search"));
  assert.ok(list.includes("/tag"));
  assert.ok(list.includes("/tag/"));
  assert.equal(list.includes("/"), false);
  assert.equal(list.includes("/category"), false);
});

test("normalizeTagSlug and humanizeTagSlug handle clean and leading-slash slugs safely", () => {
  assert.equal(normalizeTagSlug("/containerization"), "containerization");
  assert.equal(humanizeTagSlug("github-actions"), "Github Actions");
});
