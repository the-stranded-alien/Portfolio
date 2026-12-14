import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, onScroll, stagger } from 'animejs';
import { useAnime } from '../lib/motion';
import { Briefcase, Degree } from './icons';
import { pack, short, toYear } from '../lib/timeline';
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

export default function CareerTimeline({ work = [], education = [] }) {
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
        dates: `${x.startDate} – ${x.endDate}`, from: toYear(x.startDate), to: toYear(x.endDate, true),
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
  const [picked, setPicked] = useState(() => all.find((i) => i.now)?.id ?? all[0]?.id);
  const cur = all.find((i) => i.id === picked);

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
        <ol className="divide-y-2 divide-dashed divide-[color:var(--text-3)]/30 sm:hidden">
          {[...all].sort((a, b) => b.from - a.from).map((it) => (
            <li key={it.id} className="flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5 shrink-0 rounded-[8px] p-[3px]" style={{ background: it.color }} aria-hidden="true">
                <Logo src={it.logo} size={22} className="block" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-extrabold leading-tight">
                  {it.name}
                  <span className="mono rounded border-2 border-line px-1 text-[10px] font-bold uppercase text-ink-2">{it.kind}</span>
                  {it.now && <span className="mono rounded bg-magenta px-1 text-[10px] font-bold text-white">NOW</span>}
                </div>
                <div className="text-sm text-ink-2">{it.title}</div>
                <div className="mono text-xs text-ink-3">{it.dates}</div>
              </div>
            </li>
          ))}
        </ol>
        <div className="hidden sm:block">
          <div className="relative px-4 pb-4 pt-3 sm:px-6">
            {/* Year grid */}
            <div className="relative ml-[88px] h-7" aria-hidden="true">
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
                        <li key={it.id} className="absolute" style={{ left: pct(it.from), width: `calc(${pct(it.to)} - ${pct(it.from)})`, top: it.row * 46 }}>
                          <button
                            type="button"
                            data-bar
                            onClick={() => setPicked(it.id)}
                            onPointerEnter={() => setPicked(it.id)}
                            aria-pressed={on}
                            aria-label={`${it.title} at ${it.place}, ${it.dates}`}
                            className={`flex h-10 w-full origin-left items-center gap-1.5 overflow-hidden rounded-lg border-[2.5px] border-line px-1.5 text-left text-[12.5px] font-extrabold transition-[box-shadow,transform] duration-150 ${
                              light ? 'text-[#120d2b]' : 'text-white'
                            } ${on ? '-translate-y-0.5 shadow-[4px_4px_0_var(--shadow-ink)]' : 'shadow-[2px_2px_0_var(--shadow-ink)]'}`}
                            style={{ background: it.color }}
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
                            <span className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 whitespace-nowrap text-[12.5px] font-extrabold" aria-hidden="true">
                              {it.name}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {cur && (
          <div className="hidden flex-wrap items-center justify-between gap-3 border-t-[2.5px] border-line bg-[color:var(--surface-2)] px-4 py-3 sm:flex sm:px-6" aria-live="polite">
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 rounded-[8px] p-[3px]" style={{ background: cur.color }} aria-hidden="true">
                <Logo src={cur.logo} size={24} className="block" />
              </span>
              <div className="min-w-0">
                <div className="truncate font-extrabold">{cur.title}</div>
                <div className="truncate text-sm text-ink-2">{cur.place} · {cur.dates}</div>
              </div>
            </div>
            <Link to={cur.to_} className="link-u shrink-0 text-sm font-bold text-accent-ink">
              More in {cur.kind === 'Work' ? 'Work' : 'Education'} →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
