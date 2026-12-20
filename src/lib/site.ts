const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const origin = process.env.SITE_URL || (vercelDomain && "https://" + vercelDomain)

export const site = origin ? new URL(origin) : undefined
