import { Redis } from '@upstash/redis'

const UNIQUE_VISITORS_SET = 'visitors:unique'
const REDIS_REQUEST_TIMEOUT_MS = 2_000
const REDIS_RETRY_DELAY_MS = 100
const TRACK_VISITOR_SCRIPT = `
redis.call('SADD', KEYS[1], ARGV[1])
return redis.call('SCARD', KEYS[1])
`
let redis: Redis | undefined

type VisitorRuntimeEnvironment = {
  NODE_ENV?: string
  VERCEL?: string
  VERCEL_ENV?: string
  VERCEL_DEPLOYMENT_ID?: string
}

type RedisEnvironment = Record<string, string | undefined>
type RedisCredentials = { url: string; token: string }

export interface VisitorData {
  uniqueVisitors: number
}

export class VisitorStorageConfigurationError extends Error {
  constructor() {
    super('Visitor counter is not configured')
    this.name = 'VisitorStorageConfigurationError'
  }
}

export function isVerifiedProductionDeployment(
  env: VisitorRuntimeEnvironment = process.env,
) {
  return env.NODE_ENV === 'production' &&
    env.VERCEL === '1' &&
    env.VERCEL_ENV === 'production' &&
    Boolean(env.VERCEL_DEPLOYMENT_ID?.trim())
}

function getRedis() {
  if (!isVerifiedProductionDeployment()) {
    throw new Error('Visitor counter is unavailable outside the production deployment')
  }

  if (redis) return redis

  const credentials = resolveRedisCredentials()

  redis = new Redis({
    ...credentials,
    signal: () => AbortSignal.timeout(REDIS_REQUEST_TIMEOUT_MS),
    retry: { retries: 1, backoff: () => REDIS_RETRY_DELAY_MS },
  })
  return redis
}

export function resolveRedisCredentials(env: RedisEnvironment = process.env): RedisCredentials {
  const pair = (urlKey: string, tokenKey: string): RedisCredentials | undefined => {
    const url = env[urlKey]?.trim()
    const token = env[tokenKey]?.trim()
    return url && token ? { url, token } : undefined
  }

  // Prefer the portfolio-specific Vercel integration, then preserve the old fallback order:
  // PORTFOLIO_KV_REST_API_* > UPSTASH_REDIS_REST_* > KV_REST_API_* > STORAGE_KV_REST_API_*.
  const credentials = pair('PORTFOLIO_KV_REST_API_URL', 'PORTFOLIO_KV_REST_API_TOKEN')
    ?? pair('UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN')
    ?? pair('KV_REST_API_URL', 'KV_REST_API_TOKEN')
    ?? pair('STORAGE_KV_REST_API_URL', 'STORAGE_KV_REST_API_TOKEN')

  if (!credentials) throw new VisitorStorageConfigurationError()
  return credentials
}

function visitorData(uniqueVisitors: number): VisitorData {
  if (!Number.isSafeInteger(uniqueVisitors) || uniqueVisitors < 0) {
    throw new Error('Visitor counter returned an invalid count')
  }
  return { uniqueVisitors }
}

async function getStats(): Promise<VisitorData> {
  const uniqueCount = await getRedis().scard(UNIQUE_VISITORS_SET)
  return visitorData(uniqueCount)
}

export async function trackVisit(visitorId: string): Promise<VisitorData> {
  const uniqueCount = await getRedis()
    .createScript<number>(TRACK_VISITOR_SCRIPT)
    .eval([UNIQUE_VISITORS_SET], [visitorId])
  return visitorData(uniqueCount)
}

export async function getVisitorStats(): Promise<VisitorData> {
  return getStats()
}
