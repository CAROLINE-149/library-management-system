import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 400 }) {
  const [text, setText] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => onSearch(text.trim()), delay);
    return () => clearTimeout(timer); // cancel if the user typed again
  }, [text, delay, onSearch]);

  return (
    <input
      type="search"
      className="search"
      placeholder="Search by title or author..."
      value={text}
      onChange={(e) => setText(e.target.value)}
      aria-label="Search books"
    />
  );
}