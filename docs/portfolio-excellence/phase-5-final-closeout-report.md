# Portfolio Excellence — Phase 5 Final Closeout

**Generated:** 2026-12-24

**Repository:** `X:\Personal_Portfolio`

**Final verdict:** **PARTIAL — metadata and quote integrity are closed in the tested local build. The video audit is complete and demonstrates a 12.56 MB autoplay transfer on mobile; the banner interaction was preserved, so a bandwidth-budget decision remains.**

## Executive summary

A fresh Next.js production build now emits one absolute self-canonical, page-specific title, description, and Open Graph metadata for each of the 12 audited routes. Movies and Blogs retain `noindex, follow` and stay out of the sitemap. The sitemap contains the 10 intended indexable URLs, and `robots.txt` points to the verified production origin.

The active quote source contained 20 entries, while the Phase 3 snapshot documented 16. After inspecting the current source and provenance, five entries were removed: four unsupported/anonymous sayings and one redundant paraphrase of a better sourced Van Gogh line. The curated active set has 15 entries. Exact text was retained for the remaining entries; the changes correct source labels and remove entries, not quote wording. Session-stable selection remains intact.

Normal autoplay transferred the complete 12,564,914-byte WebM in both desktop and mobile Chrome runs. At the five-second sample, approximately 5.3–5.4 MB had already transferred. Reduced-motion runs loaded the poster and made no video request. The observed byte count is conclusive for the local production build and browser; the run did not use a cellular network profile. The measured mobile transfer is large enough to warrant a product decision, but the Phase 5 preservation scope did not change banner behavior.

The 48 route/theme/viewport cases passed with no horizontal overflow, console errors, or page errors. TypeScript, ESLint, project lint, the production build, and `git diff --check` passed. Five Lighthouse runs per route produced median Performance scores of 100 for Home and Projects.

## 1. Initial Git status and preservation

At the start of Phase 5, the `main` worktree was already dirty: **26 modified tracked paths, 2 deleted tracked paths, and 42 untracked status entries**. The pre-existing edits covered application routes, components, styles, APIs, package metadata, and numerous documentation/evidence directories. The Phase 4 closeout and acceptance evidence were already present in the untracked `docs/portfolio-excellence/` directory.

No existing user changes were reset, cleaned, stashed, discarded, staged, committed, pushed, or deployed. New Phase 5 evidence uses new `phase5-*` names and does not overwrite Phase 4 evidence. `.env.local` was not opened, printed, or edited. Next reported that it loaded `.env.local` during the normal production build; local API requests were blocked in browser and Lighthouse runs. No production Redis access or production writes occurred. No dependency was added.

## 2. Canonical metadata before and after

The Phase 4 rendered-browser audit found a canonical tag only on `/`. The five other listed pages and all six project-detail pages had no canonical. The layout supplied a shared social title and description; route titles existed, but the social title was not route-specific. Some listing routes also inherited the site description.

The implementation now uses a small metadata helper for route-specific title, description, canonical, Open Graph URL/title/description, and Twitter title/description. `metadataBase` remains the verified `https://dnyaneshfulsundar.vercel.app/` origin. The Twitter card remains `summary_large_image`. The production build emitted no `metadataBase` warning.

The following values were read from the rendered production HTML in Chrome, not inferred from TypeScript objects. “Default index/follow” means no robots meta tag was emitted for that route.

