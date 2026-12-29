import { describe, expect, it } from 'vitest';
import { isUpcoming, monthLabel, pack, short, toYear } from '../src/lib/timeline';

describe('toYear', () => {
  it('turns month names into fractional years', () => {
    expect(toYear('January 2024')).toBe(2024);
    expect(toYear('July 2026')).toBeCloseTo(2026.5);
  });

  it('counts the end month as finished', () => {
    expect(toYear('December 2025', true)).toBeCloseTo(2026);
    expect(toYear('2016', true)).toBe(2017);
  });

  it('treats Present as today', () => {
    const now = new Date();
    expect(toYear('Present')).toBeCloseTo(now.getFullYear() + now.getMonth() / 12);
  });
});

describe('ongoing and upcoming', () => {
  it('treats In progress like Present', () => {
    expect(toYear('In progress')).toBeCloseTo(toYear('Present'));
  });
  it('spots a start date in the future', () => {
    expect(isUpcoming(`January ${new Date().getFullYear() + 1}`)).toBe(true);
    expect(isUpcoming('January 2020')).toBe(false);
  });
});

describe('year-month dates', () => {
  it('reads 2022-12 as December 2022', () => {
    expect(toYear('2022-12')).toBeCloseTo(2022 + 11 / 12);
    expect(monthLabel(toYear('2022-12'))).toBe('December 2022');
  });
  it('labels a month name round trip', () => {
    expect(monthLabel(toYear('March 2026'))).toBe('March 2026');
  });
});

describe('pack', () => {
  const role = (start, end) => ({ from: toYear(start), to: toYear(end, true) });

  it('gives a shared month to the new role and keeps back-to-back roles on one row', () => {
    const a = role('February 2021', 'May 2022');
    const b = role('May 2022', 'July 2023');
    expect(pack([a, b])).toBe(1);
    expect(a.to).toBeCloseTo(b.from);
    expect([a.row, b.row]).toEqual([0, 0]);
  });

  it('keeps an ongoing role whole and stacks a second one under it', () => {
    const main = { from: 2026.5, to: 2027, now: true };
    const side = { from: 2026 + 11 / 12, to: 2027, now: true };
    expect(pack([main, side])).toBe(2);
    expect([main.to, main.row, side.row]).toEqual([2027, 0, 1]);
    const sameMonth = { from: 2026.5, to: 2026 + 11 / 12, now: true };
    expect(pack([sameMonth, { ...side, to: side.from }])).toBe(2);
  });

  it('stacks study that genuinely overlaps', () => {
    const bits = role('January 2024', 'December 2025');
    const iitr = role('May 2025', 'April 2026');
    expect(pack([bits, iitr])).toBe(2);
    expect(iitr.row).toBe(1);
  });
});

describe('short names', () => {
  it('drops the bracketed programme', () => {
    expect(short('BITS Pilani (BITS Pilani Digital)')).toBe('BITS Pilani');
    expect(short('BITS Pilani (Work Integrated Learning Programmes)')).toBe('BITS Pilani');
    expect(short('BITS Pilani [BITS Pilani Digital]')).toBe('BITS Pilani');
  });
});

describe('short', () => {
  it('shortens long institution and company names', () => {
    expect(short('Jaypee Institute of Information Technology, Noida')).toBe('JIIT Noida');
    expect(short('Rugged Monitoring')).toBe('Rugged');
  });
});
