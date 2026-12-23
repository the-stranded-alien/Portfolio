import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEMES, resolveTheme } from '../src/lib/themes';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const tokens = (selector) => {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) return {};
  const body = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
};
const base = tokens(':root');
const palette = (id) => {
  const all = { ...base, ...(id === 'light' ? {} : tokens(`:root[data-theme='${id}']`)) };
  const get = (k) => { const v = all[k]; const ref = v.match(/^var\(--([\w-]+)\)$/); return ref ? get(ref[1]) : v; };
  return get;
};
const lum = (hex) => {
  const h = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// Daylight, Ink and Graphite predate these rules and are kept as designed
const KEPT = ['light', 'ink', 'graphite'];

describe.each(THEMES)('$label theme', ({ id, bg, line, colors }) => {
  const get = palette(id);

  it('has picker swatches that match the stylesheet', () => {
    expect([bg, line, ...colors]).toEqual(['bg', 'line', 'violet', 'magenta', 'amber', 'teal'].map(get));
  });

  it('has five distinct page-change colours', () => {
    expect(new Set([1, 2, 3, 4, 5].map((i) => get(`curtain-${i}`))).size).toBe(5);
  });

  it('keeps text readable', () => {
    const bad = [];
    const check = (fg, on, min) => { const c = contrast(fg.startsWith('#') ? fg : get(fg), get(on)); if (c < min) bad.push(`${fg} on ${on}: ${c.toFixed(2)} < ${min}`); };
    for (const s of ['bg', 'surface', 'surface-2']) for (const t of ['text-1', 'text-2', 'text-3']) check(t, s, 4.5);
    if (!KEPT.includes(id)) {
      for (const s of ['bg', 'surface', 'surface-2']) for (const t of ['violet', 'magenta', 'coral', 'amber', 'teal']) check(`${t}-ink`, s, 4.5);
      for (const c of ['violet', 'magenta']) { check('#ffffff', c, 4.5); check(c, 'bg', 3); }
      for (const c of ['coral', 'amber', 'teal', 'cyan']) check('#120d2b', c, 4.5);
    }
    expect(bad).toEqual([]);
  });
});

describe('resolveTheme', () => {
  it('keeps valid themes, moves retired ones and falls back to the system setting', () => {
    expect(resolveTheme('aurora')).toBe('aurora');
    expect(resolveTheme('dim', true)).toBe('ink');
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme('nope')).toBe('light');
  });
});
