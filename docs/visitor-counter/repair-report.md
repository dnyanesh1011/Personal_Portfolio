# Visitor Counter Repair Report

## Confirmed root cause

Vercel Production has a complete Redis REST pair named `STORAGE_KV_REST_API_URL` and `STORAGE_KV_REST_API_TOKEN`. The deployed resolver recognized only the Upstash pair and the unprefixed KV pair. It therefore returned the safe `configuration` failure before opening a Redis connection. No Redis connection/authentication request was made by that deployment.

The local Vercel CLI has no authenticated session, so project settings and function logs were not inspected. No environment file or credential value was read, printed, or logged.

## Resolver behavior

The resolver accepts only complete URL/token pairs and trims both values. It never combines values across prefixes. Precedence is documented in code and is:

1. `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
2. `KV_REST_API_URL` + `KV_REST_API_TOKEN`
3. `STORAGE_KV_REST_API_URL` + `STORAGE_KV_REST_API_TOKEN`

If none is complete, it throws the existing `VisitorStorageConfigurationError`. No credential values are included in errors or responses.

## Counting behavior preserved

- The homepage obtains a stable UUID from browser local storage and sends it to `POST /api/visitors`.
- The API validates that UUID and adds it to the existing Redis set `visitors:unique`.
- A Redis Lua script performs `SADD` and `SCARD` atomically. Repeated requests with the same UUID remain idempotent.
- Existing request timeouts, one retry, private success caching for GET, and no-store error responses remain in place.
- Redis credentials remain server-side; no database or counting semantics were changed.

## Files changed for the naming fix

- `src/lib/visitors.ts` - added the STORAGE-prefixed pair after the existing Upstash and KV pairs in the documented precedence.
- `tests/visitor-redis-config.test.mjs` - added Node built-in tests with synthetic environment values and a mocked Redis client; no real credentials or network requests.
- `docs/visitor-counter/repair-report.md` - this report.

## Verification

- Visitor tests (`node --test tests/visitor-redis-config.test.mjs`): 8 passed. Coverage includes the STORAGE, KV, and Upstash pairs; precedence; incomplete pairs; mixed-prefix rejection; safe configuration error; duplicate-ID idempotency; and a sanitized DNS-error category.
- TypeScript (`pnpm exec tsc --noEmit`): passed.
- Targeted ESLint (`pnpm exec eslint src/lib/visitors.ts tests/visitor-redis-config.test.mjs`): passed.
- Project lint (`pnpm lint`): passed.
- Production build (`pnpm build`): passed; `/api/visitors` remains a dynamic Node.js route.
- `git diff --check`: passed.
- Browser automation availability: no Chrome/Chromium executable or Playwright command is installed in this environment.

## Production status

The naming fix commit `8bcfa5543ceb39c96f87bd81e7ef1095495329de` deployed successfully as Vercel deployment `HLJJXy9TMVgp6yzHVJAF4SLvqkUQ`. Its live GET `/api/visitors` changed from `reason: "configuration"` to `reason: "network"`, confirming that the STORAGE-prefixed pair is recognized and a Redis request is attempted.

The sanitized network-cause diagnostic was deployed in commit `498aa92` as Vercel deployment `Akvqbcp6E7QdkYk7Spo6okEiJRJh`; Vercel reported completion. The live API now reports `reason: "dns"`. This indicates DNS resolution failure in the production Redis request. The safe category groups Node codes `ENOTFOUND` and `EAI_AGAIN`, so the exact subcode is not exposed. No URL, token, or error message is returned.

Live route checks returned HTTP 200 for `/`, `/api/calendar`, and `/movies`. Browser automation is unavailable, so the homepage counter's rendered value and client-side console were not inspected.

**Production acceptance remains blocked:** `GET /api/visitors` returns HTTP 503 with `Cache-Control: private, no-store, max-age=0`; no persistent count has been returned. The Redis endpoint hostname in the existing Vercel Production URL needs to be checked for correctness and DNS reachability from Vercel. Do not share the URL or token in chat or commit them.
