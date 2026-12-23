import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SECTIONS } from '../lib/sections';

const TourContext = createContext(null);
const KEY = 'sg-visited-v1';
const INTRO_KEY = 'sg-intro';
const VALID_PATHS = new Set(SECTIONS.map((s) => s.path));

const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return new Set();
    return new Set(raw.filter((p) => VALID_PATHS.has(p)));
  } catch {
    return new Set();
  }
};

const readIntro = () => {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
};

export function TourProvider({ children }) {
  const [visited, setVisited] = useState(load);
  // The preloader runs once per browser session; pages hold their hero entrance until it lifts.
  const [introDone, setIntroDone] = useState(readIntro);

  const markVisited = useCallback((path) => {
    if (!VALID_PATHS.has(path)) return;
    setVisited((prev) => {
      if (prev.has(path)) return prev;
      const next = new Set(prev);
      next.add(path);
      try {
        localStorage.setItem(KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage errors (private mode / quota)
      }
      return next;
    });
  }, []);

  const resetTour = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Ignore storage errors (private mode / quota)
    }
    setVisited(new Set());
  }, []);

  // Keep tour progress synced across browser tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY || e.key === null) setVisited(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Ignore storage errors (private mode / quota)
    }
    setIntroDone(true);
  }, []);

  const value = useMemo(
    () => ({
      visited,
      markVisited,
      resetTour,
      count: SECTIONS.filter((s) => visited.has(s.path)).length,
      total: SECTIONS.length,
      introDone,
      finishIntro,
    }),
    [visited, markVisited, resetTour, introDone, finishIntro]
  );
  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export const useTour = () => useContext(TourContext);

export function useMarkVisited(path) {
  const { markVisited } = useTour();
  useEffect(() => markVisited(path), [path, markVisited]);
}
