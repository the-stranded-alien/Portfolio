import { Link, useLocation } from 'react-router-dom';
import { SECTIONS, sectionIndex } from '../lib/sections';
import { useTour } from '../contexts/TourContext';
import Magnet from './vendor/reactbits/Magnet';
import { ArrowRight } from './icons';
import { useAnime, revealAll } from '../lib/motion';

// The end-of-page hand-off: a huge magnetic card that pulls you onward.
export default function NextSection() {
  const { pathname } = useLocation();
  const { visited, count, total } = useTour();
  const i = sectionIndex(pathname);
  // Prefer the next section you haven't seen yet
  let next = SECTIONS[(i + 1) % SECTIONS.length];
  for (let k = 1; k < SECTIONS.length; k++) {
    const s = SECTIONS[(i + k) % SECTIONS.length];
    if (!visited.has(s.path)) { next = s; break; }
  }
  const unseen = total - count;
  const root = useAnime(({ root, reduce }) => revealAll(root, reduce));

  return (
    <section ref={root} className="wrap pb-24 pt-6 sm:pb-28 sm:pt-10" aria-label="Next section">
      <div data-reveal="tilt" style={{ perspective: 900 }}>
        <Magnet padding={60} magnetStrength={10} tilt={4} wrapperClassName="!block" innerClassName="w-full">
          <Link
            to={next.path}
            className="group relative block overflow-hidden rounded-[22px] border-[3px] border-line p-5 text-[#120d2b] shadow-[7px_7px_0_var(--shadow-ink)] sm:rounded-[28px] sm:p-10 sm:shadow-[10px_10px_0_var(--shadow-ink)] transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[14px_14px_0_var(--shadow-ink)] "
            style={{ background: next.color === 'var(--violet)' ? 'var(--amber)' : next.color }}
          >
            <div className="mono flex flex-wrap items-center justify-between gap-2 text-sm font-bold uppercase tracking-[0.15em]">
              <span>Up next · {next.num}</span>
              <span className="hidden sm:inline">{unseen > 0 ? `${unseen} section${unseen === 1 ? '' : 's'} left to explore` : 'You have seen it all · thanks!'}</span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-6">
              <div>
                <div className="display break-words text-[10.5vw] uppercase leading-[0.85] sm:text-8xl lg:text-[9rem]">{next.name}</div>
                <div className="mt-2 text-base font-semibold sm:mt-3 sm:text-lg">{next.blurb}</div>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-[#120d2b] bg-white transition-transform duration-500 group-hover:-rotate-45 sm:h-24 sm:w-24">
                <ArrowRight size={36} />
              </span>
            </div>
          </Link>
        </Magnet>
      </div>
    </section>
  );
}
