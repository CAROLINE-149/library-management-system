import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL;

export default function GenreFilter({ value, onChange }) {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`${API}/genres`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setGenres)
      .catch(() => setGenres([])); // filter just stays at "All genres"
  }, []);

  return (
    <select
      className="genre-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by genre"
    >
      <option value="">All genres</option>
      {genres.map((g) => (
        <option key={g.id} value={g.id}>{g.name}</option>
      ))}
    </select>
  );
}