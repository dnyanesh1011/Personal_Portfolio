# Phase 15 Optimization Report

## Evidence-backed changes

### 1. Make the hero banner visible immediately

Before: the eager banner image request completed at 54–163 ms in the saved baseline traces, but the banner started a delayed 700 ms opacity, blur, and translate entrance animation. Browser image LCP candidates arrived at 484–1,131 ms. Median trace render delay was 669 ms. The direct paired A/B test reduced median LCP by 112–116 ms when the banner entrance was disabled. A shorter or blur-free entrance still delayed paint.

Change: src/app/entrance.css exempts only .sequence > .banner from portfolio-rise under prefers-reduced-motion: no-preference.

After: median Lighthouse elementRenderDelay is 207 ms, down from 669 ms. The GIF request, its responsive dimensions, its animation, the reduced-motion static fallback, and all other sequence animations are unchanged. The final browser evidence records no overflow from 360 to 1920 px.

### 2. Avoid the Highlights forced read-after-write

Before: the animation frame changed scrollLeft and then called wrap(), which read scrollLeft again. Trace stacks resolve to this application source path; two of five Phase 15 baseline reports attributed 33.7–36.7 ms, after Phase 14 reports of 46.9 and 51.1 ms.

Change: src/components/Highlights.tsx computes the wrapped value before the write. The frame reads once and assigns once. The wrap event handler reads once and only writes if normalization is required.

After: all five final Lighthouse forced-reflow source tables are empty. The Highlights rail remains auto-scrolling and draggable.

## Decision record for other opportunities

| Area | Evidence | Decision |
| --- | --- | --- |
| GIF to video | Estimated savings do not establish frame, loop, crop, decode, or fidelity parity. The source GIF is the reference-matched animated asset. | Keep the GIF; do not invent a replacement. |
| CSS | Two stylesheets transfer 23,412 B and are used globally; no safe unused or deferred portion was demonstrated. | Keep critical CSS in place. |
| Fonts | Both local fonts are used in visible UI; 64,008 B total and CLS remains 0. | Do not remove or defer typography. |
| JavaScript | 22,284 B unused and 11,854 B legacy estimates remain, but they are not mapped to safe app-module removal or a supported-browser change. Final initial script transfer is 184,197 B. | No dependency, broad refactor, or build-target change. |
| Haptics | API calls are initiated by user interactions; no call occurs in initial page-load traces. Bundle totals differ by about 2 KB from Phase 12 to Phase 14, but no isolated haptic-only payload measurement exists. | Preserve haptics and do not blame them for TBT or the historical score gap. |
| Forced reflow | Trace stack and compiled chunk location match the source read-after-write in Highlights. | Correct the exact loop. |
| Banner entry | Paired browser tests and all five traces show earlier visible LCP when the banner is not initially transparent. | Correct the exact CSS selector. |

## Source files changed in Phase 15

- src/app/entrance.css
- src/components/Highlights.tsx

No dependency manifest or lockfile was changed. No asset, haptic source, route, or historical Phase 9–14 evidence was changed. The final Lighthouse JSON, traces, DevTools logs, screenshots, build output, and browser results are in evidence/.
