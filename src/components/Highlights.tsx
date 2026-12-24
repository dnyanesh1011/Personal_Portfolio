"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { ArrowUpRight, Pause, Play } from "lucide-react"
import { highlights } from "@/data/highlights"
import { hapticForPointer } from "@/lib/haptics"

export function Highlights() {
  const ref = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    const rail = ref.current
    if (!rail) return
    const width = highlights.length * 296 // 280px per card + 16px gap
    if (!rail.scrollLeft) rail.scrollLeft = width
    let frame = 0, timer = 0, left = 0, origin = 0
    let held = false, dragging = false, cooling = false, visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame && !paused && !reduced) frame = requestAnimationFrame(tick)
    })
    function tick() {
      frame = 0
      if (!visible || !rail) return
      if (!held && !cooling && !document.hidden && !rail.matches(":hover, :focus-within")) {
        rail.scrollLeft = wrappedPosition(rail.scrollLeft + .6)
      }
      frame = requestAnimationFrame(tick)
    }
    function wrappedPosition(position: number) {
      if (position >= width * 2) return position - width
      if (position < width) return position + width
      return position
    }
    function wrap() {
      if (!rail || held) return
      const current = rail.scrollLeft
      const next = wrappedPosition(current)
      if (next !== current) rail.scrollLeft = next
    }
    function down(e: PointerEvent) {
      held = true
      dragging = false
      left = rail!.scrollLeft
      origin = e.clientX
    }
    function drag(e: PointerEvent) {
      if (!held || e.pointerType === "touch") return
      const dx = e.clientX - origin
      if (Math.abs(dx) > 4) {
        dragging = true
        rail!.setPointerCapture(e.pointerId)
        rail!.scrollLeft = left - dx * 1.5
      }
    }
    function end() {
      if (!held) return
      held = false
      cooling = true
      clearTimeout(timer)
      timer = window.setTimeout(() => { cooling = false; wrap() }, 100)
    }
    function preventClick(e: MouseEvent) {
      if (dragging && e.detail) e.preventDefault()
    }
    observer.observe(rail)
    rail.addEventListener("pointerdown", down)
    rail.addEventListener("pointermove", drag)
    rail.addEventListener("scrollend", wrap)
    rail.addEventListener("click", preventClick, true)
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      rail.removeEventListener("pointerdown", down)
      rail.removeEventListener("pointermove", drag)
      rail.removeEventListener("scrollend", wrap)
      rail.removeEventListener("click", preventClick, true)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
    }
  }, [paused, reduced])
  return <section id="highlights">
    <h2>Highlights
      <button className="pause" aria-label={paused ? "Resume highlights" : "Pause highlights"} onClick={event => { hapticForPointer(event, "selection"); setPaused(!paused) }}>
        {paused ? <Play size={15}/> : <Pause size={15}/>}
      </button>
    </h2>
    <div className="rail" ref={ref}>
      {[0,1,2].map(copy => highlights.map(([title, description, href]) =>
        <a href={href} draggable={false} key={copy + title} tabIndex={copy === 1 ? 0 : -1} aria-hidden={copy !== 1}
          target={href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer">
          <strong>{title} <ArrowUpRight size={15}/></strong>
          <p>{description}</p>
        </a>))}
    </div>
  </section>
}
