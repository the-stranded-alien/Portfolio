import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { animate } from 'animejs';
import { useTour } from '../contexts/TourContext';
import { SECTIONS, sectionIndex } from '../lib/sections';
import { prefersReduced } from '../lib/motion';
import { ChevronLeft, ChevronRight, Check, Keyboard } from './icons';

// Floating "tour" meter: which of the nine sections you've seen, plus
// prev/next and ← → keys, so the whole site reads like one guided tour.
export default function ExploreTracker() {
  const { visited, count, total, introDone } = useTour();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const meter = useRef(null);
  const i = sectionIndex(pathname);
  const prev = SECTIONS[(i - 1 + SECTIONS.length) % SECTIONS.length];
  const next = SECTIONS[(i + 1) % SECTIONS.length];

  useEffect(() => {
    if (!introDone || prefersReduced()) return;
    animate(root.current, { y: [120, 0], opacity: [0, 1], duration: 1000, delay: 900, ease: 'outExpo' });
  }, [introDone]);

  useEffect(() => {
    if (!meter.current) return;
    animate(meter.current.children, {
      scaleY: (el) => (el.dataset.on === '1' ? 1 : 0.35),
      duration: prefersReduced() ? 0 : 600,
      ease: 'outElastic(1, .6)',
    });
  }, [count, pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest('input, textarea, [contenteditable], iframe, [role="group"]')) return;
      if (e.key === 'ArrowRight') navigate(next.path);
      if (e.key === 'ArrowLeft') navigate(prev.path);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, next.path, prev.path]);

  const done = count === total;

  return (
    <div ref={root} className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5" style={{ opacity: introDone ? undefined : 0 }}>
      {open && (
        <div className="glass mb-3 ml-auto w-64 rounded-2xl border-[2.5px] border-line p-3 shadow-[5px_5px_0_var(--shadow-ink)]">
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.path}>
                <Link to={s.path} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-[color-mix(in_srgb,var(--text-1)_8%,transparent)] ${pathname === s.path ? 'text-accent-ink' : ''}`}>
                  <span className="mono w-6 text-xs text-ink-3">{s.num}</span>
                  <span className="flex-1">{s.name}</span>
                  {visited.has(s.path) ? <Check size={16} className="text-teal-ink" /> : <span className="h-2 w-2 rounded-full border-2 border-ink-3" />}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex items-center gap-2 border-t-2 border-dashed border-[color-mix(in_srgb,var(--text-1)_20%,transparent)] pt-2 text-xs text-ink-2">
            <Keyboard size={14} /> Use ← → to move between sections
          </p>
        </div>
      )}
      <div className="glass flex items-center gap-1 rounded-2xl border-[2.5px] border-line p-1.5 shadow-[4px_4px_0_var(--shadow-ink)]">
        <Link to={prev.path} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[color-mix(in_srgb,var(--text-1)_10%,transparent)]" aria-label={`Previous section: ${prev.name}`} title={`← ${prev.name}`}>
          <ChevronLeft size={18} />
        </Link>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-2.5 rounded-lg px-2 py-1">
          <span ref={meter} className="flex h-6 items-end gap-[3px]" aria-hidden="true">
            {SECTIONS.map((s) => (
              <span key={s.path} data-on={visited.has(s.path) ? '1' : '0'} className="block h-6 w-[5px] origin-bottom rounded-sm border border-line" style={{ background: visited.has(s.path) ? s.color : 'color-mix(in srgb, var(--text-1) 18%, transparent)' }} />
            ))}
          </span>
          <span className="mono whitespace-nowrap text-left text-[11px] font-bold leading-tight">
            <span className="hidden sm:inline">{done ? 'TOUR COMPLETE' : 'EXPLORED'}</span>
            <br className="hidden sm:inline" />
            <span className="text-base text-accent-ink">{count}/{total}</span>
            <span className="sr-only"> sections explored. Show all sections</span>
          </span>
        </button>
        <Link to={next.path} className="grid h-9 w-9 place-items-center rounded-lg bg-amber text-[#120d2b] hover:brightness-105" aria-label={`Next section: ${next.name}`} title={`${next.name} →`}>
          <ChevronRight size={18} />
        </Link>
      </div>
    </div>
  );
}
