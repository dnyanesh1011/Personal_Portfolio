# Production Repair: Movies and Credits Routes

Date: December 25, 2026

## Root cause

The production discrepancy was a Git release omission. The deployed baseline, `b3eccdf7ce805f8aa24e59754383f5c71386e6ab`, still contained the original `src/app/movies/page.tsx` placeholder, and its tree contained no `src/app/credits` route. The complete Movies and Credits implementation was still uncommitted local work. The 20-title data was not being emptied by a production condition: its curated data module and supporting data were absent from the deployed commit. Credits returned 404 because Next.js had no route module in that commit.

Inspection found no middleware or proxy route and no relevant redirect or rewrite in `next.config.ts`. The local Movies route uses `force-dynamic` and a server-side Fisher–Yates shuffle; it does not depend on an environment variable or runtime TMDB request. Local poster paths, the original dataset, curated data and route modules all existed and resolved before deployment. The local production build registered `/movies` as a dynamic route and `/credits` as a page route.

## Baseline comparison

| Check | Local before deployment | Production before repair | Production after repair |
|---|---|---|---|
| `/movies` response | HTTP 200, rendered gallery | HTTP 200, placeholder text | HTTP 200, 20 curated cards |
| `/credits` response | HTTP 200, one attribution | HTTP 404 | HTTP 200, one visible attribution |
| Required poster/data assets | Original 132-entry source, curated 20 and local posters present | Absent from deployed tree | Original 132-entry source, curated 20, 132 local posters deployed |
| Relevant commit | Worktree changes based on `b3eccdf` | `b3eccdf` | `9593148942e2a234031688637e2d3d9906e87cbf` |
| Rendering | Dynamic server shuffle; local Credits page | Placeholder / missing route | Dynamic 20-card gallery / Credits route |

## Repair commit and deployment

- Commit: `9593148942e2a234031688637e2d3d9906e87cbf`
- Message: `fix: restore movies and credits production routes`
- Parent: `b3eccdf7ce805f8aa24e59754383f5c71386e6ab`
- Push: normal push to `origin/main` succeeded.
- Vercel Git status: Production, success, “Deployment has completed.”
- Vercel deployment identifier: `MrqRH9Cf7xUum8AmM36Sku5KPQ4R` ([deployment status](https://vercel.com/dnyaneshs-projects-4ab33a69/personal-portfolio/MrqRH9Cf7xUum8AmM36Sku5KPQ4R)).
- Production origin: https://dnyaneshfulsundar.vercel.app/

## Files in the repair commit

- `src/app/movies/page.tsx` and `src/app/movies/movies.css`: retained dynamic randomized rendering and the existing responsive gallery.
- `src/components/MovieCatalogue.tsx`, `src/data/movie-catalogue.ts`, `src/data/curated-movies.json`, and `src/data/movies.json`: restored the gallery component, exact curated selection and original 132-entry source.
- `public/images/movies/`: all 132 local poster files referenced by the original catalogue, including all 20 curated posters.
- `src/app/credits/page.tsx`, `src/app/credits/credits.css` and `public/images/tmdb/tmdb-blue-short.svg`: restored Credits with the local logo, official TMDB link and required notice.
- `src/components/RouteFrame.tsx` and two Credits-link declarations in `src/app/portfolio.css`: restored the shared footer link and optional route intro needed by Movies.

The commit contains 143 files: 11 source/data/logo files plus 132 posters. The original catalogue contains 132 unique IMDb IDs; the curated catalogue contains 20 unique entries (17 Movies and 3 TV Series). The shared core metadata (IMDb ID, title, type, director and year) and poster paths match the original catalogue records. No dependencies, Next configuration, environment files, secrets, unrelated project styling, or unrelated work were committed. The rest of the pre-existing `portfolio.css` edits remained unstaged.

## Verification

### Local

- `pnpm exec tsc --noEmit` — passed.
- `pnpm lint` — passed with no ESLint warnings or errors.
- Targeted ESLint on Movies, Credits, catalogue and shared route source — passed.
- `pnpm build` — passed; Next.js reported `/movies` as dynamically server-rendered and included `/credits`.
- `git diff --check` — passed (only existing LF-to-CRLF informational warnings).
- Catalogue integrity — 132 source records and unique IDs; 20 curated unique IDs; zero metadata/poster mapping mismatches; all 132 local image files exist and are non-empty.

### Production browser

Headless Chrome inspected actual rendered production pages. Both themes passed at 360, 375, 390, 414, 768, 1024 and 1440 px (14 width/theme combinations for `/movies`):

- 20 cards rendered and all 20 images decoded at every check; zero poster-to-IMDb-ID path mismatches.
- Two columns at 360–414 px, three at 768 px, and four at 1024 and 1440 px; no horizontal overflow.
- Eight independent fresh `/movies` requests produced eight distinct complete 20-ID orders.
- No Movies attribution block and no runtime TMDB resource requests.
- `/credits` returned HTTP 200 and showed exactly one required notice in the rendered DOM. The approved local logo decoded successfully and links to https://www.themoviedb.org/.
- The shared footer Credits link was present and targeted `/credits`.
- Homepage returned HTTP 200, showed no TMDB notice, and exposed the Credits link. The GitHub graph rendered as an accessible SVG with 370 dated cells.
- `/api/calendar` returned HTTP 200 with source `github` and 370 consecutive dates (`2025-12-21` through `2026-12-25`). The live total was 1,198 at this check and can change with GitHub activity.
- No uncaught browser exceptions or `console.error` events occurred. One unrelated request to `/api/visitors` returned HTTP 503 during the browser pass; it did not affect either route, poster loading, or the calendar API and was not changed in this scoped repair.

## Preserved work and remaining limitation

The route commit left the existing modified Phase 9 tracker, `package-lock.json`, artwork and route styling, remaining `portfolio.css` changes, and the existing untracked reports, scripts, evidence and assets untouched. The Git index is empty after the commit. No secret file was inspected.

The only observed limitation is the unrelated `/api/visitors` 503 noted above. Movies, Credits, required assets, homepage, and contribution graph are live and verified.
