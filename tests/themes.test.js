import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEMES, resolveTheme, startingTheme } from '../src/lib/themes';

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
    expect(resolveTheme(null, true)).toBe('monokai');
    expect(resolveTheme('nope')).toBe('light');
  });
});

describe('startingTheme', () => {
  const start = (saved, auto, prefersDark) => startingTheme({ saved, auto, prefersDark });
  it('follows the system until a theme is picked', () => {
    expect(start(null, null, false)).toEqual({ theme: 'light', auto: true });
    expect(start(null, null, true)).toEqual({ theme: 'monokai', auto: true });
    expect(start('light', '1', true)).toEqual({ theme: 'monokai', auto: true });
  });
  it('keeps a picked theme, even one that matches the system', () => {
    expect(start('light', '0', false)).toEqual({ theme: 'light', auto: false });
    expect(start('light', '0', true)).toEqual({ theme: 'light', auto: false });
    expect(start('dark', '0', true)).toEqual({ theme: 'dark', auto: false });
  });
  it('reads visits from before this was recorded', () => {
    expect(start('dark', null, true)).toEqual({ theme: 'monokai', auto: true });
    expect(start('neon', null, true)).toEqual({ theme: 'neon', auto: false });
  });
  it('matches the colours index.html paints before the app loads', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const [light, dark] = ['light', 'monokai'].map((id) => THEMES.find((t) => t.id === id));
    expect(html).toContain(`'${dark.bg}' : '${light.bg}'`);
    expect(html).toContain(dark.colors.map((c) => `'${c}'`).join(', '));
  });
});