| URL | Rendered title | Rendered description | Canonical | Robots | Open Graph title | Sitemap |
|---|---|---|---|---|---|---:|
| `/` | Dnyaneshwar Fulsundar \| Software Engineer | Mobile, desktop and web projects by Dnyaneshwar Fulsundar, including Finote’s transaction handling and TDrive’s Android backup engine. | `https://dnyaneshfulsundar.vercel.app/` | Default index/follow | Dnyaneshwar Fulsundar \| Software Engineer | Yes |
| `/projects` | Projects \| Dnyaneshwar Fulsundar | Selected mobile, desktop and web projects by Dnyaneshwar Fulsundar, with engineering notes and implementation details. | `https://dnyaneshfulsundar.vercel.app/projects` | Default index/follow | Projects \| Dnyaneshwar Fulsundar | Yes |
| `/experience` | Experience \| Dnyaneshwar Fulsundar | Engineering experience, education and open-source contributions by Dnyaneshwar Fulsundar. | `https://dnyaneshfulsundar.vercel.app/experience` | Default index/follow | Experience \| Dnyaneshwar Fulsundar | Yes |
| `/contact` | Contact \| Dnyaneshwar Fulsundar | Contact Dnyaneshwar Fulsundar about software engineering roles, projects and collaboration. | `https://dnyaneshfulsundar.vercel.app/contact` | Default index/follow | Contact \| Dnyaneshwar Fulsundar | Yes |
| `/movies` | Movies \| Dnyaneshwar Fulsundar | Movie notes and recommendations from Dnyaneshwar Fulsundar. | `https://dnyaneshfulsundar.vercel.app/movies` | `noindex, follow` | Movies \| Dnyaneshwar Fulsundar | No |
| `/blogs` | Blogs \| Dnyaneshwar Fulsundar | Writing and engineering notes by Dnyaneshwar Fulsundar. | `https://dnyaneshfulsundar.vercel.app/blogs` | `noindex, follow` | Blogs \| Dnyaneshwar Fulsundar | No |
| `/projects/finote` | Finote \| Dnyaneshwar Fulsundar | Track income, spending and savings across personal wallets. | `https://dnyaneshfulsundar.vercel.app/projects/finote` | Default index/follow | Finote \| Dnyaneshwar Fulsundar | Yes |
| `/projects/tdrive` | TDrive \| Dnyaneshwar Fulsundar | Telegram file manager with background Android media backups. | `https://dnyaneshfulsundar.vercel.app/projects/tdrive` | Default index/follow | TDrive \| Dnyaneshwar Fulsundar | Yes |
| `/projects/deployx` | DeployX \| Dnyaneshwar Fulsundar | Build static sites from Git and stream logs to a local React console. | `https://dnyaneshfulsundar.vercel.app/projects/deployx` | Default index/follow | DeployX \| Dnyaneshwar Fulsundar | Yes |
| `/projects/canvasflow` | CanvasFlow \| Dnyaneshwar Fulsundar | A local-first whiteboard with shared rooms, live cursors and undo history. | `https://dnyaneshfulsundar.vercel.app/projects/canvasflow` | Default index/follow | CanvasFlow \| Dnyaneshwar Fulsundar | Yes |
| `/projects/typescrape` | TypeScrape \| Dnyaneshwar Fulsundar | A design tool that extracts typography, colors and spacing from rendered pages. | `https://dnyaneshfulsundar.vercel.app/projects/typescrape` | Default index/follow | TypeScrape \| Dnyaneshwar Fulsundar | Yes |
| `/projects/blitz-ai` | Blitz AI \| Dnyaneshwar Fulsundar | A web app generator that turns prompts into working previews and supports follow-up edits. | `https://dnyaneshfulsundar.vercel.app/projects/blitz-ai` | Default index/follow | Blitz AI \| Dnyaneshwar Fulsundar | Yes |

All 12 routes emitted exactly one self-canonical and one page-specific `og:title`; the two Open Graph URLs normalize to their matching route paths. All 12 retained the large-image Twitter card with the route title. The route check also confirmed that no duplicate canonical tags were emitted.

## 3. Sitemap and robots verification

`/sitemap.xml` returned HTTP 200 and exactly these 10 absolute URLs: Home, Projects, Experience, Contact, and the six project-detail URLs listed above. `/movies` and `/blogs` are not present. `/robots.txt` returned HTTP 200, allows `/`, disallows `/api/`, and references `https://dnyaneshfulsundar.vercel.app/sitemap.xml`.

The live rendered sitemap and robots results are in [`phase5-regression-results.json`](./evidence/phase5-regression-results.json).

## 4. Quote collection integrity

The Phase 3 report recorded 16 entries in its then-current source. The active `SessionQuote.tsx` at Phase 5 start was an untracked, later worktree file with 20 entries. The historical count therefore describes the Phase 3 snapshot; it does not establish the correct count of the current source. No previously absent quote was restored to reach 16.

The table records every Phase 5 starting entry. “Primary” identifies the earliest/source material checked; a secondary link is included where it helps explain attribution or wording. `VERIFIED` means the displayed wording is supported by source text or recording, including identified translations and campaign text. `ATTRIBUTED` means the credit is plausible and consistently used but the primary provenance was not retrieved or independently established here. `UNVERIFIED` means no adequate evidence supports the displayed attribution. `UNATTRIBUTED` means no individual author is established.

