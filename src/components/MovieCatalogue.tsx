import Image from "next/image"
import type { MovieRecord } from "@/data/movie-catalogue"

function MovieCard({ movie }: { movie: MovieRecord }) {
  const headingId = `movie-${movie.imdbId}-title`

  return (
    <article className="movie-card" tabIndex={0} aria-labelledby={headingId}>
      <div className={`movie-poster${movie.poster ? " movie-poster--resolved" : " movie-poster--fallback"}`}>
        {movie.poster ? (
          <Image
            className="movie-poster__image"
            src={movie.poster.localPath}
            alt={`Poster artwork for ${movie.title}`}
            fill
            sizes="(max-width: 767px) 144px, (max-width: 1023px) 192px, 175px"
            loading="lazy"
            draggable={false}
          />
        ) : (
          <div className="movie-poster__placeholder" aria-hidden="true">
            <span className="movie-poster__fallback-title">{movie.title}</span>
            <span className="movie-poster__fallback-caption">Poster artwork unavailable</span>
          </div>
        )}
        <div className="movie-poster__shade" aria-hidden="true" />
        <div className="movie-poster__details">
          <h3 id={headingId}>{movie.title}</h3>
          {movie.director && <p className="movie-poster__director">Dir. {movie.director}</p>}
          <p className="movie-poster__year">{movie.year}</p>
        </div>
      </div>
    </article>
  )
}

export function MovieCatalogue({ movies }: { movies: MovieRecord[] }) {
  return (
    <div className="movies-content">
      <div className="movie-grid">
        {movies.map((movie) => <MovieCard key={movie.imdbId} movie={movie} />)}
      </div>
    </div>
  )
}
