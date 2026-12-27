import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import zlib from 'node:zlib'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')

function transpile(file) {
  const source = fs.readFileSync(file, 'utf8')
  return ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText
}

function loadPosts(contextOverrides = {}) {
  const postsFile = path.resolve('src/lib/blog/posts.ts')
  const schemaFile = path.resolve('src/lib/blog/schema.ts')
  const schemaModule = { exports: {} }
  const schemaContext = {
    module: schemaModule,
    exports: schemaModule.exports,
    require,
    process: { cwd: () => process.cwd() },
  }
  vm.runInNewContext(transpile(schemaFile), schemaContext, { filename: schemaFile })

  const postsModule = { exports: {} }
  const context = {
    module: postsModule,
    exports: postsModule.exports,
    require(name) {
      if (name === './schema') return schemaModule.exports
      if (name === 'gray-matter') return require('gray-matter')
      if (name === 'node:fs') return fs
      if (name === 'node:path') return path
      throw new Error('Unexpected posts import: ' + name)
    },
    Buffer,
    process: { cwd: () => process.cwd(), ...contextOverrides.process },
  }
  vm.runInNewContext(transpile(postsFile), context, { filename: postsFile })
  return postsModule.exports
}

function loadUrlUtilities() {
  const file = path.resolve('src/lib/blog/url.ts')
  const moduleRecord = { exports: {} }
  const context = {
    module: moduleRecord,
    exports: moduleRecord.exports,
    require,
    URL,
  }
  vm.runInNewContext(transpile(file), context, { filename: file })
  return moduleRecord.exports
}

function writeArticle(contentDirectory, name, data) {
  const ogImage = data.omitOgImage
    ? undefined
    : data.ogImage ?? (data.draft ? undefined : '/valid.png')
  if (ogImage === '/valid.png') {
    const publicDirectory = path.resolve(contentDirectory, '..', 'public')
    const imagePath = path.join(publicDirectory, 'valid.png')
    if (!fs.existsSync(imagePath)) fs.writeFileSync(imagePath, createValidPng(1200, 630))
  }
  const source = `---
title: ${JSON.stringify(data.title)}
description: ${JSON.stringify(data.description)}
slug: ${data.slug}
${data.publishedAt ? `publishedAt: "${data.publishedAt}"` : ''}
draft: ${data.draft}
author: ${JSON.stringify(data.author ?? 'Dnyanesh Fulsundar')}
${data.tags ? 'tags:\n' + data.tags.map(tag => `  - ${tag}`).join('\n') : ''}
${ogImage ? `ogImage: ${JSON.stringify(ogImage)}` : ''}
---

Article body.
`
  fs.writeFileSync(path.join(contentDirectory, name), source)
}

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii')
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])))
  return Buffer.concat([length, typeBuffer, data, crc])
}

function createValidPng(width, height) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const pixelRows = Buffer.alloc((width * 4 + 1) * height)
  const idat = zlib.deflateSync(pixelRows)
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

test('discovers regular MDX files and ignores non-MDX files', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-content-'))
  const contentDirectory = path.join(temporary, 'blogs')
  const publicDirectory = path.join(temporary, 'public')
  fs.mkdirSync(contentDirectory)
  fs.mkdirSync(publicDirectory)

  writeArticle(contentDirectory, 'published.mdx', {
    title: 'Published',
    description: 'Published article',
    slug: 'published',
    publishedAt: '2026-01-01',
    draft: false,
  })
  fs.writeFileSync(path.join(contentDirectory, 'notes.txt'), 'ignored')

  const posts = loadPosts()
  const published = posts.getPublishedPosts(contentDirectory, publicDirectory)
  assert.equal(published.length, 1)
  assert.equal(published[0].slug, 'published')
  fs.rmSync(temporary, { recursive: true, force: true })
})

test('rejects symlinked MDX files and symlinked directories', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-symlink-'))
  const contentDirectory = path.join(temporary, 'blogs')
  const publicDirectory = path.join(temporary, 'public')
  fs.mkdirSync(contentDirectory)
  fs.mkdirSync(publicDirectory)

  const outside = path.join(temporary, 'outside.mdx')
  fs.writeFileSync(outside, 'outside')
  fs.symlinkSync(outside, path.join(contentDirectory, 'linked.mdx'), 'file')

  const posts = loadPosts()
  assert.throws(
    () => posts.getAllPosts(contentDirectory, publicDirectory),
    /symlink/i,
  )

  fs.rmSync(path.join(contentDirectory, 'linked.mdx'), { force: true })
  const outsideDirectory = path.join(temporary, 'linked-directory')
  fs.mkdirSync(outsideDirectory)
  fs.writeFileSync(path.join(outsideDirectory, 'hidden.mdx'), 'outside')
  fs.symlinkSync(outsideDirectory, path.join(contentDirectory, 'linked.mdx'), 'dir')

  assert.throws(
    () => posts.getAllPosts(contentDirectory, publicDirectory),
    /symlink/i,
  )
  fs.rmSync(temporary, { recursive: true, force: true })
})

