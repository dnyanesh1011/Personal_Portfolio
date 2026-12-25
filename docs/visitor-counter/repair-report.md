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

The last deployed diagnostic version (`498aa92`, Vercel deployment `Akvqbcp6E7QdkYk7Spo6okEiJRJh`) reported `reason: "dns"` from the live API. The `PORTFOLIO_KV_*` resolver update has not been staged, committed, pushed, or deployed, as requested. A browser automation tool is unavailable here.

Remaining steps after an explicitly authorized release:

1. Confirm the configured portfolio token is write-capable; do not substitute a read-only token.
2. Commit and push the reviewed resolver, tests, and report to the production branch so the Git-connected Vercel deployment runs.
3. Verify deployment completion, then call `GET /api/visitors` and require HTTP 200 with a real integer count and no `configuration` or network error.
4. Verify one homepage visit displays that count and repeated requests using the same stable visitor ID do not increase it.
5. Check `/api/calendar` and `/movies` remain available.

No production success is claimed for this change until those live checks pass.
