import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SECTIONS } from '../lib/sections';

const TourContext = createContext(null);
const KEY = 'sg-visited-v1';

const load = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  } catch {
    return new Set();
  }
};

export function TourProvider({ children }) {
  const [visited, setVisited] = useState(load);
  // The preloader runs once per browser session; pages hold their hero entrance until it lifts.
  const [introDone, setIntroDone] = useState(() => sessionStorage.getItem('sg-intro') === '1');

  const markVisited = useCallback((path) => {
    setVisited((prev) => {
      if (prev.has(path)) return prev;
      const next = new Set(prev);
      next.add(path);
      localStorage.setItem(KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const finishIntro = useCallback(() => {
    sessionStorage.setItem('sg-intro', '1');
    setIntroDone(true);
  }, []);

  const value = useMemo(
    () => ({
      visited,
      markVisited,
      count: SECTIONS.filter((s) => visited.has(s.path)).length,
      total: SECTIONS.length,
      introDone,
      finishIntro,
    }),
    [visited, markVisited, introDone, finishIntro]
  );
  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export const useTour = () => useContext(TourContext);

export function useMarkVisited(path) {
  const { markVisited } = useTour();
  useEffect(() => markVisited(path), [path, markVisited]);
}
