import { work } from "@/data/work"
import { WorkCard } from "@/components/Work"
import { RouteFrame } from "@/components/RouteFrame"

export const metadata = { title: "Projects | Dnyaneshwar Fulsundar" }

export default function Projects() {
  return <RouteFrame title="Projects" intro="Mobile, desktop and web projects with engineering notes.">
    <div className="work">{work.map(item =>
      <div key={item.id}><WorkCard item={item}/></div>
    )}</div>
  </RouteFrame>
}
