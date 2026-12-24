"use client"

import { usePathname } from "next/navigation"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ChevronDown, Menu, X } from "lucide-react"
import { ThemeSwitch } from "./ThemeSwitch"
import { HapticLink } from "./HapticLink"
import { HapticsToggle } from "./HapticsToggle"
import { hapticForPointer } from "@/lib/haptics"

const HapticsDiagnostics = process.env.NODE_ENV === "development"
  ? dynamic(() => import("./HapticsDiagnostics").then(module => module.HapticsDiagnostics), { ssr: false })
  : () => null

const primary = ["Home", "Projects", "Experience"]
const extra = ["Blogs", "Movies"]
const target = (label: string) => label === "Home" ? "/" : "/" + label.toLowerCase()

export function Header() {
  const path = usePathname()
  const active = [...primary, ...extra].find(name =>
    name === "Home" ? path === "/" : path === target(name) || path.startsWith(target(name) + "/")
  ) ?? "More"
  const [hover, setHover] = useState("")
  const [mobile, setMobile] = useState(false)
  const [more, setMore] = useState(false)
  const header = useRef<HTMLElement>(null)
  const extraButton = useRef<HTMLButtonElement>(null)
  const mobileButton = useRef<HTMLButtonElement>(null)
  const reduce = useReducedMotion()
  function close() { setMore(false); setMobile(false); setHover("") }

  useEffect(() => {
    close()
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) close()
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [path])

  function indicator(label: string) {
    return (hover || active) === label && <motion.span className="indicator" layoutId="nav-indicator"
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 28 }}/>
  }
  function link(label: string, tracked = false) {
    return <HapticLink key={label} href={target(label)} onClick={close}
      onMouseEnter={() => tracked && setHover(label)} onMouseLeave={() => tracked && setHover("")}
      aria-current={target(label) === path ? "page" : undefined}>
      {label}{tracked && indicator(label)}
    </HapticLink>
  }
  return <header ref={header} className="bar" onKeyDown={e => {
    if (e.key === "Escape") {
      if (mobile) mobileButton.current?.focus()
      if (more) extraButton.current?.focus()
      close()
    }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close() }}>
    <div>
      <HapticLink className="brand" href="/" onClick={close}>Dnyanesh</HapticLink>
      <nav className="desktop" aria-label="Main">
        {primary.map(label => link(label, true))}
        <div className="extra" onMouseEnter={() => { setHover("More"); setMore(true) }}
          onMouseLeave={e => { if (!e.currentTarget.querySelector(":focus-visible")) setMore(false); setHover("") }}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMore(false) }}>
          <button ref={extraButton} aria-expanded={more} aria-controls="more-links"
            onClick={e => {
              const next = !more
              if (next !== more) hapticForPointer(e, "selection")
              setMore(next)
            }}>More <ChevronDown size={14}/>{indicator("More")}</button>
          <div id="more-links" hidden={!more}><div className="popup">{extra.map(label => link(label))}<HapticsToggle/></div></div>
        </div>
      </nav>
      <ThemeSwitch/>
      <button className="menu" ref={mobileButton} aria-label="Navigation menu" aria-expanded={mobile} aria-controls="mobile-menu" onClick={e => { hapticForPointer(e, "selection"); setMobile(!mobile) }}>{mobile ? <X/> : <Menu/>}</button>
      <AnimatePresence>
        {mobile && <motion.nav id="mobile-menu" aria-label="Mobile" className="popup"
          initial={{ opacity: 0, scale: .95, y: -5 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: .95, y: -5 }} transition={{ duration: reduce ? 0 : .12, ease: "easeOut" }}>
          {[...primary, ...extra].map(label => link(label))}<HapticsToggle/>
        </motion.nav>}
      </AnimatePresence>
    </div>
    <HapticsDiagnostics/>
  </header>
}
