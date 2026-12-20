"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Contrast, Eye } from "lucide-react"
import { tone } from "@/lib/tones"

const roles = ["Software Engineer", "Mobile Developer", "Full-stack Developer", "Web Developer"]

function Designation() {
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()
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
          initial={reduce ? false : { opacity: 0, y: 5, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -5, filter: "blur(5px)" }}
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
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    fetch("/api/visitors", { signal: controller.signal, cache: "no-store" })
      .then(r => r.json())
      .then(data => setCount(data.success && Number.isSafeInteger(data.uniqueVisitors) ? data.uniqueVisitors : null))
      .catch(() => setCount(null))
      .finally(() => clearTimeout(timeout))
    return () => { clearTimeout(timeout); controller.abort() }
  }, [])
  const description = count === null ? "Visitor count unavailable" : count === undefined ? "Loading visitors" : count + " visitors"
  return <div className="visitors" title={description} aria-label={description}>
    <Eye size={16}/>
    <AnimatePresence mode="wait">
      {count === undefined ? <motion.span key="pending" className="skeleton" exit={{ opacity: 0, y: -5 }} transition={{ duration: reduce ? 0 : .2 }}>…</motion.span> :
        <motion.span key="value" initial={reduce ? false : { opacity: 0, y: 5, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: reduce ? 0 : .35, ease: "easeOut" }}>{count ?? "—"}</motion.span>}
    </AnimatePresence>
  </div>
}

export function Profile() {
  const [alternate, setAlternate] = useState(false)
  return <div className="profile">
    <div className="portrait"><Image src={alternate ? "/initials.svg" : "/avatar.webp"} width={112} height={112} alt={alternate ? "DF monogram" : "Dnyaneshwar’s GitHub avatar"}/></div>
    <div className="identity">
      <button className="portrait-toggle" aria-label="Switch profile image" aria-pressed={alternate} onClick={() => { tone(); setAlternate(!alternate) }}>
        <Contrast size={16} style={{ transform: alternate ? "none" : "rotate(180deg)" }}/>
      </button>
      <h1>Dnyaneshwar Fulsundar</h1>
      <Designation/>
      <p className="profile-meta">Computer Engineering · Final year</p>
    </div>
    <Visitors/>
  </div>
}
