// JavaScript by Jairo, Joseph

// Keep this storage key so saved movies and ratings carry over.

const STORAGE_KEY = "movieWatchlistV2";

const defaultMovies = [
  { id: 1, title: "Chainsaw Man - The Movie: Reze Arc", genre: "Action", poster: "", watched: false, rating: 0 },
  { id: 2, title: "The Fast and the Furious: Tokyo Drift", genre: "Action", poster: "", watched: false, rating: 0 },
  { id: 3, title: "The Batman", genre: "Crime", poster: "", watched: false, rating: 0 },
  { id: 4, title: "Pokemon Detective Pikachu", genre: "Sci-Fi", poster: "", watched: false, rating: 0 },
  { id: 5, title: "Resident Evil (2026)", genre: "Horror", poster: "", watched: false, rating: 0 }
];

// Preview information for the five starter movies, keyed by movie ID.
const moviePreviews = {
  1: {
    year: 2025,
    runtime: "1h 40m",
    director: "Tatsuya Yoshihara",
    cast: "Kikunosuke Toya, Reina Ueda, Shiori Izawa",
    synopsis: "Devil hunter Denji meets Reze, a mysterious girl who offers him a glimpse of an ordinary life. Their connection pulls him deeper into a war between devils and hunters.",
    trailerId: "tAzAhDNdehs",
    reviews: "https://www.rottentomatoes.com/m/chainsaw_man_the_movie_reze_arc"
  },
  2: {
    year: 2006,
    runtime: "1h 50m",
    director: "Justin Lin",
    cast: "Lucas Black, Sung Kang, Bow Wow",
    synopsis: "After moving to Tokyo, American teenager Sean Boswell finds his way into the underground drift-racing scene. Learning to handle the city's tight turns puts him on a collision course with its reigning racer.",
    trailerId: "GEa2GtCNolU",
    reviews: "https://www.rottentomatoes.com/m/fast_and_the_furious_tokyo_drift"
  },
  3: {
    year: 2022,
    runtime: "2h 56m",
    director: "Matt Reeves",
    cast: "Robert Pattinson, Zoë Kravitz, Jeffrey Wright",
    synopsis: "A killer leaves a trail of riddles across Gotham. As Batman follows the clues, he uncovers a network of corruption that reaches into his own family's past.",
    trailerId: "mqqft2x_Aa4",
    reviews: "https://www.rottentomatoes.com/m/the_batman"
  },
  4: {
    year: 2019,
    runtime: "1h 44m",
    director: "Rob Letterman",
    cast: "Ryan Reynolds, Justice Smith, Kathryn Newton",
    synopsis: "Searching for his missing father in Ryme City, Tim Goodman teams up with a wisecracking Pikachu he can somehow understand. Their investigation uncovers a threat to humans and Pokémon alike.",
    trailerId: "1roy4o4tqQM",
    reviews: "https://www.rottentomatoes.com/m/pokemon_detective_pikachu"
  },
  5: {
    year: 2026,
    runtime: "1h 34m",
    director: "Zach Cregger",
    cast: "Austin Abrams, Zach Cherry, Kali Reis",
    synopsis: "A medical delivery sends courier Bryan into a night of escalating horror. As the city descends into chaos, finishing the job gives way to staying alive.",
    trailerId: "mNd1gb19A-c",
    reviews: "https://www.rottentomatoes.com/m/resident_evil_2026"
  }
};


let movies = loadMovies();
let currentFilter = "all";
let currentGenre = "all";

// We use localStorage to store data
function saveMovies() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

// geeksforgeeks.org is heavily referenced since an API integration is new to all of us.
function loadMovies() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }

    } catch (error) {
        console.error("Error loading watchlist:", error);
    }

    return defaultMovies.map(movie => ({ ...movie }));
}


const grid = document.getElementById("movie-grid");

// a URL with an id opens the detail view in this same HTML file.
const detailId = new URLSearchParams(window.location.search).get("id");


