import React from "react";

function MovieCard({
  movie: {
    title,
    vote_average,
    poster_path,
    release_date,
    original_language,
    overview,
    id,
  },
}) {
  const movieUrl = `https://api.themoviedb.org/3/movie/${id}`; // Replace with your actual movie URL pattern


  //api.themoviedb.org/3/movie/1117624?api_key=c51a0f9f2f6db0dfc72b89340ef7c0aa&language=en-US&page=1
  https: return (
    <div className="movie-card" itemScope itemType="https://schema.org/Movie">
      <img
        src={
          poster_path
            ? `https://image.tmdb.org/t/p/w500/${poster_path}`
            : "/no-movie.png"
        }
        alt={`${title} movie poster`}
        itemProp="image"
      />
      <div className="mt-5">
        <h3 itemProp="name">{title}</h3>
        <div className="content">
          <div className="rating">
            <img src="/star.svg" alt="Rating" />
            <p
              itemProp="aggregateRating"
              itemScope
              itemType="https://schema.org/AggregateRating"
            >
              <span itemProp="ratingValue">
                {vote_average ? vote_average.toFixed(1) : "N/A"}
              </span>
              <meta itemProp="bestRating" content="10" />
              <meta itemProp="ratingCount" content="1000" />{" "}
              {/* Replace with actual vote_count if available */}
            </p>
          </div>
          <span>•</span>
          <p className="lang">{original_language}</p>
          <span>•</span>
          <p className="year" itemProp="dateCreated">
            {release_date ? release_date.split("-")[0] : "N/A"}
          </p>
        </div>
        {overview && (
          <p itemProp="description" className="movie-description text-white">
            {overview.substring(0, 55)}...
          </p>
        )}
        <link itemProp="url" href={movieUrl} />
      </div>
    </div>
  );
}

export default MovieCard;
