"use client"

import Image from "next/image"
import { Pause, Play } from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent } from "react"

const poster = "/interstellar-banner-poster.jpg"

export function Banner() {
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => {
      const allowed = !preference.matches
      setMotionAllowed(allowed)
      if (!allowed) setIsPlaying(false)
    }

    updatePreference()
    preference.addEventListener("change", updatePreference)
    return () => preference.removeEventListener("change", updatePreference)
  }, [])

  const togglePlayback = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    const video = videoRef.current
    if (!video) return

    if (video.paused || video.ended) {
      void video.play().catch(() => {
        setIsPlaying(!video.paused && !video.ended)
      })
    } else {
      video.pause()
    }
  }

  return (
    <div className="banner">
      <Image
        className="banner-poster"
        src={poster}
        fill
        priority
        fetchPriority="high"
        unoptimized
        sizes="(max-width: 800px) 100vw, 782px"
        alt=""
      />
      {motionAllowed && (
        <video
          ref={videoRef}
          className="banner-motion"
          aria-hidden="true"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={poster}
          onPlay={() => setIsPlaying(true)}
          onPlaying={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        >
          <source src="/interstellar-banner.webm" type="video/webm" />
          <source src="/interstellar-banner.mp4" type="video/mp4" />
        </video>
      )}
      {motionAllowed && (
        <button
          className="banner-control"
          type="button"
          aria-label={isPlaying ? "Pause banner video" : "Play banner video"}
          onClickCapture={togglePlayback}
        >
          {isPlaying ? <Pause size={15} strokeWidth={2} aria-hidden="true" /> : <Play size={15} strokeWidth={2} aria-hidden="true" />}
        </button>
      )}
      <span className="banner-attribution">WARNER BROS.</span>
    </div>
  )
}
