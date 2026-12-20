import snapshot from "@/data/github-calendar.json"

export const revalidate = 3600
export const dynamic = "force-static"

export async function GET() {
  try {
    const response = await fetch("https://github.com/users/dnyanesh1011/contributions", {
      headers: { "Accept-Language": "en-US" },
      signal: AbortSignal.timeout(4500),
      next: { revalidate },
    })
    if (!response.ok) throw Error("Calendar unavailable")
    const html = await response.text()
    const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/i)?.[1]
    const days = Array.from(html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g),
      ([, date, level]) => ({ date, level: Number(level) })).sort((a, b) => a.date.localeCompare(b.date))
    if (!total || days.length < 365 || days.length > 371 || days.some((day,i) =>
      i > 0 && Date.parse(day.date) - Date.parse(days[i-1].date) !== 86400000)) {
      throw Error("Unexpected calendar format")
    }
    return Response.json({ total: Number(total.replaceAll(",", "")), days, archived: false })
  } catch {
    return Response.json({ ...snapshot, archived: true })
  }
}
