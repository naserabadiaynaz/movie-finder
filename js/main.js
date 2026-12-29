
const API_KEY = "7f2761c164c2ad89a8fb7fbee4f8d86d";

const API_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

const moviesGrid = document.querySelector("#movies-grid");
const statusMessage = document.querySelector("#status-message");

// ===== Prepare Movie Data =====

function prepareMovieData(movie, genres) {

  const genreNames = (movie.genre_ids || [])
    .map((genreId) => {
      return genres.find((genre) => genre.id === genreId)?.name;
    })
    .filter(Boolean);

  return {
    id: movie.id,

    title: movie.title,

    genres: genreNames.length
      ? genreNames.join(" • ")
      : "Unknown",

    rating: Number(movie.vote_average.toFixed(1)),

    posterUrl: movie.poster_path
      ? `${IMAGE_BASE_URL}${movie.poster_path}`
      : "https://placehold.co/500x750/222222/ffffff?text=No+Poster",
  };
}

// ===== Create Movie Card =====

function createMovieCard(movie) {

  const card = document.createElement("article");
  card.className = "movie-card";

  // Movie Poster
  const poster = document.createElement("img");

  poster.className = "poster";
  poster.src = movie.posterUrl;
  poster.alt = movie.title;
  poster.loading = "lazy";

  // Movie Title
  const title = document.createElement("h3");

  title.className = "movie-title";
  title.textContent = movie.title;

  // Movie Genre
  const genre = document.createElement("p");

  genre.className = "movie-genre";
  genre.textContent = movie.genres;

  // Movie Meta
  const meta = document.createElement("div");
  meta.className = "movie-meta";

  // Movie Rating
  const rating = document.createElement("span");

  rating.className = "rating";
  rating.textContent = `★ ${movie.rating}`;

  // View Info Button
  const button = document.createElement("button");

  button.type = "button";
  button.className = "view-info-btn";
  button.textContent = "View Info";

  // Append Elements
  meta.append(rating, button);

  card.append(
    poster,
    title,
    genre,
    meta
  );

  return card;
}

// ===== Load Popular Movies =====

async function loadPopularMovies() {

  try {

    const [moviesResponse, genresResponse] = await Promise.all([

      fetch(
        `${API_BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`
      ),

      fetch(
        `${API_BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=en-US`
      ),

    ]);

    if (!moviesResponse.ok || !genresResponse.ok) {
      throw new Error("Failed to load data from TMDB.");
    }

    const moviesData = await moviesResponse.json();
    const genresData = await genresResponse.json();

    const preparedMovies = moviesData.results
      .slice(0, 20)
      .map((movie) => prepareMovieData(movie, genresData.genres));

    const cards = preparedMovies.map((movie) =>
      createMovieCard(movie)
    );

    moviesGrid.append(...cards);

    statusMessage.remove();

  } catch (error) {

    console.error(error);

    statusMessage.textContent =
      "Could not load movies. Please check your connection and API key.";

  }

}

// ===== Start Application =====

loadPopularMovies();
