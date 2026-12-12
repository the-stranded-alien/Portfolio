// Ranks how well a query fits a label: prefix > word start > substring > letters in order
export function score(q, text, loose = true) {
  const t = text.toLowerCase();
  if (t.startsWith(q)) return 100 - t.length / 100;
  const at = t.indexOf(q);
  if (at > 0 && /[\s(/&·-]/.test(t[at - 1])) return 80 - at / 100;
  if (at > 0) return 60 - at / 100;
  if (!loose) return 0;
  let i = 0;
  for (const ch of t) if (ch === q[i]) i += 1;
  return i === q.length && q.length > 1 ? 20 : 0;
}

// Palette results: with no query, pages and actions; otherwise matches per group
// (5 each, 8 skills), groups ordered by their best match so an exact skill
// beats a loose project match.
export function rankResults(all, q, groupOrder) {
  const query = q.trim().toLowerCase();
  if (!query) return all.filter((i) => i.group === 'Pages' || i.group === 'Actions');
  const scored = all
    .map((i) => ({ i, s: Math.max(score(query, i.label), score(query, i.sub || '', false) * 0.5, i.keys ? score(query, i.keys, false) * 0.6 : 0) }))
    .filter((x) => x.s > 0);
  const groups = groupOrder.map((g) => {
    const hits = scored.filter((x) => x.i.group === g).sort((a, b) => b.s - a.s).slice(0, g === 'Skills' ? 8 : 5);
    return { g, best: hits[0]?.s ?? 0, hits };
  }).filter((x) => x.hits.length);
  groups.sort((a, b) => b.best - a.best || groupOrder.indexOf(a.g) - groupOrder.indexOf(b.g));
  return groups.flatMap((x) => x.hits.map((h) => h.i));
}
