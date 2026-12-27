import type { Metadata } from "next"
import { site } from "@/lib/site"

type PageMetadataInput = {
  title: string
  description: string
  path: string
  noindex?: boolean
  socialImage?: string | false
  openGraphType?: "website" | "article"
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  tags?: string[]
}

export function createPageMetadata({
  title,
  description,
  path,
  noindex = false,
  socialImage,
  openGraphType = "website",
  publishedTime,
  modifiedTime,
  authors,
  tags,
}: PageMetadataInput): Metadata {
  const canonical = new URL(path, site).href
  const defaultSocialImage = new URL("/opengraph-image.jpg", site).href
  const resolvedSocialImage = socialImage === false
    ? undefined
    : socialImage
      ? new URL(socialImage, site).href
      : noindex
        ? undefined
        : defaultSocialImage

  const openGraph = openGraphType === "article"
    ? {
        title,
        description,
        type: "article" as const,
        url: canonical,
        siteName: "Dnyanesh Fulsundar",
        locale: "en_US",
        ...(publishedTime ? { publishedTime } : {}),
        ...(modifiedTime ? { modifiedTime } : {}),
        ...(authors ? { authors } : {}),
        ...(tags ? { tags } : {}),
        ...(resolvedSocialImage ? {
          images: [{
            url: resolvedSocialImage,
            width: 1200,
            height: 630,
            alt: title,
          }],
        } : {}),
      }
    : {
        title,
        description,
        type: "website" as const,
        url: canonical,
        siteName: "Dnyanesh Fulsundar",
        locale: "en_US",
        ...(resolvedSocialImage ? {
          images: [{
            url: resolvedSocialImage,
            width: 1200,
            height: 630,
            alt: title,
          }],
        } : {}),
      }

  return {
    title,
    description,
    alternates: { canonical },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(resolvedSocialImage ? { images: [resolvedSocialImage] } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
