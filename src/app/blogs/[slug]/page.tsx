import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { compileMDX } from "next-mdx-remote/rsc"
import rehypePrettyCode from "rehype-pretty-code"
import { createPageMetadata } from "@/lib/page-metadata"
import { getPublicPostBySlug, getPublishedPosts } from "@/lib/blog/posts"
import { blogs as externalReferences, getBlogById } from "@/data/blogs"
import { createBlogPostingJsonLd, JsonLd } from "@/lib/structured-data"
import { site } from "@/lib/site"
import { mdxComponents } from "@/components/blog/MdxComponents"
import "../blogs.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = true

export function generateStaticParams() {
  const slugs = new Set([
    ...getPublishedPosts().map(post => post.slug),
    ...externalReferences.map(reference => reference.id),
  ])
  return [...slugs].map(slug => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPublicPostBySlug(slug)
  if (!post || post.draft) return {}

  return createPageMetadata({
    title: post.title + " | Dnyanesh Fulsundar",
    description: post.description,
    path: "/blogs/" + post.slug,
    socialImage: post.ogImage,
    openGraphType: "article",
    publishedTime: post.publishedAt,
    ...(post.updatedAt ? { modifiedTime: post.updatedAt } : {}),
    authors: [post.author],
    tags: post.tags,
  })
}

export default async function BlogArticle({ params }: Props) {
  const { slug } = await params
  const post = getPublicPostBySlug(slug)
  if (!post) {
    if (getBlogById(slug)) redirect("/")
    notFound()
  }
  if (post.draft) notFound()

  const { content } = await compileMDX({
    source: post.content,
    options: {
      mdxOptions: {
        rehypePlugins: [[rehypePrettyCode, {
          theme: {
            light: "github-light",
            dark: "github-dark",
          },
          keepBackground: false,
        }]],
      },
    },
    components: mdxComponents,
  })

  return <main id="main" className="blog-article frame sequence">
    {site && <JsonLd data={createBlogPostingJsonLd(post, site)} />}
    <Link className="blog-back" href="/blogs"><ArrowLeft size={14}/> All articles</Link>
    <article>
      <header className="blog-header">
        {post.category && <p className="blog-category">{post.category}</p>}
        <h1>{post.title}</h1>
        <p className="blog-description">{post.description}</p>
        <div className="blog-byline">
          <span>{post.author}</span>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          {post.updatedAt && <span>Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time></span>}
          <span>{post.readingTime} min read</span>
        </div>
        {post.tags.length > 0 && <ul className="blog-tags" aria-label="Tags">
          {post.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>}
      </header>
      <div className="blog-prose">{content}</div>
    </article>
  </main>
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value + "T00:00:00Z"))
}
