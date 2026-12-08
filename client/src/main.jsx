import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// After a deploy, a tab opened earlier can ask for page chunks that no longer exist.
// Reload once to pick up the new build, at most once a minute to avoid a loop.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('chunkReloadAt') || 0);
  if (Date.now() - last > 60000) {
    event.preventDefault();
    sessionStorage.setItem('chunkReloadAt', String(Date.now()));
    window.location.reload();
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);