const sharedData =
    new URLSearchParams(window.location.search).get("shared");

let sharedMovies = [];

if (sharedData) {
    try {
        sharedMovies = JSON.parse(
            decodeURIComponent(
                escape(atob(sharedData))
            )
        );

        if (!Array.isArray(sharedMovies)) {
            sharedMovies = [];
        }

    } catch (error) {
        sharedMovies = [];
        alert("Invalid shared watchlist.");
    }
}



function render() {
    grid.innerHTML = "";

    updateGenreFilter();

    const visible = movies.filter(function(movie) {

        const matchesStatus =
            currentFilter === "all" ||
            (currentFilter === "watched" && movie.watched) ||
            (currentFilter === "to-watch" && !movie.watched);

        const matchesGenre =
            currentGenre === "all" ||
            movie.genre.split(",").map(g => g.trim()).includes(currentGenre);

        return matchesStatus && matchesGenre;
    });

    if (visible.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No movies to show here yet.";
        grid.appendChild(message);
        return;
    }

    visible.forEach(function(movie) {
        grid.appendChild(buildCard(movie));
    });
}

function buildCard(movie) {
  const card = document.createElement("div");
  card.className = "card";

  const poster = document.createElement("div");
  poster.className = "poster";
  const preview = getMoviePreview(movie);

  if (movie.poster || preview) {
    const img = document.createElement("img");
    img.src = movie.poster || trailerArtwork(preview);
    img.alt = movie.poster ? "Poster for " + movie.title : "";

    img.addEventListener("error", function () {
      poster.textContent = movie.title;
    });

    poster.appendChild(img);
  } else {
    poster.textContent = movie.title;
  }

  card.appendChild(poster);

  const title = document.createElement("h2");
  const link = document.createElement("a");
  link.href = "index.html?id=" + encodeURIComponent(movie.id);
  link.textContent = movie.title;
  title.appendChild(link);
  card.appendChild(title);

  const genre = document.createElement("p");
  genre.textContent = movie.genre;
  card.appendChild(genre);

  card.appendChild(buildWatchControls(movie));
  return card;
}


// use the same watched button and stars on both pages.
function buildWatchControls(movie) {
  if (movie.watched) {
    return buildStars(movie);
  }

  const button = document.createElement("button");
  button.textContent = "Mark as watched";

  button.addEventListener("click", function () {
    markWatched(movie.id);
  });

  return button;
}


function buildStars(movie) {
  const row = document.createElement("div");
  row.className = "stars";

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement("span");
    star.textContent = "★";

    if (i <= movie.rating) {
      star.className = "filled";
    }

    star.addEventListener("click", function () {
      setRating(movie.id, i);
    });

    row.appendChild(star);
  }

  return row;
}


function findMovie(id) {
  return movies.find(function (movie) {
    return movie.id === id;
  });
}


function markWatched(id) {
  movies = loadMovies();
  findMovie(id).watched = true;
  saveMovies();
  renderPage();
}


function setRating(id, stars) {
    movies = loadMovies();

    const movie = findMovie(id);

    if (!movie || !movie.watched) {
        return;
    }

    movie.rating = stars;

    saveMovies();
    renderPage();
}


function addMovie(event) {
  event.preventDefault();

  const titleInput = document.getElementById("title-input");
  const genreInput = document.getElementById("genre-input");
  const title = titleInput.value.trim();

  if (title === "") {
    return;
  }

  movies = loadMovies();

  movies.push({
    id: Date.now(),
    title: title,
    genre: genreInput.value,
    poster: "",
    watched: false,
    rating: 0
  });

  titleInput.value = "";
  saveMovies();
  render();
}


if (detailId === null) {
  document.getElementById("genre-filter").addEventListener("change", function(event) {
    currentGenre = event.target.value;
    render();
  });

  document.getElementById("add-form").addEventListener("submit", handleMovieSearch);
}


