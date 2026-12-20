# Remediation plan for review

Audit only. Priority reflects reference fidelity, not production severity. No change is authorized by this document. Estimates are relative complexity per finding, not additive hours. One component fix can close several IDs.

1. Freeze the screenshot matrix and agree which reference routes and content actually belong to the owner. Separate accuracy and accessibility decisions from styling work. Confirm alternate portrait, original banner loop, approved highlights, legitimate statuses and public activity data. A missing asset is a dependency, not permission to copy it.
2. Address shared framing, navigation, theme behavior and entry motion first. Confirm dimensions at 360, 390, 768 and 1440 before tuning lower sections. Preserve focus, touch and reduced-motion behavior.
3. Build independent artwork treatments behind the existing project data model. Validate direct sticker hover, pointer exit, interruption and keyboard focus. Never turn a private case study into a public demo to raise a parity score.
4. Treat the calendar, rail, sound and contact form as separate approvals. Keep honest fallbacks, mute and pause controls. No external form delivery test without explicit authorization.
5. Re-run each comparison on the same viewport, mode, DPR and input type. Require confirmed endpoints, timing, exit and replay before upgrading animation parity. Retain documented departures where accessibility or ownership takes precedence.

S means local styles or a single state. M crosses component or input states. L requires a new surface, complex motion, approved assets or data integration. For blocked items the first task is validation. The corresponding ID in [findings.csv](evidence/findings.csv) holds the expected and observed behavior and the evidence source.

## P0 · Reference-defining gaps

| ID | Component | Change or verification gate | Size | Owner |
| --- | --- | --- | --- | --- |
| V18 | Profile | Add accessible toggle only with owned alternate portrait | S | src/app/page.tsx · Home |
| V28 | Projects | Restore fixed visual height | M | src/app/portfolio.css · section selectors |
| V29 | Projects | Create separate authorized artwork and backdrop layers | M | src/components/Work.tsx · WorkCard |
| V40 | Calendar | Render authentic data with fallback | L | src/components/PortfolioControls.tsx · Activity |
| V42 | Highlights | Require owned highlights before implementing | L | src/app/page.tsx · Home |
| V47 | Archive | Reuse shared route shell | M | src/app/projects/page.tsx · Projects / src/app route tree |
| A01 | Entrance | Sequence initial mount without scroll replay | M | src/app/page.tsx · Home |
| A04 | Navigation | Share layout and interrupt spring on reentry | M | src/components/PortfolioControls.tsx · Header |
| A07 | Theme | Derive circle from control and farthest corner | M | src/components/PortfolioControls.tsx · Header |
| A09 | Banner | Use owned looping artwork plus still fallback | M | src/app/page.tsx · Home |
| A11 | Profile | Use renewable loop and honor reduced motion | M | src/app/page.tsx · Home |
| A12 | Profile | Implement per-character entry and exit | M | src/app/page.tsx · Home |
| A18 | Projects | Translate framed layer and test rapid pointer return | M | src/components/Work.tsx · WorkCard |
| A23 | Stick It Up | Layer a direct-hit transform over card hover | L | src/components/Work.tsx · WorkCard |
| I02 | Navigation | Route primary link to archive | M | src/components/PortfolioControls.tsx · Header |
| I03 | Navigation | Restore direct experience route | M | src/components/PortfolioControls.tsx · Header |
| I17 | Profile | Provide owned pair or keep blocked on assets | M | src/app/page.tsx · Home |
| I26 | Projects | Use external links only when verified, otherwise label case study | M | src/components/Work.tsx · WorkCard |
| I37 | Calendar | Align right after render and resize | L | src/components/PortfolioControls.tsx · Activity |

## P1 · Significant interaction and motion differences

