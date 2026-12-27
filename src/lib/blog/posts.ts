import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { validateBlogFrontmatter, type BlogPost } from "./schema"

const defaultContentDirectory = path.join(process.cwd(), "src", "content", "blogs")
const defaultPublicDirectory = path.join(process.cwd(), "public")

export function getAllPosts(
  contentDirectory = defaultContentDirectory,
  publicDirectory = defaultPublicDirectory,
): BlogPost[] {
  const resolvedContentDirectory = resolveApprovedDirectory(contentDirectory, "blog content")
  if (!resolvedContentDirectory) return []

  const resolvedPublicDirectory = resolveApprovedDirectory(publicDirectory, "public assets")
  if (!resolvedPublicDirectory) return []

  const files = fs.readdirSync(resolvedContentDirectory, { withFileTypes: true })
    .filter(entry => entry.name.endsWith(".mdx"))
    .sort((a, b) => a.name.localeCompare(b.name))

  const posts = files.map(entry => {
    if (entry.isSymbolicLink()) {
      throw new Error("Blog content symlinks are not allowed: " + entry.name)
    }
    if (!entry.isFile()) {
      throw new Error("Blog content .mdx entries must be regular files: " + entry.name)
    }

    const sourcePath = path.resolve(resolvedContentDirectory, entry.name)
    const relativeSourcePath = path.relative(resolvedContentDirectory, sourcePath)
    if (!relativeSourcePath || relativeSourcePath.startsWith("..") || path.isAbsolute(relativeSourcePath)) {
      throw new Error("Blog content path escapes the approved directory")
    }

    const lstat = fs.lstatSync(sourcePath)
    if (!lstat.isFile() || lstat.isSymbolicLink()) {
      throw new Error("Blog content entries must be regular, non-symlink files: " + entry.name)
    }
    const realSourcePath = fs.realpathSync(sourcePath)
    const sourceRelativeToRoot = path.relative(resolvedContentDirectory, realSourcePath)
    if (sourceRelativeToRoot.startsWith("..") || path.isAbsolute(sourceRelativeToRoot)) {
      throw new Error("Blog content symlink escapes the approved directory")
    }

    const fileContent = readVerifiedTextFile(sourcePath, resolvedContentDirectory, "Blog content")
    const parsed = matter(fileContent)
    const filenameSlug = entry.name.replace(/\.mdx$/, "")
    const post = validateBlogFrontmatter(parsed.data, filenameSlug, sourcePath)
    if (!post.draft) validateOgImage(post.ogImage, sourcePath, resolvedPublicDirectory)
    const wordCount = parsed.content.trim() ? parsed.content.trim().split(/\s+/).length : 0
    post.content = parsed.content
    post.readingTime = Math.max(1, Math.ceil(wordCount / 220))
    return post
  })

  const slugs = new Set<string>()
  const titles = new Set<string>()
  for (const post of posts) {
    if (slugs.has(post.slug)) throw new Error("Duplicate blog slug: " + post.slug)
    slugs.add(post.slug)
    if (!post.draft) {
      if (titles.has(post.title)) throw new Error("Duplicate published blog title: " + post.title)
      titles.add(post.title)
    }
  }

  return posts
}

