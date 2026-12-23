import { FONTS } from './typography';

// Choices for the styled resume. Every colour is dark enough for small text on
// white paper, and for white text on top of it.
export const INKS = [
  { id: 'black', label: 'Classic', color: '#000000' },
  { id: 'navy', label: 'Navy', color: '#1e3a8a' },
  { id: 'violet', label: 'Violet', color: '#5b21b6' },
  { id: 'teal', label: 'Teal', color: '#0f5f5a' },
  { id: 'forest', label: 'Forest', color: '#166534' },
  { id: 'crimson', label: 'Crimson', color: '#a31621' },
];
export const RESUME_FONTS = ['sans', 'grotesk', 'rounded', 'readable', 'serif', 'slab'].map((id) => FONTS.find((f) => f.id === id));
export const LAYOUTS = [
  { id: 'left', label: 'Left' },
  { id: 'centre', label: 'Centred' },
  { id: 'banner', label: 'Banner' },
];
export const LENGTHS = [
  { id: 'short', label: '1 page', pages: 1 },
  { id: 'full', label: '2 pages', pages: 2 },
];
// Sizes in mm; margins are the same on every paper: 12 top, 13 sides, 11 bottom
export const MARGIN = { top: 12, side: 13, bottom: 11 };
export const PAPERS = [
  { id: 'a4', label: 'A4', width: 210, height: 297, css: 'A4' },
  { id: 'letter', label: 'US Letter', width: 215.9, height: 279.4, css: 'letter' },
];

export const RESUME_DEFAULTS = { length: 'short', ink: 'black', font: 'sans', layout: 'left', paper: 'a4' };

const oneOf = (list, id, fallback) => (list.some((item) => item.id === id) ? id : fallback);
export const normalizeResume = (saved) => {
  const s = saved && typeof saved === 'object' ? saved : {};
  const d = RESUME_DEFAULTS;
  return {
    length: oneOf(LENGTHS, s.length, d.length),
    ink: oneOf(INKS, s.ink, d.ink),
    font: oneOf(RESUME_FONTS, s.font, d.font),
    layout: oneOf(LAYOUTS, s.layout, d.layout),
    paper: oneOf(PAPERS, s.paper, d.paper),
  };
};

export const byId = (list, id) => list.find((item) => item.id === id);
export const printable = (paper) => ({
  width: paper.width - MARGIN.side * 2,
  height: paper.height - MARGIN.top - MARGIN.bottom,
});

// Largest text scale that still fits, in whole percent
export const FIT = { min: 60, max: 108 };
export const largestFit = (fits, { min, max } = FIT) => {
  let low = min;
  let high = max;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (fits(mid)) low = mid;
    else high = mid - 1;
  }
  return low;
};
