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

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  const vercelKvUrl = process.env.KV_REST_API_URL?.trim()
  const vercelKvToken = process.env.KV_REST_API_TOKEN?.trim()
  const credentials = upstashUrl && upstashToken
    ? { url: upstashUrl, token: upstashToken }
    : vercelKvUrl && vercelKvToken
      ? { url: vercelKvUrl, token: vercelKvToken }
      : undefined
  if (!credentials) throw new VisitorStorageConfigurationError()

  redis = new Redis({
    ...credentials,
    signal: () => AbortSignal.timeout(REDIS_REQUEST_TIMEOUT_MS),
    retry: { retries: 1, backoff: () => REDIS_RETRY_DELAY_MS },
  })
  return redis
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
