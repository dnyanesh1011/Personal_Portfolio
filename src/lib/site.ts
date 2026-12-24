const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const origin = process.env.SITE_URL || (vercelDomain && "https://" + vercelDomain) || "https://dnyaneshfulsundar.vercel.app"

export const site = origin ? new URL(origin) : undefined
