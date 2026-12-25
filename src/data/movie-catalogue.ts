import catalogue from "@/data/movies.json"
import curatedCatalogue from "@/data/curated-movies.json"

export type MovieTitleType = "Movie" | "TV Series"

export type MoviePoster = {
  tmdbId: number
  localPath: string
  matchedTitle: string
  matchedYear: number
  exceptionNote?: string
}

export type MovieRecord = {
  imdbId: string
  titleType: MovieTitleType
  title: string
  director: string | null
  year: number
  poster: MoviePoster | null
}

export type CuratedMovieRecord = MovieRecord & {
  genres: string
  imdbRating: number | null
  numVotes: number
  popularityRank: number
  selectionNote: string
}

export const movieCatalogue = catalogue as MovieRecord[]
export const curatedMovieCatalogue = curatedCatalogue as CuratedMovieRecord[]

export function moviesOfType(titleType: MovieTitleType) {
  return movieCatalogue.filter((entry) => entry.titleType === titleType)
}
