import { RouteFrame } from "@/components/RouteFrame"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata({
  title: "Movies | Dnyaneshwar Fulsundar",
  description: "Movie notes and recommendations from Dnyaneshwar Fulsundar.",
  path: "/movies",
  noindex: true,
})

export default function Movies() {
  return <RouteFrame title="Movies" intro="No movie list published yet." />
}
