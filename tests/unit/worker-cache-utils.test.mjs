import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const utils = require("../../scripts/worker-cache-utils.js");
const patcher = require("../../scripts/patch-opennext-worker.js");

describe("worker-cache-utils — cache key whitelist & normalization", () => {
  const baseOpts = {
    buildId: "build123",
    cacheVersion: "v999",
    routeHash: "abcd1234",
    locale: "vi",
    isRsc: false,
  };

  it("strips tracking and unknown query params from homepage cache key", () => {
    const rootKey = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/",
      baseOpts,
    );
    const utmKey = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/?utm_source=test&utm_medium=social&fbclid=xyz&gclid=abc",
      baseOpts,
    );
    const fooKey = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/?foo=bar",
      baseOpts,
    );
    const searchOnHomeKey = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/?search=docker",
      baseOpts,
    );

    assert.equal(utmKey, rootKey);
    assert.equal(fooKey, rootKey);
    assert.equal(searchOnHomeKey, rootKey);
    assert.ok(!rootKey.includes("utm_source"));
    assert.ok(!rootKey.includes("foo="));
  });

  it("preserves whitelisted params on /search and strips unknown params, sorted canonically", () => {
    const urlA = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/search?page=2&q=docker&utm_source=x&foo=bar&sort=popular",
      baseOpts,
    );
    const urlB = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/search?q=docker&sort=popular&page=2&fbclid=999",
      baseOpts,
    );
    const parsed = new URL(urlA);

    assert.equal(urlA, urlB);
    assert.equal(parsed.searchParams.get("q"), "docker");
    assert.equal(parsed.searchParams.get("page"), "2");
    assert.equal(parsed.searchParams.get("sort"), "popular");
    assert.equal(parsed.searchParams.get("utm_source"), null);
    assert.equal(parsed.searchParams.get("foo"), null);
    assert.equal(parsed.searchParams.get("fbclid"), null);
  });

  it("preserves listing params on /category/* and strips arbitrary params", () => {
    const key = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/category/devops?page=2&sort=oldest&utm_campaign=spring",
      baseOpts,
    );
    const parsed = new URL(key);
    assert.equal(parsed.searchParams.get("page"), "2");
    assert.equal(parsed.searchParams.get("sort"), "oldest");
    assert.equal(parsed.searchParams.get("utm_campaign"), null);
  });

  it("prevents client query string from spoofing internal __cv/__loc/__rsc params", () => {
    const key = utils.buildNormalizedPageCacheUrl(
      "https://dailydevops.blog/search?q=k8s&__cv=evil&__loc=en&__rsc=1",
      baseOpts,
    );
    const parsed = new URL(key);
    assert.equal(parsed.searchParams.get("__cv"), "build123_v999_abcd1234");
    assert.equal(parsed.searchParams.get("__loc"), "vi");
    assert.equal(parsed.searchParams.get("__rsc"), "0");
  });

  it("produces identical GET cache key for both GET and HEAD requests", () => {
    const keyForGet = utils.buildPageCacheKey(
      "https://dailydevops.blog/tim-hieu-ve-ansible?utm_source=x",
      baseOpts,
    );
    const keyForHead = utils.buildPageCacheKey(
      "https://dailydevops.blog/tim-hieu-ve-ansible",
      baseOpts,
    );
    assert.equal(keyForGet.method, "GET");
    assert.equal(keyForHead.method, "GET");
    assert.equal(keyForGet.url, keyForHead.url);
  });
});

