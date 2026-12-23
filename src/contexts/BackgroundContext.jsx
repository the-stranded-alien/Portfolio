import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BACKGROUND_DEFAULTS, normalizeBackground } from '../lib/background';

// Kept apart from ThemeContext so dragging a slider re-renders the backdrop and
// the settings panel, not the whole page.
const BackgroundContext = createContext();
const KEY = 'portfolio-background';

export const useBackground = () => useContext(BackgroundContext);

export function BackgroundProvider({ children }) {
  const [background, setAll] = useState(() => {
    try {
      return normalizeBackground(JSON.parse(localStorage.getItem(KEY)));
    } catch {
      return BACKGROUND_DEFAULTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(background));
    } catch {
      // Keep the current background when storage is unavailable.
    }
  }, [background]);

  const setBackground = useCallback((patch) => setAll((now) => normalizeBackground({ ...now, ...patch })), []);
  const value = useMemo(() => ({ background, setBackground }), [background, setBackground]);
  return <BackgroundContext.Provider value={value}>{children}</BackgroundContext.Provider>;
}