| # | Exact wording | Starting displayed credit | Classification and form | Source and evidence | Quality | Disposition |
|---:|---|---|---|---|---|---|
| 1 | “The future is already here — it's just not very evenly distributed.” | William Gibson | VERIFIED — direct spoken quotation | Primary recording: [NPR archive](https://www.npr.org/2018/10/22/1067220/the-science-in-science-fiction). The recording page does not expose a text transcript; [quotation-history research](https://quoteinvestigator.com/2012/01/24/future-has-arrived/) documents the variant history. | Medium-high; primary audio exists, transcript unavailable in this pass. | Keep; wording unchanged. |
| 2 | “Move fast and break things. The idea is that if you never break anything, you're probably not moving fast enough.” | Mark Zuckerberg | VERIFIED — direct statement excerpt | Primary: Zuckerberg’s Facebook investor letter in the [SEC S-1 amendment](https://www.sec.gov/Archives/edgar/data/1326801/000119312512222368/d287954ds1a.htm), under “Move Fast.” | High; exact wording in the filed investor letter. | Keep; wording unchanged. |
| 3 | “Make something people want.” | Paul Graham | VERIFIED — direct wording / YC motto | Primary: Graham’s [“Be Good” essay](https://paulgraham.com/good.html) identifies the phrase as the motto chosen at YC. | High; exact wording in the author’s essay. | Keep; wording unchanged. |
| 4 | “Stay hungry. Stay foolish.” | Whole Earth Epilog (1974) | VERIFIED — publication farewell text | Primary artifact: [1974 Whole Earth Epilog scan](https://archive.org/details/wholeearthepilog00unse). [Stanford’s prepared Jobs transcript](https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says) later identifies the farewell message as the source. | High for source text; the label names the publication rather than claiming an individual author. | Keep; source label already corrected to *Whole Earth Epilog*. |
| 5 | “The best way to predict the future is to invent it.” | Commonly attributed to Alan Kay | VERIFIED — direct address wording | Primary wording: Kay’s first-person remarks before the Stanford Computer Forum, republished as [“Predicting the Future”](https://ecotopia.com/webpress/futures.htm); the page identifies the original source as *Stanford Engineering*, vol. 1, no. 1 (Autumn 1989), pp. 1–6. | High; a named, dated first-person publication reproduces the exact line in context. | Keep; display credit changed to “Alan Kay.” |
| 6 | “Talk is cheap. Show me the code.” | Linus Torvalds | ATTRIBUTED — direct mailing-list quotation | Primary locator: [LKML message, 25 August 2000](https://lkml.org/lkml/2000/8/25/132), which returned an access-denied page in this pass. Secondary corroboration: [OpenSourceAg source note](https://openagtech.beehiiv.com/p/osa-4). | Medium; original message locator is known but could not be fetched, and exact secondary wording is consistent. | Keep with a qualified displayed credit: “Attributed to Linus Torvalds.” |
| 7 | “First, solve the problem. Then, write the code.” | Unverified attribution | UNVERIFIED — attributed quotation | No credible primary record was located. A [programming article](https://credera.com/en-us/insights/the-best-programming-tool-youll-ever-use) repeats a John Johnson credit without establishing provenance. | Low; circulation is not provenance. | Remove; attribution is unsupported. |
| 8 | “Simplicity boils down to two steps: Identify the essential. Eliminate the rest.” | Paraphrase after Leo Babauta | VERIFIED — direct book wording | Primary text: a [publisher-hosted excerpt of *The Power of Less*](https://cdn.waterstones.com/special/pdf/9781848501164.pdf) contains this exact wording and the two steps. | High; the starting “paraphrase” label understated an exact match to the book excerpt. | Keep; display credit corrected to “Leo Babauta, The Power of Less.” |
| 9 | “Ideas are easy. Implementation is hard.” | Attributed to Guy Kawasaki | VERIFIED — direct statement | Primary first-person answer: [Guy Kawasaki’s Forbes Q&A](https://tollbit.forbes.com/2004/11/04/cx_gk_1104artofthestart), in response to a question about an idea. | High; exact sentence is in Kawasaki’s recorded answer. | Keep; display credit changed to “Guy Kawasaki.” |
| 10 | “Great things are done by a series of small things brought together.” | Paraphrase after van Gogh | PARAPHRASE — loose paraphrase of a related letter passage | Primary-source translation: the [Library of Congress thematic guide](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/52/30/2020715230/2020715230.pdf#page=88) reproduces letter 274 with different wording; entry 17 below uses that sourced wording. | High confidence that this is not the letter’s exact wording; it duplicates the same sentiment less precisely. | Remove; redundant with the verified letter excerpt at #17. |
| 11 | “Your most unhappy customers are your greatest source of learning.” | Bill Gates | ATTRIBUTED — book quotation | The sentence appears in a searchable reproduction of Gates’s *Business @ the Speed of Thought* ([book text](https://pdfarchive.kunaldawn.com/archive/computer_engineering/Business__the_Speed_of_Thought_-_Bill_Gates.pdf#page=167)); [source-history review](https://quotle.info/who-said/your-most-unhappy-customers-are-your-greatest-source-of/) places it in Chapter 11. The official edition was not fetched. | Medium; exact book text and chapter context are corroborated, but the copy is not publisher-hosted. | Keep with existing credit; retain the report’s ATTRIBUTED classification. |
| 12 | “Any sufficiently advanced technology is indistinguishable from magic.” | Arthur C. Clarke | ATTRIBUTED — named law / book wording | Source work: Clarke’s *Profiles of the Future* ([first-edition record](https://lycanthiabooks.com/book/clarke-profiles-future-first-edition/)); the exact Third Law is corroborated by this [book-source reference](https://quotegeek.com/books/profiles-of-the-future/any-sufficiently-advanced-technology-is-indistinguishable/). The primary edition text was not fetched. | Medium-high for the established source work; primary edition wording was not inspected here. | Keep with existing credit; retain the report’s ATTRIBUTED classification. |
| 13 | “The people who are crazy enough to think they can change the world are the ones who do.” | Think Different (Apple ad) | VERIFIED — campaign copy | Primary campaign artifact: [1997 Think Different booklet archive](https://www.vintageadarchive.net/archive/apple-ad-think-different-booklet-000296). The copy is credited to the campaign, not an individual. | High; the campaign source reproduces the wording. | Keep; campaign-source credit is appropriate. |
| 14 | “It always seems impossible until it's done.” | Proverb (misattributed to Mandela) | UNATTRIBUTED — evolving proverb | [Quote Investigator’s source history](https://quoteinvestigator.com/2016/01/05/done/) traces the sentiment to much older forms and finds no Mandela source; [Africa Check](https://africacheck.org/fact-checks/spotchecks/no-record-mandela-saying-it-always-seems-impossible-until-its-done) reports no record in Mandela’s material. | High confidence that the Mandela attribution is unsupported; no individual author established for this modern wording. | Keep as “Unattributed proverb”; remove Mandela implication. |
| 15 | “The secret of getting ahead is getting started.” | Unknown attribution | UNATTRIBUTED — anonymous saying | [Quote Investigator](https://quoteinvestigator.com/2018/02/03/start/) finds an anonymous 1923 precursor and the exact short wording unattributed in a 1968 collection; later named credits lack support. | High for the anonymous source history. | Remove; generic anonymous wording adds little to this portfolio collection. |
| 16 | “Innovation distinguishes between a leader and a follower.” | Unverified attribution | UNVERIFIED — attribution usually made to Steve Jobs | No primary Jobs talk or interview was identified; a [source review](https://deeplydrivenpodcast.com/steve-jobs-voice-card/) describes the line as widely repeated without a primary locator. | Low for the Jobs attribution. | Remove; the attribution cannot be supported. |
| 17 | “For the great doesn’t happen through impulse alone, and is a succession of little things that are brought together.” | Vincent van Gogh | VERIFIED — translated letter excerpt | Primary letter translation: [Library of Congress thematic guide, letter 274](https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/52/30/2020715230/2020715230.pdf#page=88), dated 22 October 1882 and addressed to Theo van Gogh. | High; scholarly letter guide identifies the letter and reproduces the exact English translation used. | Keep; wording unchanged. |
| 18 | “If you can't explain it simply, you don't understand it well enough.” | Unverified attribution | UNVERIFIED — attribution usually made to Einstein | No Einstein primary source was located; [QuoteGeek’s source review](https://quotegeek.com/people/albert-einstein/if-you-can-t-explain-it-simply-you-don-t/) describes the attribution as unsupported. | Low; no primary evidence. | Remove; attribution cannot be supported. |
| 19 | “The only way to do great work is to love what you do.” | Steve Jobs | VERIFIED — direct speech quotation | Primary: [Stanford’s prepared text of Jobs’s 2005 commencement address](https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says). | High; official prepared transcript contains the exact wording. | Keep; wording unchanged. |
| 20 | “Done is better than perfect.” | Unattributed (Facebook poster) | UNATTRIBUTED — office-poster slogan | Firsthand design record: [Ben Barry’s Facebook Posters archive](https://v1.benbarry.com/project/facebook-posters) identifies it as the first poster printed in Facebook’s Analog Research Laboratory, without claiming a separate individual author. Zuckerberg’s [SEC filing](https://www.sec.gov/Archives/edgar/data/1326801/000119312512222368/d287954ds1a.htm) also reports it painted on Facebook’s walls. | High for the Facebook-poster source; no individual author established. | Keep as an unattributed Facebook poster slogan. |

The final count is **15**: ten VERIFIED entries, three transparently ATTRIBUTED entries, and two UNATTRIBUTED sayings/campaign artifacts. There are no remaining paraphrases represented as direct quotes. The five removals were justified by missing provenance (#7, #15, #16, #18) or redundancy with a better sourced exact passage (#10). This count is not adjusted to match the Phase 3 snapshot.

The application retains its original `sessionStorage` selection key and behavior. Browser verification forced each of the 15 valid indices and checked the displayed exact text/credit, then reloaded with a stored index and confirmed the selection persisted. Removed indices fall outside the new array bounds and follow the existing invalid-index reroll path.

## 5. Homepage video transfer methodology and measurements

The tested implementation still has `preload="none"` and `autoPlay`; autoplay therefore begins media requests. The source WebM is **12,564,914 bytes** and the alternate MP4 is **13,186,524 bytes**. Chrome selected WebM in all normal-playback runs.

The measurement used the fresh local production build at `http://localhost:3107/`, installed Chrome `159.0.8154.113`, and Chrome DevTools Protocol Network events. It recorded request/response headers and status, cumulative `dataReceived`/`encodedDataLength` at each sample, Resource Timing when it became available, buffered time ranges, video playback time, and loading-finished/cancelled state. API routes were blocked. The normal runs used a desktop 1440 × 1000 DPR-1 light context and a 390 × 844 DPR-2 mobile-emulation dark context. Both used `prefers-reduced-motion: no-preference`.

Initial load was sampled as soon as the page was loaded and video playback had begun. Further cumulative samples were taken at 5, 10, 30, 60, and 90 seconds. The 90-second sample gave the browser time to show whether the initially open-ended request completed during ordinary autoplay. No code forced a full download. The video is 80 seconds long and loops.

### Desktop and mobile cumulative observations

The request in both cases was `GET /interstellar-banner.webm`, **HTTP 206**, request header `Range: bytes=0-`, response `Content-Range: bytes 0-12564913/12564914`, `Content-Length: 12564914`, and `Content-Type: video/webm`.

| Sample | Desktop playback time | Desktop buffered duration | Desktop body bytes transferred | Mobile playback time | Mobile buffered duration | Mobile body bytes transferred |
|---|---:|---:|---:|---:|---:|---:|
| Initial, 0.33–0.40 s wall time | 0.021 s | 21.280 s | 2,097,152 B | 0.018 s | 20.445 s | 2,097,152 B |
| 5 s | 4.614 s | 34.632 s | 5,439,488 B | 4.692 s | 33.798 s | 5,308,416 B |
| 10 s | 9.614 s | 34.632 s | 5,439,488 B | 9.704 s | 33.798 s | 5,308,416 B |
| 30 s | 29.616 s | 47.985 s | 7,536,640 B | 29.696 s | 47.150 s | 7,405,568 B |
| 60 s | 59.611 s | 74.690 s | 11,730,944 B | 59.697 s | 73.855 s | 11,599,872 B |
| 90 s | 89.438 s | 80.000 s | 12,564,914 B | 89.688 s | 80.000 s | 12,564,914 B |

“Body bytes transferred” is cumulative body data reported by CDP, not the total HTTP transfer size. At the final sample, Resource Timing reported **12,565,214 B transfer size** (including about 300 B of response headers) and **12,564,914 B encoded body size** in both runs. CDP still marked each request in progress at 60 seconds and marked it complete by 90 seconds. Resource Timing reported durations of about 52.19 s desktop and 51.29 s mobile, which conflict with the 60-second CDP state and later body bytes. Those durations are not used as request completion times. The confirmed completion bound is after the 60-second sample and by the 90-second sample; the harness did not timestamp the exact `loadingFinished` event.

At 90 seconds, the video had played about 89.4–89.7 seconds of an 80-second source. A source-equivalent average-bitrate estimate is about **14.05 MB desktop** and **14.09 MB mobile** of media time consumed across the loop boundary. This is an estimate from play duration divided by file duration, not bytes independently measured by the browser as decoded or consumed. The actual network body transfer was one source file: 12,564,914 B.

At 5 seconds, the browser had already transferred 43.3% desktop and 42.3% mobile of the complete source. At 10 seconds, transferred bytes were unchanged from the 5-second sample; transfer resumed later as playback consumed the buffered portion. At 60 seconds, about 93.4% desktop and 92.3% mobile of the file had transferred. At 90 seconds the buffer covered the full 80-second source and the full body had arrived.

After navigating to `/projects` following the 90-second sample, the WebM request had already finished in both cases. It remained complete; it was neither cancelled nor still transferring after navigation. No conclusion about cancellation of an incomplete request is claimed by this post-completion navigation sample.

### Reduced motion

Separate desktop light and mobile dark contexts used `prefers-reduced-motion: reduce`. Each returned HTTP 200, reported the reduced-motion media query as true, rendered zero video elements, and made zero requests for either banner video. The poster image was present and loaded. This preserves the existing reduced-motion fallback.

### Recommendation

The evidence demonstrates a substantial mobile transfer: autoplay starts immediately and the full 12.56 MB WebM is fetched within about 52 seconds in this browser run. That transfer can occur on a mobile visit even when the user does not interact with the banner. The local run used no cellular shaping, so it establishes bytes and buffering behavior, not real-world mobile completion time or data-plan impact.

If the product adopts a mobile data budget that excludes this transfer, the smallest targeted change is to keep the poster on mobile and load/play the video only after an explicit tap; desktop autoplay can remain. That would remove automatic motion on mobile and require a visible, touch-sized play control there. The banner interaction was preserved in Phase 5, so this is a recommendation for a separate decision, not an implemented change. No encoding, quality, source, or banner design was changed.

Raw CDP samples and Resource Timing fields are retained in [`phase5-video-transfer-results.json`](./evidence/phase5-video-transfer-results.json); the repeatable browser harness is [`phase5-video-transfer.cjs`](./evidence/phase5-video-transfer.cjs).

## 6. Lighthouse comparison

Five sequential runs per route used Lighthouse `13.9.1`, Chrome `159.0.8154.113`, desktop preset at 1350 × 940 DPR 1, simulated 40 ms RTT / 10,240 Kbps, CPU slowdown 1×, and blocked local visitor/calendar API requests. The same production build served every run.

| Route | Metric | Phase 4 median | Phase 5 runs 1–5 | Phase 5 median |
|---|---|---:|---|---:|
| Home | Performance | 99 | 100, 100, 100, 100, 100 | **100** |
| Home | Accessibility / Best Practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 on all five | **100 / 100 / 100** |
| Home | LCP | 691 ms | 670, 670, 652, 672, 670 ms | **670 ms** |
| Home | TBT | 90 ms | 0, 0, 37, 45, 63 ms | **37 ms** |
| Home | CLS | 0.000007 | 0.000007, 0.000007, 0.000007, 0.000007, 0.000007 | **0.000007** |
| Projects | Performance | 100 | 100, 100, 99, 100, 100 | **100** |
| Projects | Accessibility / Best Practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 on all five | **100 / 100 / 100** |
| Projects | LCP | 514 ms | 511, 511, 537, 521, 520 ms | **520 ms** |
| Projects | TBT | 0 ms | 14, 11, 109, 0, 10 ms | **11 ms** |
| Projects | CLS | 0 | 0 on all five | **0** |

The score and timing differences are small and do not establish a regression. The Home Lighthouse media request also remained partial at some trace endpoints; those short simulated traces are not substituted for the separate 90-second transfer measurements. Each raw run and exit code is retained in `evidence/phase5-lighthouse-*.json` and [`phase5-lighthouse-run-status.json`](./evidence/phase5-lighthouse-run-status.json).

## 7. Regression verification

| Check | Result |
|---|---|
| TypeScript: `pnpm.cmd exec tsc --noEmit` | PASS, exit 0 |
| ESLint: `pnpm.cmd exec eslint src` | PASS, exit 0 |
| Project lint: `pnpm.cmd lint` | PASS, exit 0 |
| Fresh production build: `pnpm.cmd build` | PASS, exit 0; 22 routes generated |
| `git --no-pager diff --check` | PASS, exit 0; only existing LF/CRLF working-copy notices |
| Rendered metadata | PASS, 12 of 12 routes have one exact self-canonical and route-specific Open Graph title/description/URL |
| Sitemap / robots | PASS, exact 10 intended URLs; Movies and Blogs excluded; verified sitemap origin and `/api/` rule |
| Route/theme/viewport matrix | PASS, 48 of 48 cases: 12 routes × 2 themes × mobile/desktop; zero horizontal overflow |
| Hydration/page/console errors | PASS, zero page errors and zero console errors across the matrix |
| Quote wording/labels | PASS, all 15 stored indices display the expected exact text and final credit |
| Quote session stability | PASS, stored selection persisted after reload |
| Banner playback | PASS, autoplay reached playback on desktop and mobile; WebM request and buffering were recorded |
| Reduced motion | PASS, no video element or video request in desktop/mobile reduced-motion runs; poster loaded |
| Lighthouse | PASS, five valid comparable runs each for Home and Projects; all command exit codes 0 |

The matrix used reduced motion to avoid measuring the banner repeatedly; the dedicated video harness separately tested normal autoplay and reduced-motion fallback. The browser matrix does not claim screen-reader coverage.

## 8. Files changed and reasons

| File | Phase 5 change |
|---|---|
| `src/lib/page-metadata.ts` | Added a small shared builder to emit consistent page-specific canonical, Open Graph, and Twitter metadata. |
| `src/app/page.tsx`, `src/app/projects/page.tsx`, `src/app/experience/page.tsx`, `src/app/contact/page.tsx`, `src/app/movies/page.tsx`, `src/app/blogs/page.tsx`, `src/app/projects/[id]/page.tsx` | Added route-correct canonical/social metadata and page-specific descriptions; project-detail metadata uses each project’s own ID/title/summary. Movies and Blogs keep noindex. |
| `src/components/SessionQuote.tsx` | Audited 20 current entries, removed five unsupported/redundant rows, corrected five displayed source/attribution labels, and kept session selection logic unchanged. |
| `evidence/phase5-regression.cjs` and `phase5-regression-results.json` | Added rendered HTML route/theme/viewport, sitemap, robots, overflow, error, and quote-selection evidence. |
| `evidence/phase5-video-transfer.cjs` and `phase5-video-transfer-results.json` | Added CDP and Resource Timing media-transfer measurements at initial/5/10/30/60/90 seconds, plus navigation and reduced-motion checks. |
| `evidence/phase5-lighthouse-run.ps1`, `phase5-lighthouse-*.json`, `phase5-lighthouse-run-status.json` | Added the sequential five-run Home/Projects Lighthouse batch and retained all raw output/status. |
| `phase-5-final-closeout-report.md` | Recorded the Phase 5 findings, exact quote inventory, measurements, recommendation, checks, and limits. |

No banner, profile, haptics, visitor, calendar, navbar, theme toggler, project data, source media, sitemap, or robots implementation was otherwise changed. No package dependency or lockfile change was made in Phase 5.

## 9. Remaining limitations and closeout decision

1. **Mobile video budget:** the normal autoplay path transferred the whole 12.56 MB WebM on mobile emulation. No project bandwidth budget was supplied, and changing the banner interaction was outside the preservation scope. Decide whether the mobile-only tap-to-play trade-off is acceptable.
2. **Network profile:** video transfer was measured on local production with Chrome mobile emulation, not a cellular connection. The byte count is exact for the downloaded body; real network timing and data-plan impact will differ.
3. **Completion timing:** CDP and Resource Timing disagree on when the media request finished. Completion is confirmed by 90 seconds, with an in-progress state at 60 seconds; no more precise completion time is claimed.
4. **Quote provenance:** three retained entries are explicitly classified ATTRIBUTED because primary provenance could not be independently completed in this pass. Their displayed credits are not presented as fully verified by the report.
5. **Assistive technology:** keyboard/browser checks passed, but no screen-reader session was performed.

**Verdict: PARTIAL.** Canonical coverage and route-specific social metadata are verified in rendered production HTML. The quote list is curated, exact-wording checked, and clearly classified. The video transfer question is measured rather than assumed, and it demonstrates a full large-file transfer from autoplay on mobile; the remaining decision is whether that cost fits the intended mobile experience.
