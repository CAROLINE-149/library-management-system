import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'readingList';

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // ignore duplicates
      if (state.some((b) => b.id === action.payload.id)) return state;
      return [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

// Runs once on first render to restore the saved list
function loadInitial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return []; // corrupted JSON or storage blocked: start empty
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [list, dispatch] = useReducer(reducer, [], loadInitial);

  // Persist every time the list changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      /* storage full or unavailable: the list still works in memory */
    }
  }, [list]);

  const value = {
    list,
    count: list.length,
    addBook: (book) =>
      dispatch({
        type: 'ADD_BOOK',
        // store only what the list needs, not the whole API object
        payload: { id: book.id, title: book.title, author: book.author },
      }),
    removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', payload: id }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
    hasBook: (id) => list.some((b) => b.id === id),
  };

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return ctx;
}