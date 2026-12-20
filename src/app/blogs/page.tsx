import { RouteFrame } from "@/components/RouteFrame"
import { ArticlePreview } from "@/components/Collections"

export const metadata = { title: "Blogs | Dnyaneshwar Fulsundar", robots: { index: false } }

const entries: Array<React.ComponentProps<typeof ArticlePreview>["article"]> = []

export default function Blogs() {
  return <RouteFrame title="Blogs" intro={entries.length ? "" : "No articles published yet."}>
    {entries.map(article => <ArticlePreview key={article.href} article={article}/>)}
  </RouteFrame>
}
