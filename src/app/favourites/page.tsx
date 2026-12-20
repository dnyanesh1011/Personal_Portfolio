import { RouteFrame } from "@/components/RouteFrame"
import { Gallery } from "@/components/Collections"

export const metadata = { title: "Favourites | Dnyaneshwar Fulsundar", robots: { index: false } }

const entries: React.ComponentProps<typeof Gallery>["items"] = []

export default function Favourites() {
  return <RouteFrame title="Favourites" intro={entries.length ? "" : "No personal gallery published yet."}>
    {entries.length > 0 && <Gallery items={entries}/>}
  </RouteFrame>
}
