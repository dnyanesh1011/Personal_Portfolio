# Visitor Counter Repair Report

## Summary

The live visitor API was returning HTTP 503 and the homepage showed its existing unavailable state. The production deployment guard was active, and the homepage sent one valid visitor request per mounted component. The failure was in the server-side Redis operation path. Before this repair, the route discarded all Redis errors, so the exact production-side cause could not be distinguished from configuration, network, timeout, or Redis rejection.

The Vercel CLI is installed but has no authenticated credentials in this environment. Production environment settings and function logs therefore could not be inspected. A local Redis request using the configured local environment failed at DNS resolution (`ENOTFOUND`); this is evidence about the local network only and does not establish Vercel connectivity or production configuration.

## Counting behavior

- The homepage component obtains a stable UUID from browser local storage and sends it to `POST /api/visitors`.
- The API validates the UUID and records it in the persistent Redis set `visitors:unique`.
- A Redis Lua script performs `SADD` and `SCARD` in one operation. Repeated submissions for the same UUID do not increase the unique visitor count.
- The browser retries a transient failed request once using the same UUID. Failed storage operations do not produce a count response, and the UI retains its existing unavailable state if both attempts fail.
- No Redis credentials are sent to the browser.

## Repair changes

- `src/lib/visitors.ts`: accepts either complete Upstash environment-variable pair or the Vercel KV pair, adds a two-second timeout and one short Redis retry, and makes add/count atomic.
- `src/app/api/visitors/route.ts`: explicitly selects the Node.js runtime; uses no-store headers for POST and all failures; caches only successful GET results for 15 seconds; exposes a safe failure category without error text or credentials.
- `src/components/Profile.tsx`: validates returned counts, bounds a transient retry, and avoids updating state after unmount.

The safe failure categories are `configuration`, `timeout`, `redis-rejected`, `network`, and `unavailable`. They contain no connection detail or credential data. If production reports `configuration`, Vercel Production must have one complete pair configured: `UPSTASH_REDIS_REST_URL` with `UPSTASH_REDIS_REST_TOKEN`, or `KV_REST_API_URL` with `KV_REST_API_TOKEN`.

## Verification

- Targeted mocked API harness: passed for both supported environment-variable pairs; verified unique counts `1, 1, 2`, atomic Redis script calls, missing-pair handling, invalid ID rejection, and uncached storage failures. The harness made no external requests and printed no secret values.
- TypeScript (`pnpm exec tsc --noEmit`): passed after the production build completed.
- Targeted ESLint: passed.
- Project lint (`pnpm lint`): passed.
- Production build (`pnpm build`): passed; `/api/visitors` was built as a dynamic Node.js route.
- `git diff --check`: passed.
- Browser automation is unavailable in this environment (no Chrome/Chromium executable or Playwright command was found). A previous live-browser check before this repair observed one homepage POST ending in 503 and the existing unavailable UI, with no console errors. Post-deployment browser behavior remains to be checked through a real browser.

## Production status

Pending deployment. The deployment ID, live API result, live homepage result, and post-deployment regression checks will be added after pushing and verifying the Git-connected Vercel deployment. Production success will not be claimed until the live endpoint returns a real Redis-backed count.

## Remaining limitations

The current environment cannot inspect Vercel Production environment settings or function logs because the Vercel CLI has no authenticated session. The sanitized failure category added by this repair will distinguish a missing environment pair from network, timeout, or Redis-rejection failures after deployment. If an external Vercel configuration change is required, the exact variable names and action will be reported without requesting or exposing their values.
