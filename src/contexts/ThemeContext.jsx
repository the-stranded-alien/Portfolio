import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReduced } from '../lib/motion';
import { THEMES, resolveTheme, startingTheme } from '../lib/themes';
import { UI_STYLES, resolveUi } from '../lib/uiStyles';
import { FONTS, SIZE, TYPE_DEFAULTS, loadFonts, nearestWeight } from '../lib/typography';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

const readAppearance = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('portfolio-appearance') || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
};

export const ThemeProvider = ({ children }) => {
  const savedAppearance = readAppearance();
  const [start] = useState(() => startingTheme({
    saved: localStorage.getItem('theme'),
    auto: localStorage.getItem('theme-auto'),
    prefersDark: window.matchMedia('(prefers-color-scheme: dark)').matches,
  }));
  const [theme, setTheme] = useState(start.theme);
  const [autoTheme, setAutoTheme] = useState(start.auto); // follows the system until one is picked
  const [fontStyle, setFontStyle] = useState(() => (FONTS.some((f) => f.id === savedAppearance.fontStyle) ? savedAppearance.fontStyle : TYPE_DEFAULTS.fontStyle));
  const [fontWeight, setFontWeight] = useState(() => nearestWeight(savedAppearance.fontWeight));
  const [fontSize, setFontSize] = useState(() => (Number.isInteger(savedAppearance.fontSize) && savedAppearance.fontSize >= SIZE.min && savedAppearance.fontSize <= SIZE.max ? savedAppearance.fontSize : SIZE.base));
  const [uiStyle, setUi] = useState(() => resolveUi(savedAppearance.uiStyle));
  const [highContrast, setHighContrast] = useState(() => Boolean(savedAppearance.highContrast));

  useLayoutEffect(() => {
    const root = document.documentElement;
    const { dark, colors, bg } = THEMES.find((item) => item.id === theme);
    // `dark` is shared by every dark theme: it drives the dark: utilities
    root.classList.toggle('dark', dark);
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    localStorage.setItem('theme', theme);
    localStorage.setItem('theme-bar', bg); // read by index.html, like the splash
    localStorage.setItem('theme-splash', JSON.stringify(colors)); // read by index.html
  }, [theme]);

  useEffect(() => { localStorage.setItem('theme-auto', autoTheme ? '1' : '0'); }, [autoTheme]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.fontStyle = fontStyle;
    root.dataset.fontWeight = String(fontWeight);
    root.dataset.ui = uiStyle;
    root.dataset.contrast = highContrast ? 'high' : 'normal';
    const font = FONTS.find((f) => f.id === fontStyle);
    // A style may bring its own font for big titles, unless one was chosen
    const headline = UI_STYLES.find((s) => s.id === uiStyle).headline;
    loadFonts([font, ...FONTS.filter((f) => f.id === headline && fontStyle === TYPE_DEFAULTS.fontStyle)]);
    root.style.setProperty('--font-sans', font.family);
    root.style.setProperty('--type-weight', String(fontWeight));
    root.style.setProperty('--type-shift', String(fontWeight - TYPE_DEFAULTS.fontWeight));
    root.style.setProperty('--type-size', `${fontSize}px`);
    try {
      localStorage.setItem('portfolio-appearance', JSON.stringify({ fontStyle, fontWeight, fontSize, highContrast, uiStyle }));
    } catch {
      // Keep the current appearance when storage is unavailable.
    }
  }, [fontStyle, fontWeight, fontSize, highContrast, uiStyle]);

  // Cross-fades the whole page into its new look
  const fade = useCallback((update) => {
    if (prefersReduced()) {
      update();
      return;
    }
    if (!document.startViewTransition) {
      const root = document.documentElement;
      root.classList.add('theme-animating');
      update();
      window.setTimeout(() => root.classList.remove('theme-animating'), 520);
      return;
    }
    document.startViewTransition(() => flushSync(update));
  }, []);
  const changeTheme = useCallback((next) => {
    if (!THEMES.some((item) => item.id === next)) return;
    setAutoTheme(false);
    if (next !== theme) fade(() => setTheme(next));
  }, [fade, theme]);
  const setUiStyle = useCallback((next) => {
    if (next !== uiStyle && resolveUi(next) === next) fade(() => setUi(next));
  }, [fade, uiStyle]);
  // The system switching between light and dark takes an unpicked theme with it
  useEffect(() => {
    if (!autoTheme) return undefined;
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => fade(() => setTheme(resolveTheme(null, system.matches)));
    system.addEventListener('change', follow);
    return () => system.removeEventListener('change', follow);
  }, [autoTheme, fade]);
  // Everything at once, in a single cross-fade: used to reset, and to undo that
  const applyAppearance = useCallback((next) => fade(() => {
    setTheme(next.theme);
    setAutoTheme(next.autoTheme);
    setUi(next.uiStyle);
    setFontStyle(next.fontStyle);
    setFontWeight(next.fontWeight);
    setFontSize(next.fontSize);
    setHighContrast(next.highContrast);
  }), [fade]);
  const cycleTheme = useCallback(() => {
    const index = THEMES.findIndex((item) => item.id === theme);
    changeTheme(THEMES[(index + 1) % THEMES.length].id);
  }, [changeTheme, theme]);

  return (
    <ThemeContext.Provider value={{
      theme, toggleTheme: cycleTheme, setTheme: changeTheme,
      fontStyle, setFontStyle, fontWeight, setFontWeight, fontSize, setFontSize,
      highContrast, setHighContrast, uiStyle, setUiStyle, autoTheme, applyAppearance,
    }}>{children}</ThemeContext.Provider>
  );
};
