import { useState, useEffect } from "react";
import "./App.css";

const KEY = import.meta.env.VITE_OMDB_KEY;
const BASE = `https://www.omdbapi.com/?apikey=${KEY}`;

export default function App() {
  const [movies, setMovies] = useState([]);
  const [input, setInput] = useState("avengers");
  const [query, setQuery] = useState("avengers");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Load movies when search or category changes
  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${BASE}&s=${encodeURIComponent(query)}&type=${type}`);
        if (!res.ok) throw new Error("Network error. Please try again.");
        const data = await res.json();
        if (data.Response === "False") throw new Error(data.Error);
        setMovies(data.Search);
      } catch (e) {
        setError(e.message);
        setMovies([]);
      }
      setLoading(false);
    }
    if (query) load();
  }, [query, type]);

  async function openDetails(id) {
    setSelected({});
    setDetailLoading(true);
    try {
      const res = await fetch(`${BASE}&i=${id}&plot=full`);
      const data = await res.json();
      if (data.Response === "False") throw new Error(data.Error);
      setSelected(data);
    } catch (e) {
      setSelected(null);
      setError(e.message);
    }
    setDetailLoading(false);
  }

  function handleSearch(e) {
    e.preventDefault();
    setQuery(input.trim());
  }

  const hasPoster = (p) => p && p !== "N/A";

  return (
    <div className="app">
      <h1>🎬 Movie Explorer</h1>

      <form onSubmit={handleSearch} className="controls">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search movies..."
        />
        <button type="submit">Search</button>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All Categories</option>
          <option value="movie">Movies</option>
          <option value="series">TV Series</option>
          <option value="episode">Episodes</option>
        </select>
      </form>

      {loading && <p className="msg">Loading...</p>}
      {error && <p className="msg error">{error}</p>}

      <div className="grid">
        {movies.map((m) => (
          <div key={m.imdbID} className="card" onClick={() => openDetails(m.imdbID)}>
            {hasPoster(m.Poster) ? (
              <img src={m.Poster} alt={m.Title} />
            ) : (
              <div className="no-img">No Image</div>
            )}
            <h3>{m.Title}</h3>
            <p>{m.Year}</p>
          </div>
        ))}
      </div>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>✕</button>
            {detailLoading ? (
              <p className="msg">Loading details...</p>
            ) : (
              <>
                {hasPoster(selected.Poster) && <img src={selected.Poster} alt={selected.Title} />}
                <div>
                  <h2>{selected.Title}</h2>
                  <p><b>Rating:</b> ⭐ {selected.imdbRating} / 10 ({selected.imdbVotes} votes)</p>
                  <p><b>Released:</b> {selected.Released}</p>
                  <p><b>Runtime:</b> {selected.Runtime}</p>
                  <p><b>Genres:</b> {selected.Genre}</p>
                  <p><b>Director:</b> {selected.Director}</p>
                  <p><b>Actors:</b> {selected.Actors}</p>
                  <p>{selected.Plot}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}