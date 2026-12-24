import type { Metadata } from "next"
import { site } from "@/lib/site"

type PageMetadataInput = {
  title: string
  description: string
  path: string
  noindex?: boolean
}

export function createPageMetadata({ title, description, path, noindex = false }: PageMetadataInput): Metadata {
  const canonical = new URL(path, site).href

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, type: "website", url: canonical },
    twitter: { card: "summary_large_image", title, description },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