| ID | Component | Change or verification gate | Size | Owner |
| --- | --- | --- | --- | --- |
| V04 | Shell | Align bands to reference section boundaries | M | src/app/portfolio.css · section selectors |
| V11 | Navigation | Restore order and optical alignment without shrinking hit areas | S | src/components/PortfolioControls.tsx · Header |
| V13 | Navigation | Align surface and approved routes | S | src/components/PortfolioControls.tsx · Header |
| V17 | Profile | Hold 100 where name still fits | S | src/app/portfolio.css · section selectors |
| V19 | Profile | Restore upper control space | S | src/app/portfolio.css · section selectors |
| V20 | Profile | Use reference metrics and character spacing | S | src/app/portfolio.css · section selectors |
| V22 | Counter | Use genuine count or omit if unavailable | M | src/app/page.tsx · Home |
| V23 | About | Tune paragraph width, baseline and minimum heights | M | src/app/page.tsx · Home |
| V25 | Contact | Correct preceding vertical rhythm | S | src/app/portfolio.css · section selectors |
| V27 | Projects | Normalize rows and isolate notes from resting height | M | src/components/Work.tsx · WorkCard |
| V30 | Timmo | Use truthful status only, no copied metrics | S | src/components/Work.tsx · WorkCard |
| V31 | Stick It Up | Prepare original layered art | M | src/components/Work.tsx · WorkCard |
| V32 | MiniFolio | Implement selection frame with local label | M | src/components/Work.tsx · WorkCard |
| V33 | UI Components | Use owned board image and pointer | M | src/components/Work.tsx · WorkCard |
| V34 | Retro Photo Card | Choose suitable local project before adapting | M | src/components/Work.tsx · WorkCard |
| V35 | Projects | Match metrics, label only verified states | S | src/components/Work.tsx · WorkCard |
| V37 | Stack | Align height, adapt taxonomy to real skills | M | src/components/PortfolioControls.tsx · Stack |
| V38 | Stack | Reduce chip padding and align icons | M | src/components/PortfolioControls.tsx · Stack |
| V41 | Calendar | Match both ramps and subtle strokes | S | src/components/PortfolioControls.tsx · Activity |
| V44 | CTA | Restore reserved area, pill and arrow | M | src/app/page.tsx · Home |
| V48 | Experience | Expose real experience with shared shell | M | src/app/experience/page.tsx · absent, Home in src/app/page.tsx |
| V49 | Blogs | Enable only verified writing | L | src/app/blogs/page.tsx · redirected by next.config.ts |
| V52 | Form | Plan form with authorized delivery | L | src/app/contact/page.tsx · absent, Home in src/app/page.tsx |
| A02 | Entrance | Match entry on internal navigation with motion preference | M | src/app/projects/page.tsx · Projects / src/app route tree |
| A05 | Navigation | Drive rotation from open state with hover and focus | S | src/components/PortfolioControls.tsx · Header |
| A06 | Navigation | Apply enter and exit with dismissal | S | src/components/PortfolioControls.tsx · Header |
| A13 | Counter | Bind pulse to real request | S | src/app/page.tsx · Home |
| A14 | Counter | Reveal once, avoid fabricated rolling digits | S | src/app/page.tsx · Home |
| A16 | Contact | Move dedicated arrow | S | src/app/page.tsx · Home |
| A19 | Timmo | Sweep over truthful status | S | src/components/Work.tsx · WorkCard |
| A21 | Stick It Up | Animate graphic separately | M | src/components/Work.tsx · WorkCard |
| A22 | Stick It Up | Delay companion, reverse on exit | M | src/components/Work.tsx · WorkCard |
| A25 | MiniFolio | Fade overlay with art | S | src/components/Work.tsx · WorkCard |
| A26 | UI Components | Use fixed endpoints, avoid real cursor tracking | M | src/components/Work.tsx · WorkCard |
| A27 | UI Components | Add separate bottom variant | S | src/components/Work.tsx · WorkCard |
| A28 | Retro Photo Card | Add media-specific overlay if relevant | S | src/components/Work.tsx · WorkCard |
| A31 | Stack | Match feedback without inventing animated reordering | S | src/components/PortfolioControls.tsx · Stack |
| A32 | Stack | Use brand tint and align timing | S | src/components/PortfolioControls.tsx · Stack |
| A33 | Calendar | Retest cold cache under controlled latency | S | src/components/PortfolioControls.tsx · Activity |
| A34 | Highlights | Replicate wrapping, expose pause and keyboard | L | src/app/page.tsx · Home |
| A36 | CTA | Clip sheen to pill | S | src/app/page.tsx · Home |
| A37 | CTA | Use horizontal arrow and press state | S | src/app/portfolio.css · section selectors |
| A46 | Form | Support keyboard and feedback | M | src/app/contact/page.tsx · absent, Home in src/app/page.tsx |
| A47 | Theme | Retain stronger local accommodation | S | src/components/PortfolioControls.tsx · Header |
| I05 | Navigation | Add hover retaining click and keyboard | S | src/components/PortfolioControls.tsx · Header |
| I06 | Navigation | Coordinate pointer and focus boundaries | S | src/components/PortfolioControls.tsx · Header |
| I09 | Navigation | Match approved routes, preserve education access | S | src/components/PortfolioControls.tsx · Header |
| I14 | Theme | Add temporary lock if approved | S | src/components/PortfolioControls.tsx · Header |
| I15 | Theme | Add opt-in sound with mute | M | src/components/PortfolioControls.tsx · Header |
| I18 | Profile | Share preference-aware audio helper | S | src/app/page.tsx · Home |
| I20 | Counter | Check existing visitor endpoint and privacy prior to use | M | src/app/page.tsx · Home |
| I22 | Contact | Align target and safe rel with clear indication | S | src/app/page.tsx · Home |
| I27 | Projects | Expose verified destinations without implying ownership | M | src/components/Work.tsx · WorkCard |
| I33 | Stack | Add verified destinations | M | src/components/PortfolioControls.tsx · Stack |
| I34 | Stack | Implement hover only with user consent | M | src/components/PortfolioControls.tsx · Stack |
| I35 | Stack | Offer accessible play and link actions | M | src/components/PortfolioControls.tsx · Stack |
| I36 | Stack | Share profile sound | S | src/components/PortfolioControls.tsx · Stack |
| I40 | Highlights | Implement controllable pause and drag threshold | L | src/app/page.tsx · Home |
| I41 | Highlights | Only use approved owner posts | M | src/app/page.tsx · Home |
| I42 | CTA | Use form when provisioned, keep mail fallback | M | src/app/page.tsx · Home |
| I44 | Experience | Keep actual work and add route | M | src/app/experience/page.tsx · absent, Home in src/app/page.tsx |
| I48 | Form | Add fields only with authorized backend | M | src/app/contact/page.tsx · absent, Home in src/app/page.tsx |
| I49 | Form | Verify later in authorized staging | L | src/app/contact/page.tsx · absent, Home in src/app/page.tsx |

