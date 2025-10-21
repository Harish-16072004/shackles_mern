import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="header" role="banner">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="header-container">
        <Link to="/" className="logo" onClick={closeMenu} aria-label="SHACKLES 25-26 Home">
          <span className="logo-text">SHACKLES 25-26</span>
        </Link>

        <button 
          className={`menu-toggle ${menuOpen ? 'active' : ''}`} 
          onClick={toggleMenu}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav 
          className={`nav ${menuOpen ? 'active' : ''}`}
          id="main-navigation"
          role="navigation"
          aria-label="Main navigation"
        >
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/events" onClick={closeMenu}>Events</Link>
          <Link to="/workshops" onClick={closeMenu}>Workshops</Link>
          <Link to="/accommodation" onClick={closeMenu}>Accommodation</Link>
          <Link to="/team" onClick={closeMenu}>Team</Link>
          <Link to="/contact" onClick={closeMenu}>Contact</Link>

          {isAuthenticated ? (
            <>
              {/* Show profile link only for regular users, not admin/coordinator */}
              {user?.role === 'user' && (
                <Link to="/profile" onClick={closeMenu} className="profile-link">
                  <span className="user-name" title={user?.name}>
                    {user?.name && user.name.length > 15 
                      ? `${user.name.substring(0, 15)}...` 
                      : user?.name}
                  </span>
                </Link>
              )}
              
              {/* Show Admin link only for admin/coordinator */}
              {(user?.role === 'admin' || user?.role === 'coordinator') && (
                <Link to="/admin" onClick={closeMenu} className="admin-link">
                  <span title={user?.name}>Admin</span>
                </Link>
              )}
              
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu} className="btn-login">
                Login
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
