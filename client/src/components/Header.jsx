import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { List, LayoutDashboard, LogIn, LogOut, Sun, Moon, Menu, X, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { usePrefetchUserProfile } from '../pages/PostDetails/hooks/usePrefetchUserProfile';
import { usePrefetchDashboard } from '../pages/Dashboard/hooks/usePrefetchDashboard';
import { usePrefetchPosts } from '../pages/Posts/hooks/usePrefetchPosts';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navRef = useRef(null);
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const prefetchUserProfile = usePrefetchUserProfile();
  const prefetchDashboard = usePrefetchDashboard();
  const prefetchPosts = usePrefetchPosts();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const linkClasses = (path) => {
    const active = isActive(path);
    return `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
            ${active
        ? 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'}`;
  };

  // Follows the system theme until clicked; switches to the other theme
  const themeToggle = (
    <button
      onClick={toggleTheme}
      className="btn btn-ghost px-2.5"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );

  const navLinks = (
    <>
      <Link to="/" className={linkClasses('/')} onMouseEnter={() => prefetchPosts()}>
        <List size={18} aria-hidden="true" className="md:hidden" />
        Posts
      </Link>
      <Link to="/dashboard" className={linkClasses('/dashboard')} onMouseEnter={() => prefetchDashboard()}>
        <LayoutDashboard size={18} aria-hidden="true" className="md:hidden" />
        Dashboard
      </Link>
      <Link
        to={`/user/${user?.username}`}
        className={linkClasses(`/user/${user?.username}`)}
        onMouseEnter={() => prefetchUserProfile(user?.username)}
      >
        <User size={18} aria-hidden="true" className="md:hidden" />
        Profile
      </Link>
      <button
        onClick={() => {
          logout();
          setIsMenuOpen(false);
        }}
        className={`${linkClasses('')} cursor-pointer`}
      >
        <LogOut size={18} aria-hidden="true" className="md:hidden" />
        Sign out
      </button>
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800">
      <nav ref={navRef} className="mx-auto max-w-[50rem] px-4" aria-label="Main">
        <div className="flex justify-between items-center h-14">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight
                     text-gray-900 dark:text-white transition-colors
                     hover:text-blue-600 dark:hover:text-blue-400"
            onMouseEnter={() => prefetchPosts()}
          >
            <img src="/favicon/favicon.svg" alt="" className="w-7 h-7" />
            StackNova
          </Link>

          <div className="flex items-center gap-1 md:hidden">
            {themeToggle}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="btn btn-ghost p-2"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
            >
              {isMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>

          <div className="hidden md:flex items-center gap-0.5">
            {isAuthenticated ? (
              <>
                {navLinks}
                <div className="ml-1">
                  {themeToggle}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                {themeToggle}
                <Link to="/login" className="btn btn-primary">
                  <LogIn size={16} aria-hidden="true" />
                  Sign in
                </Link>
              </div>
            )}
          </div>
        </div>

        {isMenuOpen && (
          <div
            id="mobile-nav"
            className="md:hidden fixed inset-x-0 top-14 z-50 flex flex-col gap-1 p-4
                     max-h-[calc(100vh-3.5rem)] overflow-y-auto
                     bg-white border-b border-gray-200 shadow-lg
                     dark:bg-gray-900 dark:border-gray-800"
          >
            {isAuthenticated ? navLinks : (
              <div className="flex flex-col gap-2">
                <Link to="/login" className="btn btn-primary py-2.5">
                  <LogIn size={16} aria-hidden="true" />
                  Sign in
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;