# Portfolio Excellence — Phase 3 Local Browser Acceptance Report

**Generated:** 2026-12-24
**Repository:** `X:\Personal_Portfolio`
**Overall verdict:** **PARTIAL — local acceptance passed and canonical metadata is resolved; external destination availability remains unverified.**

## 1. Summary

The local production build was reachable through PowerShell and installed Chrome 159. The Playwright Chrome run completed 84 route/theme/viewport combinations with HTTP 200, no document-wide horizontal overflow, and no theme mismatch. Responsive screenshots and browser results are saved under `evidence/`.

Desktop/mobile navigation, keyboard and touch project interactions, redirects, internal links, contact validation, reduced motion, metadata output, and browser console/hydration state were exercised. Five valid, consistently configured Lighthouse runs were collected for each of `/` and `/projects`; median Performance scores were 97 and 100. After verifying the production origin, a small metadata fallback was added and the engineering and browser checks were rerun successfully.

The canonical origin was established from the GitHub repository's configured homepage and confirmed by a read-only request to the live site. A small fallback in `src/lib/site.ts` now uses that verified origin when deployment environment variables are absent; the rebuilt local app emits canonical/social URLs, a 10-entry sitemap, and a sitemap directive in robots.txt. This report remains **PARTIAL** because external project destinations were opened safely but their network requests were intercepted, and some quote references remain secondary-source or unverified. The homepage's autoplay banner media also has a measurable transfer cost.

## 2. Environment and browser setup

| Capability | Result |
|---|---|
| OS / shell | Windows / PowerShell |
| Node.js | `v26.12.1` |
| pnpm | `10.28.1` |
| Next.js | `15.2.8` |
| Installed Google Chrome | `159.0.8154.113` |
| Playwright | CLI/API `1.66.1`, resolved from the existing `npx` cache |
| Lighthouse | `13.9.1`, resolved ephemerally with `npx`; no project dependency was added |
| Automation | Playwright CLI and API launched the installed Chrome channel in headless mode; the actual page loaded and was inspected |
| Dependency changes | None |

### Startup and reachability evidence

The built application was started with deployment identity disabled so local visitor handling could not initialize production Redis:

```powershell
$env:PORT='3107'
$env:VERCEL='0'
$env:VERCEL_ENV='development'
$env:VERCEL_DEPLOYMENT_ID=''
pnpm.cmd start
```

Startup output:

```text
> portfolio@0.1.0 start X:\Personal_Portfolio
> next start
▲ Next.js 15.2.8
- Local:        http://localhost:3107
- Network:      http://192.168.1.4:3107
✓ Starting...
✓ Ready in 904ms
```

Local URL: `http://localhost:3107/`.

```powershell
Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3107/' -TimeoutSec 15
```

Result: **HTTP 200**, 102,710 response bytes, title `Dnyaneshwar Fulsundar | Software Engineer`. Chrome 159 also loaded the URL and provided the DOM, screenshot, interaction, and Lighthouse evidence in this report.

Representative screenshot command:

```powershell
npx.cmd playwright screenshot --browser chromium --channel chrome --color-scheme light --viewport-size '1440,1000' --full-page --wait-for-timeout 2500 'http://localhost:3107/' <output.png>
```

Repeatable browser acceptance command:

```powershell
npx.cmd --yes --package=playwright -c "node docs\portfolio-excellence\evidence\phase3-browser-acceptance.cjs"
```

The server used `VERCEL=0`, `VERCEL_ENV=development`, and an empty `VERCEL_DEPLOYMENT_ID`; no production Redis credential or write was accessed.

## 3. Seven-viewport, two-theme visual acceptance

**Status: PASS for responsive route/theme states; screenshot review is representative, not a claim of pixel parity.** The real-Chrome harness checked six routes × seven viewports × two themes (84 cases). Every response was HTTP 200, with zero horizontal document overflow and zero light/dark theme mismatches.

| Viewport | Light | Dark |
|---|---|---|
| 360 × 800 | PASS | PASS |
| 375 × 812 | PASS | PASS |
| 390 × 844 | PASS | PASS |
| 414 × 896 | PASS | PASS |
| 768 × 1024 | PASS | PASS |
| 1024 × 900 | PASS | PASS |
| 1440 × 1000 | PASS | PASS |

