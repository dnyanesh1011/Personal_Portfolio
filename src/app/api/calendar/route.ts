export const dynamic = "force-dynamic"

type UpstreamFailureReason = "network" | "timeout" | "http" | "read" | "invalid_response"

class UpstreamUnavailableError extends Error {
  constructor(
    readonly reason: UpstreamFailureReason,
    readonly status?: number,
  ) {
    super(reason)
  }
}

function isCalendarDeployment() {
  return process.env.VERCEL === "1" &&
    (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") &&
    Boolean(process.env.VERCEL_DEPLOYMENT_ID?.trim())
}

function calendarResponse(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  })
}

function dailyContributionCount(markup: string, date: string) {
  const escapedDate = date.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const rect = markup.match(new RegExp(`<rect\\b(?=[^>]*\\bdata-date=["']${escapedDate}["'])[^>]*>`, "i"))?.[0]
  if (!rect) return undefined

  const direct = rect.match(/\bdata-count=["']([\d,]+)["']/i)?.[1]
    ?? rect.match(/\baria-label=["']([\d,]+) contributions?\b/i)?.[1]
  if (direct) return Number(direct.replaceAll(",", ""))

  const id = rect.match(/\bid=["']([^"']+)["']/i)?.[1]
  if (!id) return undefined
  const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const tooltip = markup.match(new RegExp(`<tool-tip\\b(?=[^>]*\\bfor=["']${escapedId}["'])[^>]*>([^<]*)</tool-tip>`, "i"))?.[1]
  const fromTooltip = tooltip?.match(/^\s*([\d,]+) contributions?\b/i)?.[1]
  return fromTooltip ? Number(fromTooltip.replaceAll(",", "")) : undefined
}

function parseCalendar(markup: string) {
  const total = markup.match(/([\d,]+)\s+contributions?\s+in the last year/i)?.[1]
  const days = Array.from(markup.matchAll(/<rect\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g), match => {
    const rect = match[0]
    const date = match[1]
    const level = rect.match(/\bdata-level="([0-4])"/)?.[1]
    return level === undefined ? null : { date, level: Number(level), contributions: dailyContributionCount(markup, date) }
  }).filter(day => day !== null).sort((a, b) => a.date.localeCompare(b.date))

  if (!total || days.length < 365 || days.length > 371 || days.some((day, i) =>
    i > 0 && Date.parse(day.date) - Date.parse(days[i - 1].date) !== 86400000)) return null

  return { total: Number(total.replaceAll(",", "")), days, source: "github" as const }
}

async function fetchCalendar() {
  let response: Response
  try {
    response = await fetch("https://github.com/users/dnyanesh1011/contributions", {
      headers: { "Accept-Language": "en-US" },
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    })
  } catch (error) {
    const reason = error instanceof Error &&
      (error.name === "AbortError" || error.name === "TimeoutError") ? "timeout" : "network"
    throw new UpstreamUnavailableError(reason)
  }

  if (!response.ok) throw new UpstreamUnavailableError("http", response.status)

  let markup: string
  try {
    markup = await response.text()
  } catch {
    throw new UpstreamUnavailableError("read")
  }

  const calendar = parseCalendar(markup)
  if (!calendar) throw new UpstreamUnavailableError("invalid_response")
  return calendar
}

export async function GET() {
  if (!isCalendarDeployment()) {
    return calendarResponse({ available: false, reason: "disabled" })
  }

  try {
    return calendarResponse(await fetchCalendar())
  } catch (error) {
    if (error instanceof UpstreamUnavailableError) {
      console.warn("GitHub calendar upstream unavailable", {
        reason: error.reason,
        ...(error.status === undefined ? {} : { status: error.status }),
      })
      return calendarResponse({ available: false, reason: "upstream_unavailable" })
    }

    console.error("GitHub calendar internal failure", error)
    return calendarResponse({ available: false, reason: "internal_error" }, 500)
  }
}
