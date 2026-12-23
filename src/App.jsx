import React, { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import ArticleDetail from './pages/ArticleDetail';

const API_URL = import.meta.env.VITE_API_URL || 'https://api.usekasi.com';
const SESSION_KEY = 'kasi_blog_analytics_session';
const SESSION_TS_KEY = 'kasi_blog_analytics_ts';
const SESSION_TTL_MS = 30 * 60 * 1000;

function getBlogSessionId() {
  try {
    const now = Date.now();
    let id = localStorage.getItem(SESSION_KEY);
    const lastTs = Number(localStorage.getItem(SESSION_TS_KEY) || 0);
    if (!id || !lastTs || now - lastTs > SESSION_TTL_MS) {
      id =
        (window.crypto && window.crypto.randomUUID && window.crypto.randomUUID()) ||
        Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      localStorage.setItem(SESSION_KEY, id);
    }
    localStorage.setItem(SESSION_TS_KEY, String(now));
    return id;
  } catch {
    return Math.random().toString(36).slice(2);
  }
}

function ScrollAndTrack() {
  const { pathname } = useLocation();
  const lastTrackedRef = useRef('');

  useEffect(() => {
    window.scrollTo(0, 0);

    const trackedPath = pathname === '/' ? '/blog' : `/blog${pathname}`;
    if (lastTrackedRef.current === trackedPath) return;
    lastTrackedRef.current = trackedPath;

    try {
      fetch(`${API_URL}/api/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: trackedPath,
          referrer: document.referrer || '',
          session_id: getBlogSessionId(),
        }),
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {});
    } catch {
      // ignore offline
    }
  }, [pathname]);

  return null;
}

function App() {
  return (
    <Router>
      <ScrollAndTrack />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/article/:slug" element={<ArticleDetail />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}

export default App;