test('rejects a symlinked content root and symlinked inline image', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-root-'))
  const outsideContent = path.join(temporary, 'outside-content')
  const publicDirectory = path.join(temporary, 'public')
  fs.mkdirSync(outsideContent)
  fs.mkdirSync(publicDirectory)
  fs.writeFileSync(path.join(outsideContent, 'outside.mdx'), 'outside')

  const contentLink = path.join(temporary, 'blogs')
  fs.symlinkSync(outsideContent, contentLink, 'dir')
  const posts = loadPosts()
  assert.throws(
    () => posts.getAllPosts(contentLink, publicDirectory),
    /symlink/,
  )

  const outsideImage = path.join(temporary, 'outside.jpg')
  fs.copyFileSync(path.resolve('src/app/opengraph-image.jpg'), outsideImage)
  fs.symlinkSync(outsideImage, path.join(publicDirectory, 'inline.jpg'), 'file')
  const url = loadUrlUtilities()
  assert.equal(url.validateInlinePublicImage('/inline.jpg', publicDirectory), undefined)
  fs.rmSync(temporary, { recursive: true, force: true })
})

test('draft and unknown slugs are not publicly returned', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-draft-'))
  const contentDirectory = path.join(temporary, 'blogs')
  const publicDirectory = path.join(temporary, 'public')
  fs.mkdirSync(contentDirectory)
  fs.mkdirSync(publicDirectory)

  writeArticle(contentDirectory, 'draft.mdx', {
    title: 'Draft',
    description: 'Draft article',
    slug: 'draft',
    draft: true,
  })

  const posts = loadPosts()
  assert.equal(posts.getPublishedPosts(contentDirectory, publicDirectory).length, 0)
  assert.equal(posts.getPublicPostBySlug('draft', contentDirectory, publicDirectory), undefined)
  assert.equal(posts.getPublicPostBySlug('../outside', contentDirectory, publicDirectory), undefined)
  fs.rmSync(temporary, { recursive: true, force: true })
})

test('published slugs remain publicly available', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-public-'))
  const contentDirectory = path.join(temporary, 'blogs')
  const publicDirectory = path.join(temporary, 'public')
  fs.mkdirSync(contentDirectory)
  fs.mkdirSync(publicDirectory)

  writeArticle(contentDirectory, 'published.mdx', {
    title: 'Published',
    description: 'Published article',
    slug: 'published',
    publishedAt: '2026-01-01',
    draft: false,
  })

  const posts = loadPosts()
  assert.equal(posts.getPublicPostBySlug('published', contentDirectory, publicDirectory)?.slug, 'published')
  fs.rmSync(temporary, { recursive: true, force: true })
})

test('article route checks public lookup before MDX compilation', () => {
  const route = fs.readFileSync(path.resolve('src/app/blogs/[slug]/page.tsx'), 'utf8')
  const lookupIndex = route.indexOf('getPublicPostBySlug(slug)')
  const compileIndex = route.indexOf('compileMDX({')
  assert.ok(lookupIndex >= 0)
  assert.ok(compileIndex > lookupIndex)
  assert.match(route, /if \(!post\) \{\s+if \(getBlogById\(slug\)\) redirect\("\/"\)\s+notFound\(\)\s+\}/)
  assert.match(route, /export const dynamicParams = true/)
  assert.match(route, /if \(!post \|\| post\.draft\) return \{\}/)
  assert.match(route, /if \(post\.draft\) notFound\(\)/)
  assert.ok(route.indexOf("if (post.draft) notFound()") < route.indexOf("<JsonLd"))

  const archive = fs.readFileSync(path.resolve('src/app/blogs/page.tsx'), 'utf8')
  assert.match(archive, /noindex: true/)
  assert.match(archive, /externalArticles|externalArticles/)

  const sitemap = fs.readFileSync(path.resolve('src/app/sitemap.ts'), 'utf8')
  assert.match(sitemap, /getPublishedPosts/)
  assert.doesNotMatch(sitemap, /externalArticles/)
})

