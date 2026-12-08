import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { List, LayoutDashboard, LogIn, LogOut, Sun, Moon, Monitor, Menu, X, User, UserPlus, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { usePrefetchUserProfile } from '../pages/PostDetails/hooks/usePrefetchUserProfile';
import { usePrefetchDashboard } from '../pages/Dashboard/hooks/usePrefetchDashboard';
import { usePrefetchPosts } from '../pages/Posts/hooks/usePrefetchPosts';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const navRef = useRef(null);
  const themeMenuRef = useRef(null);
  const location = useLocation();
  const { theme, setTheme } = useTheme();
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
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target)) {
        setShowThemeMenu(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setShowThemeMenu(false);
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

  const THEMES = [
    { value: 'light', label: 'Light', Icon: Sun },
    { value: 'dark', label: 'Dark', Icon: Moon },
    { value: 'auto', label: 'Auto', Icon: Monitor },
  ];
  const activeTheme = theme || 'auto';
  const ActiveThemeIcon = THEMES.find((t) => t.value === activeTheme)?.Icon || Monitor;

  const ThemeToggleDesktop = () => (
    <div className="relative" ref={themeMenuRef}>
      <button
        onClick={() => setShowThemeMenu(!showThemeMenu)}
        className="btn btn-ghost px-2.5"
        aria-label={`Theme: ${activeTheme}. Change theme`}
        aria-expanded={showThemeMenu}
      >
        <ActiveThemeIcon size={18} aria-hidden="true" />
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      {showThemeMenu && (
        <div className="card absolute right-0 mt-2 w-36 p-1 shadow-lg z-50">
          {THEMES.map(({ value, label, Icon }) => (
            <button
              key={value}
              onClick={() => {
                setTheme(value);
                setShowThemeMenu(false);
              }}
              aria-pressed={activeTheme === value}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-left cursor-pointer transition-colors
                ${activeTheme === value
                  ? 'bg-gray-100 text-gray-900 font-medium dark:bg-gray-800 dark:text-white'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const ThemeToggleMobile = () => (
    <div className="flex gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-800">
      {THEMES.map(({ value, label, Icon }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          aria-pressed={activeTheme === value}
          className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-sm cursor-pointer transition-colors
            ${activeTheme === value
              ? 'bg-white text-gray-900 shadow-sm font-medium dark:bg-gray-700 dark:text-white'
              : 'text-gray-600 dark:text-gray-400'}`}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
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
        Log out
      </button>
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800">
      <nav ref={navRef} className="mx-auto max-w-[50rem] px-4" aria-label="Main">
        <div className="flex justify-between items-center h-14">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight
                     bg-gradient-to-r from-blue-600 to-purple-600
                     dark:from-blue-400 dark:to-purple-400
                     bg-clip-text text-transparent"
            onMouseEnter={() => prefetchPosts()}
          >
            <img src="/favicon/favicon.svg" alt="" className="w-8 h-8" />
            StackNova
          </Link>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden btn btn-ghost p-2"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
          >
            {isMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>

          <div className="hidden md:flex items-center gap-0.5">
            {isAuthenticated ? navLinks : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn btn-secondary">
                  <LogIn size={16} aria-hidden="true" />
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary">
                  <UserPlus size={16} aria-hidden="true" />
                  Sign up
                </Link>
              </div>
            )}
            <div className="ml-1">
              <ThemeToggleDesktop />
            </div>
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
                <Link to="/login" className="btn btn-secondary py-2.5">
                  <LogIn size={16} aria-hidden="true" />
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary py-2.5">
                  <UserPlus size={16} aria-hidden="true" />
                  Sign up
                </Link>
              </div>
            )}
            <div className="mt-2">
              <ThemeToggleMobile />
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;