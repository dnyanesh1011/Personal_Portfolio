import { NextRequest, NextResponse } from 'next/server'
import { trackVisit, getVisitorStats, isVerifiedProductionDeployment } from '@/lib/visitors'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const visitorIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function disabledResponse() {
  return NextResponse.json(
    { success: false, available: false, reason: 'disabled' },
    { status: 503 },
  )
}

export async function POST(request: NextRequest) {
  if (!isVerifiedProductionDeployment()) return disabledResponse()

  const body: unknown = await request.json().catch(() => ({}))
  const visitorId = typeof body === 'object' && body !== null && 'visitorId' in body
    ? (body as { visitorId?: unknown }).visitorId
    : undefined
  if (typeof visitorId !== 'string' || !visitorIdPattern.test(visitorId)) {
    return NextResponse.json({ success: false, error: 'A valid visitor ID is required' }, { status: 400 })
  }

  try {
    const data = await trackVisit(visitorId)
    return NextResponse.json({ success: true, uniqueVisitors: data.uniqueVisitors })
  } catch {
    return NextResponse.json({ success: false, error: 'Visitor count unavailable' }, { status: 503 })
  }
}

export async function GET() {
  if (!isVerifiedProductionDeployment()) return disabledResponse()

  try {
    const stats = await getVisitorStats()
    return NextResponse.json({ success: true, ...stats })
  } catch {
    return NextResponse.json({ success: false, error: 'Visitor count unavailable' }, { status: 503 })
  }
}
