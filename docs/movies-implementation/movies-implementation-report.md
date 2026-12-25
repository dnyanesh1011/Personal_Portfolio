# Movies Page Implementation Report

## Status

The Movies page is implemented from the supplied IMDb export. TMDB poster enrichment is complete for all **132 of 132** entries. The six records that the original strict matcher rejected now have locally stored posters after an IMDb-ID-specific audit. Their source IMDb metadata remains unchanged.

The stand-alone enrichment script loads the project environment through Next.js’s existing @next/env package. It does not print or store credential values, and the visitor page makes no TMDB API requests.

## Dataset verification

The source file was C:\Users\dnyan\Downloads\movies_list.csv. It contains 132 records: 125 Movie and 7 TV Series. All IMDb Const identifiers are valid and unique. Titles, years, and title types are present; there are no unexpected title types. Seven TV Series have no director in the source, and the UI omits those director lines.

Full field-level results are in [imdb-data-verification-report.md](./imdb-data-verification-report.md). The portfolio retains the source IMDb title, type, director, and year. Ratings and other account/list fields are excluded.

## Files created or modified

- scripts/enrich-movie-posters.mjs loads the project environment using Next.js @next/env, checks token presence safely, normalizes an optional Bearer prefix, and performs local poster enrichment. Its original exact title/year rule remains in place for the catalogue generally. Six explicit exceptions require expected source metadata, expected TMDB metadata, and a matching TMDB external IMDb ID.
- src/data/movies.json stores static TMDB IDs and local artwork paths for all 132 entries. The six exception records store a short match rationale and the actual TMDB matched title/year.
- src/data/movie-catalogue.ts types the optional exception rationale.
- public/images/movies/ contains 132 locally stored poster images, including the six audited files listed in the exception report.
- public/images/tmdb/tmdb-blue-short.svg is the approved TMDB logo asset.
- src/components/MovieCatalogue.tsx and src/app/movies/movies.css provide the curated poster gallery. The single TMDB attribution block lives in src/app/credits/page.tsx, with minimal styling in src/app/credits/credits.css and a subtle site footer link to /credits.
- docs/movies-implementation/imdb-data-verification-report.md and this report document the source and implementation results.
- docs/movies-implementation/tmdb-poster-exception-audit.md documents all six audited matches.
- No dependency or lockfile change was needed. The existing Movies route remains server rendered.

## Environment loading and credential handling

A stand-alone Node process does not automatically load Next.js project environment files. The script resolves @next/env from the installed Next.js dependency and calls loadEnvConfig with the project root before reading TMDB_API_READ_ACCESS_TOKEN. The Next loader preserves explicitly supplied process environment values. No dependency was added.

The script reports only whether the token is present. It does not print its contents or length, pass it on the command line, write it into the catalogue, or bundle it into browser code. The token is used only in server-side Authorization headers during local enrichment.

## Poster enrichment results

- IMDb records: **132**.
- Exact title/year matches: **126**.
- Audited IMDb-ID exceptions: **6 verified**.
- Total local posters: **132**.
- Final unresolved artwork: **0**.
- Rejected or ambiguous candidates after the audit: **0**.
- Poster downloads failing validation: **0**.
- Existing valid poster assets overwritten: **0**.
- Runtime TMDB API requests from the visitor page: **0**.

For the six exceptions, the script requires the source record to match a curated IMDb ID/title/year tuple; the TMDB result must match a curated TMDB ID, display title, original title, and release date; then TMDB’s external_ids endpoint must return the exact same IMDb ID. The exception rationale is stored with each poster. Other records continue to require the original exact normalized-title and year match.

The six source records and their TMDB matched titles/years are:

| IMDb ID | Source title/year | TMDB title/release year | TMDB ID |
| --- | --- | --- | ---: |
| tt2866360 | Coherence (2013) | Coherence (2014) | 220289 |
| tt1172049 | Demolition (2015) | Demolition (2016) | 303991 |
| tt4651466 | Good Joe Bell (2020) | Joe Bell (2020) | 552269 |
| tt27328206 | Skanda- The Attacker (2023) | Skanda (2023) | 1031973 |
| tt26733205 | 18+ (2023) | Journey of Love 18+ (2023) | 1076497 |
| tt13528564 | Ante Sundharaniki (2022) | Ante... Sundaraniki! (2022) | 834654 |

All six posters were visually inspected before acceptance. All 132 catalogue poster paths exist as local files, all files are non-empty, and the production browser decoded all 132 images. Browser-side poster-to-record checks found **0 mapping errors**. Poster containers remain 2:3, and the image-load comparison measured **0 px** layout shift.

## TMDB attribution

