# Portfolio Excellence — Phase 4 Production-Readiness Closeout

**Generated:** 2026-12-24
**Repository:** `X:\Personal_Portfolio`
**Final verdict:** **PARTIAL — no reproducible critical/high-severity defect was found in the tested local scope, but several evidence and metadata questions remain open.**

## Executive summary

The final production build started locally and loaded in installed Chrome 159. The final browser run passed all 84 route/theme/viewport cases, with no horizontal document overflow, theme mismatch, hydration/page errors, or console errors. Navigation, redirects, project-card mouse/keyboard/touch behavior, image fallbacks, reduced motion, contact validation, and image switching passed. The replacement profile image loaded in both states across all requested viewports and themes without changing the profile geometry.

All three project-data URLs returned anonymous HTTP 200 responses. WCAG text and focused-control measurements passed the tested thresholds. Five matched Lighthouse runs per route completed successfully; median Performance scores were 99 for Home and 100 for Projects.

This is not a PASS/production-ready declaration. The current quote source contains 20 entries while Phase 3 documentation says 16; several attributions remain explicitly uncertain or lack a fetched primary source. The local browser found a canonical tag on `/` but none on the other five tested routes. The autoplay video initiates open-ended range requests despite `preload="none"`; its request remained in progress during short samples, so complete transferred bytes could not be established. Also, the original untracked “before” screenshot artifacts were overwritten by a harness invocation before this closeout; a truthful before/after screenshot comparison is unavailable.

## 1. Initial worktree and preservation

The task resumed in an already dirty worktree containing tracked modifications, deletions, and substantial untracked project/evidence work. The initial all-files status contained hundreds of untracked evidence files; this report does not treat unrelated work as Phase 4 changes. No files were staged, reset, cleaned, stashed, discarded, committed, pushed, or deployed.

The final normal status summary at report capture was **26 modified tracked paths, 2 deleted tracked paths, and 42 untracked status entries** (Git groups the untracked `docs/portfolio-excellence/` directory). The broader unrelated worktree remains intact. `.env.local` was not opened, printed, or modified. No production Redis credentials or services were used and no production data writes were performed. Playwright and Lighthouse blocked local `/api/visitors` and `/api/calendar` requests.

## 2. Environment, browser, and local startup

| Item | Observed |
|---|---|
| OS / shell | Windows / PowerShell |
| Node.js | `v26.12.1` |
| pnpm | `10.28.1` |
| Next.js | `15.2.8` |
| Chrome | `159.0.8154.113` |
| Playwright | `1.66.1`, invoked from the existing `npx` cache; no project dependency added |
| Lighthouse | `13.9.1`, invoked ephemerally with `npx`; no project dependency added |
| Browser automation | Playwright API driving the installed Chrome channel in headless mode |
| Local URL | `http://localhost:3107/` |

Final local production startup command:

```powershell
$env:PORT='3107'
$env:VERCEL='0'
$env:VERCEL_ENV='development'
$env:VERCEL_DEPLOYMENT_ID=''
pnpm.cmd start
```

Final startup output:

```text
> portfolio@0.1.0 start X:\Personal_Portfolio
> next start
▲ Next.js 15.2.8
- Local:        http://localhost:3107
- Network:      http://192.168.137.1:3107
✓ Starting...
✓ Ready in 840ms
```

PowerShell HTTP checks against that build:

| Request | Status | Final URL |
|---|---:|---|
| `/` | 200 | `http://localhost:3107/` |
| `/projects` | 200 | `http://localhost:3107/projects` |
| `/movies` | 200 | `http://localhost:3107/movies` |
| `/books` | 200 | `http://localhost:3107/movies` |
| `/favourites` | 200 | `http://localhost:3107/` |
| `/robots.txt` | 200 | `http://localhost:3107/robots.txt` |
| `/sitemap.xml` | 200 | `http://localhost:3107/sitemap.xml` |

Chrome successfully loaded the production build. Browser and route evidence is retained in [`phase4-browser-acceptance-results.json`](./evidence/phase4-browser-acceptance-results.json).

Acceptance harness invocations against the running server:

```powershell
npx.cmd --yes --package=playwright -c "node docs/portfolio-excellence/evidence/phase4-regression.cjs"
$env:PHASE4_STAGE='after'
npx.cmd --yes --package=playwright -c "node docs/portfolio-excellence/evidence/phase4-profile-acceptance.cjs"
npx.cmd --yes --package=playwright -c "node docs/portfolio-excellence/evidence/phase4-profile-dpr2.cjs"
npx.cmd --yes --package=playwright -c "node docs/portfolio-excellence/evidence/phase4-video-transfer.cjs"
```

