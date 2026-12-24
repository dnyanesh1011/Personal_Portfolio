import { ArrowUpRight } from "lucide-react"
import { Activity } from "@/components/PortfolioControls"
import { contributions } from "@/data/highlights"
import { RouteFrame } from "@/components/RouteFrame"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata({
  title: "Experience | Dnyaneshwar Fulsundar",
  description: "Engineering experience, education and open-source contributions by Dnyaneshwar Fulsundar.",
  path: "/experience",
})

export default function Experience() {
  return <RouteFrame title="Experience" intro="Engineering work, open-source contributions and education.">
      <section id="experience">
        <h2>Internship</h2>
        <div className="row">
          <strong>Software Development Intern · Elite Softwares</strong>
          I built an EV charging station finder with Django, JavaScript and SQLite. Drivers could search nearby stations using data from the Open Charge Map API.
        </div>
      </section>
      <section id="open-source">
        <h2>Open source</h2>
        {contributions.map(([title, text, path]) => <a className="row" key={path} href={"https://github.com/" + path}>
          <strong>{title} <ArrowUpRight size={16}/></strong>{text}
        </a>)}
        <Activity/>
      </section>
      <section id="education"><h2>Education</h2>
        <div className="row"><strong>Dr. D. Y. Patil College of Engineering &amp; Innovation</strong>
          Computer Engineering · Savitribai Phule Pune University · 2023–present
        </div>
      </section>
  </RouteFrame>
}
