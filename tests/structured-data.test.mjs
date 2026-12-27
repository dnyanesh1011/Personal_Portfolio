import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')

function loadStructuredData() {
  const file = 'src/lib/structured-data.tsx'
  const source = fs.readFileSync(file, 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText
  const moduleRecord = { exports: {} }
  vm.runInNewContext(output, {
    module: moduleRecord,
    exports: moduleRecord.exports,
    require,
    URL,
  }, { filename: file })
  return moduleRecord.exports
}

test('JSON-LD serialization remains valid JSON and escapes script-breaking characters', () => {
  const { serializeJsonLd } = loadStructuredData()
  const input = {
    '@context': 'https://schema.org',
    '@type': 'Thing',
    name: '</script><script>alert("x")</script> & safe',
    lineSeparators: '\u2028\u2029',
  }
  const serialized = serializeJsonLd(input)

  assert.doesNotMatch(serialized, /<|>|&/)
  assert.deepEqual(JSON.parse(serialized), input)
})

test('structured data source uses one shared serializer and stable entity references', () => {
  const layout = fs.readFileSync('src/app/layout.tsx', 'utf8')
  const homepage = fs.readFileSync('src/app/page.tsx', 'utf8')
  const article = fs.readFileSync('src/app/blogs/[slug]/page.tsx', 'utf8')

  assert.equal((layout.match(/<JsonLd\b/g) ?? []).length, 0)
  assert.equal((homepage.match(/<JsonLd\b/g) ?? []).length, 1)
  assert.equal((article.match(/<JsonLd\b/g) ?? []).length, 1)
  assert.match(homepage, /"@type": "Person"[\s\S]*?"@type": "ProfilePage"/)
  assert.match(homepage, /"\/#person"/)
  assert.match(article, /createBlogPostingJsonLd\(post, site\)/)
  assert.match(article, /socialImage: post\.ogImage/)
  assert.match(article, /if \(!post \|\| post\.draft\) return \{\}/)
  assert.ok(article.indexOf("if (post.draft) notFound()") < article.indexOf("<JsonLd"))
  assert.match(article, /getPublicPostBySlug\(slug\)/)
  assert.match(article, /if \(!post\) \{\s+if \(getBlogById\(slug\)\) redirect\("\/"\)\s+notFound\(\)\s+\}/)
  assert.doesNotMatch(article, /JSON\.stringify\(jsonLd\)/)
})

test('published BlogPosting uses stable publisher, author, website, and social image references', () => {
  const { createBlogPostingJsonLd } = loadStructuredData()
  const site = new URL('https://dnyaneshfulsundar.vercel.app')
  const post = {
    slug: 'published-note',
    title: 'Published note',
    description: 'Test article metadata',
    publishedAt: '2026-12-20',
    draft: false,
    author: 'Dnyanesh Fulsundar',
    tags: ['testing'],
    ogImage: '/images/published-note.png',
  }
  const schema = createBlogPostingJsonLd(post, site)
  const graph = schema['@graph']

  assert.equal(graph.length, 1)
  const [posting] = graph
  assert.equal(posting['@type'], 'BlogPosting')
  assert.equal(posting['@id'], site.origin + '/blogs/published-note#blogposting')
  assert.equal(posting.author['@id'], site.origin + '/#person')
  assert.equal(posting.publisher['@id'], site.origin + '/#person')
  assert.equal(posting.isPartOf['@id'], site.origin + '/#website')
  assert.equal(posting.image, site.origin + '/images/published-note.png')
  assert.equal(graph.filter(entity => entity['@id'] === posting.publisher['@id']).length, 0)
  assert.equal(graph.filter(entity => entity['@id'] === posting.isPartOf['@id']).length, 0)
  assert.equal(graph.filter(entity => entity['@type'] === 'Person' || entity['@type'] === 'WebSite').length, 0)

  const source = fs.readFileSync('src/app/blogs/[slug]/page.tsx', 'utf8')
  assert.match(source, /socialImage: post\.ogImage/)
  const metadata = loadPageMetadata()({
    title: post.title,
    description: post.description,
    path: '/blogs/' + post.slug,
    socialImage: post.ogImage,
    openGraphType: 'article',
  })
  assert.equal(metadata.openGraph.images[0].url, posting.image)
  assert.equal(metadata.twitter.images[0], posting.image)
})

function loadPageMetadata() {
  const file = 'src/lib/page-metadata.ts'
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const moduleRecord = { exports: {} }
  const site = new URL('https://dnyaneshfulsundar.vercel.app')
  vm.runInNewContext(output, {
    module: moduleRecord,
    exports: moduleRecord.exports,
    URL,
    require(name) {
      if (name === '@/lib/site') return { site }
      throw new Error('Unexpected import: ' + name)
    },
  }, { filename: file })
  return moduleRecord.exports.createPageMetadata
}
