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
  const item = raw && typeof raw === "object" ? raw : {};

  return {
    title: typeof item.title === "string" && item.title.trim() !== ""
      ? item.title.trim()
      : "Без названия",
    genre: typeof item.genre === "string" && item.genre.trim() !== ""
      ? item.genre.trim()
      : "Не указан",
    year: typeof item.year === "number" && !Number.isNaN(item.year)
      ? item.year
      : "—",
    rating: typeof item.rating === "number" && !Number.isNaN(item.rating)
      ? item.rating
      : "—",
    duration: typeof item.duration === "number" && !Number.isNaN(item.duration)
      ? `${item.duration} мин`
      : typeof item.duration === "string" && item.duration.trim() !== ""
        ? item.duration.trim()
        : "—",
    sessions: Array.isArray(item.sessions)
      ? item.sessions.map((s) => String(s))
      : [],
    tags: Array.isArray(item.tags)
      ? item.tags.map((t) => String(t))
      : [],
  };
}

function renderMovies(movies) {
  list.replaceChildren();

  if (!movies || movies.length === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "empty";
    emptyBox.textContent = "Фильмы не найдены.";
    list.append(emptyBox);
    return;
  }

  movies.forEach((movie) => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const meta = document.createElement("p");
    meta.className = "movie-meta";
    meta.textContent = `${movie.genre} • ${movie.year} • Рейтинг: ${movie.rating} • ${movie.duration}`;

    const session = document.createElement("p");
    session.className = "movie-session";
    session.textContent =
      movie.sessions.length > 0
        ? `Ближайший сеанс: ${movie.sessions[0]}`
        : "Сеансы пока не назначены";

    const tagsWrap = document.createElement("div");
    tagsWrap.className = "movie-tags";

    movie.tags.forEach((tagText) => {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = tagText;
      tagsWrap.append(tag);
    });

    card.append(title, meta, session, tagsWrap);
    list.append(card);
  });
}

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  const selectedGenre = genre.value;

  const filtered = allMovies.filter((movie) => {
    const matchesTitle = movie.title.toLowerCase().includes(query);
    const matchesGenre =
      selectedGenre === "" ||
      selectedGenre === "all" ||
      movie.genre.toLowerCase() === selectedGenre.toLowerCase();

    return matchesTitle && matchesGenre;
  });

  summary.textContent = `Показано: ${filtered.length} из ${allMovies.length}`;
  renderMovies(filtered);
}

async function fetchMovies(empty = false) {
  setStatus("Загрузка каталога фильмов...", "info");

  try {
    const url = "/api/movies" + (empty ? "?empty=1" : "");
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Ошибка сервера: ${response.status}`);
    }

    const json = await response.json();
    const rawList = json?.data?.movies;

    if (!Array.isArray(rawList)) {
      throw new Error("Некорректный формат ответа от сервера.");
    }

    allMovies = rawList.map(normalizeMovie);
    applyFilters();

    if (allMovies.length === 0) {
      setStatus("Сервер вернул пустой список фильмов.", "info");
    } else {
      setStatus(`Загружено фильмов: ${allMovies.length}.`, "ok");
    }
  } catch (error) {
    allMovies = [];
    applyFilters();
    setStatus(error.message || "Не удалось загрузить данные.", "error");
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
