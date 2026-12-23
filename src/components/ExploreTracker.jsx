import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { animate } from 'animejs';
import { useTour } from '../contexts/TourContext';
import { SECTIONS, sectionIndex } from '../lib/sections';
import { prefersReduced } from '../lib/motion';
import { ChevronLeft, ChevronRight, Refresh } from './icons';

// Floating "tour" meter: which of the nine sections you've seen, plus
// prev/next, ← → keys, and a small one-click restart icon right on top.
export default function ExploreTracker() {
  const { visited, count, total, introDone, resetTour } = useTour();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const root = useRef(null);
  const meter = useRef(null);
  const i = sectionIndex(pathname);
  const prev = SECTIONS[(i - 1 + SECTIONS.length) % SECTIONS.length];
  const next = SECTIONS[(i + 1) % SECTIONS.length];
  const restartTour = () => {
    resetTour();
    navigate('/');
  };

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
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (e.target.closest('input, textarea, select, [contenteditable], iframe, [role="group"], [role="tablist"], [role="listbox"], [role="menu"]')) return;
      if (e.key === 'ArrowRight') navigate(next.path);
      if (e.key === 'ArrowLeft') navigate(prev.path);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, next.path, prev.path]);

  const done = count === total;

  return (
    <div ref={root} className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5" style={{ opacity: introDone ? undefined : 0 }}>
      <div className="glass relative flex items-center gap-1 rounded-2xl border-[2.5px] border-line p-1.5 shadow-[4px_4px_0_var(--shadow-ink)]">
        <button
          type="button"
          onClick={restartTour}
          disabled={count === 0}
          aria-label="Restart tour"
          title="Restart tour"
          className="absolute -right-2.5 -top-3 z-10 grid h-7 w-7 place-items-center rounded-full border-2 border-line bg-[color:var(--surface)] text-ink-1 shadow-[2px_2px_0_var(--shadow-ink)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:hover:translate-y-0"
        >
          <Refresh size={12} />
        </button>
        <Link to={prev.path} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[color-mix(in_srgb,var(--text-1)_10%,transparent)]" aria-label={`Previous section: ${prev.name}`} title={`← ${prev.name}`}>
          <ChevronLeft size={18} />
        </Link>
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1" title="Use ← → keys to move between sections">
          <span ref={meter} className="flex h-6 items-end gap-[3px]" aria-hidden="true">
            {SECTIONS.map((s) => (
              <span key={s.path} data-on={visited.has(s.path) ? '1' : '0'} className="block h-6 w-[5px] origin-bottom rounded-sm border border-line" style={{ background: visited.has(s.path) ? s.color : 'color-mix(in srgb, var(--text-1) 18%, transparent)' }} />
            ))}
          </span>
          <span className="mono whitespace-nowrap text-left text-[11px] font-bold leading-tight">
            <span className="hidden sm:inline">{done ? 'TOUR COMPLETE' : 'EXPLORED'}</span>
            <br className="hidden sm:inline" />
            <span className="text-base text-accent-ink">{count}/{total}</span>
            <span className="sr-only"> sections explored</span>
          </span>
        </div>
        <Link to={next.path} className="grid h-9 w-9 place-items-center rounded-lg bg-amber text-[#120d2b] hover:brightness-105" aria-label={`Next section: ${next.name}`} title={`${next.name} →`}>
          <ChevronRight size={18} />
        </Link>
      </div>
    </div>
  );
}
