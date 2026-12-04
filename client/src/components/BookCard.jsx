import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="card">
      <h3>{book.title}</h3>
      <p className="author">{book.author}</p>
      {book.genre && <span className="badge">{book.genre.name}</span>}
    </Link>
  );
}