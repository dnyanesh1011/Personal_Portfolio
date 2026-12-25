import Image from "next/image"
import { RouteFrame } from "@/components/RouteFrame"
import { createPageMetadata } from "@/lib/page-metadata"
import "./credits.css"

export const metadata = createPageMetadata({
  title: "Credits | Dnyaneshwar Fulsundar",
  description: "Attribution for third-party data and artwork used on this portfolio.",
  path: "/credits",
})

export default function Credits() {
  return (
    <RouteFrame title="Credits">
      <section className="tmdb-credit" aria-labelledby="tmdb-credit-heading">
        <h2 id="tmdb-credit-heading">The Movie Database (TMDB)</h2>
        <a className="tmdb-credit__logo" href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
          <Image
            src="/images/tmdb/tmdb-blue-short.svg"
            alt="TMDB — The Movie Database"
            width={137}
            height={18}
            unoptimized
          />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </section>
    </RouteFrame>
  )
}
