import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams(); // the :id from the URL, always a string
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addBook, removeBook, hasBook } = useReadingList();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`${API}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error("This book does not exist.");
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setBook(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  return (
    <main className="container">
      <Link to="/">← Back to catalog</Link>

      {loading && <p className="state">Loading...</p>}
      {error && <p className="state error">{error}</p>}

      {book && (
        <article className="detail">
          <h1>{book.title}</h1>
          <p className="author">by {book.author}</p>
          <dl>
            <dt>Genre</dt>
            <dd>{book.genre?.name ?? "Unknown"}</dd>
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt>Copies</dt>
            <dd>{book.totalCopies}</dd>
          </dl>
          {hasBook(book.id) ? (
            <button onClick={() => removeBook(book.id)}>
              Remove from reading list
            </button>
          ) : (
            <button onClick={() => addBook(book)}>Add to reading list</button>
          )}
        </article>
      )}
    </main>
  );
}