| Screenshot coverage | Evidence |
|---|---|
| Homepage and Projects | Full-page screenshots at all seven viewports in both themes |
| Movies, Experience, Contact, Blogs | Full-page screenshots at 390 × 844 and 1440 × 1000 in both themes |
| Footer | Dedicated light/dark crops at 390 × 844 and 1440 × 1000; also present in every full-page capture |

All 84 route states used `/`, `/projects`, `/movies`, `/experience`, `/contact`, and `/blogs`. Screenshot evidence: 44 full-page captures plus four dedicated footer crops (48 PNG files total, approximately 19 MB) in [`evidence/`](./evidence/). Screenshots were inspected at representative phone, tablet, and desktop sizes. The 768px Projects layout remains a two-column grid; 1024px uses the centered 800px frame; mobile switches to a one-column card list. The Highlights rail intentionally clips adjacent cards inside its horizontal scroller; it does not increase document width. Normal vertical page scrolling is expected, and the footer remains inside the page frame at the end of full-page captures. No reproducible wrapping, image aspect-ratio, header alignment, card geometry, or dropdown-position defect was found. **Visual parity is not claimed.**

## 4. Typography audit

**Status: PASS — actual computed styles recorded in Chrome at desktop and mobile widths.** Colors vary by theme as shown; values below are computed CSS values, not source-only declarations.

| Component / role | Computed family and size / weight / line-height (desktop → mobile) | Letter spacing / transform | Computed color |
|---|---|---|---|---|---|
| Body | `inter, "inter Fallback"`; 16px / 400 / 24px → same | `normal`; none | Light `rgb(0,0,0)`, dark `rgb(255,255,255)` |
| Header links | `inter, "inter Fallback"`; 14px / 400 inactive, 600 active / 21px → same | `normal`; none | Theme ink active; secondary inactive |
| Brand | `"serif", "serif Fallback", Georgia, serif`; 30px / 400 / 36px → same | `normal`; none | Theme ink |
| Page title (`h1`) | Same display stack; 36px / 400 / 36px → 23px / 400 / 36px | `normal`; none | Theme ink |
| Home section heading | Same display stack; 30px / 400 / 36px → same | `normal`; none | Theme ink |
| Archive project title (`h2`) | Same display stack; 20px / 600 / 28px → same | `normal`; none | Theme ink |
| Project description | Inter stack; home 15px / 400 / 22.5px → 14px / 400 / 20.3px; archive 14px / 400 / 20px → same | `normal`; none | Light `rgb(89,89,89)`, dark `rgb(170,170,170)` |
| Project metadata | Inter stack; home 12px / 400 / 18px; archive 12px / 400 / 16px → same | `normal`; none | Theme secondary |
| Project tags | Inter stack; 12px / 400 / 16px → 11px / 400 / 16px | `normal`; none | Theme ink |
| Quote | Inter stack; 30px / 400 / 48.75px → 20px / 400 / 32.5px | 0.75px → 0.5px; none; italic role | Theme ink |
| Quote attribution | Inter stack; 10px / 700 / 15px → same | 2.5px; uppercase | Theme secondary |
| Contact labels | Inter stack; 14px / 500 / 21px → same | `normal`; none | Theme ink |
| Footer | Inter stack; 13px / 400 / 20px → 12px / 400 / 20px | `normal`; none | Theme secondary; emphasis uses theme ink |

Roles remain intentionally distinct. No computed-style inconsistency required correction.

## 5. Spacing audit

**Status: PASS — rendered boxes measured at desktop, tablet/intermediate, and mobile widths.**

