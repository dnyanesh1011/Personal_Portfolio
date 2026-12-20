# Portfolio sprint

Acceptance requires verified recruiter content, usable navigation and PDF, both themes without overflow, and passing production checks. No deployment or commit.

| Phase | Status | Evidence and decisions |
| --- | --- | --- |
| 0 Audit | Complete | Saved Samiran De HTML, CSS and asset folder in Downloads. No reuse license found. Reimplemented style without importing reference identity or scripts. Existing tree untracked. |
| 1 Foundation | Complete | Inter and Instrument Serif loaded locally. 800px dashed grid, 48px header, 20px dividers and 208/128px banner. System theme with manual override. |
| 2 Home | Complete | General PDF verified against download. PDF includes Elite Softwares internship absent from TeX. Public GitHub avatar and repository banner. Retired unrelated template links and tracking on home. |
| 3 Projects | Complete for six | Local READMEs, PDF, TeX and sprint brief. Finote private with upstream credit, TDrive public and upstream verified. No unsupported demos. DASH pending evidence. Illustrative tiles for CanvasFlow and Blitz AI. |
| 4 Interactions | Complete | Chrome tested navigation, theme, filtering, details, keyboard and reduced motion. |
| 5 Responsive and SEO | Complete | Chrome passed 360, 390, 768, 1024, 1440, 1920 in light and dark. Production origin from SITE_URL or Vercel. |
| 6 Integration | Complete | Production build, TypeScript, Next lint, git diff --check and final Chrome matrix passed. No repository test script. 110 kB first-load JS. No console errors. Git diff excludes the untracked tree. |

Review before publishing the unchanged resume. It contains contact information, an older preview URL, old Finote test figures and links to repositories that may be inaccessible. LinkedIn blocked automated verification. No confirmed production domain.


Chrome measured the saved reference at 390 and 1440. Banner sizes 356×128 and 782×208. Local production tests covered 12 width/theme pairs, loading images and fonts, hash targets, theme persistence, Escape, Enter, reduced motion, Tools filter, six detail URLs, redirects, metadata assets and byte-identical PDF download. Temporary harness in ignored .preview/test.cjs. No Lighthouse run.
Run node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3123 after build. Set SITE_URL before production build unless Vercel supplies the production domain. Absent an origin, sitemap is empty and Next warns about localhost social image URLs. Confirm profile art, PDF contents and project scope. No commit or deployment.

Reference follow-up. Preview now on port 3124. Homepage features four projects, /projects lists all six. More navigation, five social links including existing @dnyaanaa, project tags, interactive stack icons and contact footer. Production build passed. .preview/refcheck.cjs passed both themes at six widths, archive, project routes, menus and resume checks. No commit or deployment.
