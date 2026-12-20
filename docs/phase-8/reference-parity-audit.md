# Phase 8 · Reference parity audit

**Audit only.** The local implementation shares the frame width, header paint and banner geometry. The biggest divergence is the runtime experience. The reference stages eleven entrances, switches portraits, loops per-character roles, reveals a theme from the switch, and uses individual artwork layers. Local relies mostly on link transitions and one-shot motion. The lower homepages and routes serve different content.

## Results

30 component groups, 157 atomic comparisons. Motion includes 52 checks, 49 confirmed reference families, 1 local-only, 2 blocked, 0 intentional. Interaction includes 51 checks, 36 confirmed reference families, 9 local-only, 5 blocked, 1 intentional. These are distinct behavior families, not DOM counts or totals of concurrent CSS tracks.

| Dimension | Tests | EXACT | MATCHED | PARTIAL | INCORRECT | MISSING | EXTRA | BLOCKED | NOT_APPLICABLE | Strict parity |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Visual | 54 | 3 | 3 | 23 | 2 | 19 | 2 | 0 | 2 | 6/52 = 11.5% |
| Motion | 52 | 0 | 1 | 5 | 7 | 36 | 1 | 2 | 0 | 1/52 = 1.9% |
| Interaction | 51 | 0 | 8 | 5 | 8 | 15 | 9 | 5 | 1 | 8/50 = 16.0% |
| Total | 157 | 3 | 12 | 33 | 17 | 70 | 12 | 7 | 3 | — |

**Scoring** — (EXACT + MATCHED) ÷ (all tests in that dimension minus NOT_APPLICABLE). All included rows have weight one. Partial, incorrect, missing, extra and blocked earn zero. Intentional owner-specific content and the direct PDF behavior are excluded. Exact applies only to the explicitly named measured property, not to a component as a whole. Matched means observed equivalence within the named scope. Distinct outcomes, triggers and visual treatments are separate tests. A missing route can affect multiple dimensions. These are conservative checklist percentages, not pixel similarity, a quality grade or an accessibility score.

| Component group | Visual | Motion | Interaction | Open IDs |
| --- | --- | --- | --- | --- |
| About | 1 | 0 | 1 | V23, I21 |
| Archive | 1 | 0 | 0 | V47 |
| Audio | 0 | 0 | 1 | I50 |
| Banner | 2 | 1 | 0 | V16, A09 |
| Blogs | 1 | 3 | 1 | V49, A44, A45, A49, I45 |
| Books | 1 | 3 | 1 | V50, A39, A40, A41, I46 |
| CTA | 1 | 2 | 1 | V44, A36, A37, I42 |
| Calendar | 2 | 1 | 3 | V40, V41, A33, I37, I38, I39 |
| Contact | 3 | 2 | 4 | V25, V26, A15, A16, I22, I51 |
| Counter | 1 | 2 | 1 | V22, A13, A14, I20 |
| Details | 1 | 0 | 2 | V54, I29, I30 |
| Entrance | 0 | 2 | 0 | A01, A02 |
| Experience | 2 | 1 | 1 | V43, V48, A38, I44 |
| Favourites | 1 | 5 | 1 | V51, A42, A43, A50, A51, A52, I47 |
| Footer | 1 | 0 | 1 | V46, I43 |
| Form | 2 | 1 | 2 | V52, A46, I48, I49 |
| Highlights | 1 | 2 | 2 | V42, A34, A35, I40, I41 |
| MiniFolio | 1 | 1 | 0 | V32, A25 |
| Navigation | 3 | 5 | 12 | V11, V12, V13, A03, A04, A05, A06, I02, I03, I04, I05, I06, I09, I10, I11, I12 |
| Profile | 5 | 3 | 3 | V17, V18, V19, V20, A10, A11, A12, I17, I18, I19 |
| Projects | 5 | 3 | 4 | V27, V28, V29, V35, V36, A17, A18, A30, I26, I27 |
| Quote | 1 | 0 | 0 | V45 |
| Retro Photo Card | 1 | 2 | 0 | V34, A28, A29 |
| Shell | 7 | 0 | 0 | V04, V05, V06, V07 |
| Stack | 3 | 2 | 6 | V37, V38, V39, A31, A32, I32, I33, I34, I35, I36 |
| Stick It Up | 1 | 4 | 0 | V31, A21, A22, A23, A24 |
| Theme | 1 | 3 | 4 | V14, A07, A08, A47, I14, I15, I16 |
| Timmo | 1 | 2 | 0 | V30, A19, A20 |
| Type | 3 | 0 | 0 | V09, V10 |
| UI Components | 1 | 2 | 0 | V33, A26, A27 |

