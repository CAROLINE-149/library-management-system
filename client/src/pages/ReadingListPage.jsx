import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { list, removeBook, clearList } = useReadingList();

  return (
    <main className="container">
      <h1>My reading list</h1>
      {list.length === 0 ? (
        <p className="state">Nothing here yet. <Link to="/">Browse the catalog</Link></p>
      ) : (
        <>
          <ul className="list">
            {list.map((b) => (
              <li key={b.id}>
                <Link to={`/books/${b.id}`}>{b.title}</Link> by {b.author}
                <button onClick={() => removeBook(b.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <button onClick={clearList}>Clear list</button>
        </>
      )}
    </main>
  );
}