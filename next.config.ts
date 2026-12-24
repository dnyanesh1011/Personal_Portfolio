import type { NextConfig } from "next";

const hasVercelDeploymentIdentity = process.env.VERCEL === "1" &&
  Boolean(process.env.VERCEL_DEPLOYMENT_ID?.trim());
const isProductionDeployment = hasVercelDeploymentIdentity &&
  process.env.NODE_ENV === "production" &&
  process.env.VERCEL_ENV === "production";
const isCalendarDeployment = hasVercelDeploymentIdentity &&
  (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview");

const config: NextConfig = {
  devIndicators: false,
  env: {
    NEXT_PUBLIC_VISITOR_TRACKING_ENABLED: String(isProductionDeployment),
    NEXT_PUBLIC_CALENDAR_ENABLED: String(isCalendarDeployment),
  },
  async redirects() {
    return [
      { source: "/blogs/:path+", destination: "/", permanent: false },
      { source: "/sponsors", destination: "/", permanent: false },
      { source: "/books", destination: "/movies", permanent: false },
      { source: "/favourites", destination: "/", permanent: false },
    ]
  },
}
export default config
