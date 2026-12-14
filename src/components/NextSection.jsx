import { Link, useLocation } from 'react-router-dom';
import { SECTIONS, sectionIndex } from '../lib/sections';
import { useTour } from '../contexts/TourContext';
import Magnet from './vendor/reactbits/Magnet';
import { ArrowRight } from './icons';
import { useAnime, revealAll } from '../lib/motion';

// Dark ink reads well on every section colour except violet, which needs white
const inkOn = (color) => (color === 'var(--violet)' ? '#fff' : '#120d2b');

// End-of-page hand-off: a quiet "previous" (a quarter) beside a loud "up next" (three quarters).
export default function NextSection() {
  const { pathname } = useLocation();
  const { visited, count, total } = useTour();
  const i = sectionIndex(pathname);
  // Up next prefers the next section you haven't seen yet
  let next = SECTIONS[(i + 1) % SECTIONS.length];
  for (let k = 1; k < SECTIONS.length; k++) {
    const s = SECTIONS[(i + k) % SECTIONS.length];
    if (!visited.has(s.path)) { next = s; break; }
  }
  // Previous is simply the one before in the running order (none on Home)
  const prev = i > 0 ? SECTIONS[i - 1] : null;
  const unseen = total - count;
  const fg = inkOn(next.color);
  const root = useAnime(({ root, reduce }) => revealAll(root, reduce));

  const card = 'group relative flex h-full overflow-hidden rounded-[18px] border-[2.5px] border-line shadow-[5px_5px_0_var(--shadow-ink)] transition-[transform,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_var(--shadow-ink)] sm:rounded-[22px]';

  return (
    <section ref={root} className="wrap pb-20 pt-6 sm:pb-24 sm:pt-8" aria-label="Keep exploring">
      <div className={`grid gap-3 sm:gap-4 ${prev ? 'grid-cols-[1fr_3fr]' : ''}`} data-reveal="up">
        {prev && (
          <Link
            to={prev.path}
            className={`${card} glass flex-col justify-between p-3 text-ink-1 sm:p-5`}
            aria-label={`Previous: ${prev.name}`}
          >
            {/* a stripe in the previous section's colour ties it to that page */}
            <span className="absolute inset-y-0 left-0 w-1.5 sm:w-2" style={{ background: prev.color }} aria-hidden="true" />
            <span className="mono pl-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-ink-3 sm:pl-2 sm:text-xs">
              <span className="hidden sm:inline">Previous · </span>{prev.num}
            </span>
            <span className="flex items-center gap-2 pl-1.5 sm:pl-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[2.5px] border-line bg-[color:var(--surface)] transition-transform duration-300 group-hover:-translate-x-1 sm:h-10 sm:w-10">
                <ArrowRight size={18} className="rotate-180" />
              </span>
              <span className="display hidden truncate text-xl uppercase leading-none sm:block lg:text-2xl">{prev.name}</span>
            </span>
          </Link>
        )}

        <Magnet padding={40} magnetStrength={14} tilt={2} wrapperClassName="!block" innerClassName="h-full w-full">
          <Link to={next.path} className={`${card} flex-col p-4 sm:p-6`} style={{ background: next.color, color: fg }}>
            <div className="mono flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.15em] sm:text-xs">
              <span>Up next · {next.num}</span>
              <span className="hidden opacity-80 md:inline">{unseen > 0 ? `${unseen} section${unseen === 1 ? '' : 's'} left to explore` : 'You have seen it all · thanks!'}</span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-4 sm:mt-3">
              <div className="min-w-0">
                <div className="display break-words text-[8vw] uppercase leading-[0.9] sm:text-5xl lg:text-6xl">{next.name}</div>
                <div className="mt-1 text-sm font-semibold opacity-90 sm:text-base">{next.blurb}</div>
              </div>
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[2.5px] transition-transform duration-500 group-hover:-rotate-45 sm:h-14 sm:w-14"
                style={{ borderColor: fg === '#fff' ? '#fff' : '#120d2b', background: fg === '#fff' ? 'rgba(255,255,255,0.14)' : '#fff', color: fg }}
              >
                <ArrowRight size={24} />
              </span>
            </div>
          </Link>
        </Magnet>
      </div>
    </section>
  );
}
