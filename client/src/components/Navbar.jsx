import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { count } = useReadingList();
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">Library</Link>
      <div className="nav-links">
        <Link to="/reading-list">
          Reading list <span className="count">{count}</span>
        </Link>
        <Link to="/book-space">Book a space</Link>
        {isLoggedIn ? (
          <button onClick={handleLogout}>Log out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}