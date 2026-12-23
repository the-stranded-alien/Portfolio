// Font options for the appearance menu. Inter and JetBrains Mono ship with the
// page; the rest load only when chosen, or when the menu opens to show their logos.
// `glyph` + `shape` + `tint` make up each font's logo, set in the font itself.
export const FONTS = [
  { id: 'sans', label: 'Modern', name: 'Inter', family: "'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif", glyph: 'Aa', shape: '10px', tint: 'violet' },
  { id: 'grotesk', label: 'Grotesk', name: 'Space Grotesk', family: "'Space Grotesk Variable', ui-sans-serif, system-ui, sans-serif", glyph: 'G', shape: '3px', tint: 'amber', load: () => import('@fontsource-variable/space-grotesk') },
  { id: 'rounded', label: 'Rounded', name: 'Nunito', family: "'Nunito Variable', ui-rounded, system-ui, sans-serif", glyph: 'a', shape: '999px', tint: 'teal', load: () => import('@fontsource-variable/nunito') },
  { id: 'readable', label: 'Readable', name: 'Atkinson Hyperlegible', family: "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif", glyph: 'Il1', shape: '10px 10px 10px 2px', tint: 'cyan', load: () => import('@fontsource-variable/atkinson-hyperlegible-next') },
  { id: 'serif', label: 'Editorial', name: 'Fraunces', family: "'Fraunces Variable', Georgia, 'Times New Roman', serif", glyph: '&', shape: '999px 999px 6px 6px', tint: 'magenta', load: () => import('@fontsource-variable/fraunces') },
  { id: 'slab', label: 'Slab', name: 'Roboto Slab', family: "'Roboto Slab Variable', Rockwell, Georgia, serif", glyph: 'R', shape: '0px', tint: 'coral', load: () => import('@fontsource-variable/roboto-slab') },
  { id: 'mono', label: 'Mono', name: 'JetBrains Mono', family: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace", glyph: '{}', shape: '2px 12px 2px 12px', tint: 'violet' },
  { id: 'hand', label: 'Playful', name: 'Shantell Sans', family: "'Shantell Sans Variable', 'Comic Sans MS', cursive", glyph: 'hi', shape: '14px 6px 12px 8px', tint: 'amber', load: () => import('@fontsource-variable/shantell-sans') },
];

// Body weight; headings and bold text shift by the same amount (see tailwind.config.js)
export const WEIGHTS = [
  { value: 350, label: 'Light' },
  { value: 450, label: 'Regular' },
  { value: 550, label: 'Medium' },
  { value: 650, label: 'Bold' },
];

export const SIZE = { min: 14, max: 20, base: 16 };
export const TYPE_DEFAULTS = { fontStyle: 'sans', fontWeight: 450, fontSize: SIZE.base };

export const loadFonts = (fonts = FONTS) => Promise.allSettled(fonts.map((f) => f.load?.()));

export const nearestWeight = (value) => (Number.isFinite(value)
  ? WEIGHTS.reduce((a, b) => (Math.abs(b.value - value) < Math.abs(a.value - value) ? b : a)).value
  : TYPE_DEFAULTS.fontWeight);