describe("worker-cache-utils — public vs private route eligibility", () => {
  const fakeCache = { match: async () => null, put: async () => {} };

  it("allows GET and HEAD on public HTML routes", () => {
    for (const path of [
      "/",
      "/category/devops",
      "/tim-hieu-ve-ansible",
      "/search",
      "/about",
      "/robots.txt",
    ]) {
      assert.equal(
        utils.canUseEdgePageCache(
          new Request(`https://dailydevops.blog${path}`, { method: "GET" }),
          path,
          fakeCache,
        ),
        true,
        `GET ${path} should be cacheable`,
      );
      assert.equal(
        utils.canUseEdgePageCache(
          new Request(`https://dailydevops.blog${path}`, { method: "HEAD" }),
          path,
          fakeCache,
        ),
        true,
        `HEAD ${path} should be cacheable`,
      );
    }
  });

  it("bypasses cache on private/auth/admin/API/token/locale-redirect routes and Authorization header", () => {
    for (const path of [
      "/login",
      "/admin",
      "/admin/articles",
      "/account",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/verify-email",
      "/newsletter/confirm",
      "/api/v1/posts",
      "/_next/static/chunk.js",
      "/vi",
      "/en",
      "/vi/tim-hieu-ve-ansible",
      "/en/understanding-ansible",
    ]) {
      assert.equal(
        utils.canUseEdgePageCache(
          new Request(`https://dailydevops.blog${path}`, { method: "GET" }),
          path,
          fakeCache,
        ),
        false,
        `GET ${path} must NOT be cacheable`,
      );
      assert.equal(
        utils.canUseEdgePageCache(
          new Request(`https://dailydevops.blog${path}`, { method: "HEAD" }),
          path,
          fakeCache,
        ),
        false,
        `HEAD ${path} must NOT be cacheable`,
      );
    }

    assert.equal(
      utils.canUseEdgePageCache(
        new Request("https://dailydevops.blog/", {
          method: "GET",
          headers: { Authorization: "Bearer secret" },
        }),
        "/",
        fakeCache,
      ),
      false,
    );

    assert.equal(
      utils.canUseEdgePageCache(
        new Request("https://dailydevops.blog/", { method: "POST" }),
        "/",
        fakeCache,
      ),
      false,
    );
  });

  it("bypasses edge page cache for all Next.js RSC, prefetch, state-tree, and _rsc requests", () => {
    const rscCases = [
      {
        label: "RSC nav header",
        req: new Request("https://dailydevops.blog/prometheus-grafana-monitoring", {
          method: "GET",
          headers: { RSC: "1" },
        }),
      },
      {
        label: "RSC prefetch header",
        req: new Request("https://dailydevops.blog/prometheus-grafana-monitoring", {
          method: "GET",
          headers: { RSC: "1", "Next-Router-Prefetch": "1" },
        }),
      },
      {
        label: "Next-Router-Segment-Prefetch header",
        req: new Request("https://dailydevops.blog/", {
          method: "GET",
          headers: { "Next-Router-Segment-Prefetch": "/_tree" },
        }),
      },
      {
        label: "Next-Router-State-Tree header",
        req: new Request("https://dailydevops.blog/category/devops", {
          method: "GET",
          headers: { "Next-Router-State-Tree": "%5B%22%22%5D" },
        }),
      },
      {
        label: "_rsc query param without RSC header",
        req: new Request("https://dailydevops.blog/tim-hieu-ve-ansible?_rsc=abc123", {
          method: "GET",
        }),
      },
    ];

    for (const tc of rscCases) {
      const parsed = new URL(tc.req.url);
      assert.equal(
        utils.isNextRscOrPrefetchRequest(tc.req, parsed),
        true,
        `${tc.label} must be detected as RSC/prefetch`,
      );
      assert.equal(
        utils.canUseEdgePageCache(tc.req, parsed, fakeCache),
        false,
        `${tc.label} must bypass edge page cache`,
      );
    }

    assert.equal(
      utils.isCacheableDocumentResponse(
        new Response("0:{}", {
          status: 200,
          headers: { "Content-Type": "text/x-component" },
        }),
      ),
      false,
      "text/x-component flight response must never be cached as document",
    );
    assert.equal(
      utils.isCacheableDocumentResponse(
        new Response("<!doctype html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
      ),
      true,
    );
  });

  it("separates cache keys cleanly by normalized locale (vi vs en)", () => {
    const viKey = utils.buildNormalizedPageCacheUrl("https://dailydevops.blog/", {
      buildId: "b1",
      cacheVersion: "v1",
      routeHash: "h1",
      locale: "vi",
      isRsc: false,
    });
    const enKey = utils.buildNormalizedPageCacheUrl("https://dailydevops.blog/", {
      buildId: "b1",
      cacheVersion: "v1",
      routeHash: "h1",
      locale: "en",
      isRsc: false,
    });
    assert.notEqual(viKey, enKey);
    assert.equal(new URL(viKey).searchParams.get("__loc"), "vi");
    assert.equal(new URL(enKey).searchParams.get("__loc"), "en");
  });
});

describe("worker-cache-utils — HEAD/GET response consistency & cache warming", () => {
  it("HEAD miss caches full GET body and subsequent GET hit serves full HTML without poisoning", async () => {
    const store = new Map();
    const waitUntilPromises = [];
    const ctx = { waitUntil: (p) => waitUntilPromises.push(p) };
    const edgeCache = {
      async match(req) {
        const stored = store.get(req.url);
        return stored ? stored.clone() : undefined;
      },
      async put(req, resp) {
        const bodyText = await resp.text();
        store.set(
          req.url,
          new Response(bodyText, { status: resp.status, headers: resp.headers }),
        );
      },
    };

    const meta = {
      buildId: "b1",
      cacheVersion: "v2",
      routeHash: "h1",
    };
    const cacheKey = utils.buildPageCacheKey("https://dailydevops.blog/", {
      ...meta,
      locale: "vi",
      isRsc: false,
    });

    // 1. HEAD miss executes SSR as GET and warms edgeCache
    const ssrResp = new Response("<html><body>Hello DevOps</body></html>", {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
        "Set-Cookie": "should-be-stripped=1",
      },
    });
    const headMissResp = utils.buildEdgeMissResponse(
      ssrResp,
      cacheKey,
      edgeCache,
      ctx,
      meta,
      true,
    );
    await Promise.all(waitUntilPromises);

    assert.equal(headMissResp.status, 200);
    assert.equal(await headMissResp.text(), "");
    assert.equal(
      headMissResp.headers.get("Cache-Control"),
      "public, max-age=0, must-revalidate",
    );
    assert.equal(
      headMissResp.headers.get("CDN-Cache-Control"),
      "public, max-age=86400, stale-while-revalidate=604800",
    );
    assert.equal(headMissResp.headers.get("X-Edge-Cache"), "MISS");
    assert.equal(headMissResp.headers.get("set-cookie"), null);
    assert.ok(headMissResp.headers.get("Vary")?.includes("Cookie"));

    // 2. Subsequent GET hits the cache warmed by HEAD and gets the FULL HTML body
    const cachedForGet = await edgeCache.match(cacheKey);
    const getHitResp = utils.buildEdgeHitResponse(cachedForGet, meta, false);
    assert.equal(getHitResp.status, 200);
    assert.equal(
      await getHitResp.text(),
      "<html><body>Hello DevOps</body></html>",
    );
    assert.equal(getHitResp.headers.get("X-Edge-Cache"), "HIT");
    assert.equal(
      getHitResp.headers.get("Cache-Control"),
      "public, max-age=0, must-revalidate",
    );

    // 3. Subsequent HEAD hits cache and returns matching headers with empty body
    const cachedForHead = await edgeCache.match(cacheKey);
    const headHitResp = utils.buildEdgeHitResponse(cachedForHead, meta, true);
    assert.equal(headHitResp.status, 200);
    assert.equal(await headHitResp.text(), "");
    assert.equal(headHitResp.headers.get("X-Edge-Cache"), "HIT");
    assert.equal(
      headHitResp.headers.get("Cache-Control"),
      getHitResp.headers.get("Cache-Control"),
    );
    assert.equal(
      headHitResp.headers.get("CDN-Cache-Control"),
      getHitResp.headers.get("CDN-Cache-Control"),
    );
  });
});