The dedicated /credits page displays the approved TMDB logo, links to https://www.themoviedb.org, and includes the required notice:

> This product uses the TMDB API but is not endorsed or certified by TMDB.

TMDB’s official [API FAQ](https://developer.themoviedb.org/docs/faq) specifies the approved logo, notice, and placement in an About or Credits type section. The attribution is outside the Movies page.

## Accessibility, responsive behavior, and browser verification

The built production page was inspected in headless Chrome with all real local poster files loaded. The responsive matrix passed at all six requested viewport sizes in both themes (**12 checks**):

- 360 × 800
- 390 × 844
- 414 × 896
- 768 × 1024
- 1024 × 768
- 1440 × 1000

Every check confirmed Series before Movies, 7 Series and 125 Movies, two columns on mobile, three at 768 px, four at 1024 px and 1440 px, no horizontal overflow, no broken poster images, and the 2:3 poster ratio. Screenshots at 390 px in both themes and 1440 px in dark theme were inspected.

Interaction checks passed: hover reveals details and pointer leave hides them; keyboard focus reveals details with a visible outline; an emulated touch tap focuses a card and reveals its details; reduced-motion transition duration was 0 ms. The image-load comparison found no layout shift.

The browser reported 0 JavaScript exceptions and 0 console.error events. Two unrelated local Vercel telemetry script requests returned HTTP 404: /_vercel/insights/script.js and /_vercel/speed-insights/script.js. They are not TMDB requests. The routes /, /projects, /blogs, and /movies each returned HTTP 200.

## Quality checks

- Dataset integrity: **passed** — 132 records, expected 125/7 classification, zero duplicate or invalid IMDb IDs.
- Poster integrity: **passed** — 132 local poster files, all 132 decoded, zero missing/empty files, zero mapping errors.
- TypeScript (npm exec -- tsc --noEmit): **passed**.
- Targeted ESLint on the Movies components, data module, and enrichment script: **passed**.
- Project lint (npm run lint): **passed** with no warnings or errors.
- Production build (npm run build): **passed**.
- git diff --check: **passed**. Git may report existing LF-to-CRLF working-copy warnings for previously modified files.

## Remaining exceptions

There are no unresolved poster entries. The six exception rationales remain attached to their catalogue records and are detailed in the [TMDB poster exception audit](./tmdb-poster-exception-audit.md).

No files were staged, committed, pushed, or deployed.

## Final layout refinement

- The Movies route no longer supplies the “A catalogue of movies and series.” intro. RouteFrame now omits the intro paragraph when no intro is supplied; other route callers continue to supply their existing intros.
- Removed the visible Series (7) and Movies (125) subsection links. The Series section remains first with all 7 records, followed by the Movies section with all 125 records. No replacement navigation was added.
- Updated the route-scoped poster grid to two columns below 768 px, three columns from 768 px through 1023 px, and four columns from 1024 px upward. The content remains within its existing 760 px width; the four desktop columns use centered posters that scale to the available column width. The 2:3 poster ratio and object-fit cover behavior are unchanged.
- At the prior refinement, the attribution was in the homepage About section; it has since moved to the dedicated /credits page and is absent from Movies and the homepage.
- Catalogue records and poster assets were not changed for this refinement.

The production browser pass checked 360 × 800, 390 × 844, 414 × 896, 768 × 1024, 1024 × 768, and 1440 × 1000 in both light and dark themes. All 12 checks passed. The subtitle and subsection links were absent; Series and Movies counts and order were correct; all 132 posters loaded and mapped; and horizontal overflow was absent. The before/after poster-load card-box measurement changed by at most 0.102 CSS px, below one device-independent pixel and not visibly discernible. Poster aspect ratios remained 2:3.

Hover reveal and pointer-leave fade, keyboard focus reveal and outline, emulated touch focus, and reduced-motion behavior all passed. The page retained the local TMDB logo, link, and required notice. No runtime TMDB requests, JavaScript exceptions, or console.error events occurred. The two existing local Vercel telemetry script 404s remain unrelated.

Checks after the source changes: TypeScript passed; targeted ESLint passed; project lint passed; production build passed; git diff --check passed. Git emitted existing LF-to-CRLF warnings for previously modified files.

Files changed for this refinement: src/app/movies/movies.css, src/app/movies/page.tsx, src/components/MovieCatalogue.tsx, src/components/RouteFrame.tsx, and this report.

No files were staged, committed, pushed, or deployed.

## Unified randomized poster gallery (prior state)

Historical note: this 132-card state was superseded by the curated 20-title gallery documented below.

- Removed the visible Series and Movies section headings, category groupings, category navigation, and the TMDB Credits block from /movies. The page now renders one .movie-grid containing all 132 entries with no category badges or labels.
- The dedicated /credits page is the only UI location for TMDB attribution. The homepage About section and /movies page contain no attribution block.
- The source catalogue is not modified by shuffling. The dynamic /movies Server Component copies the catalogue and applies Fisher–Yates from the last index downward, selecting each swap index with Node crypto.randomInt(0, index + 1). randomInt’s exclusive upper bound makes each selection uniform and the Fisher–Yates procedure unbiased.
- The route declares force-dynamic, so every fresh HTTP render computes one new order. The complete shuffled list is passed directly into the server-rendered gallery. There is no client-side randomization or second render replacement, so this avoids hydration mismatch and post-render poster jumping. Ordinary React interactions do not reshuffle the list. The order remained identical during viewport and theme changes in browser checks.

### Catalogue integrity and fresh-visit order check

- Catalogue records: 132; Movies: 125; TV Series: 7.
- Unique IMDb IDs: 132.
- Rendered cards: 132; repeated or missing IDs: 0.
- Local poster mappings: 132; decoded images: 132; path/title mapping errors: 0.
- Randomized distribution included both types throughout the checked order; the browser run observed 14 type transitions.
- Five independent production requests each returned a complete 132-ID order. All five orders were distinct.
- The catalogue source JSON and poster assets were not changed for this presentation refinement.

### Final visual and interaction verification

The production page was tested in Chrome at 360 × 800, 390 × 844, 414 × 896, 768 × 1024, 1024 × 768, and 1440 × 1000, in both light and dark themes (**12 combinations**). It showed two columns through 414 px, three at 768 px, and four at 1024 px and 1440 px. Every check confirmed 132 cards, no category grouping/headings/navigation, no TMDB Credits block on Movies, no horizontal overflow, and no broken images.

Hover details appeared and faded on pointer leave. Keyboard focus showed details and a 2 px outline. Emulated touch focus revealed details. Reduced-motion transition duration was 0 ms. All posters decoded, with zero path/title mapping errors. The maximum measured before/after poster-load card-box delta was 0.775 CSS px (subpixel geometry); no visible poster jumping occurred. The server-rendered order remained unchanged after responsive and theme interactions.

The /credits page provides the single approved TMDB logo, official site link, and required non-endorsement notice. The Movies route made zero runtime TMDB requests. No JavaScript exceptions or console.error events occurred. The two unrelated local Vercel telemetry requests still return 404.

Final checks: TypeScript passed; targeted ESLint passed; project lint passed; production build passed and marks /movies as dynamically server-rendered; git diff --check passed. No dependencies were added.

Files changed for this refinement: src/app/movies/page.tsx, src/components/MovieCatalogue.tsx, src/app/movies/movies.css, src/app/page.tsx, src/app/portfolio.css, and this report. No unrelated routes or application behavior were changed.

No files were staged, committed, pushed, or deployed.

## Current curated gallery

The /movies page now renders the curated 20-title selection from the complete IMDb ranking. It contains 17 Movies and 3 TV Series selected from the same pool. The original src/data/movies.json remains the intact 132-entry source; the dedicated src/data/curated-movies.json retains the 20 selected records and their existing poster mappings.

The page keeps its server-side Fisher–Yates shuffle, which now operates on the curated source. Eight independent fresh production requests each rendered all 20 unique entries in a different order. The responsive/theme and interaction matrix passed with all 20 local posters loaded and correctly mapped. Ratings, votes, ranks, and category labels remain absent from the public UI. The dedicated /credits page provides the single TMDB attribution block.

See [movies-curation-report.md](./movies-curation-report.md) for the selected IDs, types, years, IMDb ratings, vote counts, original ranks, documented diversity decision, complete ranking artifact reference, and verification details.

## Production route repair — December 25, 2026

The production route discrepancy was caused by release omission. At baseline `b3eccdf7ce805f8aa24e59754383f5c71386e6ab`, `src/app/movies/page.tsx` still rendered the “No movie list published yet.” placeholder. The curated data, catalogue component, route stylesheet, local poster assets, Credits route, TMDB logo, and shared footer link were untracked local work and absent from the deployed commit. No environment gate, production data selection, rewrite, or stale build artifact caused the difference.

The route repair was deployed in `9593148942e2a234031688637e2d3d9906e87cbf` (`fix: restore movies and credits production routes`). Production Chrome checks passed: 20 curated cards and all 20 local posters loaded; eight fresh route requests returned eight distinct orders; the shared Credits link worked; and the site-wide attribution remained on `/credits` only. The seven-width, two-theme matrix and remaining production checks are recorded in [the route repair report](../production-route-repair/repair-report.md).