// Match the title too, since an older watchlist may use the same ID for another film.
function getMoviePreview(movie) {
  const starter = defaultMovies.find(function (entry) {
    return entry.id === movie.id && entry.title === movie.title;
  });

  return starter ? moviePreviews[starter.id] : undefined;
}


function trailerArtwork(preview) {
  return "https://i.ytimg.com/vi/" + preview.trailerId + "/hqdefault.jpg";
}


/**
 * Displays the selected movie's preview information, including its synopsis,
 * artwork, director, cast, reviews, and trailer details when available.
 * Allows users to play the movie trailer directly within the page using an embedded YouTube player.
 */

function renderPreview(movie, preview) {
  const hero = document.getElementById("detail-hero");
  const synopsis = document.getElementById("detail-synopsis");
  const credits = document.getElementById("detail-credits");
  const extras = document.getElementById("detail-extras");

  // Always display the movie description
  synopsis.textContent =
    movie.synopsis ||
    (preview ? preview.synopsis : "No description available.");

  synopsis.hidden = false;

  // Only show additional preview information when available
  hero.hidden = !preview;
  credits.hidden = !preview;
  extras.hidden = false;

  document.getElementById("trailer-heading")
    .closest(".preview-panel").hidden = !preview;

  if (!preview) {
    return;
  }

  const art = document.getElementById("detail-art");

  art.onerror = function () {
    art.hidden = true;
  };

  art.src = trailerArtwork(preview);

  synopsis.textContent = preview.synopsis;

  document.getElementById("detail-director").textContent =
    preview.director;

  document.getElementById("detail-cast").textContent =
    preview.cast;

  document.getElementById("detail-reviews").href =
    preview.reviews;

  document.getElementById("detail-trailer").href =
    "https://www.youtube.com/watch?v=" + preview.trailerId;

  const play = document.getElementById("play-trailer");

  play.onclick = function () {
    const player = document.getElementById("trailer-player");
    const frame = document.createElement("iframe");

    frame.title = movie.title + " trailer";
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;

    frame.src =
      "https://www.youtube-nocookie.com/embed/" +
      preview.trailerId + "?autoplay=1";

    player.replaceChildren(frame);
    player.hidden = false;
    play.hidden = true;
    frame.focus();
  };
}


/**
 * Displays the details of the selected movie from the user's watchlist.
 * Retrieves the movie information, including its title, genre, poster, and synopsis,
 * and displays any available preview information. Also creates the watchlist controls
 * and allows users to remove the movie from their watchlist.
 */

function renderDetail() {
  const movie = movies.find(function (entry) {
    return String(entry.id) === detailId;
  });

  const title = document.getElementById("detail-title");
  const genre = document.getElementById("detail-genre");
  const poster = document.getElementById("detail-poster");
  const controls = document.getElementById("detail-controls");

  if (!movie) {
    title.textContent = "Movie not found";
    genre.textContent = "Open a title from your watchlist to see its details.";
    poster.hidden = true;
    controls.replaceChildren();
    return;
  }

  document.title = movie.title + " | Cue The Credits";
  title.textContent = movie.title;

  const preview = getMoviePreview(movie);

  genre.textContent = preview
    ? [preview.year, movie.genre, preview.runtime].join(" · ")
    : [movie.year, movie.genre].filter(Boolean).join(" · ");

  if (movie.poster) {
    poster.src = movie.poster;
    poster.alt = "Poster for " + movie.title;
    poster.hidden = false;
  } else {
    poster.hidden = true;
  }

  // Display the movie description
  const synopsis = document.getElementById("detail-synopsis");

  if (preview) {
    synopsis.textContent = preview.synopsis;
    synopsis.hidden = false;
  } else if (movie.synopsis) {
    synopsis.textContent = movie.synopsis;
    synopsis.hidden = false;
  } else {
    synopsis.textContent = "No description available.";
    synopsis.hidden = false;
  }

  renderPreview(movie, preview);

  controls.replaceChildren(buildWatchControls(movie));

  // Remove movie button
  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Remove from Watchlist";
  deleteButton.className = "delete-button";

  deleteButton.addEventListener("click", function() {
      removeMovie(movie.id);
  });

  controls.appendChild(deleteButton);
}


