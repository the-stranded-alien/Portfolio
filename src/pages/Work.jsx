import { useEffect, useRef, useState } from 'react';
import { animate, onScroll } from 'animejs';
import PageHeader from '../components/PageHeader';
import Expand from '../components/Expand';
import { useAnime, revealAll } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { ArrowRight, Calendar, Check, Link as LinkIcon, Pin, Time } from '../components/icons';

// The current role's "Now" badge flips over, like a split-flap sign, to show its number (#05).
// It flips on its own every few seconds; hovering or tapping holds the number.
function NowBadge({ number, style }) {
  const [shown, setShown] = useState(false);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setShown((v) => !v), 2800);
    return () => clearInterval(id);
  }, []);
  const flipped = held || shown;
  const face = 'sticker !py-1 justify-center [backface-visibility:hidden] [grid-area:1/1]';
  return (
    <button
      type="button"
      onClick={() => setHeld((h) => !h)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHeld(false)}
      className="inline-grid [perspective:300px]"
      aria-label={`Current role, number ${number}`}
    >
      <span className={`grid transition-transform duration-500 [transform-style:preserve-3d] [transition-timing-function:cubic-bezier(.34,1.4,.5,1)] ${flipped ? '[transform:rotateX(180deg)]' : ''}`}>
        <span className={face} style={style} aria-hidden="true">Now</span>
        <span className={`${face} [transform:rotateX(180deg)]`} style={style} aria-hidden="true">{number}</span>
      </span>
    </button>
  );
}

// "January 2025" + "July 2026" -> "1 Year 7 Months" (months counted inclusively, as LinkedIn does)
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const toIndex = (d) => {
  if (!d || /present/i.test(d)) { const n = new Date(); return n.getFullYear() * 12 + n.getMonth(); }
  const [m, y] = d.trim().split(/\s+/);
  const mi = MONTHS.findIndex((x) => x.startsWith(m.toLowerCase().slice(0, 3)));
  return Number(y) * 12 + Math.max(mi, 0);
};
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function duration(start, end) {
  const total = toIndex(end) - toIndex(start) + 1;
  if (!Number.isFinite(total) || total <= 0) return '';
  const y = Math.floor(total / 12);
  const m = total % 12;
  return [y && plural(y, 'Year'), m && plural(m, 'Month')].filter(Boolean).join(' ');
}

const FACETS = ['var(--violet)', 'var(--magenta)', 'var(--coral)', 'var(--amber)', 'var(--teal)', 'var(--cyan)'];

