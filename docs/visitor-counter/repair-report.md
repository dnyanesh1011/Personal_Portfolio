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

- Visitor resolver tests (`node --test tests/visitor-redis-config.test.mjs`): 7 passed. Coverage includes the STORAGE, KV, and Upstash pairs; precedence; incomplete pairs; mixed-prefix rejection; safe configuration error; and duplicate-ID idempotency.
- TypeScript (`pnpm exec tsc --noEmit`): passed.
- Targeted ESLint (`pnpm exec eslint src/lib/visitors.ts tests/visitor-redis-config.test.mjs`): passed.
- Project lint (`pnpm lint`): passed.
- Production build (`pnpm build`): passed; `/api/visitors` remains a dynamic Node.js route.
- `git diff --check`: passed.
- Browser automation availability: no Chrome/Chromium executable or Playwright command is installed in this environment.

## Production status

The previous repair deployment completed, but its live GET `/api/visitors` returned HTTP 503 with `reason: "configuration"` because it did not recognize the Vercel STORAGE-prefixed names. The naming fix is ready for its Git-connected deployment. Its commit hash, deployment ID, live API result, and homepage/browser results will be recorded after the fix is pushed.

Production acceptance requires the live API to return HTTP 200 with a persistent integer count. No success is claimed until that is verified.
