import type { MetadataRoute } from "next"
import { work } from "@/data/work"
import { site } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site) return []
  const paths = ["/", "/projects", "/experience", "/contact", ...work.map(item => "/projects/" + item.id)]
  return paths.map(path => ({ url: new URL(path, site).href }))
}