## Key evidence

- [Visual geometry, responsive and theme findings](visual-discrepancy-report.md) · [animation inventory](animation-inventory.md) · [interaction matrix](interaction-parity-matrix.md) · [remediation plan](remediation-plan.md)
- [Complete finding ledger](evidence/findings.csv) · [DOM counts](evidence/dom-counts.csv) · [source hashes](evidence/sources.csv) · [geometry](evidence/geometry.csv) · [route matrix](evidence/responsive-routes.csv) · [animation records](evidence/animations.csv)
- [Contact sheet](evidence/compare.png) shows the center 800px of both dark desktop pages then both light phone pages, trimmed and scaled for orientation. Use native files for measurements.
- At 390px both banners measure 356×128. The first local card starts 86px early and is 5.8px shorter. At 360 it is 23.2px shorter. The 1440 contact row is 16px high relative to the reference. Secondary route and homepage data cover 15 page instances × seven sizes × two themes. The reference activity calendar, testimonial-like highlights and closing quote have no equivalent. Local professional history, educational information and case studies should not be silently removed.
- Both themes have matching header fills. Class polarity, foreground ink, selection colors and the theme switch's center, timing, rapid-click handling and audio differ. The inverted reference class is a technical detail, not a reason to invert the user's preference.

## Method and provenance