The browser scripts use the existing npx Playwright cache and installed Chrome; they do not add dependencies. The video transfer script was configured to write the production results to a separate file so the earlier development evidence remained intact. The contrast scripts were likewise run against the production URL; their source and JSON outputs are retained under `evidence/`.

## 3. Profile image replacement

**Status: PASS** for the measured image loading, state switching, aspect ratio, and seven-viewport/two-theme rendering. A valid original-image screenshot comparison is unavailable as noted below.

### Source and aspect ratios

The supplied source was `C:\Users\dnyan\Downloads\IMG_20261212_195620.jpg`. It decoded as a **2305 × 2305 RGB JPEG**, **468,131 bytes**, ratio **1.000000:1**. No embedded ICC profile or EXIF orientation tag was present. The source and `public/profile-alt.jpg` have the same SHA-256:

```text
EB9D09DA1E8BAEF9E16A603CF53DEC2EA04D0AF314052B0D193D4D212A614498
```

The previous alternate image was recorded as **736 × 1308**, ratio **0.562691:1**. The image is presented in a square frame: **100 × 100 CSS px** at mobile widths and **112 × 112 CSS px** at desktop widths. The outer portrait is respectively **108 × 108** and **120 × 120** including its 4px border. Computed styles are `object-fit: fill`, `object-position: 50% 50%`, image radius `8px`, and portrait radius `12px`.

The replacement’s square source matches the square image frame: a cover fit would crop **0%** of either dimension. A centered cover fit of the old portrait in the same square frame would have removed about **43.73% of its height** (about 21.87% at both top and bottom). With the existing `fill` rule, the old portrait would instead have been stretched into a square. The new photo has useful margins around the centered, upper-body subject; the hat/face are above center and the hands/coconut remain inside the lower frame. It needs no crop or positioning adjustment.

`next/image` serves optimized renditions. At DPR 2, both primary and alternate images loaded at 100 × 100 CSS px with 256 × 256 decoded physical pixels; the replacement’s aspect ratio remains 1:1. The primary avatar is unchanged. The button remains 32 × 32px, and Enter toggled between `aria-pressed=false/true` and the corresponding accessible labels. Geometry was unchanged between image states.

### Seven-viewport acceptance and screenshots

The final production image harness tested **14 viewport/theme combinations**, and both image states in every combination:

| Viewport | Light | Dark | Primary + alternate | Result |
|---|---:|---:|---:|---|
| 360 × 800 | ✓ | ✓ | ✓ | PASS |
| 375 × 812 | ✓ | ✓ | ✓ | PASS |
| 390 × 844 | ✓ | ✓ | ✓ | PASS |
| 414 × 896 | ✓ | ✓ | ✓ | PASS |
| 768 × 1024 | ✓ | ✓ | ✓ | PASS |
| 1024 × 900 | ✓ | ✓ | ✓ | PASS |
| 1440 × 1000 | ✓ | ✓ | ✓ | PASS |

All image requests loaded; all cases reported HTTP 200, no document overflow, and unchanged geometry. The harness used keyboard Enter to switch the image and saved 28 viewport/theme/state captures plus two DPR-2 crops in [`profile-after/`](./evidence/profile-after/). Representative captures: [mobile alternate](./evidence/profile-after/profile-360x800-light-alternate.png), [desktop dark alternate](./evidence/profile-after/profile-1440x1000-dark-alternate.png), and [DPR-2 alternate](./evidence/profile-after/profile-dpr2-alternate.png). Structured results are in [`profile-after-results.json`](./evidence/profile-after-results.json) and [`profile-dpr2-results.json`](./evidence/profile-dpr2-results.json).

**Before/after limitation:** the original untracked `profile-before-results.json` and `profile-before/` screenshots were overwritten by a harness run that used its default `PHASE4_STAGE=before`. Those files were not tracked by Git and cannot be restored from Git. The resulting “before” artifacts must not be interpreted as original-image evidence. This report therefore claims final-state acceptance only, not a valid before/after screenshot comparison.

## 4. External project destinations

**Status: PASS** for the three read-only destination reachability checks; this does not certify future availability or the linked applications themselves.

Anonymous read-only GET requests were made directly to each external URL in [`src/data/work.ts`](../../src/data/work.ts). All returned repository content, not a sign-in page or network/authentication error.

