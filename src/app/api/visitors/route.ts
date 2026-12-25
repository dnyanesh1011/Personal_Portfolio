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

function unavailableReason(error: unknown) {
  if (error instanceof VisitorStorageConfigurationError) return 'configuration'
  if (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')) return 'timeout'
  if (error instanceof Error && error.name === 'UpstashError') return 'redis-rejected'
  if (error instanceof TypeError) return 'network'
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