| Area / viewport | Measured box and spacing |
|---|---|
| Header, desktop 1440 × 1000 | Bar 49px high; inner frame 800×48px, horizontal padding=12px, gap=20px; desktop nav gap=20px |
| Header, mobile 390 × 844 | Bar 49px high; inner frame 390×48px, horizontal padding=12px, gap=20px; desktop nav is hidden and mobile menu is used |
| Home, 1440 × 1000 | Frame x=320, width=800, padding `52px 8px 20px`; profile 782×164px, padding `16px 16px 12px`, gap=28px; first section padding-top=20px / bottom=8px with 20px divider; project grid width=790, margin `0 -4px`, gap=20px; home card 384×448px, padding=12px, internal gap=8px; artwork 360×232px; footer 782×128px, padding `24px 16px` |
| Home, 390 × 844 | Frame width=390, padding `52px 16px 20px`; profile 356×156px, padding `16px 0 12px 12px`, gap=12px; project grid width=364, gap=20px; card 364×439px, padding=12px, internal gap=3px; artwork 340×232px; footer 356×128px, padding `24px 42px` |
| Projects archive, 1440 × 1000 | Frame x=320, width=800, padding `84px 20px 20px`; grid width=782, margin `24px -12px`, gap=20px; card 379×462px, padding=16px, gap=8px; artwork 347×232px; footer 758×128px |
| Projects archive, 768 × 1024 | Frame width=768; grid width=750, gap=20px; card 363×462px; artwork 331×232px; footer 726×128px |
| Projects archive, 1024 × 900 | Frame x=112, width=800; grid width=782, gap=20px; card 379×462px; artwork 347×232px; footer 758×128px |
| Projects archive, 390 × 844 | Frame width=390, padding `84px 20px 20px`; grid width=372; card 370×447px, padding=16px, gap=3px; artwork 338×232px; footer 348×128px, padding `24px 42px` |
| Home highlights / contact form | Highlights section minimum height=248px, padding-top=20px and 20px divider; rail 16px padding and gap=16px. Contact form gap=24px, padding `24px 0 48px`. |

Footer height is 128px in the measured desktop/mobile cases. At 768px the archive still fits two columns without document overflow; at 1024px its 800px frame is centered. Measurements agree with the existing frame/grid/card spacing roles. No spacing correction was made in this pass, so no before/after correction values apply.

## 6. Projects page acceptance

**Status: PASS for tested interactions; external service availability remains unverified.**

| Check | Result |
|---|---|
| All six project cards: mouse hover/click | PASS — each navigated to its configured destination; hover caused no card geometry change |
| Keyboard tab order, visible focus, Enter activation | PASS |
| Touch interaction | PASS — touch activation reached the configured destination |
| Internal and external navigation | PASS — internal routes loaded; external links opened a new tab with safe target attributes; network requests intercepted, so destination availability is unverified |
| Image loading and failure fallback | PASS — all six card images loaded; a deliberately failed image retained its existing gradient fallback |
| Reduced-motion behavior | PASS — media preference detected and reduced-motion CSS applied |
| Transition layout shift / CLS | PASS — no card geometry shift on hover; Projects Lighthouse CLS median was 0 |

Project data, artwork, tags, notes, and destinations were preserved. No project card or destination change was made in this pass.

## 7. Navigation and route acceptance

**Status: PASS — browser routes and navigation exercised in Chrome.** Browser harness results are in [`evidence/browser-acceptance-results.json`](./evidence/browser-acceptance-results.json).

| Requirement | Source/build observation | Browser acceptance |
|---|---|---|
| Desktop navigation | Primary links and More menu work | PASS |
| Mobile navigation | Menu button and mobile links work at all tested widths | PASS |
| More opens/closes, Escape, outside click | Pointer/keyboard toggle, Escape, and outside dismissal verified | PASS |
| Active route indicator | Active route and `aria-current` match direct routes | PASS |
| Browser back/forward and direct URL access | History navigation and direct route visits work | PASS |
| `/books` compatibility | Redirect response and final route verified | PASS — 307 to `/movies` |
| `/favourites` compatibility | Redirect response and final route verified | PASS — 307 to `/` |
| `/movies` empty state | Intended empty state rendered | PASS |
| Sitemap treatment of Movies | Noindex route omitted | PASS — source/route output inspected |
| Broken internal links | 21 internal links checked | PASS — no broken links found |
| Hydration warnings / console errors | Browser reported zero page errors or console errors | PASS |

The `/movies` route remains intentionally noindex and is not listed in the sitemap. External URLs were not fetched because outbound requests were intercepted.

## 8. Accessibility acceptance

**Status: PARTIAL — Lighthouse accessibility and in-browser keyboard checks passed; this was not a screen-reader audit, and Lighthouse does not establish zero violations.**

All accepted Lighthouse runs scored 100 for accessibility; the dedicated contrast audit reported 1. Keyboard focus was visible, project cards were keyboard operable, the mobile menu exposed its expanded state, contact labels and native required/email validation worked, and reduced-motion mode was applied. Browser checks exercised the rendered heading hierarchy, landmarks, and image alternatives. No screen reader was used; the Lighthouse score is not a claim that no accessibility violations exist.

