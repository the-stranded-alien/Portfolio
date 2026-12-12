import { describe, expect, it } from 'vitest';
import { rankResults, score } from '../src/lib/search';

const GROUPS = ['Pages', 'Actions', 'Projects', 'Skills'];
const item = (group, label, extra = {}) => ({ group, id: `${group}:${label}`, label, ...extra });
const ALL = [
  item('Pages', 'Skills'),
  item('Pages', 'Work'),
  item('Actions', 'Copy email address'),
  item('Projects', 'Hotel Booking Microservices Platform', { sub: 'Spring Boot · Microservices', keys: 'Spring Boot Kafka-like RabbitMQ' }),
  item('Skills', 'Kafka', { sub: 'Tools & Other' }),
  item('Skills', 'Apache Kafka Streams', { sub: 'Backend' }),
];

describe('score', () => {
  it('ranks prefix over word start over substring over loose letters', () => {
    const prefix = score('kaf', 'kafka');
    const word = score('kaf', 'apache kafka');
    const inside = score('afk', 'mafka');
    const loose = score('kfa', 'kafka');
    expect(prefix).toBeGreaterThan(word);
    expect(word).toBeGreaterThan(inside);
    expect(inside).toBeGreaterThan(loose);
    expect(loose).toBeGreaterThan(0);
  });

  it('does not loosely match when loose is off or the query is one letter', () => {
    expect(score('kfa', 'kafka', false)).toBe(0);
    expect(score('z', 'kafka')).toBe(0);
  });
});

describe('rankResults', () => {
  it('shows pages and actions for an empty query', () => {
    expect(rankResults(ALL, '  ', GROUPS).map((i) => i.group)).toEqual(['Pages', 'Pages', 'Actions']);
  });

  it('puts an exact skill above a loose project match', () => {
    const out = rankResults(ALL, 'kaf', GROUPS);
    expect(out[0].label).toBe('Kafka');
    expect(out[1].label).toBe('Apache Kafka Streams');
  });

  it('keeps each group together', () => {
    const groups = rankResults(ALL, 's', GROUPS).map((i) => i.group);
    const seen = groups.filter((g, k) => g !== groups[k - 1]);
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('returns nothing for a query that matches nothing', () => {
    expect(rankResults(ALL, 'qqqq', GROUPS)).toEqual([]);
  });
});
