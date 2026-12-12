import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, onScroll, stagger } from 'animejs';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { useAnime, revealAll, prefersReduced } from '../lib/motion';
import { SkillLogo } from '../lib/skillIcons';
import { Brain, Chart, Close, Cloud, Code, Cpu, Database, Link, Rocket, Server, Settings, Shield, Star } from '../components/icons';

const META = {
  'Generative AI & Agentic AI': { Icon: Brain, color: 'var(--violet)', fg: '#fff' },
  'Backend Development': { Icon: Server, color: 'var(--magenta)', fg: '#fff' },
  Databases: { Icon: Database, color: 'var(--amber)', fg: '#120d2b' },
  'Cloud & DevOps': { Icon: Cloud, color: 'var(--teal)', fg: '#120d2b' },
  Security: { Icon: Shield, color: 'var(--teal)', fg: '#120d2b' },
  Integrations: { Icon: Link, color: 'var(--cyan)', fg: '#120d2b' },
  'Engineering & Delivery': { Icon: Rocket, color: 'var(--amber)', fg: '#120d2b' },
  'Programming Languages': { Icon: Code, color: 'var(--cyan)', fg: '#120d2b' },
  'Tools & Other': { Icon: Settings, color: 'var(--coral)', fg: '#120d2b' },
  'Frontend Development': { Icon: Cpu, color: 'var(--violet)', fg: '#fff' },
  'Data Science': { Icon: Chart, color: 'var(--magenta)', fg: '#fff' },
};

// How well I know each skill: honest tiers instead of one number per area
const TIERS = {
  daily: { label: 'Daily driver', short: 'Daily' },
  production: { label: 'Shipped to production', short: 'Production' },
  familiar: { label: 'Familiar', short: 'Familiar' },
};
const TIER_ORDER = ['daily', 'production', 'familiar'];
// Big areas take a full row with their sections side by side
const isWide = (c) => c.items.length >= 10;

const label = (name) => name.replace(' & ', ' &\n').replace(' Development', '\nDev');
const norm = (v) => (typeof v === 'string' ? { name: v, tier: 'production' } : v);
const matcher = (query, tier) => {
  const q = query.trim().toLowerCase();
  return (s) => (!q || s.name.toLowerCase().includes(q) || s.group?.toLowerCase().includes(q)) && (tier === 'all' || s.tier === tier);
};

// Hand-drawn SVG radar: same look as before without shipping a chart library.
// Area labels are real buttons, so the map is clickable and keyboard reachable.
const RW = 600;
const RH = 470;
const RC = { x: RW / 2, y: RH / 2 + 4 };
const RR = 168;
const LEVELS = 5;
const at = (i, n, r) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return [RC.x + Math.cos(a) * r, RC.y + Math.sin(a) * r];
};
const ring = (n, r) => Array.from({ length: n }, (_, i) => at(i, n, r).join(',')).join(' ');

