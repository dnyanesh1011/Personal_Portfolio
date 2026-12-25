# Movies Page Curation Report

## Result

The Movies page now displays exactly 20 titles in one randomized gallery. Movies and TV Series were ranked together from the original 132-row IMDb export.

- Selected: **20 unique titles** — 17 Movies and 3 TV Series.
- Original source catalogue: **132 entries**; IMDb IDs and source title metadata remain.
- Artwork: 20 original CSS compositions, generated locally; no external images or metadata requests.
- One diversity substitution: raw vote rank 20, *Deadpool & Wolverine*, was replaced by *Dark* at raw vote rank 22.

## Selection method

The source was the supplied IMDb export, `C:\Users\dnyan\Downloads\movies_list.csv`. Its `Num Votes` and `IMDb Rating` values were parsed as numeric values without querying external popularity sources. All 132 IDs, titles, title types, and years were joined to the existing catalogue; each matched its source entry. The seven TV Series remained in the same ranking pool as the 125 Movies.

The complete, reproducible ranking is [imdb-popularity-ranking.csv](./imdb-popularity-ranking.csv). It contains all 132 entries and these source fields: rank, IMDb ID, title, type, year, rating, vote count, and genres. It also records the final selection flag and the decision note for each row.

Ranking order is `Num Votes` descending, then IMDb rating descending for equal vote counts, then source export position for a stable exact tie. The raw top 20 ends at 612,884 votes. To apply the requested final diversity consideration, the bottom raw-top-20 title, *Deadpool & Wolverine* (rank 20, 7.5 rating), was replaced with *Dark* (rank 22, 572,827 votes, 8.7 rating). *Dark* has 6.53% fewer votes than the raw cutoff, adds a TV Series, and avoids selecting a second Deadpool-franchise entry alongside *Deadpool* (rank 6). The other 19 titles are the raw vote ranking’s top 19. This decision and the exclusion are marked in the complete ranking artifact.

## Selected titles

“Original rank” is the position in the complete vote-first ranking before the one documented diversity substitution. Rating and votes come directly from the supplied IMDb export. Genres are preserved in the curated data and the full ranking artifact.

| Original rank | IMDb ID | Title | Type | Year | IMDb rating | Num Votes |
|---:|---|---|---|---:|---:|---:|
| 1 | tt1375666 | Inception | Movie | 2010 | 8.8 | 2,901,894 |
| 2 | tt0944947 | Game of Thrones | TV Series | 2011 | 9.2 | 2,695,443 |
| 3 | tt0816692 | Interstellar | Movie | 2014 | 8.7 | 2,651,207 |
| 4 | tt0848228 | The Avengers | Movie | 2012 | 8.0 | 1,603,785 |
| 5 | tt4154796 | Avengers: Endgame | Movie | 2019 | 8.4 | 1,527,322 |
| 6 | tt1431045 | Deadpool | Movie | 2016 | 8.0 | 1,284,561 |
| 7 | tt0371746 | Iron Man | Movie | 2008 | 7.9 | 1,266,968 |
| 8 | tt0119217 | Good Will Hunting | Movie | 1997 | 8.4 | 1,260,241 |
| 9 | tt1160419 | Dune | Movie | 2021 | 8.0 | 1,129,343 |
| 10 | tt1663202 | The Revenant | Movie | 2015 | 8.0 | 972,513 |
| 11 | tt0480249 | I Am Legend | Movie | 2007 | 7.2 | 896,307 |
| 12 | tt15239678 | Dune: Part Two | Movie | 2024 | 8.4 | 832,813 |
| 13 | tt0816711 | World War Z | Movie | 2013 | 7.0 | 802,632 |
| 14 | tt1074638 | Skyfall | Movie | 2012 | 7.8 | 787,788 |
| 15 | tt1856101 | Blade Runner 2049 | Movie | 2017 | 8.0 | 783,678 |
| 16 | tt2085059 | Black Mirror | TV Series | 2011 | 8.7 | 757,429 |
| 17 | tt6723592 | Tenet | Movie | 2020 | 7.3 | 721,197 |
| 18 | tt4154664 | Captain Marvel | Movie | 2019 | 6.7 | 683,004 |
| 19 | tt1156398 | Zombieland | Movie | 2009 | 7.5 | 679,227 |
| 22 | tt5753856 | Dark | TV Series | 2017 | 8.7 | 572,827 |

## Missing metadata and substitutions

The source export has one missing IMDb rating: *The Beekeeper 2* (tt35935357), rank 132, with 0 votes. It is not selected. No selected entry is missing rating, vote count, year, genre, title type, or IMDb ID.

There is one documented editorial substitution: *Dark* (rank 22) replaces *Deadpool & Wolverine* (rank 20). No other title was added or substituted. No ratings, vote counts, genres, or years were inferred.

## Curated data and page behavior

- Added `src/data/curated-movies.json` with only the selected 20 entries. Each entry keeps its original IMDb ID, title, type, year, director, genres, rating, vote count, original popularity rank, and selection note, plus one CSS artwork theme.
- Left `src/data/movies.json` intact as the full 132-entry source catalogue.
- The existing server-side Fisher–Yates randomization now shuffles the curated 20-entry list on each fresh dynamic page request. The source order and source file are unchanged.
- The public UI continues to show only posters and existing hover/focus details. Rank, IMDb rating, vote count, watched status, and watchlist status are not displayed.
- The Movies page uses only local CSS artwork and makes no external image or metadata requests.

## Verification

- Original catalogue: **132 entries**, 132 unique IMDb IDs.
- Ranking artifact: **132 ranked entries**, every source ID exactly once.
- Curated catalogue: **20 entries**, 20 unique IDs; **17 Movies and 3 TV Series**.
- Every curated record exists in the original catalogue and retains its shared IMDb metadata, with source genres, rating, votes, rank, and artwork theme.
- Production browser rendered **20 cards** with all **20 CSS artwork themes**, and no external image requests.
- Eight independent fresh production requests produced eight distinct complete 20-ID orders.
- Responsive matrix: **360 × 800, 390 × 844, 414 × 896, 768 × 1024, 1024 × 768, and 1440 × 1000**, in both light and dark themes. All 12 checks passed for column counts, no horizontal overflow, and intact card layout.
- Hover, keyboard focus and visible outline, emulated touch focus, and reduced-motion behavior passed.
- No external image or metadata requests, JavaScript exceptions, or console errors. Two existing local Vercel telemetry script requests returned 404.
- TypeScript: **passed**.
- Targeted ESLint: **passed**.
- Project lint: **passed** with no warnings or errors.
- Production build: **passed**; `/movies` remains dynamically server-rendered.
- `git diff --check`: **passed**. Git may emit existing LF-to-CRLF warnings for unrelated modified files.

## Files changed

- `src/data/curated-movies.json` — new curated 20-entry data source.
- `src/data/movie-catalogue.ts` — curated entry type and data export.
- `src/app/movies/page.tsx` — shuffle the curated set with the existing per-request server-side Fisher–Yates behavior.
- `docs/movies-implementation/imdb-popularity-ranking.csv` — full 132-entry ranking and selection notes.
- `docs/movies-implementation/movies-curation-report.md` — this report.
- `docs/movies-implementation/movies-implementation-report.md` — current curated state and verification summary.

No dependencies were added. Nothing was staged, committed, pushed, or deployed.
