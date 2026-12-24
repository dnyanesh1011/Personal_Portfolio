"use client"

import { useRef } from "react"
import { HapticAnchor } from "@/components/HapticAnchor"
import FoldSend from "./FoldSend"

const address = "dnyaneshwarxi@gmail.com"

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)

  return <form ref={formRef} className="message" onSubmit={event => event.preventDefault()}>
    <label>Name<input required name="name" autoComplete="name" maxLength={80}/></label>
    <label>Email<input required name="email" type="email" autoComplete="email" maxLength={160}/></label>
    <label>Message<textarea required name="message" rows={5} maxLength={1200}/></label>
    <FoldSend
      label="Open email app"
      pendingLabel="Preparing draft"
      successLabel="Draft requested"
      retryLabel="Try again"
      background="var(--ink)"
      color="var(--paper)"
      width={192}
      height={44}
      radius={22}
      onSend={() => {
        const form = formRef.current
        if (!form) throw new Error("Contact form is unavailable")
        const data = new FormData(form)
        const name = String(data.get("name") ?? "")
        const email = String(data.get("email") ?? "")
        const message = String(data.get("message") ?? "")
        const subject = encodeURIComponent(`Portfolio inquiry from ${name}`)
        const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
        // The browser cannot confirm whether a mail client opened or sent anything.
        window.location.href = `mailto:${address}?subject=${subject}&body=${body}`
      }}
    />
    <p>This opens a draft in your email app for you to send. You can also email <HapticAnchor href={`mailto:${address}`}>{address}</HapticAnchor>.</p>
  </form>
}