| Accessibility check | Phase 3 result |
|---|---|
| Keyboard-only navigation / focus visibility | PASS for tested routes and project interaction |
| Accessible names / menu semantics | PASS for tested navigation and controls |
| Heading hierarchy / landmarks | PASS in rendered page checks |
| Image alternative text | PASS in DOM inspection |
| Form labels and validation errors | PASS — labels and native validation observed |
| Light/dark color contrast | PASS — Lighthouse contrast audit result 1; Lighthouse accessibility score 100 in accepted runs |
| Reduced motion | PASS — browser emulation applied |
| Automated accessibility scan | PASS — Lighthouse output available for all 10 runs |

## 9. Lighthouse performance verification

**Status: PASS — five comparable Lighthouse runs against the same local production build per route.** All accepted runs used Lighthouse 13.9.1, Chrome 159, desktop 1350×940 at DPR 1, simulated 40 ms RTT, 10,240 Kbit/s, and 1× CPU. The initial `provided`-throttling batch was excluded; these accepted runs use `simulate` to match the comparable baseline. Raw JSON evidence: [`evidence/lighthouse-sim-home-01.json`](./evidence/lighthouse-sim-home-01.json) through `lighthouse-sim-home-05.json` and `lighthouse-sim-projects-01.json` through `lighthouse-sim-projects-05.json`.

Equivalent replay command (repeat five times for each route, changing the output filename; the report `configSettings` preserve the effective run profile):

```powershell
npx.cmd --yes lighthouse http://localhost:3107/ --output=json --output-path="docs\portfolio-excellence\evidence\lighthouse-sim-home-01.json" --chrome-flags="--headless=new" --throttling-method=simulate --form-factor=desktop --screenEmulation.width=1350 --screenEmulation.height=940 --screenEmulation.deviceScaleFactor=1 --throttling.rttMs=40 --throttling.throughputKbps=10240 --throttling.cpuSlowdownMultiplier=1
```

| Route | Run | Performance | Accessibility | Best Practices | SEO | FCP ms | LCP ms | TBT ms | CLS | Speed Index ms | Transfer B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 1 | 100 | 100 | 100 | 100 | 290 | 670 | 60 | 0 | 512 | 4,790,517 |
| `/` | 2 | 99 | 100 | 100 | 100 | 292 | 672 | 87 | 0 | 543 | 4,135,157 |
| `/` | 3 | 96 | 100 | 100 | 100 | 291 | 671 | 152 | 0 | 495 | 3,414,261 |
| `/` | 4 | 97 | 100 | 100 | 100 | 291 | 691 | 145 | 0 | 551 | 2,758,901 |
| `/` | 5 | 95 | 100 | 100 | 100 | 345 | 674 | 171 | 0 | 793 | 4,200,693 |
| `/` | **Median** | **97** | **100** | **100** | **100** | **291** | **672** | **145** | **0** | **543** | **4,135,157** |
| `/projects` | 1 | 100 | 100 | 100 | 100 | 252 | 526 | 6 | 0 | 485 | 401,579 |
| `/projects` | 2 | 100 | 100 | 100 | 100 | 253 | 523 | 16 | 0 | 502 | 401,577 |
| `/projects` | 3 | 100 | 100 | 100 | 100 | 253 | 513 | 32 | 0 | 481 | 401,577 |
| `/projects` | 4 | 100 | 100 | 100 | 100 | 254 | 511 | 26 | 0 | 525 | 401,577 |
| `/projects` | 5 | 100 | 100 | 100 | 100 | 253 | 523 | 13 | 0 | 456 | 401,579 |
| `/projects` | **Median** | **100** | **100** | **100** | **100** | **253** | **523** | **16** | **0** | **485** | **401,577** |

Homepage media transfer was 3,539,286 B, dominated by autoplay banner buffering. No banner or source change was made. The prior comparable report recorded zero media transfer, so its transfer result is not directly comparable; do not infer a causal regression. Historical Phase 12 and performance/reliability scores were 100 across all categories, but use different app states and do not replace the Phase 3 runs.

## 10. Metadata and SEO

