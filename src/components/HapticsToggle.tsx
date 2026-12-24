"use client"

import { useEffect, useState } from "react"
import { getHapticsEnabled, hapticForPointer, setHapticsEnabled, supportsHaptics } from "@/lib/haptics"

export function HapticsToggle() {
  const [available, setAvailable] = useState(false)
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    const supported = supportsHaptics()
    setAvailable(supported)
    if (supported) setEnabled(getHapticsEnabled())
  }, [])

  if (!available) return null

  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    const next = !enabled
    if (enabled) hapticForPointer(event, "selection")
    setHapticsEnabled(next)
    setEnabled(next)
    if (next) hapticForPointer(event, "selection")
  }

  return <button className="haptics-toggle" type="button" role="switch" aria-label="Haptic feedback" aria-checked={enabled} onClick={toggle}>
    <span>Haptics</span><span>{enabled ? "On" : "Off"}</span>
  </button>
}
