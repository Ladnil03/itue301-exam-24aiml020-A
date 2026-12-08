import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!token) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    location.pathname === path ? 'nav-link nav-link-active' : 'nav-link';

  const brandHome = role === 'doctor' ? '/doctor' : '/book';

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <Link to={brandHome} className="navbar-brand">
          MediSlot
        </Link>

        <div className="navbar-links">
          {role !== 'doctor' && (
            <>
              <Link to="/book" className={linkClass('/book')}>
                Book
              </Link>
              <Link to="/my-appointments" className={linkClass('/my-appointments')}>
                My Appointments
              </Link>
            </>
          )}
          {role === 'doctor' && (
            <Link to="/doctor" className={linkClass('/doctor')}>
              Doctor Panel
            </Link>
          )}
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