| Destination | HTTP result | Observed behavior / link safety |
|---|---|---|
| `https://github.com/dnyanesh1011/finote-app` | 200, 332,386 response bytes | Project card opens a new tab with `rel="noopener noreferrer"` |
| `https://github.com/dnyanesh1011/TDrive` | 200, 360,584 response bytes | Project card opens a new tab with `rel="noopener noreferrer"` |
| `https://github.com/jeetrex17/TDrive` | 200, 402,107 response bytes | Present as the TDrive `upstream` data field; it is not rendered as a link by the current project detail component, so no browser target attribute applies |

These are reachability checks at the time of this run, not guarantees about future availability or repository behavior. No destination was changed.

## 5. Quote attribution review

**Status: PARTIAL.** All 20 active entries were classified, but several lack a retrieved primary source or remain explicitly uncertain.

The active [`SessionQuote.tsx`](../../src/components/SessionQuote.tsx) contains **20 entries**, not the 16 documented in Phase 3. The previously prioritized names Donald Knuth, Brian Kernighan / P. J. Plauger, Grace Hopper, Richard Hamming, Richard Feynman, Jeff Hammerbacher, and Fred Brooks are absent from this active list. I audited the actual 20 displayed entries rather than restoring or inventing a different set.

To avoid duplicating the entire quote collection in this report, each row identifies the exact current string by its opening words; the full exact wording remains in the linked source file. “Direct” below means that the wording/source was matched to the cited primary material where stated; it does not imply that every primary page was fetched during this pass.