| Check | Finding | Status |
|---|---|---|
| `metadataBase` warning | After the verified fallback was added, `pnpm.cmd build` completed without the warning | PASS |
| Correct canonical production origin | GitHub repository homepage is `https://dnyaneshfulsundar.vercel.app/`; read-only GET returned HTTP 200, expected title, and canonical `https://dnyaneshfulsundar.vercel.app` | PASS — verified repository metadata and live page |
| `.env.local` | Not opened or modified; no value was printed. The normal Next build output did report `.env.local` as an environment source. | PASS for preservation |
| Canonical URLs | Local production build emits `https://dnyaneshfulsundar.vercel.app` canonical URLs | PASS |
| Root title/description | Rendered title is `Dnyaneshwar Fulsundar \| Software Engineer`; root description is present | PASS |
| Open Graph | Rendered title, description, and `website` type are present; image URL uses verified HTTPS origin | PASS |
| Twitter/X | `summary_large_image`, title, and description render; image URL uses verified HTTPS origin | PASS |
| Sitemap | Local `/sitemap.xml` returns HTTP 200 with 10 absolute URLs; Movies is excluded as noindex | PASS |
| Robots | HTTP 200; allows `/`, disallows `/api/`, and names the canonical sitemap URL | PASS |
| Page-specific titles/descriptions | Checked across tested route pages; `/movies` and `/blogs` are noindex | PASS for rendered route metadata |

No production data was written and no production credentials were accessed. `src/lib/site.ts` retains both environment-variable overrides and uses the verified GitHub homepage domain only as a fallback.

## 11. Quote attribution findings

The current `SessionQuote.tsx` contains 16 entries. The session-storage selection logic was preserved. The audit classified the displayed entries without reproducing the quote strings in this report.

