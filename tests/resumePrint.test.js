import { describe, expect, it } from 'vitest';
import { FIT, INKS, PAPERS, RESUME_DEFAULTS, RESUME_FONTS, largestFit, normalizeResume, printable } from '../src/lib/resumePrint';

const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

describe('resume printing', () => {
  it('keeps valid choices and replaces the rest', () => {
    expect(normalizeResume(null)).toEqual(RESUME_DEFAULTS);
    expect(normalizeResume({ ink: 'navy', font: 'comic', length: 'full' })).toEqual({ ...RESUME_DEFAULTS, ink: 'navy', length: 'full' });
  });
  it('has colours that read well on white paper', () => {
    INKS.forEach(({ color }) => expect(1.05 / (luminance(color) + 0.05)).toBeGreaterThan(7));
  });
  it('only offers fonts that exist', () => expect(RESUME_FONTS.every(Boolean)).toBe(true));
  it('finds the largest size that fits', () => {
    expect(largestFit((n) => n <= 87)).toBe(87);
    expect(largestFit(() => true)).toBe(FIT.max);
    expect(largestFit(() => false)).toBe(FIT.min);
  });
  it('subtracts the margins from the paper', () => {
    expect(printable(PAPERS[0])).toEqual({ width: 184, height: 274 });
  });
});
