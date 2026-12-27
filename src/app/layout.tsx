import type { Metadata } from "next"
import localFont from "next/font/local"
import { ThemeProvider } from "@/components/theme-provider"
import { site } from "@/lib/site"
import "./globals.css"
import "./portfolio.css"
import "./entrance.css"
import "./identity.css"
import "./artwork.css"
import "./stack.css"
import "./routes.css"
import "./collections.css"
import "./page-background.css"
import { Header } from "@/components/Header"
import { GlobalAntigravityBackground } from "@/components/GlobalAntigravityBackground"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

const inter = localFont({ src: "../fonts/inter.woff2", weight: "100 900" })
const serif = localFont({ src: "../fonts/instrument.woff2", variable: "--display" })
const title = "Dnyanesh Fulsundar | Software Engineer"
const description = "Dnyanesh Fulsundar is a software engineer building mobile, desktop, and web projects, including Finote’s transaction handling and TDrive’s Android backup engine."
const socialImage = new URL("/opengraph-image.jpg", site).href
export const metadata: Metadata = {
  metadataBase: site,
  title, description,
  verification: { google: "JbIHpwjQzVMpewT8sYTDUaRXOzdyUdexe1HMiJQVjgQ" },
  openGraph: {
    title,
    description,
    type: "website",
    url: site?.href,
    siteName: "Dnyanesh Fulsundar",
    locale: "en_US",
    images: [{
      url: socialImage,
      width: 1200,
      height: 630,
      alt: "Dnyanesh Fulsundar | Software Engineer",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [socialImage],
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <body className={inter.className + " " + serif.variable}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <GlobalAntigravityBackground />
        <div className="site-content">
          <a href="#main" className="skip">Skip to content</a>
          <Header/>
          {children}
        </div>
      </ThemeProvider>
      <Analytics />
      <SpeedInsights />
    </body>
  </html>
}
