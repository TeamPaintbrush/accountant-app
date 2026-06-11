import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Apply saved theme before React mounts (prevents flash)
try {
  const stored = localStorage.getItem('accountant-app-storage');
  if (stored) {
    const parsed = JSON.parse(stored);
    if (parsed?.state?.settings?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }
} catch {}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename="/accountant-app">
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
