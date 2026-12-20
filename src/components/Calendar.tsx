"use client"

import { useEffect, useRef, useState } from "react"

type CalendarData = {
  days: { date: string, level: number }[]
  total: number
  archived: boolean
}

export function Calendar() {
  const [data, setData] = useState<CalendarData | null>()
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/calendar", { signal: controller.signal })
      .then(r => r.json())
      .then(value => setData(value.days?.length ? value : null))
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
    {data === null ? <a href="https://github.com/dnyanesh1011">Calendar unavailable · View GitHub profile ↗</a> : <div className="skeleton" aria-label="Loading contributions"/>}
  </div>
  const offset = new Date(data.days[0].date).getUTCDay()
  const last = data.days[data.days.length - 1].date
  const weeks = Math.ceil((data.days.length + offset) / 7)
  const label = data.total.toLocaleString("en-US") + " contributions in the year ending " + last
  return <div className="calendar-rail" tabIndex={0} role="region" ref={rail} aria-label={label}>
    <div className="calendar">
      <svg width={weeks * 14 - 3} height="116" role="img" aria-label={label}>
        {data.days.map(({ date, level }, i) => {
          const column = Math.floor((offset + i) / 7)
          const x = column * 14
          const y = 21 + (offset + i) % 7 * 14
          return <g key={date}>
            {date.endsWith("-01") && column < weeks-2 && <text x={x} y={13}>{new Date(date).toLocaleString("en-US", { month: "short", timeZone: "UTC" })}</text>}
            <rect data-date={date} data-level={level} x={x} y={y} width="11" height="11" rx="2"/>
          </g>
        })}
      </svg>
      <div><span>{data.total.toLocaleString("en-US")} contributions · {data.archived ? "Snapshot" : "Year ending"} {last}</span>
        <span>Less {[0,1,2,3,4].map(n => <i key={n} data-level={n}/>)} More</span>
      </div>
    </div>
  </div>
}
