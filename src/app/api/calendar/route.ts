export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const USERNAME = "dnyanesh1011"
const SUCCESS_CACHE_SECONDS = 300
const FETCH_TIMEOUT_MS = 4_000

type ContributionDay = {
  date: string
  level: number
  contributions?: number
}

type CalendarData = {
  days: ContributionDay[]
  total: number
  source: "github"
}

type FailureReason = "network" | "timeout" | "http" | "read" | "invalid_response" | "stale_response"

class UpstreamUnavailableError extends Error {
  constructor(
    readonly reason: FailureReason,
    readonly status?: number,
  ) {
    super(reason)
  }
}

class CalendarUnavailableError extends Error {
  constructor(
    readonly githubReason: string,
    readonly fallbackReason: string,
  ) {
    super("all_sources_unavailable")
  }
}

let cachedCalendar: { data: CalendarData, expiresAt: number } | undefined
let calendarRequest: Promise<CalendarData> | undefined

function attribute(attributes: string, name: string) {
  const match = attributes.match(new RegExp(`(?:^|\\s)${name}=["']([^"']*)["']`, "i"))
  return match?.[1]
}

function textContent(markup: string) {
  return markup
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim()
}

function contributionCount(value: string) {
  const text = textContent(value)
  if (/^no contributions?\b/i.test(text)) return 0
  const match = text.match(/^([\d,]+)\s+contributions?\b/i)
  if (!match) return undefined
  const count = Number(match[1].replaceAll(",", ""))
  return Number.isSafeInteger(count) && count >= 0 ? count : undefined
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function validateDays(days: ContributionDay[]) {
  if (days.length < 365 || days.length > 371) return false
  if (days.some((day, index) => {
    if (!validDate(day.date) || !Number.isInteger(day.level) || day.level < 0 || day.level > 4) return true
    if (day.contributions !== undefined && (!Number.isSafeInteger(day.contributions) || day.contributions < 0)) return true
    if (index === 0) return false
    const previous = new Date(`${days[index - 1].date}T00:00:00.000Z`).getTime()
    const current = new Date(`${day.date}T00:00:00.000Z`).getTime()
    return current - previous !== 86_400_000
  })) return false

  return new Set(days.map(day => day.date)).size === days.length
}

function parseGitHubMarkup(markup: string): CalendarData | null {
  const totalText = textContent(markup)
  const totalMatch = totalText.match(/([\d,]+)\s+contributions?\s+in the last year/i)
  if (!totalMatch) return null
  const total = Number(totalMatch[1].replaceAll(",", ""))
  if (!Number.isSafeInteger(total) || total < 0) return null

  const tooltipById = new Map<string, string>()
  for (const match of markup.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)) {
    const id = attribute(match[1], "for")
    if (id) tooltipById.set(id, match[2])
  }

  const days: ContributionDay[] = []
  const cellPattern = /<(?:rect|td)\b[^>]*\bdata-date=["']\d{4}-\d{2}-\d{2}["'][^>]*>/gi
  for (const match of markup.matchAll(cellPattern)) {
    const tag = match[0]
    const date = attribute(tag, "data-date")
    const levelValue = attribute(tag, "data-level")
    if (!date || levelValue === undefined || !/^[0-4]$/.test(levelValue)) return null

    const directCount = attribute(tag, "data-count") ?? attribute(tag, "aria-label")
    const id = attribute(tag, "id")
    const tooltip = id ? tooltipById.get(id) : undefined
    const count = directCount === undefined ? (tooltip === undefined ? undefined : contributionCount(tooltip)) : contributionCount(directCount)
    days.push({ date, level: Number(levelValue), ...(count === undefined ? {} : { contributions: count }) })
  }

  days.sort((left, right) => left.date.localeCompare(right.date))
  if (!validateDays(days)) return null
  if (days.every(day => day.contributions !== undefined) &&
      days.reduce((sum, day) => sum + (day.contributions ?? 0), 0) !== total) return null

  return { days, total, source: "github" }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

async function fetchGitHubCalendar(): Promise<CalendarData> {
  let response: Response
  try {
    response = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { "Accept-Language": "en-US", "User-Agent": "PersonalPortfolioContributionGraph/1.0" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    })
  } catch (error) {
    const reason = error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")
      ? "timeout"
      : "network"
    throw new UpstreamUnavailableError(reason)
  }

  if (!response.ok) throw new UpstreamUnavailableError("http", response.status)

  let markup: string
  try {
    markup = await response.text()
  } catch {
    throw new UpstreamUnavailableError("read")
  }

  const calendar = parseGitHubMarkup(markup)
  if (!calendar) throw new UpstreamUnavailableError("invalid_response")
  return calendar
}

async function fetchVerifiedFallbackCalendar(): Promise<CalendarData> {
  let response: Response
  try {
    response = await fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`, {
      headers: { Accept: "application/json", "User-Agent": "PersonalPortfolioContributionGraph/1.0" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    })
  } catch (error) {
    const reason = error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")
      ? "timeout"
      : "network"
    throw new UpstreamUnavailableError(reason)
  }

  if (!response.ok) throw new UpstreamUnavailableError("http", response.status)
  const age = Number(response.headers.get("age"))
  if (Number.isFinite(age) && age > 7_200) throw new UpstreamUnavailableError("stale_response")

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new UpstreamUnavailableError("read")
  }

  if (!isRecord(payload) || !isRecord(payload.total) || !Array.isArray(payload.contributions)) {
    throw new UpstreamUnavailableError("invalid_response")
  }
  const total = payload.total.lastYear
  if (typeof total !== "number" || !Number.isSafeInteger(total) || total < 0) {
    throw new UpstreamUnavailableError("invalid_response")
  }

  const days: ContributionDay[] = []
  for (const value of payload.contributions) {
    if (!isRecord(value) || typeof value.date !== "string" ||
        typeof value.count !== "number" || !Number.isSafeInteger(value.count) || value.count < 0 ||
        typeof value.level !== "number" || !Number.isInteger(value.level) || value.level < 0 || value.level > 4) {
      throw new UpstreamUnavailableError("invalid_response")
    }
    days.push({ date: value.date, level: value.level, contributions: value.count })
  }

  days.sort((left, right) => left.date.localeCompare(right.date))
  if (!validateDays(days) || days.reduce((sum, day) => sum + (day.contributions ?? 0), 0) !== total) {
    throw new UpstreamUnavailableError("invalid_response")
  }

  return { days, total, source: "github" }
}

async function fetchCalendar(): Promise<CalendarData> {
  let githubReason = "internal_error"
  try {
    return await fetchGitHubCalendar()
  } catch (error) {
    githubReason = error instanceof UpstreamUnavailableError ? error.reason : "internal_error"
  }

  try {
    return await fetchVerifiedFallbackCalendar()
  } catch (error) {
    const fallbackReason = error instanceof UpstreamUnavailableError ? error.reason : "internal_error"
    throw new CalendarUnavailableError(githubReason, fallbackReason)
  }
}

async function getCalendar() {
  if (cachedCalendar && cachedCalendar.expiresAt > Date.now()) return cachedCalendar.data
  if (calendarRequest) return calendarRequest

  calendarRequest = fetchCalendar()
  try {
    const data = await calendarRequest
    cachedCalendar = { data, expiresAt: Date.now() + SUCCESS_CACHE_SECONDS * 1_000 }
    return data
  } finally {
    calendarRequest = undefined
  }
}

export async function GET() {
  try {
    return Response.json(await getCalendar(), {
      headers: { "Cache-Control": `public, max-age=0, s-maxage=${SUCCESS_CACHE_SECONDS}` },
    })
  } catch (error) {
    if (error instanceof CalendarUnavailableError) {
      console.warn("GitHub calendar sources unavailable", {
        github: error.githubReason,
        fallback: error.fallbackReason,
      })
      return Response.json({ available: false, reason: "upstream_unavailable" }, {
        status: 503,
        headers: { "Cache-Control": "no-store", "Retry-After": "30" },
      })
    }

    console.error("GitHub calendar internal failure", error)
    return Response.json({ available: false, reason: "internal_error" }, {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    })
  }
}
