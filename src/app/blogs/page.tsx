import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"
import { RouteFrame } from "@/components/RouteFrame"
import { createPageMetadata } from "@/lib/page-metadata"
import { getPublishedPosts } from "@/lib/blog/posts"
import { blogs as externalArticles } from "@/data/blogs"
import "./blogs.css"

const posts = getPublishedPosts()

export const metadata: Metadata = posts.length
  ? createPageMetadata({
      title: "Blogs | Dnyanesh Fulsundar",
      description: "Technical articles and engineering notes by Dnyanesh Fulsundar.",
      path: "/blogs",
      socialImage: false,
    })
  : createPageMetadata({
      title: "Blogs | Dnyanesh Fulsundar",
      description: "No first-party articles are currently published.",
      path: "/blogs",
      noindex: true,
      socialImage: false,
    })

export default function Blogs() {
  return <RouteFrame
    title="Blogs"
    intro={posts.length ? "Technical articles and engineering notes." : "No first-party articles published yet."}>
    {posts.length > 0 && <section className="blog-index" aria-labelledby="first-party-articles">
      <h2 id="first-party-articles">Articles</h2>
      {posts.map(post => <article className="blog-list-item" key={post.slug}>
        <a href={"/blogs/" + post.slug}>
          <div>
            {post.category && <span className="blog-category">{post.category}</span>}
            <h3>{post.title}</h3>
            <p>{post.description}</p>
          </div>
          <div className="blog-list-meta">
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            {post.updatedAt && <span>Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time></span>}
            <span>{post.readingTime} min read</span>
          </div>
        </a>
      </article>)}
    </section>}

    <section className="external-writings" aria-labelledby="external-writings">
      <h2 id="external-writings">External articles and resources</h2>
      <p>These articles are published outside this portfolio and remain attributed to their original sources.</p>
      {externalArticles.map(article => <article className="external-writing" key={article.id}>
        <a href={article.externalUrl} target="_blank" rel="noopener noreferrer">
          <div>
            <span>External article</span>
            <h3>{article.title}</h3>
          </div>
          <span className="external-writing-meta">{article.readTime}<ArrowUpRight size={16}/></span>
        </a>
      </article>)}
    </section>
  </RouteFrame>
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value + "T00:00:00Z"))
}
