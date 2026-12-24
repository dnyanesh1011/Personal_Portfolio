"use client"

import type { AnchorHTMLAttributes, MouseEventHandler } from "react"
import { hapticForPointer, type HapticIntent } from "@/lib/haptics"

type HapticAnchorProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "onClick"> & {
  onClick?: MouseEventHandler<HTMLAnchorElement>
  intent?: HapticIntent
}

export function HapticAnchor({ onClick, intent = "confirmation", ...props }: HapticAnchorProps) {
  return <a {...props} onClick={event => {
    onClick?.(event)
    if (!event.defaultPrevented) hapticForPointer(event, intent)
  }}/>
}