The primary runtime authority was [sam.larp.af](https://sam.larp.af/). The [original deployment](https://samworks.vercel.app/) was loaded independently for a homepage control. Both returned 200 and exposed the same top-level route pattern. Visitor data differed, so no count was treated as a fixed target. [Local production preview](http://127.0.0.1:3124/) was captured anew. The original deployment was not substituted for the primary in scoring.

The available file was **Samiran De — Portfolio.html** and its companion folder in Downloads. The numbered “(1)” variant was not present under that name. The complete available file was read and hashed, then parsed by Chrome with JavaScript disabled and external requests blocked. Its parsed element tree has 1,439 elements, 511 distinct class tokens, 471 inline styles, 102 SVG roots, 62 anchors, eight buttons, 22 external script references and two linked stylesheets. The live dark desktop sample has 1,383 elements and 418 inline styles, versus 356 and seven locally. Snapshot variation includes dynamic designation states. The saved CSS files were parsed separately through CSSStyleSheet because file URL CSSOM access is restricted. Live and local CSSOM and rendered DOM were inspected as well. Public application chunk names and observed numeric parameters were checked against saved files. App source, the prior tracker and route configuration were read for context. Previous pass/fail results were not scored.

Playwright controlled Chrome at DPR 1, zoom 1. The matrix used identical CSS viewport sizes. Each home run waited for fonts, scrolled to expose lazy content and returned to the top. Primary homepage snapshots include all element rectangles and selected computed properties. Secondary responsive sweeps resize a loaded tab and record representative controls, typography and geometry. They are not independent cold starts or every interaction at every size. Normal and reduced motion used 1440×900. Touch used 390×844. The tests observed attribute/child changes, Element.animate, document.getAnimations, effect timings, requestAnimationFrame samples, AudioParam scheduling, pointer enter/leave/reentry, navigation, theme changes and focus. Measurement adds overhead. Elapsed times are recorded instead of assuming 60fps.

## Evidence classifications

VERIFIED_FROM_HTML means parsed DOM, attribute or target evidence. VERIFIED_FROM_CSS means stylesheet or measured style and geometry. VERIFIED_FROM_RUNTIME means observed actions, states or timing. VERIFIED_FROM_SOURCE means local implementation or downloaded application logic. INFERRED identifies explanatory hypotheses only. UNVERIFIED is insufficient evidence. The ledger gives a primary classification per row. Timing justified by code alone is not a claim that every input path ran. Untested subproperties remain unverified. BLOCKED checks receive zero credit.

## Limits and blocked checks

| ID | Question | Evidence boundary |
| --- | --- | --- |
| A20 | Signal pulse | Static green dot present, independent pulsing not established |
| A24 | Continuous tilt | Fixed tilt recorded, continuous pointer mapping unproven |
| I16 | Persistence equivalence | Reference class inversion observed, persistence after restart untested |
| I38 | Contribution tooltips | Sampled rect had no title, role tooltip or verified popup |
| I49 | Delivery and failure handling | No external message submitted |
| I50 | Hidden shortcuts and music | Synthesized effects verified, no independent music player or secret key sequence established |
| I51 | Third-party completion | No end-to-end account, mailbox or hosted resume access test |

No external contact submission was attempted. The calendar cell probe found neither a title nor an accessible tooltip. This does not prove no tooltip exists. The indicator pulse, continuous pointer tilt and hidden music should not be added on speculation. The evidence does not cover every possible user sequence, physical device, other browser engine or network failure. Only the linked portfolio experience was scoped, not third-party sites.

## Native homepage screenshots

| Viewport width | Reference dark | Local dark | Reference light | Local light |
| --- | --- | --- | --- | --- |
| 360 | [ref-360-dark.jpg](evidence/ref-360-dark.jpg) | [local-360-dark.jpg](evidence/local-360-dark.jpg) | [ref-360-light.jpg](evidence/ref-360-light.jpg) | [local-360-light.jpg](evidence/local-360-light.jpg) |
| 390 | [ref-390-dark.jpg](evidence/ref-390-dark.jpg) | [local-390-dark.jpg](evidence/local-390-dark.jpg) | [ref-390-light.jpg](evidence/ref-390-light.jpg) | [local-390-light.jpg](evidence/local-390-light.jpg) |
| 768 | [ref-768-dark.jpg](evidence/ref-768-dark.jpg) | [local-768-dark.jpg](evidence/local-768-dark.jpg) | [ref-768-light.jpg](evidence/ref-768-light.jpg) | [local-768-light.jpg](evidence/local-768-light.jpg) |
| 1024 | [ref-1024-dark.jpg](evidence/ref-1024-dark.jpg) | [local-1024-dark.jpg](evidence/local-1024-dark.jpg) | [ref-1024-light.jpg](evidence/ref-1024-light.jpg) | [local-1024-light.jpg](evidence/local-1024-light.jpg) |
| 1366 | [ref-1366-dark.jpg](evidence/ref-1366-dark.jpg) | [local-1366-dark.jpg](evidence/local-1366-dark.jpg) | [ref-1366-light.jpg](evidence/ref-1366-light.jpg) | [local-1366-light.jpg](evidence/local-1366-light.jpg) |
| 1440 | [ref-1440-dark.jpg](evidence/ref-1440-dark.jpg) | [local-1440-dark.jpg](evidence/local-1440-dark.jpg) | [ref-1440-light.jpg](evidence/ref-1440-light.jpg) | [local-1440-light.jpg](evidence/local-1440-light.jpg) |
| 1920 | [ref-1920-dark.jpg](evidence/ref-1920-dark.jpg) | [local-1920-dark.jpg](evidence/local-1920-dark.jpg) | [ref-1920-light.jpg](evidence/ref-1920-light.jpg) | [local-1920-light.jpg](evidence/local-1920-light.jpg) |

## Reading the evidence

Files under [evidence](evidence/) ending in .json.gz are standard gzip JSON. [File manifest](evidence/manifest.csv) records byte counts and SHA-256. Route and stage names map to the ledger proof column.

- saved and saved-css hold parsed structural evidence and CSS rules. index-* inventories class tokens, inline styles, SVG node indices, interactions, animation and theme utilities, keyframes, media conditions, CSS and JS references. The full DOM includes nested SVG paths. Node numbers are zero-based within that capture. The style array is ordered by its file's props list. A parent index reconstructs hierarchy.
- ref/local-WIDTH-MODE contain all measured home nodes. grid-* covers secondary responsive sweeps. Each els row gives tag, label, x, y, width, height, font size, line height, ink, background and object fit. *-page-* files contain initial route observations including HTTP and resolved destination.
- ref/local-normal, -touch and -reduce are chronological JSON arrays. deep-* has results and trace. taps-* records touch transitions, edge-* includes click probes. Each event begins with page-relative milliseconds, stage and kind. waapi then gives target, property/name, timing and keyframes. mutation gives target, attribute and new value or added elements. frame gives stage, elapsed ms, elements, internal routes and observed tooltip text. Element fields are selector hint, x/y/w/h, opacity, transform, translate, rotate, scale, filter, ink, fill, clip, perspective, origin, transition, animation and image URL. The frame sampler limits descendants to 90 and excludes common SVG primitives. The separate DOM dumps include those primitives.
- No video encoding was required. Timestamped frames, mutation recordings, keyframes, screenshots and separate banner playback stills are retained. Capture scripts are temporary inspection aids, not application dependencies.
