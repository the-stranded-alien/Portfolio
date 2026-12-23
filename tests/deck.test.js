import { describe, expect, it } from 'vitest';
import data from '../src/data/portfolio.json';
import { readFileSync } from 'node:fs';
import { bare, clause, deckShapes, deckSlides, textOn, twoRows } from '../src/lib/deck';
import { BACKGROUND_DEFAULTS } from '../src/lib/background';
import { SECTIONS } from '../src/lib/sections';

const slides = deckSlides(data);
const byId = (id) => slides.find((s) => s.id === id);

describe('PDF portfolio slides', () => {
  it('fills the cover from the current job', () => {
    const cover = byId('cover');
    expect(cover.company).toBe(data.work[0].company);
    expect(cover.links.every((l) => /^(https:|mailto:)/.test(l.href))).toBe(true);
  });
  it('leads with live projects, each with a link', () => {
    const { projects, total } = byId('projects');
    expect(projects).toHaveLength(5);
    expect(total).toBe(data.projects.length);
    expect(projects.slice(0, 2).every((p) => p.status === 'Live')).toBe(true);
    expect(projects.every((p) => p.href)).toBe(true);
  });
  it('has every skill area, and a full set of layers', () => {
    const { areas, layers } = byId('skills');
    expect(areas).toHaveLength(Object.keys(data.skills).length);
    expect(layers).toHaveLength(8);
    expect(layers.every((l) => l.items.length > 3)).toBe(true);
  });
  it('stops tags after two rows', () => {
    const items = Array.from({ length: 30 }, () => ({ name: 'TypeScript', icon: 'typescript' }));
    expect(twoRows(items).length).toBe(8);
    expect(twoRows(items.slice(0, 3))).toHaveLength(3);
  });
  it('places the chosen shapes, or none', () => {
    expect(deckShapes('cover', BACKGROUND_DEFAULTS).length).toBeGreaterThan(5);
    expect(deckShapes('cover', { ...BACKGROUND_DEFAULTS, bundle: 'none' })).toEqual([]);
  });
  it('shortens addresses and keeps text readable on fills', () => {
    expect(bare('https://www.guptasahil.in/')).toBe('guptasahil.in');
    expect([textOn('violet'), textOn('amber')]).toEqual(['#fff', '#120d2b']);
  });
  it('follows the tabs of the site, one or two slides each', () => {
    const tabs = slides.map((s) => s.tab.name);
    expect([...new Set(tabs)]).toEqual(SECTIONS.map((s) => s.name));
    expect(SECTIONS.every((s) => tabs.filter((t) => t === s.name).length <= 2)).toBe(true);
  });
  it('shows every job, degree, project and certificate once', () => {
    expect([...byId('work').jobs, ...byId('work-2').jobs].map((j) => j.company)).toEqual(data.work.map((w) => w.company));
    expect(byId('education').degrees.length + byId('education').schools.length).toBe(data.education.length);
    const names = [...byId('projects').projects, ...byId('projects-2').projects].map((p) => p.name);
    expect(new Set(names).size).toBe(data.projects.length);
    expect(byId('certifications').featured.length + byId('certifications').rest.length).toBe(data.certifications.length);
  });
  it('tells the team size once, as the career total', () => {
    const work = JSON.stringify([byId('work'), byId('work-2')]);
    expect(work).not.toMatch(/\d+\+ engineers|engineers and interns/);
    expect(byId('about').points[0]).toContain('25+ engineers');
    expect(byId('now').stats.at(-1)).toMatchObject({ n: '25', label: 'Engineers led and mentored' });
  });
  it('never prints the phone number', () => {
    expect(JSON.stringify(slides)).not.toContain(data.personal.phone);
  });
  it('cuts long points at a clause', () => {
    expect(clause('Built a thing, then another, and one more.', 10)).toBe('Built a thing');
    expect(clause('Short and whole.')).toBe('Short and whole');
  });
  it('darkens the pink of Daylight enough for white text', () => {
    const pink = readFileSync('src/deck.css', 'utf8').match(/'light'\] \.deck-slide \{ --magenta: #(\w{6})/)[1];
    const [r, g, b] = [0, 2, 4].map((k) => parseInt(pink.slice(k, k + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    expect(1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)).toBeGreaterThan(4.5);
  });
});
