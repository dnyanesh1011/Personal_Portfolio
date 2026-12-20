export const work = [
  {
    id: "finote", title: "Finote", category: "Personal finance", image: "/finote.webp", alt: "Finote receipt icon",
    stack: "React Native · TypeScript · Expo · Firebase",
    summary: "Track income, spending and savings across personal wallets.",
    detail: "I reworked Aayush Bharti’s Finote to store money in integer minor units, apply balance changes atomically and reject edits based on stale transaction revisions. I also worked on account isolation, privacy controls and rendering performance during chart interactions. The Phase 2 development baseline covered 317 automated tests and 58 physical acceptance cases. Production security hardening is ongoing.",
    link: "https://github.com/dnyanesh1011/finote-app", label: "Original project by Aayush Bharti",
    status: "Private redevelopment",
  },
  {
    id: "tdrive", title: "TDrive", category: "File management", image: "/tdrive.webp", alt: "TDrive’s desktop photo gallery and file sidebar",
    stack: "Go · Wails · JNI · SQLite · Telegram API",
    summary: "Telegram file manager with background Android media backups.",
    detail: "I added shared ownership of the Go runtime and a persistent SQLite ledger so concurrent workers can resume interrupted jobs and avoid duplicate uploads. I checked cancellation and recovery across four Android processes with on-device tests and Go’s race detector.",
    link: "https://github.com/dnyanesh1011/TDrive", label: "View on GitHub",
    upstream: "https://github.com/jeetrex17/TDrive",
  },
  {
    id: "deployx", title: "DeployX", category: "Deployment platform", image: "/images/deployx2.webp", alt: "DeployX frontend deployment interface",
    stack: "React · Git · Object storage",
    summary: "Build static sites from Git and stream logs to a local React console.",
    detail: "An uploader hands repositories to asynchronous build workers. A wildcard subdomain router maps requests to compiled assets in object storage.",
  },
  {
    id: "canvasflow", title: "CanvasFlow", category: "Collaborative whiteboard",
    stack: "HTML Canvas · WebSockets · Zod",
    summary: "A local-first whiteboard with shared rooms, live cursors and undo history.",
    detail: "Sketches persist in browser storage. In a shared room, the server synchronizes validated shape edits and cursor positions. An event history tracks undo and redo operations.",
  },
  {
    id: "typescrape", title: "TypeScrape", category: "Design token extraction", image: "/images/typescrape.webp", alt: "TypeScrape URL input and design extraction screen",
    stack: "Anakin AI · Gemini · Tailwind CSS",
    summary: "A design tool that extracts typography, colors and spacing from rendered pages.",
    detail: "The extraction process collects design tokens including shadows and corner radii. Gemini turns them into CSS variables, JSON and a Tailwind configuration.",
  },
  {
    id: "blitz-ai", title: "Blitz AI", category: "AI website builder",
    stack: "Next.js · TypeScript · tRPC · Prisma · E2B",
    summary: "A web app generator that turns prompts into working previews and supports follow-up edits.",
    detail: "Generated code runs in isolated E2B sandboxes. The application uses Clerk for authentication, tRPC for typed APIs and Prisma with PostgreSQL for persistence.",
  },
]
