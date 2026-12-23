import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../auth/useAuth';

const Navbar = ({ onShowProfileModal, onScrollToAbout }) => {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showCategoriesDropdown, setShowCategoriesDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCategoriesDropdown(false);
      }
    };
    if (showCategoriesDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCategoriesDropdown]);

  const handleAboutClick = () => {
    if (window.scrollToAbout) window.scrollToAbout();
  };

  const handleHomeClick = () => {
    window.location.href = '/';
  };

  return (
    <nav className={`navbar-main ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-wrapper">
        {/* LOGO SECTION */}
        <div className="navbar-logo-section">
          <button onClick={handleHomeClick} className="navbar-logo-btn">
            <span className="logo-icon-animated">⚔️</span>
            <span className="logo-text">SkillDuels</span>
          </button>
        </div>

        {/* DESKTOP NAVIGATION */}
        <div className="navbar-desktop-nav">
          <div className="nav-items-container">
            <button onClick={handleHomeClick} className="nav-item">
              <span>🏠</span> Home
            </button>

            <div ref={dropdownRef} className="nav-item-with-dropdown">
              <button 
                onClick={() => setShowCategoriesDropdown(!showCategoriesDropdown)}
                className="nav-item"
              >
                <span>🎯</span> Categories
                <span className={`dropdown-indicator ${showCategoriesDropdown ? 'rotated' : ''}`}>▼</span>
              </button>
              {showCategoriesDropdown && (
                <div className="categories-menu">
                  <Link to="/categories/aptitude" className="category-item">
                    📝 Aptitude
                  </Link>
                  <Link to="/categories/dsa" className="category-item">
                    🔗 DSA
                  </Link>
                  <Link to="/categories/java" className="category-item">
                    ☕ Java
                  </Link>
                  <Link to="/categories/javascript" className="category-item">
                    ⚡ JavaScript
                  </Link>
                  <Link to="/categories/python" className="category-item">
                    🐍 Python
                  </Link>
                </div>
              )}
            </div>

            <button onClick={handleAboutClick} className="nav-item">
              <span>ℹ️</span> About
            </button>
          </div>

          {/* AUTH SECTION */}
          <div className="nav-auth-section">
            {!isAuthenticated ? (
              <>
                <button 
                  onClick={() => navigate('/login')}
                  className="btn-nav-outline"
                >
                  Login
                </button>
                <button 
                  onClick={() => navigate('/signup')}
                  className="btn-nav-primary"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/create-match')} className="btn-nav-accent btn-create-match">
                  ➕ Create Match
                </button>
                <button onClick={() => navigate('/join-match')} className="btn-nav-accent btn-join-match">
                  🔗 Join Match
                </button>
                <button onClick={() => navigate('/leaderboard')} className="btn-nav-accent btn-leaderboard">
                  🏆 Leaderboard
                </button>
                {onShowProfileModal && (
                  <button onClick={onShowProfileModal} className="btn-profile">
                    <div className="profile-avatar">
                      {currentUser?.username?.charAt(0)?.toUpperCase() || '👤'}
                    </div>
                    <span className="profile-name">{currentUser?.username}</span>
                  </button>
                )}
                <button onClick={logout} className="btn-nav-logout">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button 
          className="mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <span className={`hamburger ${isMobileMenuOpen ? 'active' : ''}`}></span>
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      {isMobileMenuOpen && (
        <div className="navbar-mobile-nav">
          <button onClick={handleHomeClick} className="mobile-nav-item">
            🏠 Home
          </button>
          <button 
            onClick={() => setShowCategoriesDropdown(!showCategoriesDropdown)}
            className="mobile-nav-item"
          >
            🎯 Categories {showCategoriesDropdown && '▲' || '▼'}
          </button>
          {showCategoriesDropdown && (
            <div className="mobile-categories-menu">
              <Link to="/categories/aptitude" className="mobile-category-item">
                📝 Aptitude
              </Link>
              <Link to="/categories/dsa" className="mobile-category-item">
                🔗 DSA
              </Link>
              <Link to="/categories/java" className="mobile-category-item">
                ☕ Java
              </Link>
              <Link to="/categories/javascript" className="mobile-category-item">
                ⚡ JavaScript
              </Link>
              <Link to="/categories/python" className="mobile-category-item">
                🐍 Python
              </Link>
            </div>
          )}
          <button onClick={handleAboutClick} className="mobile-nav-item">
            ℹ️ About
          </button>
          
          {!isAuthenticated ? (
            <>
              <button 
                onClick={() => navigate('/login')}
                className="mobile-nav-item"
              >
                Login
              </button>
              <button 
                onClick={() => navigate('/signup')}
                className="mobile-nav-item"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/create-match')} className="mobile-nav-item">
                ➕ Create Match
              </button>
              <button onClick={() => navigate('/join-match')} className="mobile-nav-item">
                🔗 Join Match
              </button>
              <button onClick={() => navigate('/leaderboard')} className="mobile-nav-item">
                🏆 Leaderboard
              </button>
              <button onClick={logout} className="mobile-nav-item">
                Logout
              </button>
            </>
          )}
        </div>
      )}

      <style>{`
        /* ===== NAVBAR MAIN ===== */
        .navbar-main {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(56, 81, 112, 0.15);
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .navbar-scrolled {
          background: rgba(255, 255, 255, 0.95);
          box-shadow: 0 4px 20px rgba(56, 81, 112, 0.12);
          backdrop-filter: blur(8px);
        }

        .navbar-wrapper {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0.75rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 2rem;
        }

        /* ===== LOGO SECTION ===== */
        .navbar-logo-section {
          flex-shrink: 0;
        }

        .navbar-logo-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: linear-gradient(135deg, #385170 0%, #142d4c 100%);
          border: none;
          color: #ececec;
          padding: 0.75rem 1.25rem;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 700;
          font-size: 1.1rem;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 4px 12px rgba(56, 81, 112, 0.25);
        }

        .navbar-logo-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 8px 20px rgba(56, 81, 112, 0.35);
        }

        .logo-icon-animated {
          font-size: 1.5rem;
          display: inline-block;
          animation: logoSpin 2s linear infinite;
        }

        @keyframes logoSpin {
          0%, 100% { transform: rotateZ(0deg); }
          50% { transform: rotateZ(15deg); }
        }

        .logo-text {
          background: linear-gradient(90deg, #9fd3c7, #86fde8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ===== DESKTOP NAVIGATION ===== */
        .navbar-desktop-nav {
          display: flex;
          align-items: center;
          gap: 2rem;
          flex: 1;
        }

        .nav-items-container {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          flex: 1;
        }

        .nav-item {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.65rem 1rem;
          font-size: 0.95rem;
          font-weight: 550;
          color: #385170;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
          text-decoration: none;
        }

        .nav-item:hover {
          color: #142d4c;
          background: rgba(159, 211, 199, 0.15);
          transform: translateY(-2px);
        }

        .nav-item span:first-child {
          font-size: 1.1rem;
        }

        /* ===== DROPDOWN ===== */
        .nav-item-with-dropdown {
          position: relative;
        }

        .dropdown-indicator {
          font-size: 0.7rem;
          display: inline-flex;
          transition: transform 0.3s ease;
        }

        .dropdown-indicator.rotated {
          transform: rotateZ(180deg);
        }

        .categories-menu {
          position: absolute;
          top: calc(100% + 0.5rem);
          left: 0;
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 35px rgba(56, 81, 112, 0.18);
          min-width: 200px;
          overflow: hidden;
          border: 1px solid rgba(159, 211, 199, 0.2);
          animation: dropdownSlideDown 0.3s ease-out;
          z-index: 100;
        }

        @keyframes dropdownSlideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .category-item {
          display: block;
          width: 100%;
          text-align: left;
          padding: 0.85rem 1.25rem;
          border: none;
          background: none;
          cursor: pointer;
          color: #385170;
          font-size: 0.9rem;
          transition: all 0.2s ease;
          text-decoration: none;
          border-left: 3px solid transparent;
        }

        .category-item:hover {
          background: rgba(159, 211, 199, 0.1);
          border-left-color: #9fd3c7;
          padding-left: 1.5rem;
          color: #142d4c;
        }

        /* ===== AUTH BUTTONS ===== */
        .nav-auth-section {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }

        .btn-nav-outline {
          background: rgba(255, 255, 255, 0.5);
          color: #385170;
          border: 2px solid rgba(56, 81, 112, 0.25);
          padding: 0.65rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .btn-nav-outline:hover {
          background: rgba(159, 211, 199, 0.15);
          border-color: #9fd3c7;
          color: #142d4c;
          transform: translateY(-2px);
        }

        .btn-nav-primary {
          background: linear-gradient(135deg, #385170 0%, #142d4c 100%);
          color: #ececec;
          border: none;
          padding: 0.65rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          box-shadow: 0 4px 12px rgba(56, 81, 112, 0.25);
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .btn-nav-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(56, 81, 112, 0.35);
        }

        .btn-nav-accent {
          color: white;
          border: none;
          padding: 0.65rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .btn-create-match {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
        }

        .btn-create-match:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
        }

        .btn-join-match {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.25);
        }

        .btn-join-match:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(102, 126, 234, 0.35);
        }

        .btn-leaderboard {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);
        }

        .btn-leaderboard:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(245, 158, 11, 0.35);
        }

        .btn-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(159, 211, 199, 0.15);
          border: 2px solid rgba(159, 211, 199, 0.3);
          border-radius: 20px;
          padding: 0.5rem 1rem 0.5rem 0.5rem;
          cursor: pointer;
          transition: all 0.3s ease;
          color: #385170;
          font-weight: 550;
        }

        .btn-profile:hover {
          background: rgba(159, 211, 199, 0.25);
          border-color: #9fd3c7;
          transform: translateY(-2px);
        }

        .profile-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #9fd3c7, #86fde8);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: #142d4c;
          font-size: 0.9rem;
        }

        .profile-name {
          font-size: 0.9rem;
          max-width: 100px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .btn-nav-logout {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: 2px solid rgba(239, 68, 68, 0.3);
          padding: 0.65rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .btn-nav-logout:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: #ef4444;
          transform: translateY(-2px);
        }

        /* ===== MOBILE MENU ===== */
        .mobile-menu-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          flex-direction: column;
          gap: 0.4rem;
          padding: 0.5rem;
        }

        .hamburger {
          width: 24px;
          height: 2px;
          background: #385170;
          border-radius: 2px;
          transition: all 0.3s ease;
          display: block;
        }

        .hamburger::before,
        .hamburger::after {
          content: '';
          display: block;
          width: 24px;
          height: 2px;
          background: #385170;
          border-radius: 2px;
          transition: all 0.3s ease;
          margin-top: 0.4rem;
        }

        .hamburger.active {
          background: transparent;
        }

        .hamburger.active::before {
          transform: rotate(45deg) translateY(11px);
        }

        .hamburger.active::after {
          transform: rotate(-45deg) translateY(-11px);
        }

        .navbar-mobile-nav {
          display: none;
          flex-direction: column;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.95);
          padding: 1rem;
          border-top: 1px solid rgba(56, 81, 112, 0.15);
          animation: slideDown 0.3s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .mobile-nav-item {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.75rem 1rem;
          text-align: left;
          color: #385170;
          font-weight: 550;
          border-radius: 8px;
          transition: all 0.2s ease;
          font-size: 0.95rem;
        }

        .mobile-nav-item:hover {
          background: rgba(159, 211, 199, 0.15);
          color: #142d4c;
        }

        .mobile-categories-menu {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          background: rgba(159, 211, 199, 0.1);
          border-radius: 8px;
          overflow: hidden;
          margin: 0.25rem 0;
        }

        .mobile-category-item {
          padding: 0.65rem 1.5rem;
          background: none;
          border: none;
          cursor: pointer;
          color: #385170;
          font-size: 0.9rem;
          transition: all 0.2s ease;
          text-decoration: none;
          border-left: 3px solid transparent;
        }

        .mobile-category-item:hover {
          background: rgba(159, 211, 199, 0.2);
          border-left-color: #9fd3c7;
          padding-left: 2rem;
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 992px) {
          .navbar-wrapper {
            padding: 0.65rem 1.5rem;
            gap: 1.5rem;
          }

          .nav-items-container {
            gap: 0.25rem;
          }

          .nav-item {
            padding: 0.55rem 0.75rem;
            font-size: 0.85rem;
          }

          .nav-auth-section {
            gap: 0.5rem;
          }

          .btn-nav-outline,
          .btn-nav-primary,
          .btn-nav-accent,
          .btn-nav-logout {
            padding: 0.55rem 1rem;
            font-size: 0.85rem;
          }
        }

        @media (max-width: 768px) {
          .navbar-desktop-nav {
            display: none;
          }

          .mobile-menu-toggle {
            display: flex;
          }

          .navbar-mobile-nav {
            display: flex;
          }

          .navbar-wrapper {
            padding: 0.65rem 1rem;
            gap: 1rem;
          }

          .navbar-logo-btn {
            padding: 0.65rem 1rem;
            font-size: 0.95rem;
          }

          .logo-text {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .navbar-wrapper {
            padding: 0.5rem 0.75rem;
          }

          .navbar-logo-btn {
            padding: 0.5rem 0.75rem;
          }

          .mobile-nav-item {
            padding: 0.65rem 0.75rem;
            font-size: 0.9rem;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;