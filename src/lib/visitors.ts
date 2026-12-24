import { Redis } from '@upstash/redis'

const UNIQUE_VISITORS_SET = 'visitors:unique'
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

  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  if (!url || !token) throw new Error('Visitor counter is not configured')

  redis = new Redis({ url, token })
  return redis
}

async function getStats(): Promise<VisitorData> {
  const uniqueCount = await getRedis().scard(UNIQUE_VISITORS_SET)
  return { uniqueVisitors: uniqueCount }
}

export async function trackVisit(visitorId: string): Promise<VisitorData> {
  await getRedis().sadd(UNIQUE_VISITORS_SET, visitorId)
  return getStats()
}

export async function getVisitorStats(): Promise<VisitorData> {
  return getStats()
}
