// The bar at the top of every page while logged in.
import { NavLink } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

/** Page links, the user's name and the logout button. Hidden when logged out. */
export default function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <header className="navbar">
      <div className="navbar-content">
        <span className="brand">ApplyTrack</span>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/applications">Applications</NavLink>
        </nav>
        <span className="navbar-user">{user.name}</span>
        <button type="button" className="button button-secondary" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}
