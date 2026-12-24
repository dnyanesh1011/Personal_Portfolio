import { RouteFrame } from "@/components/RouteFrame"
import { ArticlePreview } from "@/components/Collections"
import { createPageMetadata } from "@/lib/page-metadata"

export const metadata = createPageMetadata({
  title: "Blogs | Dnyaneshwar Fulsundar",
  description: "Writing and engineering notes by Dnyaneshwar Fulsundar.",
  path: "/blogs",
  noindex: true,
})

const entries: Array<React.ComponentProps<typeof ArticlePreview>["article"]> = []

export default function Blogs() {
  return <RouteFrame title="Blogs" intro={entries.length ? "" : "No articles published yet."}>
    {entries.map(article => <ArticlePreview key={article.href} article={article}/>)}
  </RouteFrame>
}
