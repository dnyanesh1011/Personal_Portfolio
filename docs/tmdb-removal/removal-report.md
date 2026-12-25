# Portfolio Artwork and Attribution Removal Report

## Scope and baseline

This release removes the former movie-poster provider and its attribution from the active portfolio while keeping the 20-title Movies page with original local artwork.

- Repository: `dnyanesh1011/Personal_Portfolio`
- Branch at audit: `main`
- Pre-change baseline: `c79f4f936cf8a37eb5d4ef11ae239daff147a30e`
- `origin/main` matched that baseline before release work.
- The Git index was empty before staging.

## Dependency inventory and removal

| Category | Finding | Action |
| --- | --- | --- |
| Visible branding | Dedicated `/credits` page, footer Credits link, logo, and provider notice | Removed the page and styles, footer link, logo asset, and its two CSS rules. `/credits` returns 404. |
| Runtime API integration | No visitor-facing provider API call was found; the former gallery used local image files | The gallery now uses CSS-only artwork and makes no external image or metadata request. |
| Build-time tooling | `scripts/enrich-movie-posters.mjs` loaded a local access token and queried the poster provider | Deleted the enrichment script. No application source, package manifest, lockfile, or Next config contains a provider token or endpoint reference. |
| Locally stored artwork | 132 files under `public/images/movies/` and the approved logo under `public/images/tmdb/` | Deleted all 132 former poster files and the logo. No movie image files remain in the public poster directory. |
| Data mappings | Provider poster metadata was attached to all source records and curated records | Removed poster fields only. All other original catalogue records and curated metadata/ranks were verified unchanged. |
| Documentation | The exception audit and old route repair report described the removed implementation; the Movies implementation report contained stale claims | Deleted the exception audit and obsolete route report; rewrote the Movies implementation report. |

No provider integration dependency existed in `package.json` or Next configuration, so none was added or removed there. A pre-existing `package-lock.json` modification belongs to unrelated local work and was left untouched and unstaged.

## Catalogue and artwork

- Original catalogue retained: 132 records with 132 unique IMDb IDs and the original title, type, director, and year data.
- Curated gallery retained: 20 entries (17 Movies and 3 TV Series) with 20 unique IMDb IDs. Each selected entry still matches its source record by ID, title, type, and year.
- Existing genres, IMDb rating, vote count, popularity rank, and selection note in the curated source were preserved.
- Each curated record now has its own CSS artwork theme. The artwork uses original abstract gradients, shapes, and typography; it is not a downloaded or copied movie poster.
- The gallery remains randomized server-side with Fisher–Yates and `crypto.randomInt`. Eight independent local requests and eight production requests each returned eight distinct orders of 20 unique entries.
- No runtime artwork or metadata request was observed.

## Secret handling

`.env.local` and other environment files were not read, scanned, printed, changed, or deleted. The enrichment script that referenced `TMDB_API_READ_ACCESS_TOKEN` is removed, and a source/configuration search found no remaining provider token or endpoint reference. This does not claim that any pre-existing local environment value was removed; local credentials were left untouched.

## Preserved historical evidence

Twenty-four pre-existing generated Lighthouse JSON/trace files under local `docs/**/evidence/` directories contain historical page snapshots from the old implementation. They were preserved as unrelated development evidence and were not included in the release commit. They are not loaded by the application or deployed as public assets. The release removes active source, branding, logo, and poster assets; it does not rewrite historical evidence files.

## Verification

Local and production Chrome checks covered `/`, `/movies`, `/projects`, and `/experience` at widths 360, 375, 390, 414, 768, 1024, and 1440 px in both themes (56 checks per environment).

- All route/theme/viewport checks had zero horizontal overflow and showed no provider branding or Credits link.
- `/movies` rendered exactly 20 cards and 20 unique IDs at each viewport: 2 columns at 360–414 px, 3 at 768 px, and 4 at 1024 and 1440 px.
- Eight production visits each returned 20 unique IDs; all eight randomized orders differed.
- Hover, keyboard focus with a visible outline, touch focus, and reduced-motion behavior passed.
- `/credits` returned 404. Movies made zero external browser resource requests and rendered zero poster `<img>` elements.
- Light and dark screenshots were captured and visually inspected locally; no browser console/runtime errors occurred locally or in the production matrix.
- Production `/api/calendar` returned 200 with GitHub data; the homepage rendered 370 contribution cells.
- The visitor counter implementation was not modified.

Quality checks: TypeScript passed, ESLint passed, project lint passed, production build passed, and `git diff --check` passed. Git printed LF-to-CRLF worktree warnings on pre-existing and changed text files only.

## GitHub release and Vercel production deployment

- Release commit: `979c9445fab696544bdcb286e4477a387fb7cf41`
- Message: `refactor: remove TMDB dependencies from portfolio`
- Commit contents: 147 paths (3 added, 8 modified, 136 deleted), including 132 poster images, the logo, the Credits route, and the footer link.
- Push: successful normal push from `main` to `origin/main`.
- Vercel status: successful for the release commit. Deployment reference: `FtBJYWyPeN2UPaR5xRt28fv7MsHa` ([deployment details](https://vercel.com/dnyaneshs-projects-4ab33a69/personal-portfolio/FtBJYWyPeN2UPaR5xRt28fv7MsHa)).
- Production route responses after deployment: `/` 200, `/movies` 200, `/projects` 200, `/experience` 200, `/credits` 404, `/api/calendar` 200.
- Production homepage and Movies HTML contain no provider branding or Credits link; Movies returned exactly 20 cards.

Pre-existing unrelated tracked modifications and untracked evidence remain in the local worktree, unstaged and uncommitted. `.env.local` remains untouched.
