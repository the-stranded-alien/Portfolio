import { describe, expect, it } from 'vitest';
import { SECTIONS, isSection, pageTitle } from '../src/lib/sections';

describe('pageTitle', () => {
  it('names the home page with the role', () => {
    expect(pageTitle('/')).toBe('Sahil Gupta | Senior Forward Deployed AI Engineer');
  });

  it('names every other section', () => {
    expect(pageTitle('/skills')).toBe('Skills · Sahil Gupta');
    for (const s of SECTIONS.slice(1)) expect(pageTitle(s.path)).toBe(`${s.name} · Sahil Gupta`);
  });

  it('treats unknown routes as not found', () => {
    expect(isSection('/nope')).toBe(false);
    expect(pageTitle('/nope')).toBe('Page not found · Sahil Gupta');
  });

  it('gives every section a description for search and link previews', () => {
    for (const s of SECTIONS) expect(s.desc?.length).toBeGreaterThan(40);
  });
});
