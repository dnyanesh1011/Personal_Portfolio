# GitHub Contributions Graph Repair

**Audit date:** 2026-12-25

## Finding and root cause

The rendered homepage uses `src/components/Calendar.tsx`, which requests `/api/calendar`. The separate `/api/github-contributions` route is used by the portfolio's contribution highlights and is not the calendar source. `src/components/HomeContent.tsx` and its older `ContributionsDisplay` graph are not imported by the active homepage.

The currently deployed page made a request to `/api/calendar`. That endpoint returned HTTP 200 with `{"available":false,"reason":"upstream_unavailable"}`, so the component correctly rendered its unavailable link instead of the grid. The old route reduced both network failures and parser failures to that same response.

The confirmed parser incompatibility is that the old parser only searched for `<rect data-date="…">`. GitHub's current public graph uses `<td data-date="…" data-level="…">` with the daily count in a neighboring `<tool-tip for="…">`. The old parser therefore could not extract the current graph cells. The component also had a build-time `NEXT_PUBLIC_CALENDAR_ENABLED` gate, which could suppress requests outside Vercel builds carrying the expected system identity; the observed deployed page did make the request, so that gate was not the cause on the inspected deployment.

## Data source and validation

The server route now tries GitHub's public contribution page first and parses both its current table-cell format and the legacy rectangle format. If that request fails or returns unrecognized markup, it uses the fixed fallback endpoint `https://github-contributions-api.jogruber.de/v4/dnyanesh1011?y=last`.

On the audit date, GitHub's public page showed 1,195 contributions across 370 consecutive dates, 2025-12-21 through 2026-12-25. The fallback returned the same range, total, and daily counts. A date-by-date comparison found **370 of 370 matching counts**. The fallback response schema does not include a username field; the username is part of the fixed request path, and its full in-range data was independently matched against GitHub's page. The [fallback API documentation](https://github.com/grubersjoe/github-contributions-api) describes the daily `{date,count,level}` response and `y=last` range; its service documents a one-hour cache and supplies an `Age` header.

Both sources are validated before data is returned: total and daily counts must be safe non-negative integers; levels must be 0–4; dates must be valid, unique, consecutive, and cover 365–371 days. The fallback's daily sum must equal `total.lastYear`. Fallback responses older than two hours are rejected. No contribution values or dates are fabricated.

## Reliability and UI behavior

- Official GitHub request timeout: 4 seconds; fallback request timeout: 4 seconds.
- Only validated successful data is cached: five minutes in-process and five minutes at the response cache layer.
- Unavailable and internal-error responses use `Cache-Control: no-store`; failed responses are not stored as activity.
- The browser makes one request on mount and schedules at most one automatic retry after 30 seconds if the request fails. Unmount cancels the request and retry timer.
- The unavailable state remains visible and links to the GitHub profile if both sources fail.
- The build-time visibility gate is removed. No token or environment variable is required for calendar data.
- The existing SVG grid, green intensity levels, month labels, per-day tooltips, totals, theme colors, and horizontally scrollable rail are preserved.

## Verification

### Local production build and API

- `pnpm exec tsc --noEmit`: passed.
- Targeted `pnpm exec eslint src/app/api/calendar/route.ts src/components/Calendar.tsx next.config.ts` and `pnpm lint`: passed with no warnings.
- The requested full-repository `pnpm exec eslint .` reports 14,954 errors and one warning in generated `.next` output, repository tooling, and historical evidence scripts. The three changed code files pass targeted ESLint; these out-of-scope files were not modified.
- `pnpm build`: passed; `/api/calendar` is a dynamic Node.js route.
- `git diff --check`: passed; only existing line-ending conversion warnings were emitted for local files.
- Local production `GET /api/calendar`: HTTP 200, `source: "github"`, **370** unique consecutive days, total **1,195**, sum of daily counts **1,195**, valid levels, and first/last dates **2025-12-21 / 2026-12-25**.
- Forced-primary-failure check: the route used the live fallback and returned the same validated 370-day, 1,195-count result.
- Forced-both-sources-failed check: returned HTTP 503 with `Cache-Control: no-store` and `Retry-After: 30`; a second request retried both sources rather than reusing the error.

### Chrome rendering

The local production page rendered 370 dated cells from the real API response. The grid SVG had its accessible image label; its scroll rail had `role="region"`, keyboard focus, and per-cell tooltips. The graph was visually inspected in Chrome in light and dark themes.

Responsive checks at **360, 375, 390, 414, 768, 1024, and 1440 px**, in both themes, found no document-level horizontal overflow. The green cell fills changed with the theme, and the real `/api/calendar` browser request returned HTTP 200. The only console errors were local-only 404s for the existing Vercel Analytics and Speed Insights scripts; there were no calendar request failures or uncaught JavaScript exceptions.

### Current deployed site

The repair was committed as `ddfcf8fd0d42d060dc3bda51d4b8622a2aa09eec` (`fix: restore GitHub contribution graph`) and pushed to `origin/main`. GitHub reports its Vercel Production deployment as completed successfully. The production URL is https://dnyaneshfulsundar.vercel.app/.

The deployed `GET /api/calendar` returned HTTP 200 with `source: "github"`, 370 unique consecutive days from **2025-12-21 through 2026-12-25**, and total **1,196**. Daily counts summed to 1,196 and matched the current official GitHub contribution markup on all 370 dates. The official page had advanced by one contribution since the earlier local audit. At that later check, the fallback service still returned 1,195 and differed on one daily count, consistent with its documented one-hour cache; the deployed response matched the current official page.

Chrome on the production domain rendered 370 cells and the 1,196 total. All 370 rendered tooltip strings and intensity levels matched the API response. Light and dark themes passed at 360, 375, 390, 414, 768, 1024, and 1440 px with no document-level horizontal overflow. The `/api/calendar` request returned HTTP 200; no failed browser requests or uncaught JavaScript exceptions were recorded.

The homepage passed. The requested adjacent-route smoke check found pre-existing production gaps: `/movies` returns HTTP 200 but shows “No movie list published yet,” and `/credits` returns HTTP 404. Those implementations exist only as unrelated local changes and were deliberately excluded from the exact four-file graph release. They were not changed by this repair and need a separate authorized release.

## Files changed

- `src/app/api/calendar/route.ts` — current GitHub markup parser, validated fallback, timeout, success-only caching, and truthful error responses.
- `src/components/Calendar.tsx` — removed the build-time gate, strengthened response checks, and added one bounded recovery retry.
- `next.config.ts` — removed the calendar-specific public environment flag; the visitor-tracking gate is unchanged.
- `docs/github-activity-graph/repair-report.md` — this report.

No credentials were read or added. No application data was mocked. No unrelated files were staged or included in the repair commit.