describe("worker-cache-utils — route code hashes & homepage/article hash coverage", () => {
  it("routes root-level article slugs to blog hash and homepage to home hash", () => {
    const hashes = {
      home: "home1111",
      blog: "blog2222",
      category: "cat33333",
      search: "srch4444",
      seo: "seo55555",
      default: "def99999",
    };

    assert.equal(utils.getRouteCodeHash("/", hashes), "home1111");
    assert.equal(
      utils.getRouteCodeHash("/tim-hieu-ve-ansible", hashes),
      "blog2222",
    );
    assert.equal(
      utils.getRouteCodeHash("/category/devops", hashes),
      "cat33333",
    );
    assert.equal(utils.getRouteCodeHash("/search", hashes), "srch4444");
    assert.equal(utils.getRouteCodeHash("/robots.txt", hashes), "seo55555");
  });

  it("homepage hash includes components/blog/home files (not just empty components/home)", () => {
    const collectedHomeFiles = patcher
      .collectFiles("components/blog/home")
      .map((f) => f.replace(/\\/g, "/"));
    assert.ok(
      collectedHomeFiles.some((f) => f.endsWith("components/blog/home/blog-hero.tsx")),
      "components/blog/home/blog-hero.tsx must exist and be hashable",
    );
    assert.notEqual(patcher.routeCodeHashes.home, patcher.routeCodeHashes.default);
    assert.notEqual(patcher.routeCodeHashes.blog, patcher.routeCodeHashes.default);
  });
});

