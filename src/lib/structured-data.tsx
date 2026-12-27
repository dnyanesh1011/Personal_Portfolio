import type { ReactNode } from "react"
import type { BlogPost } from "@/lib/blog/schema"

export type JsonLdValue = Record<string, unknown> | JsonLdValue[]

export function createBlogPostingJsonLd(
  post: Extract<BlogPost, { draft: false }>,
  site: URL,
): JsonLdValue {
  const canonicalUrl = new URL("/blogs/" + post.slug, site).href
  const personId = new URL("/#person", site).href

  return {
    "@context": "https://schema.org",
    "@graph": [{
      "@type": "BlogPosting",
      "@id": canonicalUrl + "#blogposting",
      url: canonicalUrl,
      headline: post.title,
      description: post.description,
      author: { "@id": personId },
      publisher: { "@id": personId },
      datePublished: post.publishedAt,
      ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
      mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
      isPartOf: { "@id": new URL("/#website", site).href },
      inLanguage: "en",
      image: new URL(post.ogImage, site).href,
      ...(post.tags.length ? { keywords: post.tags } : {}),
    }],
  }
}

export function serializeJsonLd(value: JsonLdValue) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029")
}

export function JsonLd({ data }: { data: JsonLdValue }): ReactNode {
  return <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
  />
}
