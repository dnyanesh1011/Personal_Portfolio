"use client"

import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { tone } from "@/lib/tones"

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme()
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  async function change(button: HTMLButtonElement) {
    if (lock.current) return
    tone(300, .045, true)
    const next = resolvedTheme === "dark" ? "light" : "dark"
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next)
      return
    }
    const box = button.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    lock.current = true
    setBusy(true)
    try {
      const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
      await transition.ready
      await document.documentElement.animate({
        clipPath: [0, radius].map(r => `circle(${r}px at ${x}px ${y}px)`),
      }, { duration: 400, easing: "ease-in-out", fill: "forwards", pseudoElement: "::view-transition-new(root)" }).finished
    } catch {
      setTheme(next)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return <button className="theme" disabled={busy} aria-label="Switch light or dark theme" onClick={e => change(e.currentTarget)}><Moon/><Sun/></button>
}
