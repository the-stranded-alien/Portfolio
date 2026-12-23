import { describe, expect, it } from 'vitest';
import { BACKGROUND_DEFAULTS, BUNDLES, LIMITS, layoutShapes, normalizeBackground, shapeCount } from '../src/lib/background';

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
  it('draws nothing for None', () => expect(layoutShapes({ bundle: 'none', size: [20, 60] }, 10)).toEqual([]));
});
