import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BACKGROUND_DEFAULTS, BUNDLES, LIMITS, layoutShapes, normalizeBackground, rippleDamping, shapeCount } from '../src/lib/background';

describe('normalizeBackground', () => {
  it('falls back to the defaults for missing or broken settings', () => {
    for (const bad of [null, undefined, 'x', 3, {}, { bundle: 'nope', count: [1], size: 'big', motion: 9, speed: NaN }]) {
      expect(normalizeBackground(bad)).toEqual(BACKGROUND_DEFAULTS);
    }
  });
  it('clamps numbers and puts ranges in order', () => {
    const s = normalizeBackground({ count: [99, -5], size: [90, 20], speed: 50, bundle: 'none' });
    expect(s).toMatchObject({ count: [LIMITS.count.min, LIMITS.count.max], size: [20, 90], speed: LIMITS.speed.max, bundle: 'none' });
  });
});

describe('floating shapes', () => {
  it('shows the fewest on phones and the most on wide screens', () => {
    expect([320, 390, 1280, 2560].map((w) => shapeCount([6, 14], w))).toEqual([6, 6, 14, 14]);
    expect(shapeCount([6, 14], 835)).toBe(10);
  });
  it.each(BUNDLES)('lays $label out on screen, within the size range', ({ id, kinds }) => {
    const shapes = layoutShapes({ bundle: id, size: [20, 60] }, LIMITS.count.max);
    expect(shapes).toHaveLength(LIMITS.count.max);
    expect(new Set(shapes.map((s) => s.kind))).toEqual(new Set(kinds));
    expect(shapes.every((s) => s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100 && s.size >= 20 && s.size <= 60)).toBe(true);
  });
  it('has a drawing for every shape, and each shape in one bundle only', () => {
    const source = readFileSync(new URL('../src/components/Shape.jsx', import.meta.url), 'utf8');
    const kinds = BUNDLES.flatMap((b) => b.kinds);
    expect(new Set(kinds).size).toBe(kinds.length);
    expect(kinds.filter((kind) => !source.includes(`\n  ${kind}: (f) =>`))).toEqual([]);
  });
  it('draws nothing for None', () => expect(layoutShapes({ bundle: 'none', size: [20, 60] }, 10)).toEqual([]));
});

describe('ripples', () => {
  it('keeps the original feel by default and always dies out', () => {
    expect(rippleDamping(BACKGROUND_DEFAULTS.reach)).toBeCloseTo(0.955);
    expect(rippleDamping(LIMITS.reach.max)).toBeLessThan(0.99);
  });
  it('keeps switches that are off, and zero raindrops', () => {
    expect(normalizeBackground({ trail: false, tap: false, rain: 0, pattern: 'waves' })).toMatchObject({ trail: false, tap: false, rain: 0, pattern: 'waves' });
  });
});
