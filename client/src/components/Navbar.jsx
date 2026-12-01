import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavButtonClass = ({ isActive }) =>
    isActive ? 'btn btn-primary' : 'btn btn-ghost';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-dot" aria-hidden="true" />
          TaskFlow
        </Link>

        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={getNavButtonClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={getNavButtonClass}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
