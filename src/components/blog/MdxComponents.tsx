import Link from "next/link"
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import {
  normalizeSafeLink,
  resolveImageAccessibility,
  validateInlinePublicImage,
} from "@/lib/blog/url"

function headingId(children: ReactNode) {
  return String(children).toLowerCase().trim()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\w]+/g, "-")
    .replace(/^-|-$/g, "")
}

export const mdxComponents = {
  h1: ({ children, ...props }: ComponentPropsWithoutRef<"h1">) =>
    <h1 id={headingId(children)} {...props}>{children}</h1>,
  h2: ({ children, ...props }: ComponentPropsWithoutRef<"h2">) =>
    <h2 id={headingId(children)} {...props}>{children}</h2>,
  h3: ({ children, ...props }: ComponentPropsWithoutRef<"h3">) =>
    <h3 id={headingId(children)} {...props}>{children}</h3>,
  h4: ({ children, ...props }: ComponentPropsWithoutRef<"h4">) =>
    <h4 id={headingId(children)} {...props}>{children}</h4>,
  p: (props: ComponentPropsWithoutRef<"p">) => <p {...props}/>,
  ul: (props: ComponentPropsWithoutRef<"ul">) => <ul {...props}/>,
  ol: (props: ComponentPropsWithoutRef<"ol">) => <ol {...props}/>,
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => <blockquote {...props}/>,
  table: (props: ComponentPropsWithoutRef<"table">) =>
    <div className="blog-table-wrap"><table {...props}/></div>,
  a: ({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) => {
    const { target: _target, rel: _rel, ...safeProps } = props
    void _target
    void _rel
    const safe = normalizeSafeLink(href)
    if (safe.kind === "unsafe") {
      return <span className="mdx-link-unsafe">{children}</span>
    }
    if (safe.kind === "internal" || safe.kind === "fragment") {
      return <Link href={safe.href} {...safeProps}>{children}</Link>
    }
    return <a {...safeProps} href={safe.href} target="_blank" rel="noopener noreferrer">{children}</a>
  },
  img: ({
    src = "",
    alt,
    title,
    loading,
    decoding,
    decorative,
    srcSet: _srcSet,
    width: _width,
    height: _height,
    style: _style,
    onError: _onError,
    onLoad: _onLoad,
  }: ComponentPropsWithoutRef<"img"> & { decorative?: boolean | "true" | "false" }) => {
    void _srcSet
    void _width
    void _height
    void _style
    void _onError
    void _onLoad
    const accessibility = resolveImageAccessibility(alt, decorative)
    const safeSrc = validateInlinePublicImage(src)
    if (!safeSrc) {
      return <span className="blog-image-unavailable" role="img" aria-label={accessibility.alt || "Unavailable article image"}>
        Image unavailable
      </span>
    }
    const loadingValue = loading === "lazy" || loading === "eager" ? loading : "lazy"
    const decodingValue = decoding === "sync" || decoding === "async" || decoding === "auto" ? decoding : "async"
    return <span className="blog-image">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={safeSrc} alt={accessibility.alt} title={typeof title === "string" ? title : undefined} loading={loadingValue} decoding={decodingValue}/>
    </span>
  },
  code: (props: ComponentPropsWithoutRef<"code">) => <code {...props}/>,
  pre: (props: ComponentPropsWithoutRef<"pre">) => <pre {...props}/>,
}
