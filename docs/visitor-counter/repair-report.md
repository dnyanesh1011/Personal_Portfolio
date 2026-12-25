# Visitor Counter Repair Report

## Resolver

The resolver accepts only complete URL/token pairs, trims values, and never combines a URL and token from different prefixes. Precedence is:

1. `PORTFOLIO_KV_REST_API_URL` + `PORTFOLIO_KV_REST_API_TOKEN`
2. `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
3. `KV_REST_API_URL` + `KV_REST_API_TOKEN`
4. `STORAGE_KV_REST_API_URL` + `STORAGE_KV_REST_API_TOKEN`

The earlier three-pair order is preserved as fallback. If no complete pair exists, the resolver throws `VisitorStorageConfigurationError`. No environment values are logged or placed in reports or responses.

## Counting behavior preserved

- The homepage uses a stable browser UUID and sends it to `POST /api/visitors`.
- Redis key `visitors:unique` remains unchanged.
- A Lua script performs `SADD` and `SCARD` atomically. Duplicate UUID submissions remain idempotent.
- The selected token must permit writes; the counter does not select or rely on a read-only token. No Redis database or stored counts are changed by this resolver edit.
- Existing request timeouts, retries, and cache behavior remain unchanged.

## Changed files

- `src/lib/visitors.ts` - added the portfolio-specific pair at the top of the resolver precedence.
- `tests/visitor-redis-config.test.mjs` - added synthetic-value tests for the new pair, incomplete/mixed pairs, and old fallback behavior.
- `docs/visitor-counter/repair-report.md` - updated this report.

## Verification

- Visitor tests (`node --test tests/visitor-redis-config.test.mjs`): 9 passed. They cover the portfolio pair, all supported fallback pairs and precedence, incomplete/mixed pairs, safe configuration errors, idempotent counting, and sanitized DNS diagnostics.
- TypeScript (`pnpm exec tsc --noEmit`): passed.
- Targeted ESLint (`pnpm exec eslint src/lib/visitors.ts tests/visitor-redis-config.test.mjs`): passed.
- Project lint (`pnpm lint`): passed.
- Production build (`pnpm build`): passed; the visitor route remains dynamic.
- `git diff --check`: passed.

## Production and deployment status

The portfolio-pair fix was committed as `d33bab22f70ee466adbaecb02fb196ae2ca6c809` (`fix: support portfolio Upstash Redis credentials`) and pushed to `origin/main`. Vercel deployment `3Q7AsRPprjE2QKQ5SnecH2L94U3b` completed successfully.

- Live `GET /api/visitors`: HTTP 200, `success: true`, `uniqueVisitors: 4`.
- Chrome homepage check: displayed `4 visitors`; no page exceptions or console errors were observed.
- The homepage request and two repeated POSTs using that browser tab's existing stable visitor ID all returned HTTP 200. Both repeated POSTs returned count 4. The ID itself was not printed.
- Live `/api/calendar` and `/movies` checks both returned HTTP 200.
- The configured token successfully performed the visitor write operation, so it is not behaving as read-only.

No credential values were inspected or exposed. No remaining deployment step is required for this release.