| # | Displayed author / subject label | Attribution classification | Source evidence and limitation |
|---:|---|---|---|
| 1 | Donald Knuth — program optimization effort | Verbatim quotation / source identified | Knuth, *Structured Programming with go to Statements*, ACM Computing Surveys 6(4), 1974, pp. 261–301, [DOI 10.1145/356635.356640](https://doi.org/10.1145/356635.356640). ACM page fetch returned 403 in the prior source check. |
| 2 | Donald Knuth — premature optimization | Verbatim excerpt / source identified | Same 1974 ACM paper, p. 268. Primary page fetch was blocked with 403; attribution is well-established, but the primary page was not independently retrieved in that check. |
| 3 | Edsger W. Dijkstra — simplicity and reliability | Verbatim attribution | Dijkstra archive, EWD 340: [transcription](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html). |
| 4 | Richard W. Hamming — purpose of computing | Verbatim attribution, secondary confirmation | Hamming quotation collection at [MacTutor](https://mathshistory.st-andrews.ac.uk/Quotations/Hamming/); book/source context is *The Art of Doing Science and Engineering*. |
| 5 | Brian Kernighan — debugging difficulty | Verbatim excerpt | *The Elements of Programming Style*, 2nd ed., p. 10; publisher listing: [O'Reilly](https://www.oreilly.com/library/view/the-elements-of/9780070342071/). |
| 6 | Grace Hopper — resistance to changing practice | **Attributed paraphrase**, not claimed as verbatim | Quote Investigator's variant analysis and U.S. Navy oral-history context at [Naval History and Heritage Command](https://www.history.navy.mil/research/library/online-reading-room/title-list-alphabetically/g/grace-hopper.html). Exact wording varies; the specific Quote Investigator page URL was not captured. |
| 7 | Alan Turing — seeing useful work ahead | Verbatim attribution | King’s College Cambridge Digital Archive, Turing item `AMT/B/19`, image 28; the prior verification identified this archival image as the source. |
| 8 | Richard Feynman — creating and understanding | Verbatim attribution, secondary confirmation | Feynman blackboard image catalogued as `1.10-29`; [Feynmanpedia](https://www.feynmanpedia.com/) points to Caltech archival material. This is secondary-source confirmation. |
| 9 | C. A. R. Hoare — two styles of software design | Verbatim quotation | 1980 ACM Turing Award lecture, [ACM record](https://dl.acm.org/doi/10.1145/358549.358561); wording was checked against a UCLA-hosted lecture PDF in the prior source check. |
| 10 | Anonymous — computer science / astronomy comparison | Common saying, anonymous attribution | Quote Investigator traces the earliest close printed match to George Johnson's 1986 book; no reliable basis was found to attribute it to Dijkstra. The specific Quote Investigator page URL was not captured. |
| 11 | Jeff Hammerbacher — advertising incentives in data work | Attributed quotation excerpt | 2011 *Bloomberg Businessweek* interview wording, surfaced via Longreads. Treat as a published interview excerpt, not an archival transcript; the article URL was not captured. |
| 12 | Brian Kernighan and P. J. Plauger — controlling complexity | Joint attribution | Source attribution is to Kernighan and Plauger's programming-writing work; the attribution was corrected from a single-author credit. No primary page locator was established in this audit. |
| 13 | Edsger W. Dijkstra — limits of program testing | Verbatim quotation | *Notes on Structured Programming*; the secondary source locator was identified in the prior attribution review, but a primary-page link was not captured. |
| 14 | Fred Brooks — programming and creative thought | Verbatim excerpt | *The Mythical Man-Month*. Attribution is consistent with the cited work; this check did not fetch a primary scan. |
| 15 | Richard W. Hamming — choosing important problems | Attributed quotation | Hamming quotation collection at [MacTutor](https://mathshistory.st-andrews.ac.uk/Quotations/Hamming/); the wording is retained as attributed, with no claim of a primary-page transcription. |
| 16 | Richard W. Hamming — choosing the right problem | Attributed quotation | Hamming quotation collection at [MacTutor](https://mathshistory.st-andrews.ac.uk/Quotations/Hamming/); exact primary locator was not established. |

The current set excludes the weak Dennis Ritchie attribution and an unsupported Knuth “optimize everything” wording. The Dijkstra testing entry, Kernighan/Plauger joint attribution, anonymous astronomy attribution, and Hopper paraphrase are represented distinctly. Source verification remains PARTIAL where a primary source was inaccessible or only a secondary locator was available; no source was invented to fill those gaps.

## 12. Changes and justification

| File / area | Change or final audit result | Justification |
|---|---|---|
| `src/lib/site.ts` | Added the verified GitHub homepage origin as a fallback after `SITE_URL` and `VERCEL_PROJECT_PRODUCTION_URL` | Removes the local `metadataBase` warning and emits canonical, social-image, sitemap, and robots URLs while preserving deployment-specific overrides. |
| `src/components/SessionQuote.tsx` | Existing Phase 3 quote text/attribution corrections were audited; 16 displayed entries and session-stable selection remain | Prior corrections remove weak attributions, correct wording/credits where evidence supports it, and mark Hopper as a paraphrase. This acceptance pass made no quote-source changes and did not alter selection behavior. |
| `src/app/sitemap.ts` | Current source excludes `/movies`; no source diff was made in this acceptance pass | The route explicitly sets `robots.index: false`; listing it in the sitemap would be inconsistent. This supersedes the older Phase 2 report's claim that Movies was included. |
| `docs/portfolio-excellence/implementation-report.md` | Added a Phase 3 addendum | The earlier implementation summary said 15 quotes and that Movies was in the sitemap; current source has 16 quote entries and excludes the noindex route. |
| `docs/portfolio-excellence/evidence/phase3-browser-acceptance.cjs` | Added repeatable Chrome acceptance harness | Captures route/theme/viewport measurements and tests browser interactions without changing application dependencies. |
| `docs/portfolio-excellence/evidence/` | Added 48 screenshots, browser results JSON, and 10 accepted Lighthouse JSON reports | Preserves evidence for the completed browser matrix and comparable Lighthouse runs; the initial, differently throttled Lighthouse batch was excluded. |
| `docs/portfolio-excellence/phase-3-acceptance-report.md` | Updated this acceptance report with measured results and limitations | Replaces the earlier BLOCKED conclusion with actual browser evidence; records the verified origin, metadata fix, and remaining external-destination limitations. |

No broad visual redesign was made. Apart from the metadata-origin fallback in `src/lib/site.ts`, no application behavior was changed. No project data, artwork, destinations, visitor counter, calendar, contact form, background, theme toggler, banner, or haptics were changed. `.env.local` was not modified. No production Redis credential was inspected or used, and no production Redis write was performed. No commit, push, or deployment was performed.

## 13. Final engineering checks

All required commands were rerun sequentially after adding the verified origin fallback:

| Command | Result |
|---|---|
| `pnpm.cmd exec tsc --noEmit` | PASS — exit 0 |
| `pnpm.cmd exec eslint src` | PASS — exit 0 |
| `pnpm.cmd lint` | PASS — exit 0; “No ESLint warnings or errors” |
| `pnpm.cmd build` | PASS — exit 0; 22 routes/pages generated; no `metadataBase` warning |
| `git --no-pager diff --check` | PASS — exit 0; Git emitted only existing LF-to-CRLF working-copy notices |

The browser acceptance criteria are separately evidenced in §§2–11; the engineering checks alone would not satisfy them.

## 14. Final Git status

The worktree was already substantially dirty when Phase 3 began. All pre-existing modifications and untracked user work were preserved; nothing was reset, cleaned, stashed, staged, committed, pushed, or deployed. The `docs/portfolio-excellence/` directory remains untracked as a group and contains the Phase 3 report and evidence.

```text
 M docs/phase-9/remediation-tracker.md
 M next.config.ts
 M package.json
 M src/app/api/calendar/route.ts
 M src/app/api/visitors/route.ts
 M src/app/artwork.css
 D src/app/books/page.tsx
 M src/app/contact/ContactForm.tsx
 M src/app/entrance.css
 D src/app/favourites/page.tsx
 M src/app/identity.css
 M src/app/layout.tsx
 M src/app/page.tsx
 M src/app/portfolio.css
 M src/app/projects/page.tsx
 M src/app/routes.css
 M src/app/stack.css
 M src/components/Banner.tsx
 M src/components/Calendar.tsx
 M src/components/Header.tsx
 M src/components/Highlights.tsx
 M src/components/PortfolioControls.tsx
 M src/components/Profile.tsx
 M src/components/RouteFrame.tsx
 M src/components/ThemeSwitch.tsx
 M src/components/Work.tsx
 M src/lib/site.ts
 M src/lib/visitors.ts
?? Lighthouse_manual_testing_reportjson.json
?? docs/antigravity-integration/
?? docs/antigravity-page-background/
?? docs/final-performance-reliability/
?? docs/final-verification/
?? docs/fold-send-integration/
?? docs/haptics-enhancement/
?? docs/magic-ui-theme-toggler/
?? docs/phase-12/
?? docs/phase-14/
?? docs/phase-15/
?? docs/phase-16/
?? docs/phase-18/
?? docs/phase-9/implementation-report.md
?? docs/phase-9/interaction-audit.md
?? docs/portfolio-enhancements/
?? docs/portfolio-excellence/
?? docs/video-banner/
?? docs/visitor-production-safety/
?? public/banner-still.jpg
?? public/banner.gif
?? public/interstellar-banner-poster.jpg
?? public/interstellar-banner.mp4
?? public/interstellar-banner.webm
?? public/linkedin-preview.png
?? public/profile-alt.jpg
?? src/app/contact/FoldSend.css
?? src/app/contact/FoldSend.tsx
?? src/app/movies/
?? src/app/page-background.css
?? src/components/GlobalAntigravityBackground.tsx
?? src/components/HapticAnchor.tsx
?? src/components/HapticLink.tsx
?? src/components/HapticsDiagnostics.tsx
?? src/components/HapticsToggle.tsx
?? src/components/SessionQuote.tsx
?? src/components/ui/Antigravity.LICENSE.md
?? src/components/ui/Antigravity.css
?? src/components/ui/Antigravity.jsx
?? src/components/ui/animated-theme-toggler.tsx
?? src/lib/haptics.ts
?? src/lib/visitor-id.ts
```

## 15. Remaining actions and acceptance verdict

**Verdict: PARTIAL — local route, responsive, interaction, accessibility, and performance acceptance passed; external destination availability remains unverified.**

Remaining actions:

1. Confirm external project destination availability in an approved network environment; this run intentionally intercepted outbound requests.
2. Review the banner media transfer cost (homepage median transfer 4,135,157 B, with 3,539,286 B attributed to buffered banner media) and decide whether it is acceptable. No optimization is warranted without an identified regression/requirement.
3. Treat quote references marked PARTIAL as unresolved where primary sources were unavailable; no speculative replacement was made.

No reproducible critical/high-severity defect was found in the tested local scope. Canonical-origin-dependent SEO is now configured and locally verified. Visual parity is not claimed, external destination reachability was not tested, and no screen-reader audit was performed.
