# Vercel Web Analytics and Speed Insights Integration

**Status:** Implemented and locally verified; not deployed.

## Packages

- `@vercel/analytics` — requested range `^2.0.1`, resolved version `2.0.1`.
- `@vercel/speed-insights` — requested range `^2.1.1`, resolved version `2.1.1`.
- Both packages were absent before this change. pnpm added only these dependencies and updated `pnpm-lock.yaml`.

## Integration

`src/app/layout.tsx` imports:

```tsx
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
```

The root layout mounts each component once inside `<body>`, after the existing `ThemeProvider` and application content wrapper. The Server Component architecture, providers, fonts, metadata, and existing component order remain intact.

The `/next` entry points are Vercel's framework-specific Next.js integrations. The Analytics wrapper supports Next.js route tracking, and the Speed Insights wrapper is the documented integration for this App Router layout. No generic React entry points, custom events, tracking calls, providers, environment variables, or scripts were added.

Official instructions followed:

- [Vercel Web Analytics for Next.js](https://vercel.com/docs/analytics/quickstart?framework=nextjs)
- [Vercel Speed Insights](https://vercel.com/docs/speed-insights/quickstart)

## Files changed

- `package.json` — added the two dependencies.
- `pnpm-lock.yaml` — locked both packages and their optional Next/React peers.
- `src/app/layout.tsx` — added the two imports and one mount for each integration.
- `docs/vercel-analytics/implementation-report.md` — this report.

The pre-existing `docs/phase-9/remediation-tracker.md` modification and all 952 pre-existing untracked paths were preserved and are outside this integration. Nothing was staged, committed, pushed, or deployed.

## Verification

- `pnpm.cmd exec tsc --noEmit` — **PASS**.
- `pnpm.cmd exec eslint src` — **PASS**.
- `pnpm.cmd lint` — **PASS**, no ESLint warnings or errors.
- `pnpm.cmd build` — **PASS**; all 22 static pages generated and the build completed successfully.
- `git diff --check` — **PASS**; only existing line-ending conversion warnings were printed.
- Source inspection confirmed both exact Next.js imports and one mount per component. No generic React imports or custom tracking calls were found.
- Browser verification was not performed: no Playwright/Puppeteer package or Chrome/Chromium/Edge executable was found on `PATH`. The build is not a substitute for a browser run.
- No production data collection was tested. The build reported `.env.local` by filename; its contents were not opened or printed.

The focused integration diff is 3 existing files: `package.json` (+2 lines), `pnpm-lock.yaml` (+71 lines), and `src/app/layout.tsx` (+4 lines). The report is a fourth new file. The unrelated Phase 9 tracker modification is not part of this diff.

## Post-deployment verification

1. Deploy manually to the existing Vercel project; this task did not deploy.
2. In the Vercel dashboard, confirm Web Analytics is enabled for the project.
3. Visit the production site and navigate between multiple routes.
4. Check the Web Analytics dashboard for page views and Speed Insights for incoming Core Web Vitals data after Vercel processes visits.

Production collection and dashboard data remain unverified until those post-deployment steps are completed.
