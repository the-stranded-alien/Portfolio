// Theme list for the picker and command palette. The palettes themselves are in
// src/index.css; `colors` mirrors --violet, --magenta, --amber, --teal there
// (tests/themes.test.js keeps the two in step). They also tint click sparks and
// the loading splash, which need plain values rather than CSS variables.
export const THEMES = [
  { id: 'light', label: 'Daylight', dark: false, bg: '#f1ecff', line: '#120d2b', colors: ['#6a1bff', '#ff2d95', '#ffb000', '#00c49a'] },
  { id: 'ink', label: 'Ink', dark: false, bg: '#eeeae1', line: '#242523', colors: ['#334b80', '#a63d4b', '#d49c35', '#427d70'] },
  { id: 'graphite', label: 'Graphite', dark: false, bg: '#e9ecef', line: '#1d252c', colors: ['#38434e', '#58636d', '#aeb6bd', '#89939c'] },
  { id: 'ocean', label: 'Tidal', dark: false, bg: '#cbedf2', line: '#06283d', colors: ['#0a5fb4', '#c9305a', '#ffc857', '#12c2b5'] },
  { id: 'forest', label: 'Canopy', dark: false, bg: '#dbe8c9', line: '#14291a', colors: ['#1a7340', '#a63a5e', '#f2b632', '#7cc25a'] },
  { id: 'sunset', label: 'Afterglow', dark: false, bg: '#ffdcc4', line: '#3b1230', colors: ['#cf2f45', '#8a2f8f', '#ffb52e', '#f79ab8'] },
  { id: 'dark', label: 'Night', dark: true, bg: '#150936', line: '#e6dbff', colors: ['#8447f5', '#a832d6', '#e3c8ff', '#a3a5ff'] },
  { id: 'aurora', label: 'Aurora', dark: true, bg: '#03161c', line: '#c9fff0', colors: ['#0b7f62', '#8748d6', '#c6ff8a', '#2ff0b0'] },
  { id: 'neon', label: 'Neon', dark: true, bg: '#050510', line: '#00f0ff', colors: ['#dc0078', '#6a35ff', '#f9f002', '#00f0ff'] },
  { id: 'monokai', label: 'Monokai', dark: true, bg: '#1d1e19', line: '#f8f8f2', colors: ['#d61c62', '#7a5cd6', '#e6db74', '#a6e22e'] },
  { id: 'espresso', label: 'Espresso', dark: true, bg: '#1f120b', line: '#f6dfc0', colors: ['#ad5218', '#a8453c', '#f3b75b', '#dcc59d'] },
  { id: 'pitch-black', label: 'Pitch Black', dark: true, bg: '#000000', line: '#f2f2f2', colors: ['#d92d1c', '#666666', '#ffffff', '#bdbdbd'] },
];

// Themes that were removed, mapped to the closest one that is still here
const RETIRED = { dim: 'ink' };

export const resolveTheme = (saved, prefersDark = false) => {
  const id = RETIRED[saved] || saved;
  if (THEMES.some((t) => t.id === id)) return id;
  return prefersDark ? 'monokai' : 'light';
};

// Which theme to open with. `auto` means it follows the system setting (Daylight
// or Monokai) until the visitor picks one. Older visits saved a theme without
// saying which it was: the default of that time (Daylight or Night, matching the
// system) counts as never picked. index.html repeats this before first paint.
export const startingTheme = ({ saved, auto, prefersDark }) => {
  const system = resolveTheme(null, prefersDark);
  if (!saved || auto === '1') return { theme: system, auto: true };
  if (auto !== '0' && saved === (prefersDark ? 'dark' : 'light')) return { theme: system, auto: true };
  return { theme: resolveTheme(saved, prefersDark), auto: false };
};

// Colour used for a theme's icon on its own background
export const themeIconColor = (t) => (t.dark ? t.colors[2] : t.colors[0]);