| # | Current exact-string identifier | Current credit / classification | Source and verification result |
|---:|---|---|---|
| 1 | “The future is already here…” | William Gibson; attributed direct wording | NPR’s archived 1999 [audio page](https://www.npr.org/2018/10/22/1067220/the-science-in-science-fiction) is the primary recording. Its page has audio, not a text transcript; the exact phrasing is corroborated by the secondary [quotation-history entry](https://www.quotationindex.com/william-gibson/quote/the-future-is-already-here). |
| 2 | “Move fast and break things…” | Mark Zuckerberg; statement excerpt | [CBS News](https://www.cbsnews.com/news/ceo-zuckerberg-facebooks-5-core-values/) reproduces Zuckerberg’s explanation of the Facebook value. This supports the quoted statement; the report did not retrieve the original letter itself. |
| 3 | “Make something people want.” | Paul Graham / YC motto; direct wording | The [Paul Graham essay](https://paulgraham.com/good.html) and [YC Startup Library](https://www.ycombinator.com/library/9M-billionaires-build) identify it as YC’s motto. |
| 4 | “Stay hungry. Stay foolish.” | Whole Earth Epilog (1974); source text | The [1974 Whole Earth Epilog archive scan](https://archive.org/details/wholeearthepilog00unse) is the publication artifact; [Stanford’s prepared Jobs transcript](https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says) confirms the farewell-message attribution. The displayed source label was corrected from “Whole Earth Catalog (1974)” to “Whole Earth Epilog (1974).” |
| 5 | “The best way to predict…” | Commonly attributed to Alan Kay | Common attribution is documented by this [secondary source review](https://quotle.info/who-said/the-best-way-to-predict-the-future-is-to-invent-it/); no primary record was retrieved. The application labels the attribution “Commonly attributed.” |
| 6 | “Talk is cheap. Show me the code.” | Linus Torvalds; attributed quotation | The original [LKML message URL](https://lkml.org/lkml/2000/8/25/132) is identified by the [secondary source note](https://quotegeek.com/people/linus-torvalds/talk-is-cheap-show-me-the-code/). A direct fetch of LKML returned 502, so the primary post was not independently retrieved in this pass. |
| 7 | “First, solve the problem…” | Unverified attribution | No reliable primary source was found. A [Goodreads author-quote page](https://www.goodreads.com/author/quotes/272722.John_Johnson) shows circulation under John Johnson but is not provenance. The application correctly uses “Unverified attribution.” |
| 8 | “Simplicity boils down to two steps…” | Paraphrase after Leo Babauta | The [Zen Habits article](https://zenhabits.net/simple-living-manifesto-72-ideas-to-simplify-your-life/) supports the underlying idea, but not the exact displayed sentence. The application labels this as a paraphrase, not a verbatim quotation. |
| 9 | “Ideas are easy. Implementation is hard.” | Attributed to Guy Kawasaki | A [secondary quote listing](https://www.azquotes.com/quote/520966) cites *The Art of the Start 2.0*, p. 116; the primary book page was not retrieved. The application label now explicitly says “Attributed to Guy Kawasaki.” |
| 10 | “Great things are done by a series…” | Paraphrase after Vincent van Gogh | The primary [Van Gogh letter 274](https://old.vangoghletters.org/vg/letters/let274/letter.html) has related but different wording. The displayed string remains identified as a paraphrase. |
| 11 | “Your most unhappy customers…” | Bill Gates; book quotation | A [book-quotation index](https://libquotes.com/bill-gates/works/business-@-the-speed-of-thought) and [source-history review](https://quotle.info/who-said/your-most-unhappy-customers-are-your-greatest-source-of/) locate the wording in *Business @ the Speed of Thought*, chapter 11. The primary volume was not fetched. |
| 12 | “Any sufficiently advanced technology…” | Arthur C. Clarke; Third Law | The [Historical Dictionary of Science Fiction entry](https://sfdictionary.com/view/458) gives the canonical wording and identifies Clarke’s Third Law. The cited primary book is *Profiles of the Future*; a scan was not retrieved. |
| 13 | “The people who are crazy enough…” | Apple “Think Different” campaign copy | The [1997 campaign booklet scan](https://d.rsms.me/stuff/Think%20Different%20Booklet%20%281997%29.pdf) is a source artifact. The credit is to the ad/campaign, not to an individual author. |
| 14 | “It always seems impossible…” | Proverb; misattributed to Nelson Mandela | The [attribution review](https://quotle.info/who-said/it-always-seems-impossible-until-its-done/) finds no Mandela source and traces earlier variants. The application explicitly identifies it as a proverb misattributed to Mandela. |
| 15 | “The secret of getting ahead…” | Unknown attribution | The [source-history review](https://thequotegenerator.com/source-center/secret-getting-ahead-getting-started-origin/) reports an anonymous 1923 precursor and the exact short wording in a 1968 collection, with no reliable Twain source. The application uses “Unknown attribution.” |
| 16 | “Innovation distinguishes…” | Unverified attribution | The [attribution review](https://quotle.info/who-said/innovation-distinguishes-between-a-leader-and-a-follower/) found no traceable Jobs primary source. The application uses “Unverified attribution.” |
| 17 | “For the great doesn’t happen through impulse alone…” | Vincent van Gogh; translated letter excerpt | The [primary letter 274 transcription](https://old.vangoghletters.org/vg/letters/let274/letter.html), dated 22 October 1882, contains this wording in its English translation. |
| 18 | “If you can’t explain it simply…” | Unverified Einstein attribution | No Einstein primary source was found; the [attribution review](https://quotegeek.com/people/albert-einstein/if-you-can-t-explain-it-simply-you-don-t/) documents the unsupported attribution. The application uses “Unverified attribution.” |
| 19 | “The only way to do great work…” | Steve Jobs; direct quotation | The [Stanford prepared text](https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says) is the primary 2005 commencement transcript and contains the displayed wording. |
| 20 | “Done is better than perfect.” | Unattributed Facebook poster | The [poster designer’s project archive](https://v1.benbarry.com/project/facebook-posters) confirms it appeared on an early Facebook office poster; it does not identify an original author. The application correctly uses an unattributed label. |

Session-stable selection via `sessionStorage` was preserved. No entries were added or silently rewritten to make weak attributions appear authentic. The two source-label changes in this closeout are described in §12. Some entries remain uncertain by design; resolving whether to retain or remove them requires an editorial choice, not a technical inference.

## 6. Contrast audit

**Status: PASS** for the sampled text, focused controls, and banner states; not a claim about every possible rendered pixel.

The Phase 3 Lighthouse `color-contrast` audit’s `score: 1` means **a full pass**. Its details table had **zero failing-element rows**; it did not mean “one issue.” The same audit in all ten final Lighthouse JSON files has score `1` and zero failing items.

The dedicated browser audit measured 92 rendered text pairs per theme across Home, Projects, and Contact:

| Theme | Lowest measured normal-text pair | Ratio | Required | Failures |
|---|---|---:|---:|---:|
| Light | `#595959` footer text on `#fff` | 6.95:1 | 4.5:1 | 0 / 92 pairs |
| Dark | `#aaa` footer text on `#000` | 8.86:1 | 4.5:1 | 0 / 92 pairs |

Large text and relevant non-text controls were assessed against 3:1. Eight keyboard-focused states were measured after compositing the actual focus color; the minimum was **18.73:1** (mobile Movies link in dark theme), with all eight above 3:1. Tested controls included the profile toggle, project action, contact submit, and mobile navigation.

Video-backed elements were checked from five sampled frames at desktop and mobile sizes in both themes. Before the narrow CSS correction, white attribution text over video sampled at roughly **1.4–1.6:1** and the unbacked playback icon could fall near **1.3:1**. After adding a dark 80% backing, the worst caption samples were **16.08:1 desktop** and **14.99:1 mobile**; the playback icon’s worst sampled ratio was **13.75:1**. The caption threshold is 4.5:1 and UI-icon threshold is 3:1. The corrected state and pixel evidence is in [`phase4-production-interactive-contrast-results.json`](./evidence/phase4-production-interactive-contrast-results.json) and [`phase4-banner-pixel-results.json`](./evidence/phase4-banner-pixel-results.json).

These results cover the measured pairs and states, not every possible pixel or a screen-reader audit. No zero-violation claim is made.

## 7. Homepage video transfer

**Status: PARTIAL.** Request initiation and short-run buffering are measured, but a completed full transfer was not observed.

The production video test ran three desktop, three mobile, and three reduced-motion repetitions:

| Scenario | Observations |
|---|---|
| Desktop / mobile, 6 runs | `preload="none"` but `autoplay=true`; poster is `/interstellar-banner-poster.jpg`; video is playing by 8 seconds |
| WebM request | HTTP 206 with `Range: bytes=0-` and `Content-Range: bytes 0-12564913/12564914` — a 12,564,914-byte full-object range |
| 8-second buffering | Current playback was about 7.18–7.83 seconds; buffered ranges were about 33.38–37.14 seconds |
| Request completion | Playwright request-size data was null because the media request was still in progress at sample time |
| Reduced motion, 3 runs | No video element and no video request in all three runs |

In the five final Home Lighthouse traces, the banner request was still marked unfinished. The observed `transferSize` values were **3,146,070; 4,194,646; 4,129,110; 2,949,462; 4,194,646 bytes** (median **4,129,110 bytes**), not the full object size. This is partial-trace transfer evidence, not proof that the browser eventually downloads the full 12.56 MB.

`preload="none"` does not defer a video that is mounted with autoplay. The poster exists, but the no-preference browser begins autoplay and requests media immediately. The current behavior was not changed: the design is intentional, reduced-motion suppresses it, and the short run did not measure a completed request. If a stricter mobile transfer budget is adopted, test click-to-play or a lower-bandwidth source as a separate approved change.

Production-only results are retained in [`phase4-production-video-transfer-results.json`](./evidence/phase4-production-video-transfer-results.json); the earlier development-run output remains in [`phase4-video-transfer-results.json`](./evidence/phase4-video-transfer-results.json).

## 8. Typography and spacing

The computed values below were checked in Chrome on the final production build and agree with the prior measured design-system audit. Light/dark colors are shown where relevant; intended display, body, metadata, and caption roles remain distinct.

| Component | Desktop computed style | Mobile computed style | Color / transform |
|---|---|---|---|
| Body | Inter, 16px / 400 / 24px | Same | Light ink `#000`; dark ink `#fff`; normal |
| Header links | Inter, 14px / 400 inactive, 600 active / 21px | Same | Theme secondary inactive, ink active; normal |
| Brand | Display serif, 30px / 400 / 36px | Same | Theme ink; normal |
| Page `h1` | Display serif, 36px / 400 / 36px | 23px / 400 / 36px | Theme ink; normal |
| Home section heading | Display serif, 30px / 400 / 36px | Same | Theme ink; normal |
| Archive project heading | Display serif, 20px / 600 / 28px | Same | Theme ink; normal |
| Home project description | Inter, 15px / 400 / 22.5px | 14px / 400 / 20.3px | Light `#595959`; dark `#aaa`; normal |
| Archive project description | Inter, 14px / 400 / 20px | Same | Light `#595959`; dark `#aaa`; normal |
| Project metadata | Inter, 12px / 400 / 18px on Home; 12px / 400 / 16px in archive | Same by role | Theme secondary; normal |
| Project tags | Inter, 12px / 400 / 16px | 11px / 400 / 16px | Theme ink; normal |
| Quote | Inter, 30px / 400 / 48.75px | 20px / 400 / 32.5px | Theme ink; letter spacing 0.75px → 0.5px |
| Quote attribution | Inter, 10px / 700 / 15px | Same | Theme secondary; 2.5px letter spacing; uppercase |
| Contact labels | Inter, 14px / 500 / 21px | Same | Theme ink; normal |
| Footer | Inter, 13px / 400 / 20px | 12px / 400 / 20px | Theme secondary; normal |

Representative rendered spacing:

| Area | Measured layout |
|---|---|
| Header, 1440 × 1000 | 49px bar; centered 800 × 48px inner frame; 12px horizontal padding; 20px gap |
| Header, 390 × 844 | 49px bar; 390 × 48px inner frame; 12px horizontal padding; 20px gap; desktop nav hidden |
| Home, desktop | 800px frame at x=320; 782 × 164px profile with 28px gap; project grid 790px wide, 20px gap; card 384 × 448px, 12px padding, 8px internal gap; artwork 360 × 232px |
| Home, mobile | 390px frame, 52px top and 16px side padding; profile 356 × 156px with 12px side padding and 12px gap; project card 364 × 439px, 12px padding; artwork 340 × 232px |
| Projects, desktop 1440 × 1000 | 800px frame at x=320; grid 782px wide with 20px gap; card 379 × 462px, 16px padding, 8px gap; artwork 347 × 232px |
| Projects, 1024 × 900 | Centered 800px frame at x=112; same two-column 782px grid and 379 × 462px cards |
| Projects, 768 × 1024 | 768px frame; 750px grid; two 363 × 462px cards; artwork 331 × 232px |
| Projects, 390 × 844 | 390px frame; 372px grid; single 370 × 447px cards, 16px padding, 3px gap; artwork 338 × 232px |
| Footer | 128px measured height; remains within the page frame at the tested sizes |

No typography or spacing correction was made in Phase 4, so there are no spacing “before/after correction” values. Profile geometry was identical between the primary and alternate image. The banner backing is an overlay and did not change banner dimensions. Archive tablet widths remained two columns without horizontal overflow.

## 9. Routes, interaction, accessibility, and responsive acceptance

**Status: PASS** for the six-route, seven-viewport, two-theme matrix, interaction checks, and automated keyboard/accessibility checks; this is not a screen-reader audit.

Final browser result: **84/84 HTTP 200** for six routes × seven viewport sizes × two themes. Measured document overflow cases: **0**. Theme mismatch cases: **0**. Browser console/page errors: **0**.

| Acceptance area | Result |
|---|---|
| Desktop menu | Pointer and keyboard open/close; Escape and outside click close; focus popup remains in viewport |
| Mobile menu | Opens, closes on Escape/navigation; browser back/forward returns to expected routes |
| Active route | Correct active page state in direct route tests |
| Redirects | `/books` → `/movies` (307); `/favourites` → `/` (307) |
| Direct routes | `/`, `/projects`, `/movies`, `/experience`, `/contact`, `/blogs` all HTTP 200 |
| Project detail routes | `/projects/finote`, `/projects/tdrive`, `/projects/deployx`, `/projects/canvasflow`, `/projects/typescrape`, `/projects/blitz-ai` each returned HTTP 200 when directly fetched |
| Internal links | 21 checked; no broken internal link observed |
| Projects cards | Six cards: hover without geometry change, click, tab focus, visible focus, Enter; all six card images loaded |
| Touch | Finote project detail reached by touch activation |
| External card links | Two rendered card links open a new tab with `noopener noreferrer` |
| Image failure | Deliberately failed image retained its existing gradient fallback |
| Contact form | Name, Email, Message labels present; required and email type validation exercised; mailto was not opened |
| Semantic checks | One `h1` per tested route; header/nav/main/footer landmarks present; no missing image alt or unnamed control/link in the automated route checks |
| Reduced motion | Preference detected; reduced-motion Home has no video element; transitions are disabled by the existing reduced-motion rule |
| Lighthouse accessibility | 100 in all ten valid final Lighthouse runs; this is not a screen-reader audit or a claim of zero violations |

Automated checks and browser keyboard flows passed. No screen reader was used. Full route/browser evidence is in [`phase4-browser-acceptance-results.json`](./evidence/phase4-browser-acceptance-results.json).

## 10. Metadata and SEO

**Status: PARTIAL.** Route titles/descriptions and sitemap/robots are present, but canonical URLs are missing from all routes except Home and inherited social titles are not page-specific.

The production origin was established from verified repository configuration and the Phase 3 read-only check: **`https://dnyaneshfulsundar.vercel.app/`**. The local build has `metadataBase` configured from that origin and the final build emitted no `metadataBase` warning. No origin was guessed.

| Check | Final result |
|---|---|
| Page title and description | Present on all six tested routes; titles are page-specific |
| Canonical | **Only `/` emitted a canonical tag** (`https://dnyaneshfulsundar.vercel.app/`). `/projects`, `/movies`, `/experience`, `/contact`, and `/blogs` had no canonical tag in the final DOM |
| Open Graph / Twitter | Open Graph title/description and `summary_large_image` Twitter card are present; the inherited OG title is site-wide rather than route-specific |
| Sitemap | `/sitemap.xml` HTTP 200; 10 absolute URLs: Home, Projects, Experience, Contact, and six project details; noindex `/movies` and `/blogs` are excluded |
| Robots | `/robots.txt` HTTP 200; allows `/`, disallows `/api/`, references the verified sitemap origin |
| Indexing | `/movies` and `/blogs` are marked noindex in the tested route metadata |

This narrows the broader Phase 3 canonical claim: the origin and homepage canonical are verified, but route-level canonical coverage is incomplete. The six project-detail pages also return 200 with project-specific titles and descriptions, but have no canonical tag and inherit the site-wide Open Graph title. No metadata change was made in this closeout; if self-canonical tags are a site requirement, add route-correct values rather than inheriting the homepage URL.

## 11. Lighthouse performance

**Status: PASS** for five completed comparable runs on each route. Median scores are strong; Home TBT and in-flight media transfer varied between runs.

Five sequential runs per route were performed on the same final production build using Lighthouse `13.9.1`, Chrome `159.0.8154.113`, desktop preset (1350 × 940, DPR 1), simulated network **40ms RTT / 10,240 Kbps**, CPU slowdown **1×**. Local visitor and calendar API URL patterns were blocked in every run. Exact command pattern:

```powershell
npx.cmd --yes lighthouse http://localhost:3107/ `
  --output=json --output-path=<phase4-lighthouse-output.json> --quiet `
  --preset=desktop --throttling-method=simulate `
  --throttling.rttMs=40 --throttling.throughputKbps=10240 `
  --throttling.cpuSlowdownMultiplier=1 `
  --blocked-url-patterns=http://localhost:3107/api/visitors* `
  --blocked-url-patterns=http://localhost:3107/api/calendar*
```

Individual runs below round timing values to milliseconds; raw JSON preserves exact decimals and audits.

### Home (`/`)

| Run | Perf / A11y / BP / SEO | FCP | LCP | TBT | CLS | Speed Index | Transfer |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | 96 / 100 / 100 / 100 | 293ms | 673ms | 162ms | 0.000007 | 518ms | 3,741,829B |
| 2 | 100 / 100 / 100 / 100 | 294ms | 694ms | 55ms | 0.000007 | 510ms | 4,790,397B |
| 3 | 96 / 100 / 100 / 100 | 291ms | 691ms | 168ms | 0.000007 | 586ms | 4,724,861B |
| 4 | 99 / 100 / 100 / 100 | 292ms | 692ms | 90ms | 0.000007 | 526ms | 3,545,213B |
| 5 | 100 / 100 / 100 / 100 | 293ms | 673ms | 34ms | 0.000007 | 504ms | 4,790,405B |
| **Median** | **99 / 100 / 100 / 100** | **293ms** | **691ms** | **90ms** | **0.000007** | **518ms** | **4,724,861B** |

### Projects (`/projects`)

| Run | Perf / A11y / BP / SEO | FCP | LCP | TBT | CLS | Speed Index | Transfer |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | 100 / 100 / 100 / 100 | 252ms | 514ms | 0ms | 0 | 442ms | 401,543B |
| 2 | 100 / 100 / 100 / 100 | 252ms | 522ms | 0ms | 0 | 427ms | 401,541B |
| 3 | 100 / 100 / 100 / 100 | 252ms | 522ms | 0ms | 0 | 506ms | 401,541B |
| 4 | 100 / 100 / 100 / 100 | 253ms | 512ms | 7ms | 0 | 466ms | 401,541B |
| 5 | 100 / 100 / 100 / 100 | 254ms | 514ms | 9ms | 0 | 431ms | 401,547B |
| **Median** | **100 / 100 / 100 / 100** | **252ms** | **514ms** | **0ms** | **0** | **442ms** | **401,541B** |

Raw run files: [`phase4-lighthouse-home-01.json` through `-05.json`](./evidence/) and [`phase4-lighthouse-projects-01.json` through `-05.json`](./evidence/). All ten Lighthouse command exit codes were 0; [`phase4-lighthouse-run-status.json`](./evidence/phase4-lighthouse-run-status.json) records them.

| Phase 3 median baseline | Phase 4 median | Interpretation |
|---|---|---|
| Home: 97 / 100 / 100 / 100; FCP 291ms, LCP 672ms, TBT 145ms, CLS 0, SI 543ms, transfer 4,135,157B | 99 / 100 / 100 / 100; FCP 293ms, LCP 691ms, TBT 90ms, CLS 0.000007, SI 518ms, transfer 4,724,861B | Similar scores and timing scale, but not fully like-for-like: Phase 4 explicitly blocks local APIs and the homepage video is still in-flight during trace end. |
| Projects: 100 / 100 / 100 / 100; FCP 253ms, LCP 523ms, TBT 16ms, CLS 0, SI 485ms, transfer 401,577B | 100 / 100 / 100 / 100; FCP 252ms, LCP 514ms, TBT 0ms, CLS 0, SI 442ms, transfer 401,541B | Close conditions and stable metrics; API blocking is an additional Phase 4 condition. |

No performance optimization was made based on these results. The Home runs show normal Lighthouse variability, especially TBT and in-flight media transfer; no clear product regression was established.

## 12. Files changed and rationale

The worktree already contained extensive Phase 2/3 and unrelated modifications. This list describes only changes made for this Phase 4 closeout:

| File | Phase 4 change / justification |
|---|---|
| `public/profile-alt.jpg` | Replaced the alternate image with the supplied square JPEG; primary avatar is unchanged. |
| `src/components/Profile.tsx` | Updated alternate-image description and state-specific accessible button labels; uses a versioned optimized-image URL to avoid a stale rendition. Other existing visitor/haptics/reduced-motion changes visible in the dirty diff predate this image correction and are not claimed as Phase 4 changes. |
| `src/components/SessionQuote.tsx` | Qualified the Kawasaki credit and named the 1974 source as *Whole Earth Epilog*; session-stable index selection is unchanged. Existing quote-list content predates these two closeout label corrections. |
| `src/app/portfolio.css` | Added a dark backing to the banner attribution and playback control plus a visible focus outline, fixing measured video-background contrast failures. Existing unrelated layout/style changes in this dirty file were preserved. |
| `evidence/phase4-interactive-contrast.cjs` | Corrected the audit helper to parse Chrome `oklab(...)` colors and composite alpha before calculating focus-outline ratios; added an output-path override to retain production evidence separately. |
| `evidence/phase4-video-transfer.cjs` | Added an output-path override so production transfer evidence does not overwrite the earlier development-run output. |
| `evidence/phase4-*.json`, `evidence/profile-after/` | Final browser, image, contrast, video, and Lighthouse evidence generated by the acceptance runs. |
| `phase-4-closeout-report.md` | This evidence-based closeout report. |

No project destinations, data, artwork other than the requested profile alternate, or session quote selection behavior were changed. No broad visual redesign or speculative media optimization was made.

## 13. Final engineering checks

Commands were run sequentially after the final quote-source labels:

| Command | Result |
|---|---|
| `pnpm.cmd exec tsc --noEmit` | PASS, exit 0 |
| `pnpm.cmd exec eslint src` | PASS, exit 0 |
| `pnpm.cmd lint` | PASS, exit 0 |
| `pnpm.cmd build` | PASS, exit 0; 22 routes/pages generated; no `metadataBase` warning |
| `git --no-pager diff --check` | PASS, exit 0; Git emitted only existing LF-to-CRLF working-copy notices |

The production server was local only and was stopped by its verified process ID after acceptance. No stage, commit, push, or deployment was performed.

## 14. Remaining limitations and closeout decision

1. **Quote editorial reconciliation:** the live source has 20 entries while Phase 3 says 16. Seven previously prioritized names are not present. Several current labels are deliberately “unverified,” “commonly attributed,” or paraphrase classifications; decide whether those entries should remain or be removed.
2. **Canonical coverage:** only `/` has a canonical tag. Add self-canonicals to intended indexable routes if required; do not reuse the homepage URL for all routes.
3. **Homepage media transfer:** autoplay starts a full-object open-ended range request, but short Playwright/Lighthouse samples did not observe request completion. Obtain complete transfer measurements under the intended production network profile before making a media-budget decision.
4. **Before-image artifacts:** original untracked “before” screenshots were overwritten; no valid before/after image comparison can be claimed or recovered from Git.
5. **Accessibility scope:** keyboard and automated checks passed, but no assistive-technology/screen-reader session was performed.

**Verdict: PARTIAL.** No critical/high-severity issue or reproducible route, responsive, or interaction failure was found in this local production test. The portfolio should not be declared fully production-ready from this evidence alone until the quote collection, route-canonical expectation, and completed-media transfer question are resolved. No deployment is authorized or performed by this report.
