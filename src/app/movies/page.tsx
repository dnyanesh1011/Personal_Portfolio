import { randomInt } from "node:crypto"
import { RouteFrame } from "@/components/RouteFrame"
import { MovieCatalogue } from "@/components/MovieCatalogue"
import { curatedMovieCatalogue } from "@/data/movie-catalogue"
import { createPageMetadata } from "@/lib/page-metadata"
import "./movies.css"

export const dynamic = "force-dynamic"

export const metadata = createPageMetadata({
  title: "Movies | Dnyaneshwar Fulsundar",
  description: "Movie notes and recommendations from Dnyaneshwar Fulsundar.",
  path: "/movies",
  noindex: true,
})

function shuffleMovies() {
  const shuffled = [...curatedMovieCatalogue]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1)
    const current = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = current
  }

  return shuffled
}

export default function Movies() {
  const movies = shuffleMovies()

  return (
    <RouteFrame title="Movies">
      <MovieCatalogue movies={movies} />
    </RouteFrame>
  )
}
