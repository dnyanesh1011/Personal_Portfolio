import catalogue from "@/data/movies.json"
import curatedCatalogue from "@/data/curated-movies.json"

export type MovieTitleType = "Movie" | "TV Series"

export type MovieArtworkTheme =
  | "inception-fold"
  | "game-of-thrones-ember"
  | "interstellar-orbit"
  | "avengers-celestial"
  | "endgame-prism"
  | "deadpool-signal"
  | "iron-man-forge"
  | "goodwill-horizon"
  | "dune-desert"
  | "revenant-winter"
  | "legend-eclipse"
  | "dune-ochre"
  | "world-war-z-crimson"
  | "skyfall-noir"
  | "blade-runner-neon"
  | "black-mirror-glass"
  | "tenet-axis"
  | "captain-marvel-solar"
  | "zombieland-citrus"
  | "dark-umbra"

export type MovieRecord = {
  imdbId: string
  titleType: MovieTitleType
  title: string
  director: string | null
  year: number
}

export type CuratedMovieRecord = MovieRecord & {
  genres: string
  imdbRating: number | null
  numVotes: number
  popularityRank: number
  selectionNote: string
  artworkTheme: MovieArtworkTheme
}

export const movieCatalogue = catalogue as MovieRecord[]
export const curatedMovieCatalogue = curatedCatalogue as CuratedMovieRecord[]

export function moviesOfType(titleType: MovieTitleType) {
  return movieCatalogue.filter((entry) => entry.titleType === titleType)
}
