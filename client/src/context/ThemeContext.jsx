import { createContext, useContext, useEffect, useState } from 'react';

// The site follows the system theme unless the visitor picks the other one.
// A pick is stored in localStorage ('light' or 'dark'); no stored value means
// "follow the system". index.html applies the same rule before first paint.

const ThemeContext = createContext();

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

const readOverride = () => {
  try {
    const theme = localStorage.getItem('theme');
    return theme === 'light' || theme === 'dark' ? theme : null;
  } catch {
    return null; // storage unavailable
  }
};

const writeOverride = (theme) => {
  try {
    if (theme) localStorage.setItem('theme', theme);
    else localStorage.removeItem('theme');
  } catch {
    // storage unavailable: the choice lasts until reload
  }
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const override = readOverride();
    return override ? override === 'dark' : darkQuery().matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Follow system changes while there's no override
  useEffect(() => {
    const query = darkQuery();
    const handleChange = () => {
      if (!readOverride()) setIsDark(query.matches);
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    // Picking what the system already uses clears the override, so the site
    // follows the system again
    writeOverride(next === darkQuery().matches ? null : next ? 'dark' : 'light');
    setIsDark(next);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
