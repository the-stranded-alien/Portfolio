// Date maths for the career timeline, kept free of React so it can be tested.
export const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// "July 2026" → 2026.5; "2022-12" → 2022.92; "Present" / "In progress" → today; "2015" → 2015
export function toYear(s, end) {
  if (!s || /present|in progress/i.test(s)) {
    const d = new Date();
    return d.getFullYear() + d.getMonth() / 12;
  }
  const iso = s.trim().match(/^(\d{4})-(\d{1,2})$/);
  if (iso) return Number(iso[1]) + (Number(iso[2]) - 1) / 12 + (end ? 1 / 12 : 0);
  const [m, y] = s.trim().split(/\s+/);
  if (!y) return Number(m) + (end ? 1 : 0);
  return Number(y) + Math.max(0, MONTHS.indexOf(m.toLowerCase())) / 12 + (end ? 1 / 12 : 0);
}

// Short display names: drop the bracketed campus or programme, abbreviate long names
export const short = (name) => name.replace(/\s*(\([^)]*\)|\[[^\]]*\])/g, '').replace(/Jaypee Institute of Information Technology, Noida/, 'JIIT Noida').replace(/ Technologies| Monitoring/, '');

// Greedy rows so overlapping items in one lane stack instead of colliding
export function pack(items) {
  const rows = [];
  items.sort((a, b) => a.from - b.from);
  // A month shared by two back-to-back roles belongs to the new one
  // (an ongoing role hands nothing over: it keeps running beside the new one)
  items.forEach((it, i) => {
    const next = items[i + 1];
    if (next && !it.now && it.to > next.from && it.to - next.from <= 1 / 12 + 0.001) it.to = next.from;
  });
  items.forEach((it) => {
    let r = rows.findIndex((end) => end <= it.from + 0.001);
    if (r === -1) { r = rows.length; rows.push(0); }
    rows[r] = it.now ? Infinity : it.to;
    it.row = r;
  });
  return Math.max(rows.length, 1);
}

// 2026.17 → "March 2026"
export function monthLabel(y) {
  const total = Math.round(y * 12);
  const m = MONTHS[((total % 12) + 12) % 12];
  return `${m[0].toUpperCase()}${m.slice(1)} ${Math.floor(total / 12)}`;
}


// True when a date is still ahead of us (e.g. a programme that starts next month)
export const isUpcoming = (s) => toYear(s) > toYear('Present');
