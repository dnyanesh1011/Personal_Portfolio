"use client"

import Link from "next/link"
import type { ComponentProps, MouseEventHandler } from "react"
import { hapticForPointer, type HapticIntent } from "@/lib/haptics"

type HapticLinkProps = Omit<ComponentProps<typeof Link>, "onClick"> & {
  onClick?: MouseEventHandler<HTMLAnchorElement>
  intent?: HapticIntent
}

export function HapticLink({ onClick, intent = "confirmation", ...props }: HapticLinkProps) {
  return <Link {...props} onClick={event => {
    onClick?.(event)
    if (!event.defaultPrevented) hapticForPointer(event, intent)
  }}/>
}
