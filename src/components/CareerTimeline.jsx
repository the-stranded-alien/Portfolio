import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, onScroll, stagger } from 'animejs';
import { useAnime, prefersReduced } from '../lib/motion';
import { Briefcase, ChevronDown, Degree } from './icons';
import { isUpcoming, monthLabel, pack, short, toYear } from '../lib/timeline';
import { getAssetPath } from '../utils/paths';

// The company or school logo, on a white tile so every logo reads on any bar colour
function Logo({ src, size = 20, className = '' }) {
  if (!src) return null;
  return (
    <img
      src={getAssetPath(src)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-[5px] border-[1.5px] border-[#120d2b] bg-white object-contain p-[1px] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

const WORK = ['var(--violet)', 'var(--magenta)', 'var(--coral)', 'var(--amber)', 'var(--teal)'];
const STUDY = ['var(--cyan)', 'var(--teal)', 'var(--amber)'];
const DARK_FILL = ['var(--violet)', 'var(--magenta)', 'var(--coral)'];

// Certifications and projects as small lettered bubbles. Each bubble is placed at its month;
// one too close to the bubble before it steps down a row so nothing overlaps.
const EXTRA = {
  Certification: { color: 'var(--amber)', ink: '#120d2b', to_: '/certifications', label: 'Cert' },
  Project: { color: 'var(--violet)', ink: '#fff', to_: '/projects', label: 'Project' },
};
const SKIP = new Set(['a', 'an', 'and', 'the', 'to', 'of', 'in', 'with', 'for', 'using', 'on', '&', '-']);
const initials = (title) =>
  title.replace(/[:,()]/g, ' ').split(/\s+/).filter((w) => w && !SKIP.has(w.toLowerCase())).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

function extraPoints(certifications, projects) {
  return [
    ...certifications.map((c, i) => ({ kind: 'Certification', id: `c${i}`, title: c.title, place: c.institute || 'Certification', date: c.date, logo: c.logo })),
    ...projects.filter((p) => p.date).map((p, i) => ({ kind: 'Project', id: `p${i}`, title: p.name, place: p.status ? `Project · ${p.status}` : 'Project', date: p.date })),
  ]
    .map((it) => ({ ...it, at: toYear(it.date) }))
    .filter((it) => Number.isFinite(it.at))
    .sort((x, y) => x.at - y.at || x.kind.localeCompare(y.kind))
    .map((it) => ({ ...it, ...EXTRA[it.kind], from: it.at, name: it.title, dates: monthLabel(it.at), short: initials(it.title) }));
}

// Lay bubbles out in rows: each sits at its month, may slide right by up to 1.5 bubbles
// to make room, and only drops to a new row when that is not enough. `gap` is one bubble in years.
function layout(points, gap) {
  const ends = [];
  return points.map((it) => {
    let row = ends.findIndex((end) => Math.max(it.at, end + gap) - it.at <= gap * 1.5);
    if (row === -1) { row = ends.length; ends.push(-Infinity); }
    const x = Math.max(it.at, ends[row] + gap);
    ends[row] = x;
    return { ...it, row, x };
  });
}

// A logo when there is one, otherwise the item's initials in a bubble
function Mark({ it, size }) {
  if (it.logo) return <Logo src={it.logo} size={size} className="block" />;
  return (
    <span className="display grid place-items-center rounded-[5px] border-[1.5px] border-[#120d2b] text-[10px] leading-none" style={{ width: size, height: size, background: it.color, color: it.ink }}>
      {it.short}
    </span>
  );
}

export default function CareerTimeline({ work = [], education = [], certifications = [], projects = [] }) {
  const lanes = useMemo(() => {
    const w = work.map((x, i) => ({
      id: `w${x.id}`, kind: 'Work', name: short(x.company), title: x.position, place: x.company,
      dates: `${x.startDate} – ${x.endDate}`, from: toYear(x.startDate), to: toYear(x.endDate, true),
      color: WORK[i % WORK.length], now: /present/i.test(x.endDate), to_: '/work', logo: x.logo,
    }));
    const e = education
      .filter((x) => !/class/i.test(x.degree))
      .map((x, i) => ({
        id: `e${x.id}`, kind: 'Study', name: short(x.institution), title: [x.degree, x.field].filter(Boolean).join(', '), place: x.institution,
        dates: isUpcoming(x.startDate) ? `Starts ${x.startDate} · Ends ${x.endDate}` : `${x.startDate} – ${x.endDate}`,
        from: toYear(x.startDate),
        // Not started yet: a short dashed bar marks where it begins
        to: isUpcoming(x.startDate) ? toYear(x.startDate) + 0.5 : toYear(x.endDate, true),
        soon: isUpcoming(x.startDate),
        color: STUDY[i % STUDY.length], to_: '/education', logo: x.logo,
      }));
    return [
      { label: 'Work', Icon: Briefcase, items: w, rows: pack(w) },
      { label: 'Study', Icon: Degree, items: e, rows: pack(e) },
    ];
  }, [work, education]);

  const all = lanes.flatMap((l) => l.items);
  const start = Math.floor(Math.min(...all.map((i) => i.from)));
  const nowY = toYear('Present');
  // One spare year after today leaves room to label the current role
  const end = Math.ceil(nowY + 0.01) + 1;
  const span = end - start;
  const years = Array.from({ length: span + 1 }, (_, i) => start + i);
  const pct = (y) => `${((y - start) / span) * 100}%`;
  const certs = useMemo(() => extraPoints(certifications, projects), [certifications, projects]);
  const nCerts = certs.filter((c) => c.kind === 'Certification').length;
  const nProjects = certs.length - nCerts;
  const certCount = certs.length;
  // Bubble spacing depends on how wide the chart is, so measure it
  const yearsRef = useRef(null);
  const [laneW, setLaneW] = useState(1000);
  useEffect(() => {
    const el = yearsRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setLaneW(e.contentRect.width || 1000));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [more, setMore] = useState(false);
  const [picked, setPicked] = useState(() => all.find((i) => i.now)?.id ?? all[0]?.id);
  const cur = all.find((i) => i.id === picked) || (more && certs.find((c) => c.id === picked));
  const certLane = useRef(null);
  const placed = useMemo(() => layout(certs, (25 / laneW) * span), [certs, laneW, span]);
  const certRows = Math.max(1, ...placed.map((c) => c.row + 1));

  // Collapsing hides the certifications, so fall back to the current role
  const toggleMore = () => {
    if (more && /^[cp]/.test(picked || '')) setPicked(all.find((i) => i.now)?.id ?? all[0]?.id);
    setMore((m) => !m);
  };

  // Points pop in one after another when the row opens
  useEffect(() => {
    if (!more || prefersReduced() || !certLane.current) return;
    animate(certLane.current.querySelectorAll('[data-cert]'), { scale: [0, 1], opacity: [0, 1], duration: 450, delay: stagger(45), ease: 'outBack(2)' });
  }, [more]);

  const root = useAnime(({ root, reduce }) => {
    if (reduce) return;
    animate(root.querySelectorAll('[data-bar]'), {
      scaleX: [0, 1],
      duration: 900,
      delay: stagger(90),
      ease: 'outExpo',
      autoplay: onScroll({ target: root, enter: 'bottom-=80 top', repeat: false }),
    });
  });

  return (
    <section ref={root} className="wrap py-12 sm:py-16" aria-labelledby="tl-title">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
        <h2 id="tl-title" className="display text-4xl uppercase sm:text-6xl" data-reveal="left">Timeline</h2>
        <p className="max-w-md text-[15px] text-ink-2 sm:text-base" data-reveal="right">
          {Math.floor(nowY - Math.min(...lanes[0].items.map((i) => i.from)))}+ years of work, with study running alongside. <span className="hidden sm:inline">Pick a bar for the details.</span>
        </p>
      </div>

      <div className="card overflow-hidden p-0" data-reveal="up">
        <div className="relative">
        <ol className="divide-y-2 divide-dashed divide-[color:var(--text-3)]/30 sm:hidden">
          {[...all, ...(more ? certs : [])].sort((a, b) => b.from - a.from).map((it) => (
            <li key={it.id} className="flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5 shrink-0 rounded-[8px] p-[3px]" style={{ background: it.color }} aria-hidden="true">
                <Mark it={it} size={22} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-extrabold leading-tight">
                  {it.name}
                  <span className="mono rounded border-2 border-line px-1 text-[10px] font-bold uppercase text-ink-2">{EXTRA[it.kind]?.label || it.kind}</span>
                  {it.now && <span className="mono rounded bg-magenta px-1 text-[10px] font-bold text-white">NOW</span>}
                </div>
                <div className="text-sm text-ink-2">{EXTRA[it.kind] ? it.place : it.title}</div>
                <div className="mono text-xs text-ink-3">{it.dates}</div>
              </div>
            </li>
          ))}
        </ol>
        <div className="hidden sm:block">
          <div className="relative px-4 pb-4 pt-3 sm:px-6">
            {/* Year grid */}
            <div ref={yearsRef} className="relative ml-[88px] h-7" aria-hidden="true">
              {years.map((y) => (
                <span key={y} className="mono absolute top-1 -translate-x-1/2 text-[11px] font-bold text-ink-3" style={{ left: pct(y) }}>
                  {y}
                </span>
              ))}
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-[88px] right-0" aria-hidden="true">
                {years.map((y) => (
                  <span key={y} className="absolute inset-y-0 border-l-2 border-dashed border-[color:var(--text-3)] opacity-20" style={{ left: pct(y) }} />
                ))}
                <span className="absolute inset-y-0 z-10 border-l-[3px] border-magenta" style={{ left: pct(nowY) }}>
                  <span className="mono absolute -top-1 left-1.5 rounded bg-magenta px-1 text-[10px] font-bold text-white">NOW</span>
                </span>
              </div>

              {lanes.map((lane) => (
                <div key={lane.label} className="flex border-t-2 border-dashed border-[color:var(--text-3)]/30 py-3 first:border-t-0">
                  <div className="mono flex w-[88px] shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-ink-2">
                    <lane.Icon size={16} /> {lane.label}
                  </div>
                  <ul className="relative flex-1" style={{ height: lane.rows * 46 - 6 }} aria-label={lane.label}>
                    {lane.items.map((it) => {
                      const on = it.id === picked;
                      const light = !DARK_FILL.includes(it.color);
                      const narrow = it.to - it.from < 0.9;
                      return (
                        <li key={it.id} className="absolute" style={{ left: pct(it.from), width: `calc(${pct(it.to)} - ${pct(it.from)})`, minWidth: 38, top: it.row * 46 }}>
                          <button
                            type="button"
                            data-bar
                            onClick={() => setPicked(it.id)}
                            onPointerEnter={() => setPicked(it.id)}
                            aria-pressed={on}
                            aria-label={`${it.title} at ${it.place}, ${it.dates}`}
                            className={`flex h-10 w-full origin-left items-center gap-1.5 overflow-hidden rounded-lg border-[2.5px] border-line px-1.5 text-left text-[12.5px] font-extrabold transition-[box-shadow,transform] duration-150 ${
                              light || it.soon ? 'text-[#120d2b]' : 'text-white'
                            } ${it.soon ? 'border-dashed' : ''} ${on ? '-translate-y-0.5 shadow-[4px_4px_0_var(--shadow-ink)]' : 'shadow-[2px_2px_0_var(--shadow-ink)]'}`}
                            style={{ background: it.soon ? `repeating-linear-gradient(135deg, color-mix(in srgb, ${it.color} 55%, transparent) 0 6px, color-mix(in srgb, ${it.color} 25%, transparent) 6px 12px)` : it.color }}
                          >
                            <span className={`relative flex shrink-0 ${narrow ? 'mx-auto' : ''}`}>
                              <Logo src={it.logo} size={20} />
                              {/* a live dot on the logo marks the current role */}
                              {it.now && (
                                <span className="absolute -right-1 -top-1 flex h-2 w-2">
                                  <span className="absolute inset-0 animate-ping rounded-full bg-white opacity-75" />
                                  <span className="relative h-2 w-2 rounded-full border border-[#120d2b] bg-white" />
                                </span>
                              )}
                            </span>
                            {!narrow && <span className="truncate">{it.name}</span>}
                          </button>
                          {narrow && (
                            <span className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-[12.5px] font-extrabold ${end - it.to < 1 ? 'right-[calc(100%+8px)]' : 'left-[calc(100%+8px)]'}`} aria-hidden="true">
                              {it.name}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              {more && (
                <div id="tl-certs" className="flex border-t-2 border-dashed border-[color:var(--text-3)]/30 py-3">
                  <div className="mono flex w-[88px] shrink-0 flex-col justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-2">
                    <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-line" style={{ background: EXTRA.Certification.color }} /> Certs</span>
                    <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-line" style={{ background: EXTRA.Project.color }} /> Projects</span>
                  </div>
                  <ul ref={certLane} className="relative flex-1" style={{ height: certRows * 26 + 4 }} aria-label="Certifications and projects">
                    {placed.map((c) => {
                      const on = c.id === picked;
                      return (
                        <li key={c.id} className="absolute -translate-x-1/2" style={{ left: pct(c.x), top: c.row * 26 + 2 }}>
                          <button
                            type="button"
                            data-cert
                            onClick={() => setPicked(c.id)}
                            onPointerEnter={() => setPicked(c.id)}
                            aria-pressed={on}
                            aria-label={`${EXTRA[c.kind].label}: ${c.title}, ${c.dates}`}
                            title={c.title}
                            className={`display grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-line text-[9px] leading-none transition-transform duration-150 hover:z-10 hover:scale-125 ${on ? 'z-10 scale-125 shadow-[2px_2px_0_var(--shadow-ink)] ring-2 ring-magenta ring-offset-1' : ''}`}
                            style={{ background: c.color, color: c.ink }}
                          >
                            {c.short}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>


        {certCount > 0 && (
          <button
            type="button"
            onClick={toggleMore}
            aria-expanded={more}
            aria-controls="tl-certs"
            aria-label={more ? 'Hide certifications and projects' : `Show ${nCerts} certifications and ${nProjects} projects`}
            title={more ? 'Hide certifications and projects' : 'Show certifications and projects'}
            className="mono absolute bottom-1.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3 opacity-70 transition-[opacity,color,background-color] hover:bg-[color:var(--surface-2)] hover:text-ink-1 hover:opacity-100 focus-visible:opacity-100 sm:right-4"
          >
            {more ? 'Less' : 'More'}
            <ChevronDown size={11} className={`transition-transform duration-300 ${more ? 'rotate-180' : ''}`} />
          </button>
        )}
        </div>

        {cur && (
          <div className="hidden flex-wrap items-center justify-between gap-3 border-t-[2.5px] border-line bg-[color:var(--surface-2)] px-4 py-3 sm:flex sm:px-6" aria-live="polite">
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 rounded-[8px] p-[3px]" style={{ background: cur.color }} aria-hidden="true">
                <Mark it={cur} size={24} />
              </span>
              <div className="min-w-0">
                <div className="truncate font-extrabold">{cur.title}</div>
                <div className="truncate text-sm text-ink-2">{cur.place} · {cur.dates}</div>
              </div>
            </div>
            <Link to={cur.to_} className="link-u shrink-0 text-sm font-bold text-accent-ink">
              More in {{ Work: 'Work', Study: 'Education', Certification: 'Certifications', Project: 'Projects' }[cur.kind]} →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
