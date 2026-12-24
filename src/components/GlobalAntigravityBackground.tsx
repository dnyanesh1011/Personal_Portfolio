"use client"

import Antigravity from "@/components/ui/Antigravity"

export function GlobalAntigravityBackground() {
  return <div className="site-background" aria-hidden="true">
    <Antigravity
      enabled
      className="site-background-field"
      count={720}
      colors={["#2C64ED", "#F84240", "#FFD200"]}
      colorMode="flow"
      particleShape="capsule"
      particleSize={0.9}
      magnetRadius={18}
      ringRadius={16}
      ambient={0.08}
      waveAmplitude={0.7}
      autoAnimate
      interactive
      clickRipple
      clickBurst={false}
      intro
      opacity={0.62}
      maxDevicePixelRatio={1.5}
    />
  </div>
}
