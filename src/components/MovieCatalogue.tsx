import type { CuratedMovieRecord } from "@/data/movie-catalogue"

function MovieCard({ movie }: { movie: CuratedMovieRecord }) {
  const headingId = `movie-${movie.imdbId}-title`
  const mark = movie.title
    .split(/[^a-z0-9]+/i)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")

  return (
    <article className="movie-card" tabIndex={0} aria-labelledby={headingId}>
      <div className="movie-poster">
        <div className={`movie-artwork movie-artwork--${movie.artworkTheme}`} aria-hidden="true">
          <span className="movie-artwork__orbit" />
          <span className="movie-artwork__mark">{mark}</span>
          <div className="movie-artwork__caption">
            <span className="movie-artwork__year">{movie.year}</span>
            <span className="movie-artwork__title">{movie.title}</span>
          </div>
        </div>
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

export function MovieCatalogue({ movies }: { movies: CuratedMovieRecord[] }) {
  return (
    <div className="movies-content">
      <div className="movie-grid">
        {movies.map((movie) => <MovieCard key={movie.imdbId} movie={movie} />)}
      </div>
    </div>
  )
}
