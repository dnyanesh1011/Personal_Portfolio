import fs from "node:fs"
import path from "node:path"

export type SafeLink =
  | { kind: "internal"; href: string }
  | { kind: "fragment"; href: string }
  | { kind: "https"; href: string }
  | { kind: "http"; href: string }
  | { kind: "mailto"; href: string }
  | { kind: "unsafe"; href: null }

export function normalizeSafeLink(value: unknown): SafeLink {
  if (typeof value !== "string") return { kind: "unsafe", href: null }
  const href = value.trim()
  if (!href || /[\u0000-\u001F\u007F]/.test(href) || href.includes("\\") || /%(?![0-9A-Fa-f]{2})/.test(href)) {
    return { kind: "unsafe", href: null }
  }
  if (/%(?:2f|5c)/i.test(href)) {
    return { kind: "unsafe", href: null }
  }
  if (hasRepeatedTraversalEncoding(href)) {
    return { kind: "unsafe", href: null }
  }

  if (href.startsWith("#")) {
    return href.length > 1
      ? { kind: "fragment", href }
      : { kind: "unsafe", href: null }
  }

  if (href.startsWith("/")) {
    if (href.startsWith("//")) return { kind: "unsafe", href: null }
    return { kind: "internal", href }
  }

  if (/^https:\/\//i.test(href)) {
    return validateAbsoluteWebUrl(href, "https")
  }
  if (/^http:\/\//i.test(href)) {
    return validateAbsoluteWebUrl(href, "http")
  }
  if (/^mailto:/i.test(href)) {
    try {
      const url = new URL(href)
      if (url.protocol === "mailto:" && url.pathname) return { kind: "mailto", href }
    } catch {
      return { kind: "unsafe", href: null }
    }
    return { kind: "unsafe", href: null }
  }

  return { kind: "unsafe", href: null }
}

function validateAbsoluteWebUrl(href: string, kind: "http" | "https"): SafeLink {
  try {
    const url = new URL(href)
    if (url.protocol !== kind + ":" || !url.hostname) {
      return { kind: "unsafe", href: null }
    }
    return { kind, href: url.href }
  } catch {
    return { kind: "unsafe", href: null }
  }
}

export function normalizeSafePublicImage(value: unknown) {
  if (typeof value !== "string") return undefined
  const href = value.trim()
  if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\") || /[?#]/.test(href)) {
    return undefined
  }
  if (!/\.(jpg|jpeg|png|webp)$/i.test(href)) return undefined
  if (hasRepeatedTraversalEncoding(href) || /%(?![0-9A-Fa-f]{2})/.test(href)) return undefined
  let decoded: string
  try {
    decoded = decodeURIComponent(href)
  } catch {
    return undefined
  }
  if (decoded.includes("\0") || decoded.includes("\\") || decoded.includes("//")) return undefined
  const segments = decoded.split("/")
  if (segments.includes(".") || segments.includes("..")) return undefined
  const normalized = pathPosixNormalize(decoded)
  return normalized === decoded ? decoded : undefined
}

function pathPosixNormalize(value: string) {
  const parts: string[] = []
  for (const segment of value.split("/")) {
    if (!segment || segment === ".") continue
    if (segment === "..") return "/.."
    parts.push(segment)
  }
  return "/" + parts.join("/")
}

export function validateInlinePublicImage(
  value: unknown,
  publicDirectory = path.resolve(process.cwd(), "public"),
) {
  const normalized = normalizeSafePublicImage(value)
  if (!normalized) return undefined

  const resolvedPublicDirectory = path.resolve(publicDirectory)
  if (!fs.existsSync(resolvedPublicDirectory)) return undefined
  const publicLstat = fs.lstatSync(resolvedPublicDirectory)
  if (publicLstat.isSymbolicLink() || !publicLstat.isDirectory()) return undefined
  const realPublicDirectory = fs.realpathSync(resolvedPublicDirectory)

  const publicPath = path.resolve(realPublicDirectory, normalized.replace(/^\/+/, ""))
  const relative = path.relative(realPublicDirectory, publicPath)
  if (relative.startsWith("..") || path.isAbsolute(relative)) return undefined
  if (!fs.existsSync(publicPath)) return undefined

  const lstat = fs.lstatSync(publicPath)
  if (lstat.isSymbolicLink() || !lstat.isFile()) return undefined
  const realPublicPath = fs.realpathSync(publicPath)
  const realRelative = path.relative(realPublicDirectory, realPublicPath)
  if (realRelative.startsWith("..") || path.isAbsolute(realRelative)) return undefined

  let fd: number | undefined
  try {
    const nofollow = "O_NOFOLLOW" in fs.constants ? fs.constants.O_NOFOLLOW : 0
    fd = fs.openSync(publicPath, fs.constants.O_RDONLY | nofollow)
    const stat = fs.fstatSync(fd)
    if (!stat.isFile()) return undefined
  } catch {
    return undefined
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }

  return normalized
}

export function resolveImageAccessibility(alt: unknown, decorative: unknown) {
  const isDecorative = decorative === true || decorative === "true"
  if (isDecorative) return { alt: "" }
  if (typeof alt !== "string" || !alt.trim()) {
    throw new Error("MDX article images require non-empty alt text unless decorative=true")
  }
  return { alt: alt.trim() }
}

function hasRepeatedTraversalEncoding(value: string) {
  let current = value
  for (let pass = 0; pass < 3; pass += 1) {
    let decoded: string
    try {
      decoded = decodeURIComponent(current)
    } catch {
      return true
    }
    if (/[\u0000-\u001F\u007F]/.test(decoded) || decoded.includes("\\")) {
      return true
    }
    if (/%(?:2e|2f|5c)/i.test(decoded)) {
      return true
    }
    if (decoded.split("/").some(segment => segment === "." || segment === "..")) {
      return true
    }
    if (decoded === current) break
    current = decoded
  }
  return false
}
