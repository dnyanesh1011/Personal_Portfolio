import { RouteFrame } from "@/components/RouteFrame"
import { Shelf } from "@/components/Collections"

export const metadata = { title: "Favourite Books | Dnyaneshwar Fulsundar", robots: { index: false } }

const entries: React.ComponentProps<typeof Shelf>["books"] = []

export default function Books() {
  return <RouteFrame title="Favourite Books" intro={entries.length ? "" : "No reading list published yet."}>
    {entries.length > 0 && <Shelf books={entries}/>}
  </RouteFrame>
}