function SkillRadar({ cats, active, focus, onPick }) {
  const shape = useRef(null);
  const [tip, setTip] = useState(null);
  const n = cats.length;
  const vals = cats.map(([, c]) => c.rating ?? 5);
  const pts = vals.map((v, i) => at(i, n, (RR * v) / 5));
  const hl = focus ?? active;
  // The three skills that best represent each area: daily drivers first, in data order
  const tops = useMemo(
    () => cats.map(([, c]) => c.items.map(norm).sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)).slice(0, 3)),
    [cats]
  );

  // Grow the shape out of the centre once it scrolls into view
  useEffect(() => {
    const el = shape.current;
    if (!el || prefersReduced()) return undefined;
    el.style.transform = 'scale(0)';
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      animate(el, { scale: [0, 1], duration: 1400, ease: 'outElastic(1, .55)' });
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className="relative mx-auto aspect-[600/470] w-full max-w-[600px]"
      role="group"
      aria-label="Skill areas"
      onPointerLeave={() => setTip(null)}
    >
      <svg viewBox={`0 0 ${RW} ${RH}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <g stroke="var(--text-3)" strokeOpacity="0.35" fill="none" strokeWidth="1.5">
          {Array.from({ length: LEVELS }, (_, l) => (
            <polygon key={l} points={ring(n, (RR * (l + 1)) / LEVELS)} />
          ))}
          {cats.map((_, i) => {
            const [x, y] = at(i, n, RR);
            return <line key={i} x1={RC.x} y1={RC.y} x2={x} y2={y} strokeWidth={hl === i ? 2.5 : 1} strokeOpacity={hl === i ? 0.9 : 0.35} />;
          })}
        </g>
        <g ref={shape} style={{ transformOrigin: `${RC.x}px ${RC.y}px`, transformBox: 'view-box' }}>
          <polygon
            points={pts.map((p) => p.join(',')).join(' ')}
            fill="var(--violet)"
            fillOpacity="0.55"
            stroke="var(--line)"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {pts.map(([x, y], i) => (
            <rect
              key={i}
              x={x - 5}
              y={y - 5}
              width="10"
              height="10"
              fill={hl === i ? 'var(--magenta)' : 'var(--amber)'}
              stroke="var(--line)"
              strokeWidth="2.5"
              onPointerEnter={() => setTip(i)}
            />
          ))}
        </g>
      </svg>
      {cats.map(([name], i) => {
        const [x, y] = at(i, n, RR + 30);
        const dx = x - RC.x;
        const align = Math.abs(dx) < 8 ? '-50%' : dx > 0 ? '0%' : '-100%';
        return (
          <button
            key={name}
            type="button"
            onClick={() => onPick(i)}
            onPointerEnter={() => setTip(i)}
            onFocus={() => setTip(i)}
            onBlur={() => setTip(null)}
            className={`absolute whitespace-pre rounded-[5px] border-2 px-1.5 py-0.5 text-center text-[10px] font-bold leading-[1.2] transition-colors sm:text-xs ${
              hl === i
                ? 'border-[color:var(--line)] bg-amber font-extrabold text-[#120d2b]'
                : 'border-transparent text-[color:var(--text-1)] hover:border-[color:var(--line)] hover:bg-[color:var(--surface)]'
            }`}
            style={{ left: `${(x / RW) * 100}%`, top: `${(y / RH) * 100}%`, transform: `translate(${align}, -50%)` }}
            aria-pressed={active === i}
          >
            {label(name)}
            <span className="sr-only">: {name}. Top skills: {tops[i].map((t) => t.name).join(', ')}. Show only this area</span>
          </button>
        );
      })}
      {tip != null && (() => {
        // Card sits on the inner side of the point so it never leaves the map
        const [x, y] = pts[tip];
        const left = x > RC.x;
        return (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 w-[200px] rounded-xl border-[2.5px] border-line bg-[color:var(--surface)] p-3 shadow-[4px_4px_0_var(--shadow-ink)]"
            style={{
              left: `${(x / RW) * 100}%`,
              top: `${(y / RH) * 100}%`,
              transform: `translate(${left ? 'calc(-100% - 12px)' : '12px'}, ${y > RC.y ? 'calc(-100% + 8px)' : '-8px'})`,
            }}
          >
            <div className="mono mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">{cats[tip][0]}</div>
            <ul className="space-y-1.5">
              {tops[tip].map((t) => (
                <li key={t.name} className="flex items-center gap-2 text-[13px] font-bold leading-tight text-ink-1">
                  {t.icon ? <SkillLogo slug={t.icon} size={14} className="shrink-0" /> : <span className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate">{t.name}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })()}
    </div>
  );
}

function SkillChip({ s, match, proof, open, onPick }) {
  const t = TIERS[s.tier] || TIERS.production;
  const tone = open ? '!bg-violet !text-white' : match ? '!bg-amber !text-[#120d2b]' : '';
  const inner = (
    <>
      {s.icon && <SkillLogo slug={s.icon} size={13} className="shrink-0" />}
      <span className={proof ? 'underline decoration-dotted decoration-2 underline-offset-[3px]' : ''}>{s.name}</span>
      <span className="sr-only">, {t.label}</span>
    </>
  );
  // Skills with evidence open a note on where they were used
  if (proof) {
    return (
      <button type="button" data-chip title={`${t.label} · see where I used it`} aria-expanded={open} onClick={() => onPick(open ? null : s.name)} className={`chip !gap-1.5 cursor-pointer ${tone}`}>
        {inner}
      </button>
    );
  }
  return <span data-chip title={t.label} className={`chip !gap-1.5 ${tone}`}>{inner}</span>;
}

function ProofNote({ name, notes, color, onClose }) {
  const box = useRef(null);
  useEffect(() => {
    if (!prefersReduced() && box.current) animate(box.current, { opacity: [0, 1], y: [-8, 0], duration: 350, ease: 'outExpo' });
  }, [name]);
  return (
    <div ref={box} role="region" aria-label={`Where I used ${name}`} className="mt-4 rounded-xl border-2 border-line p-3 shadow-[3px_3px_0_var(--shadow-ink)]" style={{ background: `color-mix(in srgb, ${color} 16%, var(--surface))` }}>
      <div className="flex items-start justify-between gap-3">
        <p className="mono text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">Where I used <span className="text-ink-1">{name}</span></p>
        <button type="button" onClick={onClose} aria-label="Close" className="shrink-0"><Close size={14} /></button>
      </div>
      <ul className="mt-1.5 space-y-1 text-sm font-semibold">
        {notes.map((n) => {
          const [where, what] = n.includes(': ') ? n.split(/: (.*)/s) : [null, n];
          return (
            <li key={n} className="flex gap-2">
              <span aria-hidden="true">→</span>
              <span>{where && <span className="font-extrabold">{where}</span>}{where && ' · '}<span className="text-ink-2">{what}</span></span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SkillCard({ name, c, i, query, tier, proof, onEnter, onLeave }) {
  const [picked, setPicked] = useState(null);
  const m = META[name] || { Icon: Star, color: 'var(--amber)', fg: '#120d2b' };
  const r = c.rating ?? 5;
  const filtering = !!query.trim() || tier !== 'all';
  const q = query.trim().toLowerCase();
  const wide = isWide(c);

  // Strongest first: daily drivers, then production, then familiar
  const items = useMemo(
    () => c.items.map(norm).sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)),
    [c.items]
  );
  const visibleAll = filtering ? items.filter(matcher(query, tier)) : items;
  const shown = visibleAll;

  // Every card reads as sub-sections, in the order the data lists them
  const groups = [...new Set(c.items.map(norm).map((s) => s.group).filter(Boolean))];
  const sections = groups.length
    ? groups.map((g) => [g, shown.filter((s) => s.group === g)]).filter(([, l]) => l.length)
    : [[null, shown]];

  if (filtering && !visibleAll.length) return null;

  return (
    <article className={`card brutal-hover flex h-full flex-col p-4 sm:p-6 `} onPointerEnter={() => onEnter(i)} onPointerLeave={onLeave}>
      <div className="flex items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[2.5px] border-line shadow-[3px_3px_0_var(--shadow-ink)] sm:h-14 sm:w-14 sm:rounded-2xl" style={{ background: m.color, color: m.fg }}>
          <m.Icon size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-extrabold leading-tight tracking-tight sm:text-xl">{name}</h3>
          <div className="mono text-xs font-bold text-ink-3">
            {filtering ? `${visibleAll.length} of ${items.length} match` : `${items.length} skills`}
          </div>
        </div>
        <div className="flex items-end gap-1" data-meter aria-label={`Rated ${r} out of 5`} role="img">
          {[1, 2, 3, 4, 5].map((k) => {
            const fill = Math.max(0, Math.min(1, r - (k - 1)));
            return (
              <span key={k} className="relative block w-2.5 origin-bottom overflow-hidden rounded-[3px] border-2 border-line bg-surface sm:w-3" style={{ height: 10 + k * 5 }}>
                <span className="absolute inset-x-0 bottom-0" style={{ height: `${fill * 100}%`, background: m.color }} />
              </span>
            );
          })}
        </div>
      </div>

      {/* Off-screen chip lists skip layout and paint until they scroll near (padding keeps chip shadows inside the clip) */}
      <div className={`-m-1 mt-3 grid gap-x-6 gap-y-3 p-1 [contain-intrinsic-size:auto_260px] [content-visibility:auto] sm:mt-4 ${wide ? 'md:grid-cols-2 lg:grid-cols-3' : ''}`}>
        {sections.map(([g, l]) => (
          <div key={g || 'all'}>
            {g && <p className="mono mb-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">{g}</p>}
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {l.map((s) => <SkillChip key={s.name} s={s} match={!!q && s.name.toLowerCase().includes(q)} proof={proof[s.name]} open={picked === s.name} onPick={setPicked} />)}
            </div>
          </div>
        ))}
      </div>
      {picked && proof[picked] && <ProofNote name={picked} notes={proof[picked]} color={m.color} onClose={() => setPicked(null)} />}
    </article>
  );
}

// The whole stack in one picture: how the areas fit together, top to bottom
function StackDiagram({ stack, lookup }) {
  const root = useRef(null);
  useEffect(() => {
    if (prefersReduced() || !root.current) return undefined;
    const a = animate(root.current.querySelectorAll('[data-layer]'), {
      y: [-50, 0],
      opacity: [0, 1],
      rotate: [-2, 0],
      duration: 800,
      delay: stagger(120),
      ease: 'outBack(1.4)',
      autoplay: onScroll({ target: root.current, enter: 'bottom-=80 top', repeat: false }),
    });
    return () => a.revert();
  }, []);
  return (
    <div ref={root} className="space-y-2.5">
      {stack.map((l, i) => {
        const dark = ['violet', 'magenta'].includes(l.color);
        return (
          <div
            key={l.layer}
            data-layer
            className="grid items-center gap-3 rounded-2xl border-[2.5px] border-line p-3 shadow-[5px_5px_0_var(--shadow-ink)] sm:grid-cols-[210px_1fr] sm:p-4 lg:mx-[var(--inset)]"
            style={{ background: `color-mix(in srgb, var(--${l.color}) 22%, var(--surface))`, '--inset': `${i * 1.5}%` }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="mono grid h-6 w-6 place-items-center rounded-md border-2 border-line text-[11px] font-bold" style={{ background: `var(--${l.color})`, color: dark ? '#fff' : '#120d2b' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-lg font-extrabold tracking-tight">{l.layer}</span>
              </div>
              <p className="mt-0.5 text-[13px] font-medium leading-snug text-ink-2">{l.note}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {l.items.map((it) => {
                const s = typeof it === 'string' ? lookup.get(it) || { name: it } : it;
                return (
                  <span key={s.name} className="chip !gap-1.5 !bg-surface">
                    {s.icon && <SkillLogo slug={s.icon} size={13} />}
                    {s.name}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Skills({ data }) {
  const cats = useMemo(
    () => Object.entries(data.skills || {}).map(([k, v]) => [k, Array.isArray(v) ? { rating: 5, items: v } : v]),
    [data.skills]
  );
  const lookup = useMemo(() => new Map(cats.flatMap(([, c]) => c.items.map(norm).map((s) => [s.name, s]))), [cats]);
  const stack = data.skillStack || [];
  const proof = data.skillProof || {};
  const highlights = (data.skillHighlights || []).map((n) => lookup.get(n)).filter(Boolean);
  const [active, setActive] = useState(null);
  const [focus, setFocus] = useState(null);
  const [params] = useSearchParams();
  const urlQ = params.get('q');
  const [query, setQuery] = useState(() => urlQ || '');
  // A new ?q= while already on the page (from the command palette) replaces the search
  useEffect(() => {
    if (urlQ != null) setQuery(urlQ);
  }, [urlQ]);
  const [tier, setTier] = useState('all');
  const grid = useRef(null);
  const total = cats.reduce((n, [, c]) => n + c.items.length, 0);
  const tierCount = (t) => cats.reduce((n, [, c]) => n + c.items.map(norm).filter((s) => s.tier === t).length, 0);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    root.querySelectorAll('[data-meter]').forEach((m) => {
      animate(m.children, {
        scaleY: [0, 1],
        delay: stagger(70),
        duration: 700,
        ease: 'outElastic(1, .6)',
        autoplay: onScroll({ target: m, enter: 'bottom-=40 top', repeat: false }),
      });
    });
  });

  // Picking an area on the map filters to it and brings the cards into view
  const pickArea = (i) => {
    setFocus((f) => (f === i ? null : i));
    requestAnimationFrame(() => grid.current?.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' }));
  };

  // Cards settle in when the area or tier filter changes
  const cardsRef = useRef(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (prefersReduced() || !cardsRef.current) return;
    animate(cardsRef.current.querySelectorAll('article'), { y: [24, 0], opacity: [0, 1], duration: 450, delay: stagger(40), ease: 'outExpo' });
  }, [focus, tier]);

  const shownCats = cats.map((c, i) => [c, i]).filter(([, i]) => focus == null || i === focus);
  const filtering = !!query.trim() || tier !== 'all';
  const anyMatch = !filtering || shownCats.some(([[, c]]) => c.items.map(norm).some(matcher(query, tier)));

  return (
    <div ref={root} className="page">
      <PageHeader title="Skills" lede={`${total} skills across ${cats.length} areas, from what I ship with every day to what I am still getting to know.`} />

      <section className="wrap grid gap-8 pb-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="card p-2 sm:p-6" data-reveal="pop">
          <p className="eyebrow px-2 pt-1">Depth map · click an area to filter</p>
          <SkillRadar cats={cats} active={active} focus={focus} onPick={pickArea} />
        </div>
        <div data-reveal="right">
          <h2 className="display text-4xl uppercase sm:text-6xl">Backend at heart, <span className="prism-text">AI</span> in the loop.</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-2 sm:mt-5 sm:text-lg">
            Five years of distributed systems and APIs underneath; agents, MCP and RAG on top. Click an area on the map, search, or filter by how well I know it.
          </p>
        </div>
      </section>

      {highlights.length > 0 && (
        <section className="wrap pb-12" aria-labelledby="now-h">
          <div className="card p-4 sm:p-6" data-reveal="up">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="now-h" className="text-xl font-extrabold tracking-tight sm:text-2xl">Most used right now</h2>
              <p className="mono text-xs font-bold text-ink-3">What my days are actually made of</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
              {highlights.map((s) => (
                <span key={s.name} className="chip !gap-2 !px-3.5 !py-2 !text-[15px]">
                  {s.icon && <SkillLogo slug={s.icon} size={17} className="shrink-0" />}
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {stack.length > 0 && (
        <section className="wrap pb-12" aria-labelledby="stack-h">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 id="stack-h" className="display text-4xl uppercase sm:text-5xl" data-reveal="left">The stack</h2>
            <p className="max-w-md text-sm font-medium text-ink-2" data-reveal="right">How the pieces fit: from the screen a user touches down to the cluster it runs on.</p>
          </div>
          <StackDiagram stack={stack} lookup={lookup} />
        </section>
      )}

      <section className="wrap pb-10" aria-label="All skills">
        <div ref={grid} className="sticky top-24 z-20 mb-6 scroll-mt-28">
          <div className="glass flex flex-wrap items-center gap-2 rounded-2xl border-[2.5px] border-line p-2 shadow-[4px_4px_0_var(--shadow-ink)] sm:gap-3 sm:p-2.5">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border-2 border-line bg-surface px-3 py-2 sm:min-w-[220px]">
              <span className="sr-only">Search skills</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search skills, e.g. kube, MCP, Python"
                className="w-full min-w-0 bg-transparent text-sm font-semibold outline-none placeholder:text-ink-3"
              />
              {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><Close size={14} /></button>}
            </label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by how well I know it">
              {['all', ...TIER_ORDER].map((t) => (
                <button
                  key={t}
                  onClick={() => setTier(t)}
                  aria-pressed={tier === t}
                  className={`mono inline-flex items-center gap-1.5 rounded-lg border-2 border-line px-2.5 py-1.5 text-xs font-bold ${tier === t ? 'bg-violet text-white shadow-[2px_2px_0_var(--shadow-ink)]' : 'bg-surface'}`}
                >
                  {t === 'all' ? `All ${total}` : `${TIERS[t].short} ${tierCount(t)}`}
                </button>
              ))}
            </div>
            {focus != null && (
              <button onClick={() => setFocus(null)} className="sticker bg-amber !py-1" aria-label={`Showing ${cats[focus][0]} only. Show all areas`}>
                {cats[focus][0]} <Close size={12} />
              </button>
            )}
          </div>
        </div>

        <div ref={cardsRef} className="space-y-5 sm:space-y-6">
          {/* Big areas full width; the rest in an even grid where every card is the same size */}
          {[shownCats.filter(([[, c]]) => isWide(c)), shownCats.filter(([[, c]]) => !isWide(c))].map((group, gi) => group.length > 0 && (
            <div key={gi} className={`grid gap-5 sm:gap-6 ${gi ? 'md:auto-rows-fr md:grid-cols-2' : ''}`} data-stagger="up" data-step="80">
              {group.map(([[name, c], i]) => (
                <SkillCard key={name} name={name} c={c} i={i} query={query} tier={tier} proof={proof} onEnter={setActive} onLeave={() => setActive(null)} />
              ))}
            </div>
          ))}
        </div>
        <p className="mono mt-5 text-xs font-bold text-ink-3">Skills with a dotted underline open a note on where I used them.</p>
        {!anyMatch && <p className="card p-6 text-center font-semibold">Nothing matches “{query}”. Try a broader term.</p>}

      </section>
    </div>
  );
}
