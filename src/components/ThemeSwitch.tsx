"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { hapticForPointer } from "@/lib/haptics"
import { tone } from "@/lib/tones"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return <AnimatedThemeToggler
    className="theme"
    aria-label="Switch light or dark theme"
    variant="circle"
    theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
    disabled={!mounted}
    style={{ visibility: mounted ? "visible" : "hidden" }}
    onThemeChange={setTheme}
    onClick={event => {
      tone(300, .045, true)
      hapticForPointer(event, "selection")
    }}
  />
}
