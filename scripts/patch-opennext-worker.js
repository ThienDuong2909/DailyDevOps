/**
 * Post-build patch for @opennextjs/cloudflare worker.js:
 * - Preserves API_SERVICE Service Binding interception for SSR & client /api/v1/* calls
 *   using OpenNext's request-scoped AsyncLocalStorage context (no mutable global env)
 * - Preserves Cloudflare Edge Cache (caches.default) with:
 *   - Unified GET/HEAD lookup & cache warming (HEAD never poisons cache or returns private)
 *   - Per-route query parameter whitelist (strips tracking/unknown params like utm_*, foo)
 *   - Non-blocking stale-while-revalidate /api/v1/cache-version refresh (30s TTL)
 *   - Granular per-route code hashes (including components/blog/home and root article slugs)
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const workerPath = path.join(rootDir, '.open-next', 'worker.js');
const utilsPath = path.join(__dirname, 'worker-cache-utils.js');
const buildIdFile = path.join(rootDir, '.next', 'BUILD_ID');
const buildId = fs.existsSync(buildIdFile)
    ? fs.readFileSync(buildIdFile, 'utf8').trim()
    : Date.now().toString(36);

function collectFiles(targetPath, acc = []) {
    const fullPath = path.join(rootDir, targetPath);
    if (!fs.existsSync(fullPath)) return acc;
    const stat = fs.statSync(fullPath);
    if (stat.isFile()) {
        acc.push(fullPath);
    } else if (stat.isDirectory()) {
        for (const entry of fs.readdirSync(fullPath).sort()) {
            collectFiles(path.join(targetPath, entry), acc);
        }
    }
    return acc;
}

function hashPaths(relativePaths) {
    const hash = crypto.createHash('sha256');
    const files = [];
    for (const rel of relativePaths) {
        collectFiles(rel, files);
    }
    for (const file of files) {
        hash.update(path.relative(rootDir, file).replace(/\\/g, '/'));
        hash.update(fs.readFileSync(file));
    }
    return hash.digest('hex').slice(0, 8);
}

const baseLayoutPaths = [
    'app/layout.tsx',
    'app/globals.css',
    'app/(main)/layout.tsx',
    'app/[locale]',
    'lib',
    'stores',
    'hooks',
    'components/layout',
    'components/ui',
    'components/shared',
    'components/i18n',
];

const routeCodeHashes = {
    home: hashPaths([
        ...baseLayoutPaths,
        'app/(main)/page.tsx',
        'components/blog/home',
        'components/blog/post-card.tsx',
        'components/home',
    ]),
    blog: hashPaths([...baseLayoutPaths, 'app/(main)/blog', 'components/blog']),
    category: hashPaths([...baseLayoutPaths, 'app/(main)/category', 'components/blog']),
    tag: hashPaths([...baseLayoutPaths, 'app/(main)/tag', 'components/blog']),
    author: hashPaths([...baseLayoutPaths, 'app/(main)/author', 'components/blog']),
    search: hashPaths([
        ...baseLayoutPaths,
        'app/(main)/search',
        'components/blog',
        'components/search',
    ]),
    about: hashPaths([...baseLayoutPaths, 'app/(main)/about']),
    contact: hashPaths([...baseLayoutPaths, 'app/(main)/contact']),
    newsletter: hashPaths([...baseLayoutPaths, 'app/(main)/newsletter']),
    policy: hashPaths([
        ...baseLayoutPaths,
        'app/(main)/privacy-policy',
        'app/(main)/terms-of-service',
        'app/(main)/cookie-policy',
        'app/(main)/dmca-policy',
    ]),
    seo: hashPaths([
        'app/robots.ts',
        'app/rss.xml',
        'app/sitemap.xml',
        'app/sitemap_index.xml',
        'app/post-sitemap.xml',
        'app/category-sitemap.xml',
        'app/tag-sitemap.xml',
        'app/page-sitemap.xml',
    ]),
    default: hashPaths(baseLayoutPaths),
};

const rawUtilsSource = fs.readFileSync(utilsPath, 'utf8');
const inlinedUtilsSource = rawUtilsSource
    .replace(/\/\* __WORKER_EXPORTS_START__ \*\/[\s\S]*\/\* __WORKER_EXPORTS_END__ \*\//, '')
    .trim();

const workerCode = `//@ts-expect-error: Will be resolved by wrangler build
import { handleCdnCgiImageRequest, handleImageRequest } from "./cloudflare/images.js";
//@ts-expect-error: Will be resolved by wrangler build
import { runWithCloudflareRequestContext } from "./cloudflare/init.js";
//@ts-expect-error: Will be resolved by wrangler build
import { maybeGetSkewProtectionResponse } from "./cloudflare/skew-protection.js";
// @ts-expect-error: Will be resolved by wrangler build
import { handler as middlewareHandler } from "./middleware/handler.mjs";
//@ts-expect-error: Will be resolved by wrangler build
export { DOQueueHandler } from "./.build/durable-objects/queue.js";
//@ts-expect-error: Will be resolved by wrangler build
export { DOShardedTagCache } from "./.build/durable-objects/sharded-tag-cache.js";
//@ts-expect-error: Will be resolved by wrangler build
export { BucketCachePurge } from "./.build/durable-objects/bucket-cache-purge.js";

const nativeFetch = globalThis.fetch.bind(globalThis);
const BUILD_ID = "${buildId}";
const ROUTE_CODE_HASHES = ${JSON.stringify(routeCodeHashes, null, 4)};

${inlinedUtilsSource}

const webCacheVersionResolver = createCacheVersionResolver({
    ttlMs: CACHE_VERSION_TTL_MS,
    coldTimeoutMs: CACHE_VERSION_COLD_TIMEOUT_MS,
});

export default {
    async fetch(request, env, ctx) {
        if (!globalThis.__API_FETCH_PATCHED) {
            globalThis.__API_FETCH_PATCHED = true;
            globalThis.fetch = async (input, init) => {
                try {
                    const reqUrl =
                        typeof input === "string"
                            ? input
                            : input instanceof URL
                                ? input.toString()
                                : input?.url || "";
                    if (
                        reqUrl.startsWith("https://devopsdaily-api.devopsdaily.workers.dev/") ||
                        reqUrl.startsWith("https://api.dailydevops.blog/")
                    ) {
                        const apiService = getRequestScopedApiService(globalThis);
                        if (apiService && typeof apiService.fetch === "function") {
                            const cleanInit = init ? { ...init } : undefined;
                            if (cleanInit && "next" in cleanInit) {
                                delete cleanInit.next;
                            }
                            return await apiService.fetch(new Request(input, cleanInit));
                        }
                    }
                } catch {
                    // Fallback to native fetch
                }
                return nativeFetch(input, init);
            };
        }

        return runWithCloudflareRequestContext(request, env, ctx, async () => {
            const response = maybeGetSkewProtectionResponse(request);
            if (response) {
                return response;
            }
            const url = new URL(request.url);

            // Canonical 301 redirect www -> apex domain
            if (url.hostname === "www.dailydevops.blog") {
                url.hostname = "dailydevops.blog";
                return Response.redirect(url.toString(), 301);
            }
            if (env.API_SERVICE && url.pathname.startsWith("/api/v1/")) {
                return env.API_SERVICE.fetch(request);
            }
            // Serve images in development.
            // Note: "/cdn-cgi/image/..." requests do not reach production workers.
            if (url.pathname.startsWith("/cdn-cgi/image/")) {
                return handleCdnCgiImageRequest(url, env);
            }
            // Fallback for the Next default image loader.
            if (
                url.pathname ===
                \`\${globalThis.__NEXT_BASE_PATH__}/_next/image\${globalThis.__TRAILING_SLASH__ ? "/" : ""}\`
            ) {
                return await handleImageRequest(url, request.headers, env);
            }

            const isHead = request.method === "HEAD";
            const edgeCache =
                typeof caches !== "undefined" && caches.default ? caches.default : null;
            const canCachePage = canUseEdgePageCache(request, url.pathname, edgeCache);

            let pageCacheKey = null;
            let currentVersion = "v1";
            let routeHash = "default";
            if (canCachePage) {
                currentVersion = await webCacheVersionResolver.getVersion(
                    env.API_SERVICE,
                    ctx
                );
                routeHash = getRouteCodeHash(url.pathname, ROUTE_CODE_HASHES);
                const locale = getCookieLocale(request);
                const isRsc = request.headers.get("rsc") === "1";

                pageCacheKey = buildPageCacheKey(url, {
                    buildId: BUILD_ID,
                    cacheVersion: currentVersion,
                    routeHash,
                    locale,
                    isRsc,
                });

                const cachedPage = await edgeCache.match(pageCacheKey);
                if (cachedPage) {
                    return buildEdgeHitResponse(
                        cachedPage,
                        {
                            buildId: BUILD_ID,
                            cacheVersion: currentVersion,
                            routeHash,
                        },
                        isHead
                    );
                }
            }

            // On a public cacheable HEAD miss, execute Next SSR as GET so the real HTML
            // body warms edgeCache cleanly (never poisoning cache with an empty HEAD body),
            // while returning a 0-byte response with matching public headers to the caller.
            const ssrInputRequest =
                canCachePage && isHead
                    ? new Request(request.url, {
                          method: "GET",
                          headers: request.headers,
                      })
                    : request;

            // - \`Request\`s are handled by the Next server
            const reqOrResp = await middlewareHandler(ssrInputRequest, env, ctx);
            if (reqOrResp instanceof Response) {
                if (isHead) {
                    if (reqOrResp.body && typeof reqOrResp.body.cancel === "function") {
                        reqOrResp.body.cancel().catch(() => {});
                    }
                    return new Response(null, {
                        status: reqOrResp.status,
                        headers: reqOrResp.headers,
                    });
                }
                return reqOrResp;
            }
            // @ts-expect-error: resolved by wrangler build
            const { handler } = await import("./server-functions/default/handler.mjs");
            const ssrResp = await handler(reqOrResp, env, ctx, request.signal);

            if (pageCacheKey && edgeCache && ssrResp.status === 200) {
                return buildEdgeMissResponse(
                    ssrResp,
                    pageCacheKey,
                    edgeCache,
                    ctx,
                    {
                        buildId: BUILD_ID,
                        cacheVersion: currentVersion,
                        routeHash,
                    },
                    isHead
                );
            }

            if (isHead) {
                if (ssrResp.body && typeof ssrResp.body.cancel === "function") {
                    ssrResp.body.cancel().catch(() => {});
                }
                return new Response(null, {
                    status: ssrResp.status,
                    headers: ssrResp.headers,
                });
            }

            return ssrResp;
        });
    },
};
`;

if (require.main === module) {
    if (fs.existsSync(path.dirname(workerPath))) {
        fs.writeFileSync(workerPath, workerCode, 'utf8');
        console.log(
            '[patch-opennext-worker] Applied API_SERVICE binding & Granular Route SSR Edge Cache:',
            routeCodeHashes
        );
    }
} else {
    module.exports = {
        baseLayoutPaths,
        routeCodeHashes,
        hashPaths,
        collectFiles,
    };
}
