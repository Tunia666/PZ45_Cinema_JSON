const list = document.querySelector("#movie-list");
const status = document.querySelector("#status");
const summary = document.querySelector("#summary");
const search = document.querySelector("#search");
const genre = document.querySelector("#genre");
let allMovies = [];

function setStatus(message, kind = "info") {
  status.textContent = message;
  status.dataset.kind = kind;
}

function normalizeMovie(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const toArray = (value) =>
    Array.isArray(value)
      ? value.filter((item) => typeof item === "string" && item.trim())
      : [];
  return {
    title: typeof source.title === "string" ? source.title : "Без названия",
    genre: typeof source.genre === "string" ? source.genre : "Не указан",
    year: Number.isFinite(source.year) ? source.year : "—",
    rating: Number.isFinite(source.rating) ? source.rating : "—",
    duration: Number.isFinite(source.duration) ? source.duration : "—",
    sessions: toArray(source.sessions),
    tags: toArray(source.tags),
  };
}

function renderMovies(movies) {
  list.replaceChildren();
  if (!movies.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Нет фильмов по выбранным условиям.";
    list.append(empty);
    return;
  }
  for (const movie of movies) {
    const card = document.createElement("article");
    card.className = "item";
    const title = document.createElement("h3");
    title.textContent = movie.title;
    const meta = document.createElement("div");
    meta.className = "meta";
    for (const text of [
      movie.genre,
      movie.year + " г.",
      "Рейтинг: " + movie.rating,
      movie.duration + " мин.",
    ]) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = text;
      meta.append(chip);
    }
    const session = document.createElement("p");
    session.textContent =
      "Ближайший сеанс: " + (movie.sessions[0] || "сеансов нет");
    const tags = document.createElement("div");
    tags.className = "meta";
    for (const tag of movie.tags) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = "#" + tag;
      tags.append(chip);
    }
    card.append(title, meta, session, tags);
    list.append(card);
  }
}

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  const selectedGenre = genre.value;
  const filtered = allMovies.filter((movie) => {
    const matchTitle = movie.title.toLowerCase().includes(query);
    const matchGenre =
      selectedGenre === "all" || movie.genre === selectedGenre;
    return matchTitle && matchGenre;
  });
  summary.textContent =
    "Найдено фильмов: " + filtered.length + " из " + allMovies.length;
  renderMovies(filtered);
}

async function fetchMovies(empty = false) {
  setStatus("Загрузка JSON…", "loading");
  try {
    const response = await fetch("/api/movies" + (empty ? "?empty=1" : ""));
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    const movies = data && data.data && data.data.movies;
    if (!Array.isArray(movies)) throw new Error("В ответе нет массива movies");
    allMovies = movies.map(normalizeMovie);
    applyFilters();
    setStatus(
      empty
        ? "Получен пустой ответ: массив movies пуст, ошибок нет."
        : "JSON разобран: фильмов " + allMovies.length + ".",
      "success",
    );
  } catch (error) {
    setStatus("Ошибка обработки JSON: " + error.message, "error");
    allMovies = [];
    applyFilters();
  }
}

document
  .querySelector("#load-button")
  .addEventListener("click", () => fetchMovies());
document
  .querySelector("#clear-button")
  .addEventListener("click", () => fetchMovies(true));
search.addEventListener("input", applyFilters);
genre.addEventListener("change", applyFilters);

fetchMovies();
