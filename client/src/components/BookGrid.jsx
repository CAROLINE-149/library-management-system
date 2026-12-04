import { useEffect, useState } from 'react';
import BookCard from './BookCard';

const API = import.meta.env.VITE_API_URL;
const LIMIT = 12;

export default function BookGrid({ genreId, search, page, onPageChange }) {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const params = new URLSearchParams({ page, limit: LIMIT });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    setLoading(true);
    setError(null);

    fetch(`${API}/books?${params}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setBooks(json.data);
        setMeta(json.meta);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return; // cancelled on purpose, ignore
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [genreId, search, page]);

  if (loading) {
    return (
      <div className="grid">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="card skeleton" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="state error">Couldn't load books: {error}</p>;
  }

  if (books.length === 0) {
    return <p className="state">No books match your search.</p>;
  }

  return (
    <>
      <div className="grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="pager">
          <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            Previous
          </button>
          <span>Page {meta.page} of {meta.totalPages}</span>
          <button
            disabled={page >= meta.totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}