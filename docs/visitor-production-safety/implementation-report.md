# Visitor Counter Production Safety — Implementation Report

## Summary

Local development and Vercel preview/local production processes without a verified production deployment identity are blocked from Redis before the Upstash client is initialized. The development Profile effect also exits before generating an ID or sending a POST. Verified Vercel production retains the existing counter operation.

## Source changes

- `src/lib/visitors.ts`: added `isVerifiedProductionDeployment`, requiring `NODE_ENV=production`, `VERCEL=1`, `VERCEL_ENV=production`, and a non-empty `VERCEL_DEPLOYMENT_ID`. `getRedis()` checks this before returning a cached client, reading the URL/token variables, or constructing a client. Both GET and POST flow through this guard.
- `src/components/Profile.tsx`: the `Visitors` effect now sets its unavailable state and returns immediately outside production, before ID initialization, timers, or fetch. This prevents automatic local development POSTs, including Strict Mode effect replays.
- `src/app/api/visitors/route.ts`: unchanged. Its existing generic 503 response safely covers disabled environments, missing Redis configuration, and Redis failures without returning internal details.
- `src/lib/visitor-id.ts`: unchanged. Existing UUID generation and persistence remain.

The Redis counting algorithm is unchanged: POST still adds the visitor UUID to the set and reads its cardinality. Repeated UUIDs preserve set idempotency. A failure in the count read after a successful `SADD` can still return 503 after a write; this is documented and covered by a mocked test.

## Environment identity

Vercel documents its system environment variables as available to deployed builds and runtimes when enabled; they are not populated for ordinary local development. Production is allowed only when the runtime has all four markers required by the helper. Preview (`VERCEL_ENV=preview`), local dev, missing markers, and local `next start` fail closed. If system variables are disabled in Vercel, production counting is unavailable until they are enabled; no dashboard setting was inspected or changed. See the [environment isolation matrix](environment-isolation-matrix.md).

## Safety and privacy

No `.env.local` contents were read or changed. Tests use dummy values only with a mocked Redis constructor, browser requests are intercepted, and no real visitor API or Redis requests were sent. The API response remains generic and does not expose deployment markers, credentials, or internal errors.

## Verification

See [automated-test-report.md](automated-test-report.md) and its evidence directory for mocked API/Redis tests, the local development browser test, the regression run, and engineering quality gates.

The production browser suite initially missed the resume haptic on one immediate synthetic click, then passed all 30 checks on rerun. No haptic source was changed as part of this visitor-counter safety task. The first result and the complete successful rerun are both documented in the evidence folder.