function renderPage() {
  if (detailId !== null) {
    renderDetail();
  } else {
    render();
  }
}


document.getElementById("watchlist-view").hidden = detailId !== null;
document.getElementById("watchlist-header").hidden = detailId !== null;
document.getElementById("detail-view").hidden = detailId === null;
document.getElementById("detail-header").hidden = detailId === null;

renderPage();

// Refresh saved values when returning with the browser's Back button.
window.addEventListener("pageshow", function () {
  movies = loadMovies();
  renderPage();
});


// Share Watchlist

function shareWatchlist() {

    const shareData = movies.map(movie => ({
        title: movie.title,
        genre: movie.genre,
        poster: movie.poster,
        watched: movie.watched,
        rating: movie.rating
    }));

    const encoded = btoa(
        unescape(encodeURIComponent(JSON.stringify(shareData)))
    );

    const shareURL =
        window.location.origin +
        window.location.pathname +
        "?shared=" + encodeURIComponent(encoded);

    navigator.clipboard.writeText(shareURL)
        .then(() => {
            alert("Watchlist link copied!");
        })
        .catch(() => {
            prompt("Copy your watchlist link:", shareURL);
        });
}


document.getElementById("share-watchlist")
    .addEventListener("click", function(event) {
        event.preventDefault();
        shareWatchlist();
    });


async function searchTMDB(query) {
    const url =
        `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${TMDB_TOKEN}`,
                accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error("TMDB request failed");
        }

        const data = await response.json();

        return data.results;

    } catch (error) {
        console.error(error);
        alert("Could not retrieve movies.");
        return [];
    }
}


/**
 * Handles the movie search form submission.
 * Prevents the form from refreshing the page, retrieves the user's
 * search query, and searches for matching movies using the TMDB API.
 */

async function handleMovieSearch(event) {
    event.preventDefault();

    const query = document
        .getElementById("title-input")
        .value.trim();

    if (!query) return;

    const results = await searchTMDB(query);

    const container =
        document.getElementById("search-results");

    container.replaceChildren();

    results.forEach(movie => {
        const card = document.createElement("div");
        card.className = "card";

        const poster = document.createElement("img");

        poster.src = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "";

        poster.alt = `Poster for ${movie.title}`;

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const year = document.createElement("p");
        year.textContent = movie.release_date || "Release date unknown";

        const button = document.createElement("button");
        button.textContent = "Add to Watchlist";

        button.addEventListener("click", () => {
            addTMDBMovie(movie);
        });

        card.append(poster, title, year, button);
        container.appendChild(card);
    });
}


function addTMDBMovie(movie) {

    movies = loadMovies();

    const alreadyExists = movies.some(
        entry => entry.tmdbId === movie.id
    );

    if (alreadyExists) {
        alert("This movie is already in your watchlist!");
        return;
    }

    movies.push({
        id: Date.now(),
        tmdbId: movie.id,
        title: movie.title,
        genre: getMovieGenre(movie.genre_ids),
        poster: movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : "",
        year: movie.release_date?.substring(0, 4) || "",
        tmdbRating: movie.vote_average || 0,
        synopsis: movie.overview || "No description available.",
        watched: false,
        rating: 0
    });

    saveMovies();
    render();

    alert("Movie added!");
}


function removeMovie(id) {
    if (!confirm("Are you sure you want to remove this movie?")) {
        return;
    }

    movies = movies.filter(movie => movie.id !== id);
    saveMovies();

    window.location.href = "index.html";
}


function getMovieGenre(ids) {
    const genres = {
        28: "Action",
        12: "Adventure",
        16: "Animation",
        35: "Comedy",
        80: "Crime",
        18: "Drama",
        27: "Horror",
        878: "Sci-Fi",
        53: "Thriller",
        10749: "Romance",
        14: "Fantasy"
    };

    return ids.map(id => genres[id]).filter(Boolean).join(", ")
        || "Other";
}


