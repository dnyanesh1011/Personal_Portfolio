import type { MetadataRoute } from "next"
import { work } from "@/data/work"
import { site } from "@/lib/site"
import { getPublishedPosts } from "@/lib/blog/posts"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site) return []
  const canonicalSite = site
  const posts = getPublishedPosts()
  const paths = ["/", "/projects", "/experience", "/contact", ...work.map(item => "/projects/" + item.id)]
  if (posts.length > 0) paths.push("/blogs", ...posts.map(post => "/blogs/" + post.slug))
  return paths.map(path => {
    const post = posts.find(entry => "/blogs/" + entry.slug === path)
    return {
      // Next serializes the homepage canonical as the origin without a trailing slash.
      url: path === "/" ? canonicalSite.origin : new URL(path, canonicalSite).href,
      ...(post ? {
        lastModified: post.updatedAt ?? post.publishedAt,
      } : {}),
    }
  })
}
