import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')

function loadNextConfig() {
  const file = 'next.config.ts'
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const moduleRecord = { exports: {} }
  vm.runInNewContext(output, {
    module: moduleRecord,
    exports: moduleRecord.exports,
    require,
    URL,
    process: { env: {} },
  }, { filename: file })
  return moduleRecord.exports.default
}

test('legacy redirect inventory is explicit, direct, and non-looping', async () => {
  const rules = await loadNextConfig().redirects()
  assert.deepEqual(JSON.parse(JSON.stringify(rules)), [
    { source: '/sponsors', destination: '/', permanent: false },
    { source: '/books', destination: '/movies', permanent: false },
    { source: '/favourites', destination: '/', permanent: false },
  ])

  const sources = new Set(rules.map(rule => rule.source))
  for (const rule of rules) {
    assert.equal(sources.has(rule.destination), false, `${rule.source} creates a redirect chain`)
    assert.notEqual(rule.source, rule.destination, `${rule.source} loops to itself`)
  }
})

test('blog route preserves only known external legacy IDs after published lookup', () => {
  const route = fs.readFileSync('src/app/blogs/[slug]/page.tsx', 'utf8')
  const postLookup = route.indexOf('getPublicPostBySlug(slug)')
  const legacyLookup = route.indexOf('getBlogById(slug)')
  const compileIndex = route.indexOf('compileMDX({')
  assert.match(route, /export const dynamicParams = true/)
  assert.match(route, /getPublishedPosts\(\)\.map\(post => post\.slug\)/)
  assert.match(route, /externalReferences\.map\(reference => reference\.id\)/)
  assert.ok(postLookup >= 0)
  assert.ok(legacyLookup > postLookup)
  assert.ok(compileIndex > legacyLookup)
  assert.match(route, /if \(getBlogById\(slug\)\) redirect\("\/"\)/)
  assert.match(route, /notFound\(\)/)

  const references = fs.readFileSync('src/data/blogs.ts', 'utf8')
  for (const id of ['first-principles', 'free-lancing', 'problem-solving', 'ssh-server-guide']) {
    assert.match(references, new RegExp("id: ['\"]" + id + "['\"]"))
    assert.match(references, /externalUrl:/)
  }
})

test('canonical generation uses one origin and excludes query variants', () => {
  const file = 'src/lib/page-metadata.ts'
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const moduleRecord = { exports: {} }
  const productionSite = new URL('https://dnyaneshfulsundar.vercel.app')
  vm.runInNewContext(output, {
    module: moduleRecord,
    exports: moduleRecord.exports,
    URL,
    require(name) {
      if (name === '@/lib/site') return { site: productionSite }
      throw new Error('Unexpected import: ' + name)
    },
  }, { filename: file })

  const metadata = moduleRecord.exports.createPageMetadata({
    title: 'Projects',
    description: 'Selected projects',
    path: '/projects',
  })
  const noindexMetadata = moduleRecord.exports.createPageMetadata({
    title: 'Movies',
    description: 'Personal catalogue',
    path: '/movies',
    noindex: true,
  })

  assert.equal(metadata.alternates.canonical, 'https://dnyaneshfulsundar.vercel.app/projects')
  assert.equal(new URL(metadata.alternates.canonical).search, '')
  assert.equal(noindexMetadata.alternates.canonical, 'https://dnyaneshfulsundar.vercel.app/movies')
  assert.deepEqual(JSON.parse(JSON.stringify(noindexMetadata.robots)), { index: false, follow: true })
})

test('sitemap uses exact canonical strings and only published blog routes', () => {
  const file = 'src/app/sitemap.ts'
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const moduleRecord = { exports: {} }
  const productionSite = new URL('https://dnyaneshfulsundar.vercel.app')
  const publishedPosts = [{ slug: 'published-note', publishedAt: '2026-12-01' }]
  vm.runInNewContext(output, {
    module: moduleRecord,
    exports: moduleRecord.exports,
    URL,
    require(name) {
      if (name === '@/data/work') return { work: [{ id: 'sample-project' }] }
      if (name === '@/lib/site') return { site: productionSite }
      if (name === '@/lib/blog/posts') return { getPublishedPosts: () => publishedPosts }
      throw new Error('Unexpected import: ' + name)
    },
  }, { filename: file })

  const urls = moduleRecord.exports.default().map(entry => entry.url)
  assert.deepEqual(JSON.parse(JSON.stringify(urls)), [
    productionSite.origin,
    productionSite.origin + '/projects',
    productionSite.origin + '/experience',
    productionSite.origin + '/contact',
    productionSite.origin + '/projects/sample-project',
    productionSite.origin + '/blogs',
    productionSite.origin + '/blogs/published-note',
  ])
  assert.equal(urls.includes(productionSite.origin + '/movies'), false)
})
