import { useCallback, useState } from 'react';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // useCallback keeps this function's identity stable, so SearchBar's
  // debounce effect doesn't re-run on every render of HomePage
  const handleSearch = useCallback((value) => {
    setSearch(value);
    setPage(1); // a new search starts from page 1
  }, []);

  const handleGenre = (value) => {
    setGenreId(value);
    setPage(1);
  };

  return (
    <main className="container">
      <h1>Library Catalog</h1>
      <div className="toolbar">
        <SearchBar onSearch={handleSearch} />
        <GenreFilter value={genreId} onChange={handleGenre} />
      </div>
      <BookGrid
        genreId={genreId}
        search={search}
        page={page}
        onPageChange={setPage}
      />
    </main>
  );
}