## P2 · Secondary surfaces and visual polish

| ID | Component | Change or verification gate | Size | Owner |
| --- | --- | --- | --- | --- |
| V05 | Shell | Keep clipping, compare visible edge rather than force overrun | S | src/app/portfolio.css · section selectors |
| V06 | Shell | Normalize root and inner scrollbar scope | S | src/app/portfolio.css · section selectors |
| V07 | Shell | Apply scoped selection tokens | S | src/app/portfolio.css · section selectors |
| V09 | Type | Set 36 line box and retain 30 size | S | src/app/portfolio.css · section selectors |
| V10 | Type | Map individual ink tokens subject to contrast | S | src/app/portfolio.css · section selectors |
| V12 | Navigation | Restore order and divider | S | src/components/PortfolioControls.tsx · Header |
| V14 | Theme | Use 36px visual with accessible hit area | S | src/components/PortfolioControls.tsx · Header |
| V16 | Banner | Match object position on authorized artwork | S | src/app/portfolio.css · section selectors |
| V26 | Contact | Use separate icon and arrow layers | S | src/app/page.tsx · Home |
| V36 | Projects | Use paired row for authorized actions | S | src/app/portfolio.css · section selectors |
| V39 | Stack | Pair hint with working sound control | S | src/components/PortfolioControls.tsx · Stack |
| V43 | Experience | Consider separate experience route preserving facts | M | src/app/page.tsx · Home |
| V45 | Quote | Use approved original text only | S | src/app/page.tsx · Home |
| V46 | Footer | Reconcile spacing and extra control | S | src/app/page.tsx · Home |
| V50 | Books | Require owner selections | L | src/app/books/page.tsx · absent, Home in src/app/page.tsx |
| V51 | Favourites | Require approved media | L | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| V54 | Details | Preserve useful notes, remove repetition if approved | S | src/app/projects/[id]/page.tsx · Project |
| A03 | Navigation | Align easing and colors | S | src/components/PortfolioControls.tsx · Header |
| A08 | Theme | Guard reentry, reset on interruption | S | src/components/PortfolioControls.tsx · Header |
| A10 | Profile | Separate link feedback from portrait switch | S | src/app/portfolio.css · section selectors |
| A15 | Contact | Separate surfaces and match easing | S | src/app/portfolio.css · section selectors |
| A17 | Projects | Align diagonal travel | S | src/app/portfolio.css · section selectors |
| A24 | Stick It Up | Do not prescribe pointer formula without evidence | S | src/components/Work.tsx · WorkCard |
| A29 | Retro Photo Card | Apply motion-safe pulse if approved | S | src/components/Work.tsx · WorkCard |
| A30 | Projects | Add only for verified actions | S | src/components/Work.tsx · WorkCard |
| A35 | Highlights | Apply reversible tint | S | src/app/page.tsx · Home |
| A38 | Experience | Match linked row treatment | S | src/app/experience/page.tsx · absent, Home in src/app/page.tsx |
| A39 | Books | Use layered preserve-3d cover | L | src/app/books/page.tsx · absent, Home in src/app/page.tsx |
| A40 | Books | Stagger inner sheets | M | src/app/books/page.tsx · absent, Home in src/app/page.tsx |
| A41 | Books | Match per-cover contrast | M | src/app/books/page.tsx · absent, Home in src/app/page.tsx |
| A42 | Favourites | Apply to authorized sketches only | M | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| A43 | Favourites | Support focus equivalents | M | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| A44 | Blogs | Use position 300/30/.35 and rotation 200/20/.3, scale380/26 | L | src/app/blogs/page.tsx · redirected by next.config.ts |
| A45 | Blogs | Track coordinates within article | M | src/app/blogs/page.tsx · redirected by next.config.ts |
| A49 | Blogs | Coordinate button and detail state | M | src/app/blogs/page.tsx · redirected by next.config.ts |
| A50 | Favourites | Use accessible modal with dismiss and return focus | L | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| A51 | Favourites | Restore transform with visible affordance | S | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| I04 | Navigation | Restore root links | S | src/components/PortfolioControls.tsx · Header |
| I10 | Navigation | Keep accessible behavior | S | src/components/PortfolioControls.tsx · Header |
| I11 | Navigation | Align path model on route views | S | src/components/PortfolioControls.tsx · Header |
| I12 | Navigation | Keep visible contrast | S | src/app/portfolio.css · section selectors |
| I16 | Theme | Test cold and returning contexts | S | src/app/layout.tsx · Layout / ThemeProvider |
| I19 | Profile | Separate GitHub action if switching | S | src/app/page.tsx · Home |
| I21 | About | Keep navigation if useful | S | src/app/page.tsx · Home |
| I29 | Details | Preserve as accessible context | S | src/components/Work.tsx · WorkCard |
| I30 | Details | Keep accessible fallback | S | src/app/projects/[id]/page.tsx · Project |
| I32 | Stack | Decide whether to retain mobile access | S | src/components/PortfolioControls.tsx · Stack |
| I38 | Calendar | Do not assume tooltip requirement | S | src/components/PortfolioControls.tsx · Activity |
| I39 | Calendar | Preserve fallback and separate calendar | S | src/components/PortfolioControls.tsx · Activity |
| I45 | Blogs | Provide only owner-approved posts | M | src/app/blogs/page.tsx · redirected by next.config.ts |
| I46 | Books | If approved provide labelled destination | M | src/app/books/page.tsx · absent, Home in src/app/page.tsx |
| I47 | Favourites | Use approved sketches and accessible controls | L | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| I51 | Contact | Check privately before release | S | src/app/page.tsx · Home |

## P3 · Optional decisions

| ID | Component | Change or verification gate | Size | Owner |
| --- | --- | --- | --- | --- |
| A20 | Timmo | Verify before adding motion | S | src/components/Work.tsx · WorkCard |
| A52 | Favourites | Fade decoded images only | S | src/app/favourites/page.tsx · absent, Home in src/app/page.tsx |
| I43 | Footer | Retain if useful | S | src/app/page.tsx · Home |
| I50 | Audio | Avoid speculative feature | S | src/app/page.tsx · Home |
