"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Eye } from "lucide-react"
import { tone } from "@/lib/tones"
import { hapticForPointer } from "@/lib/haptics"
import { getOrCreateVisitorId } from "@/lib/visitor-id"

const roles = ["Software Engineer", "Mobile Developer", "Full-stack Developer", "Web Developer"]
const visitorRequestTimeoutMs = 10_000
const visitorRetryDelayMs = 250

type VisitorResponse = {
  success?: unknown
  uniqueVisitors?: unknown
}

async function recordVisit(visitorId: string, signal: AbortSignal) {
  let lastError: unknown

  for (let attempt = 0; attempt < 2; attempt += 1) {
    let retryable = true
    try {
      const response = await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId }),
        signal,
        cache: "no-store",
      })
      const data = await response.json().catch(() => null) as VisitorResponse | null

      if (response.ok && data?.success === true && typeof data.uniqueVisitors === "number" &&
          Number.isSafeInteger(data.uniqueVisitors) && data.uniqueVisitors >= 0) {
        return data.uniqueVisitors
      }

      retryable = response.status === 429 || response.status >= 500
      throw new Error("Visitor count unavailable")
    } catch (error) {
      if (signal.aborted) throw error
      lastError = error
      if (!retryable || attempt === 1) throw error
    }

    await new Promise(resolve => setTimeout(resolve, visitorRetryDelayMs))
  }

  throw lastError instanceof Error ? lastError : new Error("Visitor count unavailable")
}

function Designation() {
  const [index, setIndex] = useState(0)
  const prefersReducedMotion = useReducedMotion()
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  const reduce = hydrated && prefersReducedMotion
  useEffect(() => {
    if (reduce) return
    const timer = setInterval(() => {
      if (!document.hidden) setIndex(i => (i + 1) % roles.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [reduce])
  return <div className="role">
    <span className="sr-only">{roles[0]}</span>
    <AnimatePresence>
      <motion.span key={index} aria-hidden="true" className="word"
        initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }} transition={{ duration: reduce ? 0 : .4 }}>
        {Array.from(roles[index], (letter, i) => <motion.span key={i}
          initial={reduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: reduce ? 0 : .3, delay: reduce ? 0 : i * .03, ease: "easeOut" }}>
          {letter === " " ? "\u00a0" : letter}
        </motion.span>)}
      </motion.span>
    </AnimatePresence>
  </div>
}

function Visitors() {
  const [count, setCount] = useState<number | null>()
  const reduce = useReducedMotion()
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_VISITOR_TRACKING_ENABLED !== "true") {
      setCount(null)
      return
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), visitorRequestTimeoutMs)
    const visitorId = getOrCreateVisitorId()
    if (!visitorId) {
      setCount(null)
      clearTimeout(timeout)
      return () => controller.abort()
    }
    let active = true
    recordVisit(visitorId, controller.signal)
      .then(uniqueVisitors => { if (active) setCount(uniqueVisitors) })
      .catch(() => { if (active) setCount(null) })
      .finally(() => clearTimeout(timeout))
    return () => { active = false; clearTimeout(timeout); controller.abort() }
  }, [])
  const description = count === null ? "Visitor count unavailable" : count === undefined ? "Loading visitors" : count + " visitors"
  return <div className="visitors" role="status" title={description} aria-label={description}>
    <Eye size={16} aria-hidden="true"/>
    <AnimatePresence mode="wait">
      {count === undefined ? <motion.span key="pending" className="skeleton" exit={{ opacity: 0, y: -5 }} transition={{ duration: reduce ? 0 : .2 }}>…</motion.span> :
        <motion.span key="value" initial={reduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .35, ease: "easeOut" }}>{count ?? "—"}</motion.span>}
    </AnimatePresence>
  </div>
}

export function Profile() {
  const [alternate, setAlternate] = useState(false)
  return <div className="profile">
    <div className="portrait"><Image src={alternate ? "/profile-alt.jpg?v=2" : "/avatar.webp"} width={112} height={112} alt={alternate ? "Dnyaneshwar at a beach wearing a hat and sunglasses and holding a coconut" : "Dnyaneshwar’s GitHub avatar"}/></div>
    <div className="identity">
      <button className="portrait-toggle" aria-label={alternate ? "Show GitHub avatar" : "Show alternate profile image"} aria-pressed={alternate} onClick={event => { hapticForPointer(event, "selection"); tone(); setAlternate(!alternate) }}>
        <svg aria-hidden="true" viewBox="0 0 30 30" className={alternate ? "portrait-glyph is-alternate" : "portrait-glyph"}>
          <path d="M3.74,14.44c0-1.52,0.3-2.98,0.89-4.37s1.4-2.58,2.4-3.59s2.2-1.81,3.59-2.4s2.84-0.89,4.37-0.89s2.98,0.3,4.37,0.89
	s2.59,1.4,3.6,2.4s1.81,2.2,2.4,3.59s0.89,2.84,0.89,4.37s-0.3,2.98-0.89,4.37s-1.4,2.59-2.4,3.6s-2.2,1.81-3.6,2.4
	s-2.85,0.89-4.37,0.89s-2.98-0.3-4.37-0.89s-2.58-1.4-3.59-2.4s-1.81-2.2-2.4-3.6S3.74,15.97,3.74,14.44z M4.94,14.44
	c0,1.37,0.27,2.67,0.8,3.91s1.25,2.31,2.15,3.21s1.97,1.61,3.21,2.15s2.54,0.8,3.9,0.8h0.21V4.39h-0.21c-1.36,0-2.66,0.27-3.9,0.8
	S8.79,6.44,7.89,7.34s-1.61,1.97-2.15,3.21S4.94,13.09,4.94,14.44z"/>
        </svg>
      </button>
      <h1>Dnyaneshwar Fulsundar</h1>
      <Designation/>
      <p className="profile-meta">Computer Engineering · Final year</p>
    </div>
    <Visitors/>
  </div>
}
