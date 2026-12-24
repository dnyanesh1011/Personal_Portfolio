"use client"

import { tone } from "@/lib/tones"
import { hapticForPointer } from "@/lib/haptics"
import { useEffect, useState } from "react"
import type { ProcessedContribution } from "@/lib/github"

import type { IconType } from "react-icons"
import { SiTypescript, SiJavascript, SiPython, SiGo, SiCplusplus, SiReact, SiNextdotjs, SiDjango, SiSqlite, SiPostgresql, SiGit, SiGithub, SiDocker, SiVitest, SiFirebase, SiWails } from "react-icons/si"
import { Database, Braces } from "lucide-react"

const icons: Record<string, IconType> = {
  TypeScript: SiTypescript, JavaScript: SiJavascript, Python: SiPython, Go: SiGo,
  "C++": SiCplusplus, React: SiReact, "React Native": SiReact, "Next.js": SiNextdotjs,
  Django: SiDjango, SQLite: SiSqlite, PostgreSQL: SiPostgresql, Git: SiGit, GitHub: SiGithub,
  Docker: SiDocker, Vitest: SiVitest, Wails: SiWails, "Go race detector": SiGo,
  "Firebase Authentication": SiFirebase, "Firebase Emulator Suite": SiFirebase,
}
const groups = {
  Languages: ["JavaScript", "TypeScript", "Python", "Go", "SQL", "C++"],
  Frameworks: ["React", "Next.js", "React Native", "Django", "Wails"],
  Data: ["REST APIs", "Firebase Authentication", "Cloud Firestore", "SQLite", "PostgreSQL"],
  Tools: ["Git", "GitHub", "Docker", "Vitest", "Firebase Emulator Suite", "Go race detector"],
}
const resources: Record<string, [string, string]> = {
  JavaScript: ["developer.mozilla.org/en-US/docs/Web/JavaScript", "#f7df1e"],
  TypeScript: ["typescriptlang.org", "#3178c6"], Python: ["python.org", "#3776ab"],
  Go: ["go.dev", "#00add8"], SQL: ["postgresql.org/docs/current/sql.html", "#336791"],
  "C++": ["isocpp.org", "#659ad2"], React: ["react.dev", "#61dafb"],
  "Next.js": ["nextjs.org", "var(--ink)"], "React Native": ["reactnative.dev", "#61dafb"],
  Django: ["djangoproject.com", "#44b78b"], Wails: ["wails.io", "#df312e"],
  "REST APIs": ["developer.mozilla.org/en-US/docs/Glossary/REST", "#fc6c22"],
  "Firebase Authentication": ["firebase.google.com/docs/auth", "#ff9100"],
  "Cloud Firestore": ["firebase.google.com/docs/firestore", "#ff9100"],
  SQLite: ["sqlite.org", "#409bd3"], PostgreSQL: ["postgresql.org", "#336791"],
  Git: ["git-scm.com", "#f05032"], GitHub: ["github.com", "var(--ink)"],
  Docker: ["docker.com", "#2496ed"], Vitest: ["vitest.dev", "#729b1b"],
  "Firebase Emulator Suite": ["firebase.google.com/docs/emulator-suite", "#ff9100"],
  "Go race detector": ["go.dev/doc/articles/race_detector", "#00add8"],
}
const notes = [261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51]

export function Stack() {
  const [filter, select] = useState("All")
  useEffect(() => {
    const phone = matchMedia("(max-width:639px)")
    const reset = () => { if (phone.matches) select("All") }
    phone.addEventListener("change", reset)
    return () => phone.removeEventListener("change", reset)
  }, [])
  const visible = Object.entries(groups).flatMap(([name, items]) => filter === "All" || filter === name ? items : [])
  return <div className="stack">
    <h2>Tech Stack <small>( <span className="hover">hover</span><span className="tap">tap</span> to play )</small></h2>
    <div className="filters" role="group" aria-label="Filter technologies">
      {["All", ...Object.keys(groups)].map(name => <button key={name} aria-pressed={name === filter} onClick={event => { if (name !== filter) hapticForPointer(event, "selection"); tone(); select(name) }}>{name}</button>)}
    </div>
    <ul aria-live="polite">{visible.map((item, i) => {
      const Icon = icons[item] ?? (item === "REST APIs" ? Braces : Database)
      const [site, color] = resources[item]
      const play = () => tone(notes[i % notes.length], .08)
      return <li key={item}><a href={"https://" + site} target="_blank" rel="noopener noreferrer"
        style={{ "--brand": color } as React.CSSProperties}
        onMouseEnter={() => { if (matchMedia("(hover:hover)").matches) play() }}
        onClick={event => {
          if (event.detail && matchMedia("(hover:none)").matches) {
            event.preventDefault()
            hapticForPointer(event, "selection")
            play()
          }
        }}><Icon aria-hidden="true" size={14}/>{item === "Go" ? "Go language" : item}</a></li>
    })}</ul>
  </div>
}

export function Activity() {
  const [items, setItems] = useState<ProcessedContribution[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/github-contributions?limit=6", { signal: controller.signal })
      .then(response => response.json())
      .then(data => { if (data.success) setItems(data.contributions.slice(0, 3)) })
      .catch(() => {}) // The server-rendered profile link remains available offline.
    return () => controller.abort()
  }, [])
  return items.map(item => <a className="row" key={item.link} href={item.link}><strong>{item.repository}</strong>{item.title}</a>)
}
