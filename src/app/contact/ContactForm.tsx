"use client"

import { ArrowRight } from "lucide-react"

const address = "dnyaneshwarxi@gmail.com"

export function ContactForm() {
  return <form className="message" onSubmit={event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const subject = encodeURIComponent("Portfolio inquiry from " + form.get("name"))
    const body = encodeURIComponent(form.get("message") + "\n\n" + form.get("name") + "\n" + form.get("email"))
    window.location.href = "mailto:" + address + "?subject=" + subject + "&body=" + body
  }}>
    <label>Name<input required name="name" autoComplete="name" maxLength={80}/></label>
    <label>Email<input required name="email" type="email" autoComplete="email" maxLength={160}/></label>
    <label>Message<textarea required name="message" rows={5} maxLength={1200}/></label>
    <button className="pill" type="submit">Open email app <ArrowRight size={18}/></button>
    <p>Your email app opens a draft for you to send. You can also email <a href={"mailto:" + address}>{address}</a>.</p>
  </form>
}
