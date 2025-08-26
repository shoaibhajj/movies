import { useEffect, useState } from "react";
import Search from "./components/search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { useDebounce } from "use-debounce";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

// SEO Component
const SEO = ({ title, description, image, url, type, movie }) => {
  const siteName = "Movies Land";
  const defaultDescription =
    "Discover popular movies and find films you'll enjoy without the hassle";
  const defaultImage = "/hero.png";


  return (
    <>
      <title>{title ? `${title} | ${siteName}` : siteName}</title>
      <meta name="description" content={description || defaultDescription} />
      <meta
        name="keywords"
        content="movies, films, popular movies, trending movies, movie search"
      />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type || "website"} />
      <meta property="og:url" content={url || window.location.href} />
      <meta
        property="og:title"
        content={title ? `${title} | ${siteName}` : siteName}
      />
      <meta
        property="og:description"
        content={description || defaultDescription}
      />
      <meta property="og:image" content={image || defaultImage} />
      <meta property="og:site_name" content={siteName} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url || window.location.href} />
      <meta
        property="twitter:title"
        content={title ? `${title} | ${siteName}` : siteName}
      />
      <meta
        property="twitter:description"
        content={description || defaultDescription}
      />
      <meta property="twitter:image" content={image || defaultImage} />

      {/* Canonical URL */}
      <link rel="canonical" href={url || window.location.href} />

      {/* Structured Data for Movie (if provided) */}
      {movie && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Movie",
            name: movie.title,
            image: movie.poster_path
              ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}`
              : "",
            dateCreated: movie.release_date,
            description: movie.overview || defaultDescription,
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: movie.vote_average,
              bestRating: "10",
              ratingCount: movie.vote_count,
            },
          })}
        </script>
      )}

      {/* Structured Data for Website */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Movies Land",
          url: window.location.origin,
          potentialAction: {
            "@type": "SearchAction",
            target: `${window.location.origin}?search={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        })}
      </script>
    </>
  );
};

// Api
const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJjNTFhMGY5ZjJmNmRiMGRmYzcyYjg5MzQwZWY3YzBhYSIsIm5iZiI6MTY5Mzg5NTg4NC42NDksInN1YiI6IjY0ZjZjY2NjNWYyYjhkMDBhYmNiZDVmYSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.XEyFrklXoIq-BbsYqgMzIrtxUVW0ej8wBSrQ4k_rA-k",
  },
};


function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [moviesList, setMoviesList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [pageTitle, setPageTitle] = useState("Movies Land");
  const [pageDescription, setPageDescription] = useState(
    "Discover popular movies and find films you'll enjoy without the hassle"
  );

  const [debouncedSearch] = useDebounce(searchTerm, 1000);
  
  const fetchMovies = async (query = "") => {
    try {
      setIsLoading(true);
      setErrorMsg("");

      // Update page metadata for SEO
      if (query) {
        setPageTitle(`Search Results for "${query}"`);
        setPageDescription(`Find movies related to "${query}" on Movies Land`);
      } else {
        setPageTitle("Movies Land");
        setPageDescription(
          "Discover popular movies and find films you'll enjoy without the hassle"
        );
      }

      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURI(
            query
          )}&sort_by=popularity.desc`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, options);
      if (!response.ok) throw new Error("Failed to fetch data");

      const data = await response.json();
      if (data.Response === "false") {
        setErrorMsg(data.Erorr || "Failed to fetch data");
        setMoviesList([]);
        return;
      }
      setMoviesList(data || []);
      if (query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
      }
    } catch (error) {
      console.error(`Error happened when fetching movies : ${error}`);
      setErrorMsg(`Error Fetching Movies. Please try again later.`);
    } finally {
      setIsLoading(false);
    }
  };
  console.log(moviesList);
  
  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies);
    } catch (error) {
      console.error(`Error fetching trending movies : ${error}`);
    }
  };

  useEffect(() => {
    fetchMovies(debouncedSearch);
  }, [debouncedSearch]);

  useEffect(() => {
    loadTrendingMovies();
  }, []);

  return (
    <main>
      {/* SEO Component */}
      <SEO title={pageTitle} description={pageDescription} image="/hero.png" />

      <div className="pattern">
        <div className="wrapper">
          <header>
            <img src="/hero.png" alt="Movies Land - Discover Popular Movies" />
            <h1>
              Find <span className="text-gradient">Movies</span> You'll Enjoy
              Without the Hassle
            </h1>
            <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          </header>

          {trendingMovies.length > 0 && (
            <section className="trending">
              <h2>Trending Movies</h2>
              <ul>
                {trendingMovies.map((movie, idx) => (
                  <li key={movie.$id}>
                    <p>{idx + 1}</p>
                    <img
                      src={movie.poster_url}
                      alt={`${movie.title} - Trending Movie #${idx + 1}`}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="all-movies">
            <h2>
              {searchTerm ? `Search Results for "${searchTerm}"` : "All Movies"}
            </h2>
            {isLoading ? (
              <Spinner />
            ) : errorMsg ? (
              <p className="text-red-500">{errorMsg}</p>
            ) : (
              <ul>
                {moviesList?.results?.map((movie) => (
                  <MovieCard movie={movie} key={movie.id} />
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default App;