export function getPublishedPosts(
  contentDirectory = defaultContentDirectory,
  publicDirectory = defaultPublicDirectory,
): BlogPost[] {
  return getAllPosts(contentDirectory, publicDirectory)
    .filter(post => !post.draft)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function getPostBySlug(
  slug: string,
  contentDirectory = defaultContentDirectory,
  publicDirectory = defaultPublicDirectory,
): BlogPost | undefined {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined
  return getAllPosts(contentDirectory, publicDirectory).find(post => post.slug === slug)
}

export function getPublicPostBySlug(
  slug: string,
  contentDirectory = defaultContentDirectory,
  publicDirectory = defaultPublicDirectory,
): BlogPost | undefined {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined
  const post = getPostBySlug(slug, contentDirectory, publicDirectory)
  return post && !post.draft ? post : undefined
}

function resolveApprovedDirectory(directory: string, label: string) {
  const resolved = path.resolve(directory)
  if (!fs.existsSync(resolved)) {
    if (label === "blog content") return undefined
    throw new Error("Approved " + label + " directory is missing")
  }
  const lstat = fs.lstatSync(resolved)
  if (lstat.isSymbolicLink()) {
    throw new Error("Approved " + label + " directory must not be a symlink")
  }
  if (!lstat.isDirectory()) {
    throw new Error("Approved " + label + " path must be a directory")
  }
  return fs.realpathSync(resolved)
}

function validateOgImage(ogImage: string, sourcePath: string, publicDirectory: string) {
  const relativeAssetPath = ogImage.replace(/^\/+/, "")
  const publicPath = path.resolve(publicDirectory, relativeAssetPath)
  const relativeToPublic = path.relative(publicDirectory, publicPath)
  if (relativeToPublic.startsWith("..") || path.isAbsolute(relativeToPublic)) {
    throw new Error(sourcePath + ": ogImage escapes the approved public directory")
  }
  if (!fs.existsSync(publicPath)) {
    throw new Error(sourcePath + ": ogImage file not found: " + ogImage)
  }
  const publicLstat = fs.lstatSync(publicPath)
  if (publicLstat.isSymbolicLink() || !publicLstat.isFile()) {
    throw new Error(sourcePath + ": ogImage must be a regular, non-symlink file")
  }
  const realPublicPath = fs.realpathSync(publicPath)
  const realRelativeToPublic = path.relative(publicDirectory, realPublicPath)
  if (realRelativeToPublic.startsWith("..") || path.isAbsolute(realRelativeToPublic)) {
    throw new Error(sourcePath + ": ogImage escapes the approved public directory")
  }

  const buffer = readVerifiedBuffer(publicPath, publicDirectory, "public social image")
  const dimensions = readImageDimensions(buffer)
  if (!dimensions) {
    throw new Error(sourcePath + ": ogImage must be a JPEG or PNG")
  }
  if (dimensions.width !== 1200 || dimensions.height !== 630) {
    throw new Error(sourcePath + ": ogImage must be exactly 1200 x 630")
  }
}

function readVerifiedTextFile(filePath: string, approvedDirectory: string, label: string) {
  return readVerifiedBuffer(filePath, approvedDirectory, label).toString("utf8")
}

function readVerifiedBuffer(filePath: string, approvedDirectory: string, label: string) {
  const nofollow = "O_NOFOLLOW" in fs.constants ? fs.constants.O_NOFOLLOW : 0
  let fd: number | undefined
  try {
    fd = fs.openSync(filePath, fs.constants.O_RDONLY | nofollow)
    const stat = fs.fstatSync(fd)
    if (!stat.isFile()) throw new Error(label + " must be a regular file")

    const realPath = fs.realpathSync(filePath)
    const relative = path.relative(approvedDirectory, realPath)
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new Error(label + " escapes the approved directory")
    }
    return fs.readFileSync(fd)
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("Unable to read " + label)
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }
}

function readImageDimensions(buffer: Buffer) {
  if (buffer.length >= 24 && buffer.toString("ascii", 1, 4) === "PNG") {
    return readPngDimensions(buffer)
  }
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xd8) return readJpegDimensions(buffer)
  return undefined
}

function readPngDimensions(buffer: Buffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature)) return undefined
  const ihdrLength = buffer.readUInt32BE(8)
  if (ihdrLength !== 13 || buffer.toString("ascii", 12, 16) !== "IHDR") return undefined
  const width = buffer.readUInt32BE(16)
  const height = buffer.readUInt32BE(20)
  if (width === 0 || height === 0) return undefined

  let offset = 33
  let hasImageData = false
  let hasEnd = false
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString("ascii", offset + 4, offset + 8)
    const end = offset + 12 + length
    if (end > buffer.length) return undefined
    const expectedCrc = buffer.readUInt32BE(end - 4)
    const actualCrc = crc32(buffer.subarray(offset + 4, end - 4))
    if (actualCrc !== expectedCrc) return undefined
    if (type === "IDAT") hasImageData = true
    if (type === "IEND") {
      if (length !== 0 || end !== buffer.length) return undefined
      hasEnd = true
      break
    }
    offset = end
  }
  if (!hasImageData || !hasEnd) return undefined
  return { width, height }
}

function crc32(buffer: Buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function readJpegDimensions(buffer: Buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return undefined
  let offset = 2
  let dimensions: { width: number; height: number } | undefined
  let foundStartOfScan = false
  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1
      continue
    }
    while (offset < buffer.length && buffer[offset] === 0xff) offset += 1
    if (offset >= buffer.length) break
    const marker = buffer[offset]
    offset += 1
    if (marker === 0xd9) break
    if (marker === 0x01 || marker >= 0xd0 && marker <= 0xd8) continue
    if (offset + 2 > buffer.length) return undefined
    const length = buffer.readUInt16BE(offset)
    if (length < 2 || offset + length > buffer.length) return undefined
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (length < 7 || offset + 9 > buffer.length) return undefined
      const height = buffer.readUInt16BE(offset + 3)
      const width = buffer.readUInt16BE(offset + 5)
      if (width === 0 || height === 0) return undefined
      dimensions = { width, height }
    }
    if (marker === 0xda) {
      foundStartOfScan = true
      break
    }
    offset += length
  }
  if (!dimensions || !foundStartOfScan) return undefined
  if (buffer.length < 2 || buffer[buffer.length - 2] !== 0xff || buffer[buffer.length - 1] !== 0xd9) return undefined
  return dimensions
}