test('allows safe link protocols and rejects unsafe or malformed links', () => {
  const url = loadUrlUtilities()
  assert.equal(url.normalizeSafeLink('/docs/page?x=1#top').kind, 'internal')
  assert.equal(url.normalizeSafeLink('#section').kind, 'fragment')
  assert.equal(url.normalizeSafeLink('https://example.com/page?a=1#top').kind, 'https')
  assert.equal(url.normalizeSafeLink('http://example.com').kind, 'http')
  assert.equal(url.normalizeSafeLink('mailto:hello@example.com').kind, 'mailto')
  assert.equal(url.normalizeSafeLink('//evil.example/page').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('javascript:alert(1)').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('data:text/html,bad').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('vbscript:bad').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('https://').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/../outside').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('https://exa mple.com').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/%2e%2e/secret').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/%252e%252e/secret').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/%2fsecret').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/%5csecret').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/%252fsecret').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/%255csecret').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/bad%xx').kind, 'unsafe')
  assert.equal(url.normalizeSafeLink('/docs%20page').kind, 'internal')
  assert.equal(url.normalizeSafeLink('/docs/%E4%B8%AD').kind, 'internal')
})

test('MDX link and image props cannot override enforced policies', () => {
  const source = fs.readFileSync(path.resolve('src/components/blog/MdxComponents.tsx'), 'utf8')
  assert.match(source, /target: _target/)
  assert.match(source, /rel: _rel/)
  assert.match(source, /target="_blank"/)
  assert.match(source, /rel="noopener noreferrer"/)
  assert.match(source, /srcSet: _srcSet/)
  assert.doesNotMatch(source, /<img[^>]*\{\.\.\.props\}/)

  const url = loadUrlUtilities()
  assert.equal(url.normalizeSafePublicImage('/images/local.jpg'), '/images/local.jpg')
  assert.equal(url.normalizeSafePublicImage('//evil.example/image.jpg'), undefined)
  assert.equal(url.normalizeSafePublicImage('/images/../outside.jpg'), undefined)
  assert.equal(url.resolveImageAccessibility('Useful alt', false).alt, 'Useful alt')
  assert.throws(() => url.resolveImageAccessibility('', false), /non-empty alt/)
  assert.equal(url.resolveImageAccessibility('', true).alt, '')
})

test('validates social image formats and dimensions', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-images-'))
  const contentDirectory = path.join(temporary, 'blogs')
  const publicDirectory = path.join(temporary, 'public')
  fs.mkdirSync(contentDirectory)
  fs.mkdirSync(publicDirectory)

  const sourceJpeg = path.resolve('src/app/opengraph-image.jpg')
  fs.copyFileSync(sourceJpeg, path.join(publicDirectory, 'valid.jpg'))

  const png = createValidPng(1200, 630)
  fs.writeFileSync(path.join(publicDirectory, 'valid.png'), png)

  const badCrcPng = Buffer.from(png)
  badCrcPng.writeUInt32BE(0, badCrcPng.length - 4)
  fs.writeFileSync(path.join(publicDirectory, 'bad-crc.png'), badCrcPng)

  const wrongPng = createValidPng(100, 100)
  fs.writeFileSync(path.join(publicDirectory, 'wrong.png'), wrongPng)

  fs.writeFileSync(path.join(publicDirectory, 'bad.svg'), '<svg></svg>')

  const outsideImage = path.join(temporary, 'outside.jpg')
  fs.copyFileSync(sourceJpeg, outsideImage)
  fs.symlinkSync(outsideImage, path.join(publicDirectory, 'symlink.jpg'), 'file')
  fs.writeFileSync(path.join(publicDirectory, 'truncated.jpg'), fs.readFileSync(sourceJpeg).subarray(0, 32))
  fs.writeFileSync(path.join(publicDirectory, 'invalid.jpg'), Buffer.from([0xff, 0xd8, 0x00, 0x00, 0xff, 0xd9]))
  fs.writeFileSync(path.join(publicDirectory, 'truncated.png'), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))

  writeArticle(contentDirectory, 'jpeg.mdx', {
    title: 'JPEG',
    description: 'JPEG social image',
    slug: 'jpeg',
    publishedAt: '2026-01-01',
    draft: false,
    ogImage: '/valid.jpg',
  })
  writeArticle(contentDirectory, 'png.mdx', {
    title: 'PNG',
    description: 'PNG social image',
    slug: 'png',
    publishedAt: '2026-01-02',
    draft: false,
    ogImage: '/valid.png',
  })

  writeArticle(contentDirectory, 'missing-og-image.mdx', {
    title: 'Missing social image',
    description: 'Missing social image',
    slug: 'missing-og-image',
    publishedAt: '2026-01-03',
    draft: false,
    omitOgImage: true,
  })
  assert.throws(
    () => loadPosts().getPublishedPosts(contentDirectory, publicDirectory),
    /published article must include ogImage/,
  )
  fs.rmSync(path.join(contentDirectory, 'missing-og-image.mdx'))

  const posts = loadPosts()
  assert.equal(posts.getPublishedPosts(contentDirectory, publicDirectory).length, 2)

  writeArticle(contentDirectory, 'wrong.mdx', {
    title: 'Wrong',
    description: 'Wrong dimensions',
    slug: 'wrong',
    publishedAt: '2026-01-03',
    draft: false,
    ogImage: '/wrong.png',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /1200 x 630/,
  )

  fs.rmSync(path.join(contentDirectory, 'wrong.mdx'))
  writeArticle(contentDirectory, 'missing.mdx', {
    title: 'Missing',
    description: 'Missing image',
    slug: 'missing',
    publishedAt: '2026-01-04',
    draft: false,
    ogImage: '/missing.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /file not found/,
  )

  fs.rmSync(path.join(contentDirectory, 'missing.mdx'))
  writeArticle(contentDirectory, 'external.mdx', {
    title: 'External',
    description: 'External image',
    slug: 'external',
    publishedAt: '2026-01-05',
    draft: false,
    ogImage: 'https://example.com/image.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /ogImage/,
  )

  fs.rmSync(path.join(contentDirectory, 'external.mdx'))
  writeArticle(contentDirectory, 'symlink-image.mdx', {
    title: 'Symlink',
    description: 'Symlink image',
    slug: 'symlink-image',
    publishedAt: '2026-01-09',
    draft: false,
    ogImage: '/symlink.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /symlink/,
  )

  fs.rmSync(path.join(contentDirectory, 'symlink-image.mdx'))
  writeArticle(contentDirectory, 'truncated-jpeg.mdx', {
    title: 'Truncated JPEG',
    description: 'Truncated JPEG',
    slug: 'truncated-jpeg',
    publishedAt: '2026-01-10',
    draft: false,
    ogImage: '/truncated.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /JPEG|PNG|1200 x 630/,
  )

  fs.rmSync(path.join(contentDirectory, 'truncated-jpeg.mdx'))
  writeArticle(contentDirectory, 'invalid-jpeg.mdx', {
    title: 'Invalid JPEG',
    description: 'Invalid JPEG',
    slug: 'invalid-jpeg',
    publishedAt: '2026-01-12',
    draft: false,
    ogImage: '/invalid.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /JPEG|PNG/,
  )

  fs.rmSync(path.join(contentDirectory, 'invalid-jpeg.mdx'))
  writeArticle(contentDirectory, 'truncated-png.mdx', {
    title: 'Truncated PNG',
    description: 'Truncated PNG',
    slug: 'truncated-png',
    publishedAt: '2026-01-11',
    draft: false,
    ogImage: '/truncated.png',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /JPEG|PNG/,
  )

  fs.rmSync(path.join(contentDirectory, 'truncated-png.mdx'))
  writeArticle(contentDirectory, 'bad-crc-png.mdx', {
    title: 'Bad CRC PNG',
    description: 'Bad CRC PNG',
    slug: 'bad-crc-png',
    publishedAt: '2026-01-13',
    draft: false,
    ogImage: '/bad-crc.png',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /JPEG|PNG/,
  )

  fs.rmSync(path.join(contentDirectory, 'bad-crc-png.mdx'))
  writeArticle(contentDirectory, 'invalid-jpeg.mdx', {
    title: 'Invalid JPEG',
    description: 'Invalid JPEG',
    slug: 'invalid-jpeg',
    publishedAt: '2026-01-14',
    draft: false,
    ogImage: '/invalid.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /JPEG|PNG/,
  )

  fs.rmSync(path.join(contentDirectory, 'invalid-jpeg.mdx'))
  writeArticle(contentDirectory, 'svg.mdx', {
    title: 'SVG',
    description: 'SVG image',
    slug: 'svg',
    publishedAt: '2026-01-06',
    draft: false,
    ogImage: '/bad.svg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /ogImage/,
  )

  fs.rmSync(path.join(contentDirectory, 'svg.mdx'))
  writeArticle(contentDirectory, 'traversal.mdx', {
    title: 'Traversal',
    description: 'Traversal image',
    slug: 'traversal',
    publishedAt: '2026-01-07',
    draft: false,
    ogImage: '/../outside.jpg',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /ogImage/,
  )

  fs.rmSync(path.join(contentDirectory, 'traversal.mdx'))
  writeArticle(contentDirectory, 'webp.mdx', {
    title: 'WebP',
    description: 'WebP image',
    slug: 'webp',
    publishedAt: '2026-01-08',
    draft: false,
    ogImage: '/bad.webp',
  })
  assert.throws(
    () => posts.getPublishedPosts(contentDirectory, publicDirectory),
    /ogImage/,
  )

  fs.rmSync(temporary, { recursive: true, force: true })
})
