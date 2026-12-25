import { NextRequest, NextResponse } from 'next/server'
import {
  trackVisit,
  getVisitorStats,
  isVerifiedProductionDeployment,
  VisitorStorageConfigurationError,
} from '@/lib/visitors'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const runtime = 'nodejs'

const noStoreHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }
const statsCacheHeaders = { 'Cache-Control': 'private, max-age=15, must-revalidate' }

const visitorIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function errorName(error: unknown) {
  return error && typeof error === 'object' && 'name' in error && typeof error.name === 'string'
    ? error.name
    : undefined
}

function unavailableReason(error: unknown) {
  if (error instanceof VisitorStorageConfigurationError) return 'configuration'
  const name = errorName(error)
  if (name === 'AbortError' || name === 'TimeoutError') return 'timeout'
  if (name === 'UpstashError') return 'redis-rejected'
  if (name === 'TypeError') {
    const cause = (error as TypeError & { cause?: unknown }).cause
    const code = cause && typeof cause === 'object' && 'code' in cause && typeof cause.code === 'string'
      ? cause.code
      : undefined
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return 'dns'
    if (code === 'ECONNREFUSED') return 'connection-refused'
    if (code === 'ECONNRESET') return 'connection-reset'
    if (code === 'ETIMEDOUT') return 'timeout'
    if (code?.startsWith('CERT_') || code?.startsWith('ERR_TLS')) return 'tls'
    if (code === 'ERR_INVALID_URL') return 'invalid-url'
    return 'network'
  }
  return 'unavailable'
}

function storageFailureResponse(error: unknown) {
  return NextResponse.json(
    { success: false, error: 'Visitor count unavailable', reason: unavailableReason(error) },
    { status: 503, headers: noStoreHeaders },
  )
}

function disabledResponse() {
  return NextResponse.json(
    { success: false, available: false, reason: 'disabled' },
    { status: 503, headers: noStoreHeaders },
  )
}

export async function POST(request: NextRequest) {
  if (!isVerifiedProductionDeployment()) return disabledResponse()

  const body: unknown = await request.json().catch(() => ({}))
  const visitorId = typeof body === 'object' && body !== null && 'visitorId' in body
    ? (body as { visitorId?: unknown }).visitorId
    : undefined
  if (typeof visitorId !== 'string' || !visitorIdPattern.test(visitorId)) {
    return NextResponse.json(
      { success: false, error: 'A valid visitor ID is required' },
      { status: 400, headers: noStoreHeaders },
    )
  }

  try {
    const data = await trackVisit(visitorId)
    return NextResponse.json({ success: true, uniqueVisitors: data.uniqueVisitors }, { headers: noStoreHeaders })
  } catch (error) {
    return storageFailureResponse(error)
  }
}

export async function GET() {
  if (!isVerifiedProductionDeployment()) return disabledResponse()

  try {
    const stats = await getVisitorStats()
    return NextResponse.json({ success: true, ...stats }, { headers: statsCacheHeaders })
  } catch (error) {
    return storageFailureResponse(error)
  }
}
