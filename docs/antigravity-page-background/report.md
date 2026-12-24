# Full-page Antigravity background

**Status:** Implemented. Layout and background checks passed. The broader browser smoke and Lighthouse process have the limitations recorded below.

## Change

The site now mounts one persistent Antigravity field from the shared root layout. The existing component and particle settings are reused; Profile no longer creates a second, profile-sized field. The fixed root layer has `pointer-events: none`, sits under the content, and remains present as routes change.

In dark mode, the base color is now `#000000`. Light mode remains white so the existing theme switch and light palette remain usable. Decorative full-width section bands, outer frame lines, and the footer rule are transparent or hidden. Their prior borders remain in place where needed to retain dimensions. Contact and project-card borders and the project grid remain intact.

The mobile layout and animation configuration were not changed. Fine-pointer desktop uses one WebGL canvas. Touch and reduced-motion states use the existing static CSS fallback. Reduced-motion changes while the page is open still add and remove the canvas as expected.

## Before and after

Before, the dark base was `rgb(15, 14, 14)`, the page used full-width dashed framing and section bands, and Antigravity was mounted inside Profile. After, the dark base is `rgb(0, 0, 0)`, the decorative page partitions are gone, and a single field covers the viewport behind each route.

All seven viewport comparisons at 360, 375, 390, 414, 768, 1024, and 1440 px have zero measured differences in the recorded section rectangles and typography after allowing the same 1.4-second entrance-animation settling period as the baseline. Each width has matching document and client widths. The post-change desktop and mobile screenshots are in `evidence/final-stable/`.

One early comparison in `evidence/final/` sampled mobile entrance animations at 300 ms and recorded transient positional differences. It is retained as evidence; the settled comparison in `evidence/final-stable/layout-comparison.json` is the comparable result and passed with zero differences.

## Verification

| Check | Result | Details |
|---|---|---|
| TypeScript | PASS | `evidence/typescript.log`, exit code 0 |
| Direct ESLint | PASS | Changed TSX files, `evidence/eslint-direct.log` |
| Antigravity JSX ESLint | PASS | Existing component with the existing temporary explicit JSX config, `evidence/eslint-antigravity-js.log` |
| Repository lint | PASS | No ESLint warnings or errors, `evidence/repository-lint.log` |
| Production build | PASS | Exit code 0. Next logged the existing `metadataBase` warning. This run did not report the prior external-fetch `EACCES` errors. Full output: `evidence/production-build.log`. |
| Seven viewport geometry and overflow checks | PASS | All recorded geometry and typography deltas are zero; no horizontal overflow. `evidence/final-stable/layout-comparison.json` |
| Theme toggle | PASS | Light is white; dark is black. `evidence/final-stable/layout-comparison.json` |
| Touch and reduced motion | PASS | 390 px touch had no canvas and one fallback. Reduced motion had no canvas and one fallback. Toggling the preference while open removed and restored the canvas. `evidence/final-stable/background-mode-check.json` |
| Root background across routes | PASS | One root layer and one desktop canvas on all 14 routes. No route API was contacted. `evidence/final-stable/routes-background-settled.json` |
| Existing 14-route browser smoke | PARTIAL | All routes returned 200, each had one `h1` and `main`, no broken images, and no browser console/page errors. Desktop dropdown/Escape, theme persistence, profile pointer/keyboard activation, browser history, resume download, mobile menu/profile/theme/project/contact/mail/download checks ran. One existing assertion failed: it requires both form haptic results to be arrays, while the implementation recorded warning `[8, 24, 8]` and success pulse `16`. No haptic source was changed. Full JSON: `evidence/final-stable/browser-smoke.json`. |
| axe scans | PASS with incomplete checks | Eight scans (home and projects, light/dark, 390 and 1440 px) had zero violations. axe left `color-contrast` incomplete: 31 nodes on home and 3 mobile / 7 desktop nodes on projects. This is not a complete manual contrast audit. `evidence/final-stable/accessibility-settled.json`. |
| Lighthouse | PARTIAL | Lighthouse 13.9.1 produced one baseline report and one final report using the same desktop preset through the API-safe local proxy. The CLI process remained open after writing each report and was interrupted, so three-run medians could not be collected. The raw reports are valid JSON; one sample per stage is descriptive only. |

The visitor and GitHub calendar APIs were intercepted with local fixtures in browser checks. Lighthouse used a local proxy that answered both API paths itself. No production visitor API or Redis request was made. Browser haptics were stubbed by the existing smoke suite; no physical-device claim is made.

## Lighthouse snapshot

There was one valid sample in each stage, so these are not medians and do not establish a performance improvement. Both reports scored 100 for Performance, Accessibility, Best Practices, and SEO. FCP was 293 ms in both; LCP was 653 ms before and 673 ms after; TBT was 49.5 ms before and 30.7 ms after; CLS was 0 in both; Speed Index was 649 ms before and 493 ms after. Transferred network bytes were 565,073 before and 564,389 after. Raw data and exact values are in `evidence/lighthouse-comparison.json` and the reports it references.

## Files changed for this task

- `src/app/layout.tsx` — mounts the single shared background behind site content and imports its CSS.
- `src/app/page-background.css` — fixed background layer, black dark-mode base, and removal of decorative page-wide framing.
- `src/components/GlobalAntigravityBackground.tsx` — reusable root-level instance of the existing Antigravity component.
- `src/components/Profile.tsx` — removes the former Profile-local Antigravity instance to avoid duplicate rendering.

No dependency manifests, lockfiles, environment files, API routes, haptic logic, or project data were changed for this task. Existing unrelated worktree modifications remain preserved. Nothing was committed, pushed, or deployed.
