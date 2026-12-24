import { work } from "@/data/work"
import { WorkCard } from "@/components/Work"
import { RouteFrame } from "@/components/RouteFrame"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata({
  title: "Projects | Dnyaneshwar Fulsundar",
  description: "Selected mobile, desktop and web projects by Dnyaneshwar Fulsundar, with engineering notes and implementation details.",
  path: "/projects",
})

export default function Projects() {
  return <RouteFrame title="Projects" intro="Mobile, desktop and web projects with engineering notes.">
    <div className="work">{work.map(item =>
      <div key={item.id}><WorkCard item={item} headingLevel="h2" showNotes/></div>
    )}</div>
  </RouteFrame>
}
