import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { animate, createTimeline, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import SpotlightCard from '../components/vendor/reactbits/SpotlightCard';
import { useAnime, revealAll, prefersReduced } from '../lib/motion';
import { ArrowRight, Check, Close, Cube, Github, Hourglass, Link as LinkIcon } from '../components/icons';

const HEX = ['#6a1bff', '#ff2d95', '#ffb000', '#00c49a', '#1ec8ff', '#ff4d4f'];
const FACETS = ['var(--violet)', 'var(--magenta)', 'var(--amber)', 'var(--teal)', 'var(--cyan)', 'var(--coral)'];
const statusStyle = (s) => (s?.toLowerCase() === 'in progress' ? { background: 'var(--amber)', Icon: Hourglass } : { background: 'var(--teal)', Icon: Check });

function ProjectModal({ project, index, onClose }) {
  const panel = useRef(null);
  const back = useRef(null);
  const closeBtn = useRef(null);

  useEffect(() => {
    const reduce = prefersReduced();
    document.documentElement.style.overflow = 'hidden';
    const prev = document.activeElement;
    closeBtn.current?.focus();
    const tl = createTimeline({ defaults: { ease: 'outExpo', duration: reduce ? 0 : 700 } });
    tl.add(back.current, { opacity: [0, 1], duration: reduce ? 0 : 300 })
      .add(panel.current, { y: [120, 0], rotate: [3, 0], scale: [0.9, 1], opacity: [0, 1] }, 0)
      .add(panel.current.querySelectorAll('[data-in]'), { y: [24, 0], opacity: [0, 1], delay: stagger(50) }, 200);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  const st = statusStyle(project.status);
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="pm-title">
      <div ref={back} className="absolute inset-0 bg-[rgba(10,6,25,0.55)] backdrop-blur-sm" onClick={onClose} />
      <div ref={panel} className="glass relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border-[3px] border-line shadow-[10px_10px_0_var(--shadow-ink)]" style={{ background: 'var(--surface)' }}>
        <div className="z-10 flex flex-none items-center justify-between gap-3 border-b-[3px] border-line px-6 py-4 text-[#120d2b]" style={{ background: FACETS[index % FACETS.length] }}>
          <span className="mono text-sm font-bold">PROJECT {String(index + 1).padStart(2, '0')}</span>
          <button ref={closeBtn} onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl border-[2.5px] border-[#120d2b] bg-white" aria-label="Close project details">
            <Close size={18} />
          </button>
        </div>
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-8">
          <span data-in className="sticker" style={{ background: st.background }}><st.Icon size={14} /> {project.status}</span>
          <h2 id="pm-title" data-in className="display mt-4 text-3xl sm:text-5xl">{project.name}</h2>
          <p data-in className="mt-4 text-[15px] leading-relaxed text-ink-2 sm:mt-5 sm:text-[17px]">{project.longDescription || project.description}</p>
          {project.highlights?.length > 0 && (
            <ul data-in className="mt-6 grid gap-3 sm:grid-cols-2">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-2.5 rounded-xl border-2 border-line bg-surface-2 p-3.5 font-medium shadow-[2px_2px_0_var(--shadow-ink)]">
                  <Check size={18} className="mt-0.5 shrink-0 text-teal-ink" /> {h}
                </li>
              ))}
            </ul>
          )}
          <div data-in className="mt-6 flex flex-wrap gap-2">
            {project.technologies?.map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
          <div data-in className="mt-8 flex flex-wrap gap-3">
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Github size={20} /> View code</a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn btn-amber"><LinkIcon size={20} /> {project.status === 'Live' ? 'Open app' : 'Live demo'}</a>
            )}
            {project.reference && (
              <a href={project.reference.url} target="_blank" rel="noopener noreferrer" className="btn btn-glass"><Cube size={20} /> Part of {project.reference.name}</a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Projects({ data }) {
  const projects = data.projects || [];
  const filters = useMemo(() => ['All', ...Array.from(new Set(projects.map((p) => p.status).filter(Boolean)))], [projects]);
  const [filter, setFilter] = useState('All');
  const [params, setParams] = useSearchParams();
  const tech = params.get('tech');
  const [allTech, setAllTech] = useState(false);
  // Every technology, most used first; ones used in a single project wait behind "more"
  const techs = useMemo(() => {
    const n = new Map();
    projects.forEach((p) => p.technologies?.forEach((t) => n.set(t, (n.get(t) || 0) + 1)));
    return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [projects]);
  const common = techs.filter(([, c]) => c > 1);
  const listed = allTech || (tech && !common.some(([t]) => t === tech)) ? techs : common;
  const setTech = (t) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (t && t !== tech) next.set('tech', t); else next.delete('tech');
    return next;
  }, { replace: true });
  // Deep link: /projects?open=<id> opens that project (used by the command palette)
  const [open, setOpen] = useState(() => {
    const i = projects.findIndex((p) => String(p.id) === params.get('open'));
    return i >= 0 ? i : null;
  });
  const grid = useRef(null);
  const tabs = useRef(null);
  const knob = useRef(null);
  const first = useRef(true);
  const close = useCallback(() => {
    setOpen(null);
    setParams((prev) => {
      if (!prev.has('open')) return prev;
      const next = new URLSearchParams(prev);
      next.delete('open');
      return next;
    }, { replace: true });
  }, [setParams]);
  const shown = projects.filter((p) => (filter === 'All' || p.status === filter) && (!tech || p.technologies?.includes(tech)));

  const root = useAnime(({ root, reduce }) => revealAll(root, reduce));

  useLayoutEffect(() => {
    const btn = tabs.current?.querySelector(`[data-f="${filter}"]`);
    if (btn) animate(knob.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: prefersReduced() ? 0 : 600, ease: 'outElastic(1, .7)' });
    if (first.current) { first.current = false; return; }
    if (!prefersReduced() && grid.current) {
      animate(grid.current.children, { scale: [0.7, 1], rotate: [-4, 0], opacity: [0, 1], duration: 700, delay: stagger(60), ease: 'outBack(1.4)' });
    }
  }, [filter, tech]);

  return (
    <div ref={root} className="page">
      <PageHeader title="Projects" lede="Voice agents, multi-agent platforms, retrieval systems and microservices. Click any card to open it." />

      <section className="wrap pb-10">
        <div ref={tabs} className="glass no-scrollbar relative mb-6 inline-flex max-w-full overflow-x-auto rounded-2xl border-[2.5px] border-line p-1.5 shadow-[4px_4px_0_var(--shadow-ink)]" role="tablist" aria-label="Filter projects" data-reveal="up">
          <span ref={knob} className="absolute bottom-1.5 left-0 top-1.5 rounded-xl border-2 border-line bg-amber" aria-hidden="true" />
          {filters.map((f) => (
            <button key={f} data-f={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`relative z-10 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-bold sm:px-4 sm:text-sm transition-colors ${filter === f ? 'text-[#120d2b]' : ''}`}>
              {f} <span className="mono ml-1 text-xs opacity-70">{f === 'All' ? projects.length : projects.filter((p) => p.status === f).length}</span>
            </button>
          ))}
        </div>

        <div className="mb-8 sm:mb-10" data-reveal="up">
          <div className="mono mb-3 text-xs font-bold uppercase tracking-[0.15em] text-ink-3" id="tech-label">Filter by technology</div>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="tech-label">
            {listed.map(([t, c]) => {
              const on = tech === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTech(t)}
                  aria-pressed={on}
                  className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-line px-2.5 py-1 text-[13px] font-bold transition-[transform,box-shadow,background-color] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--shadow-ink)] ${
                    on ? 'bg-violet text-white shadow-[3px_3px_0_var(--shadow-ink)]' : 'bg-[color:var(--surface)]'
                  }`}
                >
                  {t}
                  <span className="mono text-[11px] opacity-70">{c}</span>
                  {on && <Close size={12} />}
                </button>
              );
            })}
            {techs.length > common.length && (
              <button type="button" onClick={() => setAllTech((v) => !v)} className="rounded-lg border-2 border-dashed border-[color:var(--text-3)] px-2.5 py-1 text-[13px] font-bold text-ink-2 hover:border-line hover:text-ink-1" aria-expanded={allTech}>
                {allTech ? 'Fewer' : `+${techs.length - common.length} more`}
              </button>
            )}
          </div>
        </div>

        {shown.length === 0 && (
          <div className="brutal rounded-[22px] bg-[color:var(--surface)] p-8 text-center">
            <p className="text-lg font-bold">No {filter === 'All' ? '' : `${filter.toLowerCase()} `}projects use {tech} yet.</p>
            <button type="button" onClick={() => { setFilter('All'); setTech(null); }} className="btn btn-amber btn-sm mt-4">Show all projects</button>
          </div>
        )}

        <div ref={grid} className="grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3" data-stagger="up" data-step="70">
          {shown.map((p) => {
            const i = projects.indexOf(p);
            const st = statusStyle(p.status);
            return (
              <button key={p.id} onClick={() => setOpen(i)} className="group block h-full text-left" aria-label={`Open project: ${p.name}`}>
                <SpotlightCard
                  theme="light"
                  spotlightColor={HEX[i % HEX.length]}
                  className="!flex !h-full !flex-col !rounded-[22px] !p-0 border-[2.5px] border-line transition-transform duration-200 group-hover:-translate-x-1 group-hover:-translate-y-1"
                  style={{
                    '--spotlight-card-surface': 'var(--glass-fill)',
                    '--spotlight-card-shadow': '6px 6px 0 var(--shadow-ink)',
                    '--spotlight-card-border': 'transparent',
                    backdropFilter: 'blur(16px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                  }}
                >
                  <div className="flex items-center justify-between border-b-[2.5px] border-line px-4 py-2.5 text-[#120d2b] sm:px-5 sm:py-3" style={{ background: FACETS[i % FACETS.length] }}>
                    <span className="display text-2xl sm:text-3xl">{String(i + 1).padStart(2, '0')}</span>
                    <span className="sticker !py-1 !shadow-none" style={{ background: st.background === 'var(--teal)' ? '#fff' : st.background }}><st.Icon size={13} /> {p.status}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    {p.reference && (
                      <span className="mono mb-2 inline-flex items-center gap-1.5 self-start rounded-md border-2 border-line bg-surface px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em]"><Cube size={12} /> {p.reference.name}</span>
                    )}
                    <h3 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{p.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-2 sm:mt-3 sm:text-base">{p.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5">
                      {p.technologies?.slice(0, 5).map((t) => (
                        <span key={t} className="rounded-md border-2 border-line bg-surface px-2 py-0.5 text-xs font-bold">{t}</span>
                      ))}
                      {p.technologies?.length > 5 && <span className="rounded-md bg-violet px-2 py-0.5 text-xs font-bold text-white">+{p.technologies.length - 5}</span>}
                    </div>
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[15px] font-bold text-accent-ink sm:pt-6 sm:text-base">
                      Open project <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-2" />
                    </span>
                  </div>
                </SpotlightCard>
              </button>
            );
          })}
        </div>
      </section>

      {open != null && <ProjectModal project={projects[open]} index={open} onClose={close} />}
    </div>
  );
}