describe("worker-cache-utils — non-blocking SWR cache-version resolver", () => {
  it("awaits on cold start, serves immediately within TTL, and refreshes non-blocking on stale hit", async () => {
    let now = 1_000_000;
    let fetchCount = 0;
    let remoteVersion = "v100";
    let resolveSlowRefresh = null;

    const apiService = {
      fetch() {
        fetchCount += 1;
        if (fetchCount === 1) {
          return Promise.resolve(
            new Response(JSON.stringify({ version: remoteVersion }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
          );
        }
        // Second call (stale background refresh) is intentionally slow
        return new Promise((resolve) => {
          resolveSlowRefresh = () =>
            resolve(
              new Response(JSON.stringify({ version: remoteVersion }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
              }),
            );
        });
      },
    };

    const bgTasks = [];
    const ctx = { waitUntil: (p) => bgTasks.push(p) };
    const resolver = utils.createCacheVersionResolver({
      ttlMs: 30_000,
      coldTimeoutMs: 500,
      now: () => now,
    });

    // 1. Cold start awaits initial version
    const v1 = await resolver.getVersion(apiService, ctx);
    assert.equal(v1, "v100");
    assert.equal(fetchCount, 1);

    // 2. Within 30s TTL: returns cached version without hitting apiService
    now += 10_000;
    const v2 = await resolver.getVersion(apiService, ctx);
    assert.equal(v2, "v100");
    assert.equal(fetchCount, 1);

    // 3. After 30s TTL: returns stale v100 IMMEDIATELY without waiting on slow refresh,
    //    and deduplicates concurrent stale requests into a single background fetch
    now += 25_000;
    remoteVersion = "v200";
    const [v3a, v3b] = await Promise.all([
      resolver.getVersion(apiService, ctx),
      resolver.getVersion(apiService, ctx),
    ]);
    assert.equal(v3a, "v100");
    assert.equal(v3b, "v100");
    assert.equal(fetchCount, 2, "concurrent stale calls must deduplicate");
    assert.ok(bgTasks.length >= 2, "background refresh must be attached to ctx.waitUntil");

    // 4. Once background refresh completes, next request sees new version v200
    resolveSlowRefresh();
    await Promise.all(bgTasks);
    const v4 = await resolver.getVersion(apiService, ctx);
    assert.equal(v4, "v200");
    assert.equal(fetchCount, 2);
  });

  it("reads API_SERVICE from request-scoped OpenNext AsyncLocalStorage symbol", () => {
    const fakeService = { fetch: async () => new Response("ok") };
    const mockGlobal = {
      [Symbol.for("__cloudflare-context__")]: {
        env: { API_SERVICE: fakeService },
      },
    };
    assert.equal(utils.getRequestScopedApiService(mockGlobal), fakeService);
    assert.equal(utils.getRequestScopedApiService({}), null);
  });
});
