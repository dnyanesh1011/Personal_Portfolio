# Visitor Counter Repair Report

## Summary and confirmed root cause

The production API returned HTTP 503 because the deployed runtime has no complete recognized Redis REST environment-variable pair. The repair’s sanitized diagnostic now returns `reason: "configuration"`, which is thrown before the Redis client is created. This confirms a production deployment configuration issue; Redis reachability/authentication was not tested in Vercel because no complete credentials were available to the function.

The Vercel CLI is installed but has no authenticated credentials in this environment, so Vercel environment settings and function logs could not be inspected directly. A local Redis request using the configured local environment failed at DNS resolution (`ENOTFOUND`); this is local-network evidence only and does not establish Vercel connectivity. No environment file or credential value was inspected or printed.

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

The safe failure categories are `configuration`, `timeout`, `redis-rejected`, `network`, and `unavailable`. They contain no connection detail or credential data. **Required action:** configure one complete pair in the Vercel project’s Production environment, then redeploy: `UPSTASH_REDIS_REST_URL` with `UPSTASH_REDIS_REST_TOKEN`, or `KV_REST_API_URL` with `KV_REST_API_TOKEN`. The values must refer to the existing production Redis service. Do not enter credentials in this repository or browser code.

## Verification

- Targeted mocked API harness: passed for both supported environment-variable pairs; verified unique counts `1, 1, 2`, atomic Redis script calls, missing-pair handling, invalid ID rejection, and uncached storage failures. The harness made no external requests and printed no secret values.
- TypeScript (`pnpm exec tsc --noEmit`): passed after the production build completed.
- Targeted ESLint: passed.
- Project lint (`pnpm lint`): passed.
- Production build (`pnpm build`): passed; `/api/visitors` was built as a dynamic Node.js route.
- `git diff --check`: passed.
- Live route checks after deployment: `/` returned 200, `/api/calendar` returned 200, `/movies` returned 200, and `/credits` returned 404. These checks do not execute or validate the homepage’s client-side visitor request.
- Browser automation is unavailable in this environment (no Chrome/Chromium executable or Playwright command was found). A previous live-browser check before this repair observed one homepage POST ending in 503 and the existing unavailable UI, with no console errors. Post-deployment browser rendering and counter display remain unverified; because the API currently reports missing production configuration, no real count can yet be displayed.

## Production status

- Repair commit: `2865b6525d37151955f886a174b8144c1d9da882` (`fix: restore production visitor counter`).
- Git-connected Vercel deployment: `5tGGGxBuYWdPUV2YvjmEuLTbWpGE` — Vercel reported deployment completed successfully.
- Live `GET /api/visitors`: HTTP 503, `Cache-Control: private, no-store, max-age=0`, body `{"success":false,"error":"Visitor count unavailable","reason":"configuration"}`.
- The production homepage returns HTTP 200, but its client-rendered counter could not be verified without browser automation. The live API confirms that the counter cannot currently return a Redis-backed count.
- **Production acceptance is blocked** until one supported complete environment-variable pair is configured in Vercel Production and a redeployment returns a successful integer count.

## Remaining limitations

The current environment cannot inspect or modify Vercel Production environment settings or function logs because the Vercel CLI has no authenticated session. The live safe failure category conclusively indicates missing/blank deployment configuration; Redis health in production remains unknown until a complete pair is present. No successful visitor count or live browser display is claimed.
