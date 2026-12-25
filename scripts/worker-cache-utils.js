/**
 * Pure Cloudflare Worker edge-cache hygiene utilities.
 *
 * Designed with zero Node-only dependencies so the exact same code is:
 * 1. Embedded verbatim into `.open-next/worker.js` by `scripts/patch-opennext-worker.js`
 * 2. Imported directly by unit tests (`tests/unit/worker-cache-utils.test.mjs`)
 */

const BYPASS_CACHE_PREFIXES = [
    "/admin",
    "/login",
    "/register",
    "/account",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/newsletter/confirm",
    "/api/",
    "/_next/",
    "/cdn-cgi/",
];

const STATIC_ROOT_PAGES = new Set([
    "/about",
    "/contact",
    "/search",
    "/newsletter",
    "/privacy-policy",
    "/terms-of-service",
    "/cookie-policy",
    "/dmca-policy",
]);

const ROUTE_ALLOWED_QUERY_PARAMS = {
    search: ["category", "page", "q", "sort", "tag"],
    category: ["category", "page", "q", "sort"],
    blogIndex: ["category", "page", "q", "sort"],
};

const CACHE_VERSION_TTL_MS = 30_000;
const CACHE_VERSION_COLD_TIMEOUT_MS = 1_500;

function isCacheablePublicWebPage(pathname) {
    if (!pathname || typeof pathname !== "string") return false;
    if (
        pathname === "/vi" ||
        pathname === "/en" ||
        pathname.startsWith("/vi/") ||
        pathname.startsWith("/en/")
    ) {
        return false;
    }
    for (const prefix of BYPASS_CACHE_PREFIXES) {
        if (
            pathname === prefix ||
            pathname.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`)
        ) {
            return false;
        }
    }
    return true;
}

function getAllowedQueryParamsForPath(pathname) {
    if (pathname === "/search" || pathname.startsWith("/search/")) {
        return ROUTE_ALLOWED_QUERY_PARAMS.search;
    }
    if (pathname === "/category" || pathname.startsWith("/category/")) {
        return ROUTE_ALLOWED_QUERY_PARAMS.category;
    }
    if (pathname === "/blog") {
        return ROUTE_ALLOWED_QUERY_PARAMS.blogIndex;
    }
    return [];
}

function buildNormalizedPageCacheUrl(rawUrl, options) {
    const parsed = rawUrl instanceof URL ? rawUrl : new URL(String(rawUrl));
    const allowed = getAllowedQueryParamsForPath(parsed.pathname);
    const cacheUrl = new URL(`${parsed.origin}${parsed.pathname}`);

    if (allowed.length > 0) {
        for (const key of allowed) {
            const values = parsed.searchParams.getAll(key);
            for (const value of values) {
                if (value !== "") {
                    cacheUrl.searchParams.append(key, value);
                }
            }
        }
    }

    const buildId = options?.buildId || "dev";
    const cacheVersion = options?.cacheVersion || "v1";
    const routeHash = options?.routeHash || "default";
    const locale = options?.locale || "vi";
    const isRsc = options?.isRsc ? "1" : "0";

    cacheUrl.searchParams.set("__cv", `${buildId}_${cacheVersion}_${routeHash}`);
    cacheUrl.searchParams.set("__loc", locale);
    cacheUrl.searchParams.set("__rsc", isRsc);

    return cacheUrl.toString();
}

function buildPageCacheKey(rawUrl, options) {
    return new Request(buildNormalizedPageCacheUrl(rawUrl, options), {
        method: "GET",
    });
}

function getRouteCodeHash(pathname, routeCodeHashes) {
    const hashes = routeCodeHashes || {};
    if (pathname === "/") return hashes.home || hashes.default || "default";
    if (pathname === "/category" || pathname.startsWith("/category/")) {
        return hashes.category || hashes.default || "default";
    }
    if (pathname === "/blog" || pathname.startsWith("/blog/")) {
        return hashes.blog || hashes.default || "default";
    }
    if (pathname.startsWith("/tag/")) return hashes.tag || hashes.default || "default";
    if (pathname.startsWith("/author/")) return hashes.author || hashes.default || "default";
    if (pathname === "/search" || pathname.startsWith("/search/")) {
        return hashes.search || hashes.default || "default";
    }
    if (pathname === "/about" || pathname.startsWith("/about/")) {
        return hashes.about || hashes.default || "default";
    }
    if (pathname === "/contact" || pathname.startsWith("/contact/")) {
        return hashes.contact || hashes.default || "default";
    }
    if (pathname === "/newsletter" || pathname.startsWith("/newsletter/")) {
        return hashes.newsletter || hashes.default || "default";
    }
    if (
        pathname === "/privacy-policy" ||
        pathname === "/terms-of-service" ||
        pathname === "/cookie-policy" ||
        pathname === "/dmca-policy"
    ) {
        return hashes.policy || hashes.default || "default";
    }
    if (
        pathname === "/robots.txt" ||
        pathname === "/rss.xml" ||
        pathname.endsWith("sitemap.xml") ||
        pathname.endsWith("sitemap_index.xml")
    ) {
        return hashes.seo || hashes.default || "default";
    }

    // Root-level clean article slugs (e.g. /tim-hieu-ve-ansible) are rendered by
    // app/[locale]/[[...segments]]/page.tsx -> app/(main)/blog/[slug]/blog-detail-client.tsx
    const trimmed =
        pathname.length > 1 && pathname.endsWith("/")
            ? pathname.slice(0, -1)
            : pathname;
    const segments = trimmed.split("/").filter(Boolean);
    if (
        segments.length === 1 &&
        !segments[0].includes(".") &&
        !STATIC_ROOT_PAGES.has(`/${segments[0]}`)
    ) {
        return hashes.blog || hashes.default || "default";
    }

    return hashes.default || "default";
}

function getCookieLocale(request) {
    const cookie = request.headers.get("cookie") || "";
    const match = cookie.match(/(?:^|;\s*)preferred_locale=(en|vi)/);
    return match ? match[1] : "vi";
}

function withVaryCookie(headers) {
    const existing = headers.get("Vary") || "";
    const parts = existing
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    if (!parts.some((v) => v.toLowerCase() === "cookie")) {
        parts.push("Cookie");
    }
    headers.set("Vary", parts.join(", "));
}

function isNextRscOrPrefetchRequest(request, parsedUrl) {
    if (!request) return false;
    const headers = request.headers;
    if (
        headers.get("rsc") === "1" ||
        headers.get("next-router-prefetch") === "1" ||
        Boolean(headers.get("next-router-segment-prefetch")) ||
        Boolean(headers.get("next-router-state-tree"))
    ) {
        return true;
    }
    try {
        const url =
            parsedUrl instanceof URL
                ? parsedUrl
                : new URL(request.url);
        if (url.searchParams.has("_rsc")) {
            return true;
        }
    } catch {
        // Ignore malformed URL
    }
    return false;
}

function isCacheableDocumentResponse(response) {
    if (!response || response.status !== 200) return false;
    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("text/x-component")) {
        return false;
    }
    return true;
}

function canUseEdgePageCache(request, pathnameOrUrl, edgeCache) {
    if (!edgeCache) return false;
    if (request.method !== "GET" && request.method !== "HEAD") return false;
    if (request.headers.get("authorization")) return false;
    const parsedUrl = pathnameOrUrl instanceof URL ? pathnameOrUrl : null;
    const pathname = parsedUrl ? parsedUrl.pathname : pathnameOrUrl;
    if (isNextRscOrPrefetchRequest(request, parsedUrl)) return false;
    return isCacheablePublicWebPage(pathname);
}

function createCacheVersionResolver(config) {
    const ttlMs = config?.ttlMs ?? CACHE_VERSION_TTL_MS;
    const coldTimeoutMs = config?.coldTimeoutMs ?? CACHE_VERSION_COLD_TIMEOUT_MS;
    const nowFn = config?.now ?? (() => Date.now());
    const versionUrl =
        config?.versionUrl || "https://api.dailydevops.blog/api/v1/cache-version";

    let version = "v1";
    let fetchedAt = 0;
    let initialized = false;
    let inFlightRefresh = null;

    async function fetchLatest(apiService) {
        if (!apiService || typeof apiService.fetch !== "function") {
            return version;
        }
        try {
            const res = await apiService.fetch(new Request(versionUrl));
            if (res && res.ok) {
                const json = await res.json();
                if (json && json.version) {
                    version = String(json.version);
                }
            }
            fetchedAt = nowFn();
            initialized = true;
        } catch {
            // Keep existing version; advance fetchedAt slightly only if already initialized
            // so transient API failures don't hammer /api/v1/cache-version on every request.
            if (initialized) {
                fetchedAt = nowFn();
            }
        }
        return version;
    }

    function triggerRefresh(apiService) {
        if (!inFlightRefresh) {
            inFlightRefresh = fetchLatest(apiService).finally(() => {
                inFlightRefresh = null;
            });
        }
        return inFlightRefresh;
    }

    async function getVersion(apiService, ctx) {
        if (!apiService || typeof apiService.fetch !== "function") {
            return version;
        }

        const now = nowFn();
        if (initialized && now - fetchedAt < ttlMs) {
            return version;
        }

        const refreshPromise = triggerRefresh(apiService);

        if (!initialized) {
            // Cold isolate: await initial version with bounded timeout so invalidation
            // takes effect immediately on new isolates without risking an indefinite stall.
            if (ctx && typeof ctx.waitUntil === "function") {
                ctx.waitUntil(refreshPromise);
            }
            let timeoutId = null;
            try {
                await Promise.race([
                    refreshPromise,
                    new Promise((resolve) => {
                        timeoutId = setTimeout(resolve, coldTimeoutMs);
                    }),
                ]);
            } finally {
                if (timeoutId !== null) {
                    clearTimeout(timeoutId);
                }
            }
            return version;
        }

        // Warm isolate past TTL: stale-while-revalidate (non-blocking HIT path).
        // Return current version immediately and refresh in background via ctx.waitUntil.
        if (ctx && typeof ctx.waitUntil === "function") {
            ctx.waitUntil(refreshPromise);
        }
        return version;
    }

    return {
        getVersion,
        getState() {
            return { version, fetchedAt, initialized, refreshing: Boolean(inFlightRefresh) };
        },
    };
}

function buildEdgeHitResponse(cachedPage, meta, isHead) {
    const hitHeaders = new Headers(cachedPage.headers);
    hitHeaders.set("Cache-Control", "public, max-age=0, must-revalidate");
    withVaryCookie(hitHeaders);
    hitHeaders.set("X-Edge-Cache", "HIT");
    hitHeaders.set("X-Cache-Version", `${meta.buildId}_${meta.cacheVersion}`);
    hitHeaders.set("X-Route-Hash", meta.routeHash);

    if (isHead && cachedPage.body && typeof cachedPage.body.cancel === "function") {
        cachedPage.body.cancel().catch(() => {});
    }

    return new Response(isHead ? null : cachedPage.body, {
        status: cachedPage.status,
        headers: hitHeaders,
    });
}

function buildEdgeMissResponse(ssrResp, pageCacheKey, edgeCache, ctx, meta, isHead) {
    const edgeHeaders = new Headers(ssrResp.headers);
    edgeHeaders.set(
        "Cache-Control",
        "public, s-maxage=86400, stale-while-revalidate=604800"
    );
    edgeHeaders.set(
        "CDN-Cache-Control",
        "public, max-age=86400, stale-while-revalidate=604800"
    );
    withVaryCookie(edgeHeaders);
    edgeHeaders.delete("set-cookie");

    let edgeBody = null;
    let clientBody = null;
    if (isHead) {
        // On HEAD miss, SSR ran as GET so we cache the real HTML body without tee()
        // and return a 0-byte body to the HEAD caller.
        edgeBody = ssrResp.body || null;
        clientBody = null;
    } else if (ssrResp.body && typeof ssrResp.body.tee === "function") {
        [edgeBody, clientBody] = ssrResp.body.tee();
    } else {
        edgeBody = ssrResp.body || null;
        clientBody = ssrResp.body || null;
    }

    const edgeCacheResp = new Response(edgeBody, {
        status: 200,
        headers: edgeHeaders,
    });

    if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(edgeCache.put(pageCacheKey, edgeCacheResp));
    }

    const clientHeaders = new Headers(edgeHeaders);
    clientHeaders.set("Cache-Control", "public, max-age=0, must-revalidate");
    clientHeaders.set("X-Edge-Cache", "MISS");
    clientHeaders.set("X-Cache-Version", `${meta.buildId}_${meta.cacheVersion}`);
    clientHeaders.set("X-Route-Hash", meta.routeHash);

    return new Response(clientBody, {
        status: 200,
        headers: clientHeaders,
    });
}

function getRequestScopedApiService(globalObj) {
    const target = globalObj || globalThis;
    const cfContext = target[Symbol.for("__cloudflare-context__")];
    return cfContext && cfContext.env ? cfContext.env.API_SERVICE : null;
}

/* __WORKER_EXPORTS_START__ */
if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        BYPASS_CACHE_PREFIXES,
        ROUTE_ALLOWED_QUERY_PARAMS,
        CACHE_VERSION_TTL_MS,
        CACHE_VERSION_COLD_TIMEOUT_MS,
        isCacheablePublicWebPage,
        getAllowedQueryParamsForPath,
        buildNormalizedPageCacheUrl,
        buildPageCacheKey,
        getRouteCodeHash,
        getCookieLocale,
        withVaryCookie,
        isNextRscOrPrefetchRequest,
        isCacheableDocumentResponse,
        canUseEdgePageCache,
        createCacheVersionResolver,
        buildEdgeHitResponse,
        buildEdgeMissResponse,
        getRequestScopedApiService,
    };
}
/* __WORKER_EXPORTS_END__ */