/* Able to select a filter for a movie genre */

function updateGenreFilter() {
    const genreFilter = document.getElementById("genre-filter");
    const selectedGenre = currentGenre;

    const genres = [...new Set(
        movies.flatMap(movie =>
            movie.genre.split(",").map(genre => genre.trim())
        )
    )].sort();

    genreFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Genres";
    genreFilter.appendChild(allOption);

    genres.forEach(genre => {
        const option = document.createElement("option");
        option.value = genre;
        option.textContent = genre;
        genreFilter.appendChild(option);
    });

    genreFilter.value = genres.includes(selectedGenre)
        ? selectedGenre
        : "all";
}


// Light and Dark Mode Toggle

const themeButtons = document.querySelectorAll(".theme-toggle");

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    themeButtons.forEach(button => {
        button.setAttribute(
            "aria-pressed",
            String(theme === "light")
        );

        button.title = theme === "light"
            ? "Switch to dark mode"
            : "Switch to light mode";
    });
}

function loadTheme() {
    try {
        return localStorage.getItem("movieWatchlistTheme") === "light"
            ? "light"
            : "dark";
    } catch (error) {
        return "dark";
    }
}

applyTheme(loadTheme());

themeButtons.forEach(button => {
    button.addEventListener("click", () => {

        const theme =
            document.documentElement.dataset.theme === "light"
                ? "dark"
                : "light";

        applyTheme(theme);

        try {
            localStorage.setItem("movieWatchlistTheme", theme);
        } catch (error) {
            // Allow theme switching even without browser storage.
        }
    });
});

window.addEventListener("pageshow", () => {
    applyTheme(loadTheme());
});

// Community Reviews by Jairo Velasquez.
// Review card layout inspired by Atom Tickets.
// Reviews are saved locally for each individual movie.

const REVIEW_STORAGE_KEY = "movieCommunityReviews";

function loadReviews() {
    try {
        return JSON.parse(
            localStorage.getItem(REVIEW_STORAGE_KEY)
        ) || {};
    } catch (error) {
        return {};
    }
}

// Display comments associated with the selected movie.
function displayReviews() {
    const reviewList = document.getElementById("review-list");

    if (!reviewList || detailId === null) return;

    const reviews = loadReviews();
    const movieReviews = reviews[detailId] || [];

    reviewList.replaceChildren();

    if (movieReviews.length === 0) {
        const message = document.createElement("p");
        message.className = "no-reviews";
        message.textContent =
            "No reviews yet. Be the first to share your thoughts!";

        reviewList.appendChild(message);
        return;
    }

    movieReviews.forEach(review => {
        const card = document.createElement("article");
        card.className = "review-card";

        const author = document.createElement("h4");
        author.textContent = review.name;

        const date = document.createElement("time");
        date.className = "review-date";
        date.textContent = review.date;

        const comment = document.createElement("p");
        comment.textContent = review.comment;

        card.append(author, date, comment);
        reviewList.appendChild(card);
    });
}

// Allow users to submit reviews on movie-detail pages.
if (detailId !== null) {
    const reviewForm = document.getElementById("review-form");

    reviewForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document
            .getElementById("review-name").value.trim();

        const comment = document
            .getElementById("review-comment").value.trim();

        if (!name || !comment) return;

        const reviews = loadReviews();

        if (!reviews[detailId]) {
            reviews[detailId] = [];
        }

        reviews[detailId].unshift({
            name: name,
            comment: comment,
            date: new Date().toLocaleDateString()
        });

        try {
            localStorage.setItem(
                REVIEW_STORAGE_KEY,
                JSON.stringify(reviews)
            );
        } catch (error) {
            alert("Your review could not be saved.");
            return;
        }

        reviewForm.reset();
        displayReviews();
    });

    displayReviews();
}