export default function Work({ data }) {
  const jobs = data.work || [];
  const rail = useRef(null);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    // The rail draws itself as you scroll down the timeline
    animate(rail.current, {
      scaleY: [0, 1],
      ease: 'linear',
      autoplay: onScroll({ target: rail.current.parentElement, enter: 'center top', leave: 'bottom-=20% bottom', sync: 0.3 }),
    });
    root.querySelectorAll('[data-node]').forEach((n) => {
      animate(n, {
        scale: [0, 1],
        rotate: [-90, 45],
        duration: 900,
        ease: 'outElastic(1, .55)',
        autoplay: onScroll({ target: n, enter: 'center-=5% top', repeat: false }),
      });
    });
  });

  return (
    <div ref={root} className="page">
      <PageHeader title="Work" lede={data.workExperience?.subtitle} />

      <section className="wrap relative pb-10" aria-label="Experience timeline">
        <div className="absolute bottom-0 left-[22px] top-0 w-[4px] rounded-full sm:left-[42px] sm:w-[5px] bg-[color-mix(in_srgb,var(--text-1)_12%,transparent)] " aria-hidden="true">
          <div ref={rail} className="h-full w-full origin-top rounded-full" style={{ background: 'linear-gradient(var(--violet), var(--magenta), var(--amber), var(--teal))' }} />
        </div>

        <ol className="space-y-8 sm:space-y-14">
          {jobs.map((job, i) => {
            const color = FACETS[i % FACETS.length];
            const steps = job.positions?.length ? [...job.positions] : null;
            return (
              <li key={job.id} className="relative pl-7 sm:pl-24">
                <span data-node className="absolute -left-[3px] top-7 h-5 w-5 rotate-45 rounded-[4px] border-[3px] border-line sm:left-[30px] sm:top-8 sm:h-7 sm:w-7 sm:rounded-md" style={{ background: color }} aria-hidden="true" />
                <article className="card p-4 sm:p-8" data-reveal="right">
                  <div className="flex flex-wrap items-start gap-3 sm:gap-5">
                    {job.logo && (
                      <img src={getAssetPath(job.logo)} alt={`${job.company} logo`} width="144" height="144" loading="lazy" decoding="async" className="h-24 w-24 shrink-0 rounded-2xl border-[2.5px] border-line bg-white object-contain p-2 shadow-[3px_3px_0_var(--shadow-ink)] sm:h-36 sm:w-36 sm:p-3 sm:shadow-[4px_4px_0_var(--shadow-ink)]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {job.endDate === 'Present' ? (
                          <NowBadge number={`#${String(jobs.length - i).padStart(2, '0')}`} style={{ background: color, color: color === 'var(--violet)' || color === 'var(--magenta)' ? '#fff' : '#120d2b' }} />
                        ) : (
                          <span className="sticker !py-1" style={{ background: color, color: color === 'var(--violet)' || color === 'var(--magenta)' ? '#fff' : '#120d2b' }}>
                            #{String(jobs.length - i).padStart(2, '0')}
                          </span>
                        )}
                        <span className="mono inline-flex items-center gap-1.5 text-xs font-bold text-ink-1 sm:text-sm"><Calendar size={14} /> {job.startDate} — {job.endDate}</span>
                        {duration(job.startDate, job.endDate) && (
                          <span className="mono inline-flex items-center gap-1 rounded-md border-2 border-line bg-surface px-2 py-0.5 text-xs font-bold text-ink-1 shadow-[2px_2px_0_var(--shadow-ink)]"><Time size={13} /> {duration(job.startDate, job.endDate)}</span>
                        )}
                      </div>
                      <h2 className="mt-3 basis-full text-[22px] font-extrabold leading-tight tracking-tight sm:basis-auto sm:text-4xl">{job.position}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-base sm:text-lg">
                        {job.website ? (
                          <a href={job.website} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-1.5 text-[17px] font-extrabold text-accent-ink sm:text-xl">
                            {job.company} <LinkIcon size={15} />
                          </a>
                        ) : (
                          <span className="text-[17px] font-extrabold text-accent-ink sm:text-xl">{job.company}</span>
                        )}
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-1 sm:text-[15px]"><Pin size={15} /> {job.location}</span>
                      </div>
                    </div>
                  </div>

                  {steps && steps.length > 1 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6" aria-label="Promotions">
                      {steps.map((p, k) => (
                        <span key={p.title} className="contents">
                          <span className={`chip ${k === steps.length - 1 ? '!bg-amber !text-[#120d2b]' : ''}`}>
                            {p.title} <span className="mono text-xs font-medium opacity-70">{p.startDate.replace(/^(\w{3})\w*/, '$1')}</span>
                          </span>
                          {k < steps.length - 1 && <ArrowRight size={18} className="text-ink-3" />}
                        </span>
                      ))}
                    </div>
                  )}

                  {job.headlines?.length > 0 && (
                    <dl className="mt-5 grid max-w-2xl grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3" data-stagger="pop" data-step="80">
                      {job.headlines.map((hd, k) => {
                        const bg = [color, 'var(--surface)', 'var(--amber)'][k % 3];
                        const dark = bg === 'var(--violet)' || bg === 'var(--magenta)' || bg === 'var(--coral)';
                        return (
                          <div key={hd.label} className={`brutal rounded-[14px] px-3 py-2.5 sm:px-4 sm:py-3 ${k === 2 ? 'col-span-2 sm:col-span-1' : ''}`} style={{ background: bg, color: bg === 'var(--surface)' ? 'var(--text-1)' : dark ? '#fff' : '#120d2b' }}>
                            <dt className="sr-only">{hd.label}</dt>
                            <dd className="display text-2xl leading-none sm:text-[34px]">{hd.value}</dd>
                            <dd className="mt-1.5 text-[12px] font-bold leading-snug sm:text-[13px]">{hd.label}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  )}

                  <p className="mt-4 text-[15px] leading-relaxed text-ink-2 sm:mt-6 sm:text-[17px]">{job.description}</p>

                  {job.clients?.length > 0 && (
                    <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold text-ink-2 sm:text-[15px]">
                      Clients
                      {job.clients.map((c) => (
                        <a key={c.name} href={c.url} target="_blank" rel="noopener noreferrer" className="chip inline-flex items-center gap-1.5">{c.name} <LinkIcon size={13} /></a>
                      ))}
                      etc.
                    </p>
                  )}

                  {job.achievements?.length > 0 && (
                    <Expand label="What I delivered" count={job.achievements.length}>
                      <ul className="mt-5 space-y-3">
                        {job.achievements.map((a, k) => (
                          <li key={k} data-item className="flex gap-2.5 rounded-xl border-2 border-[color-mix(in_srgb,var(--text-1)_15%,transparent)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] p-3 text-[14.5px] sm:gap-3 sm:p-3.5 sm:text-base">
                            <Check size={18} className="mt-0.5 shrink-0 text-teal-ink" />
                            <span className="leading-relaxed">{a}</span>
                          </li>
                        ))}
                      </ul>
                    </Expand>
                  )}

                  {job.technologies?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2" data-stagger="pop" data-step="30">
                      {job.technologies.map((t) => <span key={t} className="chip">{t}</span>)}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
