import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const source = fs.readFileSync(path.resolve('src/lib/visitors.ts'), 'utf8')
const routeSource = fs.readFileSync(path.resolve('src/app/api/visitors/route.ts'), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const compiledRoute = ts.transpileModule(routeSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

const deploymentEnvironment = {
  NODE_ENV: 'production',
  VERCEL: '1',
  VERCEL_ENV: 'production',
  VERCEL_DEPLOYMENT_ID: 'unit-test-deployment',
}

function loadVisitors(overrides = {}) {
  const instances = []
  const members = new Set()

  class MockRedis {
    constructor(config) {
      instances.push(config)
    }

    createScript(script) {
      assert.match(script, /SADD/)
      assert.match(script, /SCARD/)
      return {
        eval: async (_keys, [visitorId]) => {
          members.add(visitorId)
          return members.size
        },
      }
    }

    async scard() {
      return members.size
    }
  }

  const moduleRecord = { exports: {} }
  const env = { ...deploymentEnvironment, ...overrides }
  const context = {
    module: moduleRecord,
    exports: moduleRecord.exports,
    process: { env },
    AbortSignal,
    require(name) {
      if (name === '@upstash/redis') return { Redis: MockRedis }
      throw new Error('Unexpected mocked import')
    },
  }

  vm.runInNewContext(compiled, context, { filename: 'visitors.js' })
  return { api: moduleRecord.exports, instances, members }
}

function loadRoute(visitorApi) {
  const moduleRecord = { exports: {} }
  const context = {
    module: moduleRecord,
    exports: moduleRecord.exports,
    require(name) {
      if (name === 'next/server') {
        return {
          NextRequest: class {},
          NextResponse: {
            json: (body, init = {}) => ({
              body,
              status: init.status ?? 200,
              headers: init.headers ?? {},
            }),
          },
        }
      }
      if (name === '@/lib/visitors') return visitorApi
      throw new Error('Unexpected mocked import')
    },
  }

  vm.runInNewContext(compiledRoute, context, { filename: 'visitors-route.js' })
  return moduleRecord.exports
}

async function assertSelectedPair(overrides, expected) {
  const visitors = loadVisitors(overrides)
  const result = await visitors.api.trackVisit('f47ac10b-58cc-4372-a567-0e02b2c3d479')

  assert.equal(visitors.instances[0].url, expected.url)
  assert.equal(visitors.instances[0].token, expected.token)
  assert.equal(typeof visitors.instances[0].signal, 'function')
  assert.equal(visitors.instances[0].retry.retries, 1)
  assert.equal(result.uniqueVisitors, 1)
}

test('uses the complete STORAGE-prefixed pair when it is the only configured pair', async () => {
  await assertSelectedPair({
    STORAGE_KV_REST_API_URL: 'https://storage.example.invalid',
    STORAGE_KV_REST_API_TOKEN: 'fake-storage-token',
  }, {
    url: 'https://storage.example.invalid',
    token: 'fake-storage-token',
  })
})

test('prefers the complete portfolio-specific pair when configured', async () => {
  await assertSelectedPair({
    PORTFOLIO_KV_REST_API_URL: 'https://portfolio.example.invalid',
    PORTFOLIO_KV_REST_API_TOKEN: 'fake-portfolio-token',
  }, {
    url: 'https://portfolio.example.invalid',
    token: 'fake-portfolio-token',
  })
})

test('keeps the complete standard KV pair compatible', async () => {
  await assertSelectedPair({
    KV_REST_API_URL: 'https://kv.example.invalid',
    KV_REST_API_TOKEN: 'fake-kv-token',
  }, {
    url: 'https://kv.example.invalid',
    token: 'fake-kv-token',
  })
})

test('keeps the complete Upstash pair compatible', async () => {
  await assertSelectedPair({
    UPSTASH_REDIS_REST_URL: 'https://upstash.example.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'fake-upstash-token',
  }, {
    url: 'https://upstash.example.invalid',
    token: 'fake-upstash-token',
  })
})

test('prefers the portfolio pair and preserves the existing fallback order', () => {
  const visitors = loadVisitors({
    PORTFOLIO_KV_REST_API_URL: 'https://portfolio.example.invalid',
    PORTFOLIO_KV_REST_API_TOKEN: 'fake-portfolio-token',
    UPSTASH_REDIS_REST_URL: 'https://upstash.example.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'fake-upstash-token',
    KV_REST_API_URL: 'https://kv.example.invalid',
    KV_REST_API_TOKEN: 'fake-kv-token',
    STORAGE_KV_REST_API_URL: 'https://storage.example.invalid',
    STORAGE_KV_REST_API_TOKEN: 'fake-storage-token',
  })

  const credentials = visitors.api.resolveRedisCredentials()
  assert.equal(credentials.url, 'https://portfolio.example.invalid')
  assert.equal(credentials.token, 'fake-portfolio-token')

  const existingFallback = loadVisitors({
    UPSTASH_REDIS_REST_URL: 'https://upstash.example.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'fake-upstash-token',
    KV_REST_API_URL: 'https://kv.example.invalid',
    KV_REST_API_TOKEN: 'fake-kv-token',
    STORAGE_KV_REST_API_URL: 'https://storage.example.invalid',
    STORAGE_KV_REST_API_TOKEN: 'fake-storage-token',
  })
  const existingFallbackCredentials = existingFallback.api.resolveRedisCredentials()
  assert.equal(existingFallbackCredentials.url, 'https://upstash.example.invalid')
  assert.equal(existingFallbackCredentials.token, 'fake-upstash-token')

  const fallback = loadVisitors({
    PORTFOLIO_KV_REST_API_URL: 'https://portfolio.example.invalid',
    STORAGE_KV_REST_API_URL: 'https://storage.example.invalid',
    STORAGE_KV_REST_API_TOKEN: 'fake-storage-token',
  })
  const fallbackCredentials = fallback.api.resolveRedisCredentials()
  assert.equal(fallbackCredentials.url, 'https://storage.example.invalid')
  assert.equal(fallbackCredentials.token, 'fake-storage-token')
})

test('rejects incomplete pairs instead of borrowing a token from another prefix', async () => {
  const incompletePairs = [
    { PORTFOLIO_KV_REST_API_URL: 'https://portfolio.example.invalid' },
    { PORTFOLIO_KV_REST_API_TOKEN: 'fake-portfolio-token' },
    { STORAGE_KV_REST_API_URL: 'https://storage.example.invalid' },
    { STORAGE_KV_REST_API_TOKEN: 'fake-storage-token' },
    { KV_REST_API_URL: 'https://kv.example.invalid' },
    { UPSTASH_REDIS_REST_TOKEN: 'fake-upstash-token' },
    { STORAGE_KV_REST_API_URL: '   ', STORAGE_KV_REST_API_TOKEN: 'fake-storage-token' },
  ]

  for (const overrides of incompletePairs) {
    const visitors = loadVisitors(overrides)
    await assert.rejects(
      visitors.api.trackVisit('f47ac10b-58cc-4372-a567-0e02b2c3d479'),
      error => error.name === 'VisitorStorageConfigurationError',
    )
    assert.equal(visitors.instances.length, 0)
  }

  const mixedPrefixes = loadVisitors({
    PORTFOLIO_KV_REST_API_URL: 'https://portfolio.example.invalid',
    STORAGE_KV_REST_API_TOKEN: 'fake-storage-token',
  })
  await assert.rejects(
    mixedPrefixes.api.getVisitorStats(),
    error => error.name === 'VisitorStorageConfigurationError',
  )
  assert.equal(mixedPrefixes.instances.length, 0)
})

test('uses the existing safe configuration error when no complete pair exists', () => {
  const visitors = loadVisitors()
  assert.throws(
    () => visitors.api.resolveRedisCredentials(),
    error => error.name === 'VisitorStorageConfigurationError' &&
      error.message === 'Visitor counter is not configured',
  )
})

test('duplicate visitor IDs stay idempotent with the selected Redis pair', async () => {
  const visitors = loadVisitors({
    STORAGE_KV_REST_API_URL: 'https://storage.example.invalid',
    STORAGE_KV_REST_API_TOKEN: 'fake-storage-token',
  })
  const visitorId = 'f47ac10b-58cc-4372-a567-0e02b2c3d479'

  assert.equal((await visitors.api.trackVisit(visitorId)).uniqueVisitors, 1)
  assert.equal((await visitors.api.trackVisit(visitorId)).uniqueVisitors, 1)
  assert.equal(visitors.instances.length, 1)
  assert.equal(visitors.members.size, 1)
})

test('maps DNS failures to a safe API category without exposing error details', async () => {
  const visitors = loadVisitors()
  const networkError = vm.runInNewContext(
    'Object.assign(new TypeError("private network detail"), { cause: { code: "ENOTFOUND", detail: "private host" } })',
  )
  const route = loadRoute({
    VisitorStorageConfigurationError: visitors.api.VisitorStorageConfigurationError,
    isVerifiedProductionDeployment: () => true,
    getVisitorStats: async () => { throw networkError },
    trackVisit: async () => ({ uniqueVisitors: 0 }),
  })

  const response = await route.GET()
  assert.equal(response.status, 503)
  assert.equal(response.body.reason, 'dns')
  assert.equal(response.headers['Cache-Control'], 'private, no-store, max-age=0')
  assert.equal(JSON.stringify(response.body).includes('private'), false)
})
