"use client"

import { useEffect, useRef, useState } from "react"

type CalendarData = {
  days: { date: string, level: number, contributions?: number }[]
  total: number
  source: "github"
}

const calendarEnabled = process.env.NEXT_PUBLIC_CALENDAR_ENABLED === "true"

function isCalendarData(value: unknown): value is CalendarData {
  if (typeof value !== "object" || value === null ||
    !("days" in value) || !("total" in value) || !("source" in value)) return false

  const { days, total, source } = value
  if (!Array.isArray(days) || days.length < 365 || days.length > 371 ||
    typeof total !== "number" || !Number.isSafeInteger(total) || total < 0 ||
    source !== "github") return false

  return days.every(day => typeof day === "object" && day !== null &&
    "date" in day && typeof day.date === "string" &&
    "level" in day && typeof day.level === "number" && Number.isInteger(day.level) &&
    day.level >= 0 && day.level <= 4 &&
    (!("contributions" in day) || day.contributions === undefined ||
      typeof day.contributions === "number" && Number.isSafeInteger(day.contributions) &&
      day.contributions >= 0))
}

function isUnavailableResponse(value: unknown) {
  return typeof value === "object" && value !== null &&
    "available" in value && value.available === false
}

export function Calendar() {
  const [data, setData] = useState<CalendarData | null | undefined>(calendarEnabled ? undefined : null)
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!calendarEnabled) return

    const controller = new AbortController()
    fetch("/api/calendar", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        const value: unknown = await response.json()
        if (!response.ok) throw new Error("Calendar unavailable")
        if (isUnavailableResponse(value)) {
          setData(null)
          return
        }
        if (!isCalendarData(value)) throw new Error("Invalid calendar response")
        setData(value)
      })
      .catch(() => { if (!controller.signal.aborted) setData(null) })
    return () => controller.abort()
  }, [])
  useEffect(() => {
    const node = rail.current
    if (!node || !data) return
    const observer = new ResizeObserver(() => { node.scrollLeft = node.scrollWidth })
    observer.observe(node)
    return () => observer.disconnect()
  }, [data])

  if (!data) return <div className="chart-placeholder" role="status">
    {data === null ? <a href="https://github.com/dnyanesh1011">Live GitHub activity unavailable · View profile ↗</a> : <div className="skeleton" aria-label="Loading contributions"/>}
  </div>
  const offset = new Date(data.days[0].date).getUTCDay()
  const last = data.days[data.days.length - 1].date
  const weeks = Math.ceil((data.days.length + offset) / 7)
  const label = data.total.toLocaleString("en-US") + " contributions in the year ending " + last
  return <div className="calendar-rail" tabIndex={0} role="region" ref={rail} aria-label={label}>
    <div className="calendar">
      <svg width={weeks * 14 - 3} height="116" role="img" aria-label={label}>
        {data.days.map(({ date, level, contributions }, i) => {
          const column = Math.floor((offset + i) / 7)
          const x = column * 14
          const y = 21 + (offset + i) % 7 * 14
          const count = contributions ?? (level === 0 ? 0 : undefined)
          const dayDescription = count === undefined
            ? `${date}: contribution activity level ${level} of 4; daily count unavailable`
            : `${count} ${count === 1 ? "contribution" : "contributions"} on ${date}`
          return <g key={date}>
            {date.endsWith("-01") && column < weeks - 2 && <text x={x} y={13}>{new Date(date).toLocaleString("en-US", { month: "short", timeZone: "UTC" })}</text>}
            <rect data-date={date} data-level={level} x={x} y={y} width="11" height="11" rx="2" aria-label={dayDescription}>
              <title>{dayDescription}</title>
            </rect>
          </g>
        })}
      </svg>
      <div><span>{data.total.toLocaleString("en-US")} contributions · GitHub · year ending {last}</span>
        <span>Less {[0, 1, 2, 3, 4].map(n => <i key={n} data-level={n} />)} More</span>
      </div>
    </div>
  </div>
}