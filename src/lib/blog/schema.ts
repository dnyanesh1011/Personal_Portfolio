import path from "node:path"

export type BlogFrontmatter = {
  title: string
  description: string
  slug: string
  publishedAt: string
  updatedAt?: string
  draft: boolean
  author: string
  category?: string
  tags?: string[]
  ogImage?: string
  canonical?: string
}

type BlogPostBase = Omit<BlogFrontmatter, "draft" | "ogImage" | "tags"> & {
  tags: string[]
  content: string
  sourcePath: string
  readingTime: number
}

export type BlogPost = BlogPostBase & (
  | { draft: true; ogImage?: string }
  | { draft: false; ogImage: string }
)

export function validateIsoDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(field + " must use YYYY-MM-DD")
  }
  const date = new Date(value + "T00:00:00Z")
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(field + " is not a valid calendar date")
  }
  return value
}

export function validateBlogFrontmatter(
  data: Record<string, unknown>,
  slugFromFilename: string,
  sourcePath: string,
): BlogPost {
  const title = requireTrimmedString(data.title, "title", sourcePath)
  const description = requireTrimmedString(data.description, "description", sourcePath)
  const slug = requireTrimmedString(data.slug, "slug", sourcePath)
  const draft = typeof data.draft === "boolean" ? data.draft : undefined

  if (draft === undefined) throw new Error(sourcePath + ": draft must be a boolean")
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(sourcePath + ": slug must be lowercase kebab-case")
  }
  if (slug !== slugFromFilename) {
    throw new Error(sourcePath + ": frontmatter slug must match the MDX filename")
  }

  let publishedAt: string | undefined
  let updatedAt: string | undefined
  if (!draft) {
    publishedAt = validateIsoDate(data.publishedAt, "publishedAt")
  } else if (data.publishedAt !== undefined) {
    publishedAt = validateIsoDate(data.publishedAt, "publishedAt")
  }

  if (data.updatedAt !== undefined) {
    updatedAt = validateIsoDate(data.updatedAt, "updatedAt")
  }
  if (publishedAt && updatedAt && updatedAt < publishedAt) {
    throw new Error(sourcePath + ": updatedAt must not precede publishedAt")
  }

  const authorValue = data.author === undefined ? undefined : requireTrimmedString(data.author, "author", sourcePath)
  if (!draft) {
    if (authorValue !== "Dnyanesh Fulsundar") {
      throw new Error(sourcePath + ": published article author must be Dnyanesh Fulsundar")
    }
  }

  const category = data.category === undefined
    ? undefined
    : requireTrimmedString(data.category, "category", sourcePath)
  const tags = data.tags === undefined
    ? []
    : validateTags(data.tags, sourcePath)
  const ogImage = data.ogImage === undefined
    ? undefined
    : requireSocialImage(data.ogImage, sourcePath)
  const canonical = data.canonical === undefined
    ? undefined
    : validateCanonical(data.canonical, slug, sourcePath)

  const post = {
    title,
    description,
    slug,
    publishedAt: publishedAt ?? "",
    ...(updatedAt ? { updatedAt } : {}),
    author: authorValue ?? "Dnyanesh Fulsundar",
    ...(category ? { category } : {}),
    tags,
    ...(canonical ? { canonical } : {}),
    content: "",
    sourcePath,
    readingTime: 1,
  }

  if (draft) return { ...post, draft: true, ...(ogImage ? { ogImage } : {}) }
  if (!ogImage) throw new Error(sourcePath + ": published article must include ogImage")
  return { ...post, draft: false, ogImage }
}

function requireTrimmedString(value: unknown, field: string, sourcePath: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(sourcePath + ": " + field + " must be a non-empty string")
  }
  return value.trim()
}

function validateTags(value: unknown, sourcePath: string) {
  if (!Array.isArray(value) || value.some(tag => typeof tag !== "string" || !tag.trim())) {
    throw new Error(sourcePath + ": tags must be an array of non-empty strings")
  }
  const tags = value.map(tag => tag.trim())
  if (new Set(tags).size !== tags.length) {
    throw new Error(sourcePath + ": tags must be unique")
  }
  return tags
}

function requireSocialImage(value: unknown, sourcePath: string) {
  if (typeof value !== "string" || !/^\/[^?#]+\.(jpg|jpeg|png)$/i.test(value)) {
    throw new Error(sourcePath + ": ogImage must be a root-relative image path")
  }
  const normalized = normalizePublicAssetPath(value)
  if (!normalized) {
    throw new Error(sourcePath + ": ogImage must be a safe public asset path")
  }
  return normalized
}

function normalizePublicAssetPath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[?#]/.test(value)) {
    return undefined
  }
  let decoded: string
  try {
    decoded = decodeURIComponent(value)
  } catch {
    return undefined
  }
  if (decoded.includes("\0") || decoded.includes("\\") || decoded.includes("//")) {
    return undefined
  }
  const segments = decoded.split("/")
  if (segments.some(segment => segment === "." || segment === ".." || segment === "" && segments.indexOf(segment) !== 0)) {
    return undefined
  }
  const normalized = path.posix.normalize(decoded)
  if (normalized !== decoded) return undefined
  return decoded
}

function validateCanonical(value: unknown, slug: string, sourcePath: string) {
  if (typeof value !== "string") {
    throw new Error(sourcePath + ": canonical must be a string")
  }
  const expected = "https://dnyaneshfulsundar.vercel.app/blogs/" + slug
  if (value !== expected) {
    throw new Error(sourcePath + ": canonical must be " + expected)
  }
  return value
}
