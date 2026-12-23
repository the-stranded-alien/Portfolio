// Background settings: what floats behind the page and how it moves.
// Pure data and maths, so tests can cover it without a browser.
export const BUNDLES = [
  { id: 'geometric', label: 'Geometric', kinds: ['ring', 'square', 'plus', 'star', 'zigzag', 'triangle', 'dot'] },
  { id: 'cosmic', label: 'Cosmic', kinds: ['planet', 'sparkle', 'moon', 'rocket', 'comet'] },
  { id: 'code', label: 'Code', kinds: ['braces', 'prompt', 'tag', 'cursor', 'hash'] },
  { id: 'botanical', label: 'Botanical', kinds: ['leaf', 'flower', 'mushroom', 'sprout', 'raindrop'] },
  { id: 'arcade', label: 'Arcade', kinds: ['tetT', 'heart', 'ghost', 'tetS', 'chomper', 'pad'] },
  { id: 'music', label: 'Music', kinds: ['note', 'vinyl', 'headphones', 'cassette', 'speaker'] },
  { id: 'weather', label: 'Weather', kinds: ['sun', 'cloud', 'umbrella', 'bolt', 'snowflake'] },
  { id: 'sea', label: 'Undersea', kinds: ['fish', 'anchor', 'starfish', 'shell', 'jellyfish'] },
  { id: 'cafe', label: 'Café', kinds: ['mug', 'donut', 'cupcake', 'bean', 'cookie'] },
  { id: 'travel', label: 'Travel', kinds: ['balloon', 'pin', 'mountains', 'compass', 'suitcase'] },
  { id: 'study', label: 'Study', kinds: ['pencil', 'book', 'bulb', 'paperplane', 'flask'] },
];

export const MOTIONS = [
  { id: 'float', label: 'Float' },
  { id: 'drift', label: 'Drift' },
  { id: 'spin', label: 'Spin' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'still', label: 'Still' },
];

export const PATTERNS = [
  { id: 'dots', label: 'Dots' },
  { id: 'dashes', label: 'Dashes' },
  { id: 'crosses', label: 'Crosses' },
  { id: 'lines', label: 'Lines' },
  { id: 'grid', label: 'Grid' },
  { id: 'waves', label: 'Waves' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'none', label: 'None' },
];

export const PATTERN_MOTIONS = [
  { id: 'still', label: 'Still' },
  { id: 'flow', label: 'Flow' },
  { id: 'breathe', label: 'Breathe' },
  { id: 'twinkle', label: 'Twinkle' },
];

export const LIMITS = {
  count: { min: 0, max: 40, step: 1 },
  size: { min: 12, max: 140, step: 2 },
  speed: { min: 0.5, max: 2, step: 0.25 },
  gap: { min: 16, max: 72, step: 2 },
  ink: { min: 0.08, max: 0.6, step: 0.02 },
  rain: { min: 0, max: 60, step: 3 },
  strength: { min: 0.25, max: 3, step: 0.25 },
  reach: { min: 1, max: 10, step: 1 },
};

export const BACKGROUND_DEFAULTS = {
  bundle: 'geometric',
  count: [6, 14],
  size: [16, 90],
  motion: 'float',
  speed: 1,
  pattern: 'dots',
  patternMotion: 'still',
  gap: 28,
  ink: 0.22,
  // Ripples: what starts them, how tall they are and how far they travel
  trail: true,
  tap: true,
  rain: 12,
  strength: 1,
  reach: 6,
};

const oneOf = (list, value, fallback) => (list.some((item) => item.id === value) ? value : fallback);
const number = (value, { min, max }, fallback) => (Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback);
const range = (value, limits, fallback) => {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(Number.isFinite)) return fallback;
  return value.map((v) => number(v, limits)).sort((a, b) => a - b);
};

// Saved settings can be old, partial or hand-edited: keep what is valid
export const normalizeBackground = (saved) => {
  const s = saved && typeof saved === 'object' ? saved : {};
  const d = BACKGROUND_DEFAULTS;
  return {
    bundle: oneOf([...BUNDLES, { id: 'none' }], s.bundle, d.bundle),
    count: range(s.count, LIMITS.count, d.count),
    size: range(s.size, LIMITS.size, d.size),
    motion: oneOf(MOTIONS, s.motion, d.motion),
    speed: number(s.speed, LIMITS.speed, d.speed),
    pattern: oneOf(PATTERNS, s.pattern, d.pattern),
    patternMotion: oneOf(PATTERN_MOTIONS, s.patternMotion, d.patternMotion),
    gap: number(s.gap, LIMITS.gap, d.gap),
    ink: number(s.ink, LIMITS.ink, d.ink),
    trail: typeof s.trail === 'boolean' ? s.trail : d.trail,
    tap: typeof s.tap === 'boolean' ? s.tap : d.tap,
    rain: number(s.rain, LIMITS.rain, d.rain),
    strength: number(s.strength, LIMITS.strength, d.strength),
    reach: number(s.reach, LIMITS.reach, d.reach),
  };
};

// Energy a ripple keeps per step: 0.92 dies out quickly, 0.985 crosses the screen
export const rippleDamping = (reach) => 0.91 + reach * 0.0075;

// Fewest shapes on a phone, most on a wide screen
export const shapeCount = ([min, max], width) => {
  const t = Math.min(1, Math.max(0, (width - 390) / (1280 - 390)));
  return Math.round(min + (max - min) * t);
};

// Hand-placed spots so the scene looks composed; `t` is 0 (smallest) to 1 (largest)
const SPOTS = [
  { x: 6, y: 18, t: 0.73, d: 0.25 },
  { x: 88, y: 12, t: 0.51, d: 0.5 },
  { x: 18, y: 72, t: 0.57, d: 0.4 },
  { x: 92, y: 52, t: 0.54, d: 0.65 },
  { x: 8, y: 50, t: 0.19, d: 0.55 },
  { x: 26, y: 90, t: 0.27, d: 0.7 },
  { x: 46, y: 8, t: 0.3, d: 0.8 },
  { x: 72, y: 80, t: 1, d: 0.3 },
  { x: 32, y: 40, t: 0.08, d: 0.9 },
  { x: 62, y: 34, t: 0.24, d: 0.75 },
  { x: 52, y: 64, t: 0.19, d: 0.85 },
  { x: 80, y: 30, t: 0.19, d: 0.95 },
  { x: 74, y: 6, t: 0, d: 0.6 },
  { x: 4, y: 92, t: 0.6, d: 0.45 },
];

// Halton sequence: spreads extra shapes evenly without looking like a grid
const halton = (index, base) => {
  let f = 1;
  let r = 0;
  for (let i = index; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); }
  return r;
};

export const layoutShapes = ({ bundle, size: [small, large] }, count) => {
  const kinds = BUNDLES.find((b) => b.id === bundle)?.kinds;
  if (!kinds) return [];
  return Array.from({ length: count }, (_, i) => {
    const spot = SPOTS[i] || { x: 3 + halton(i, 2) * 92, y: 4 + halton(i, 3) * 90, t: halton(i, 5), d: 0.25 + halton(i, 7) * 0.7 };
    return {
      id: i, x: spot.x, y: spot.y, depth: spot.d,
      kind: kinds[i % kinds.length],
      size: Math.round(small + (large - small) * spot.t),
    };
  });
};
