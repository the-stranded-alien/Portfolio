import { useEffect, useRef, useState } from 'react';
import { createTimeline, stagger, utils } from 'animejs';
import { prefersReduced } from '../lib/motion';
import { useTour } from '../contexts/TourContext';

// First visit of a session: counter 0 → 100, name drops in letter by letter,
// a prism bar fills, then four facet panels lift away.
export default function Preloader({ name = 'Sahil Gupta' }) {
  const { introDone, finishIntro } = useTour();
  const [gone, setGone] = useState(introDone);
  const root = useRef(null);

  // Hand-off from the static HTML splash in index.html
  useEffect(() => {
    const splash = document.getElementById('splash');
    if (!splash) return;
    if (gone) {
      splash.style.opacity = '0';
      setTimeout(() => splash.remove(), 400);
    } else {
      splash.remove();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gone) return undefined;
    if (prefersReduced()) {
      finishIntro();
      setGone(true);
      return undefined;
    }
    document.documentElement.style.overflow = 'hidden';
    const el = root.current;
    const counter = el.querySelector('[data-counter]');
    const n = { v: 0 };
    const quick = window.matchMedia('(max-width: 640px)').matches;
    const t = quick ? 0.5 : 0.75;
    const tl = createTimeline({
      defaults: { ease: 'outExpo' },
      onComplete: () => {
        document.documentElement.style.overflow = '';
        setGone(true);
      },
    });
    tl.add(el.querySelectorAll('[data-char]'), { y: ['120%', '0%'], rotate: [18, 0], duration: 750 * t, delay: stagger(35 * t) })
      .add(n, { v: 100, duration: 1000 * t, ease: 'inOutQuart', onUpdate: () => (counter.textContent = String(Math.round(n.v)).padStart(3, '0')) }, 0)
      .add(el.querySelector('[data-bar]'), { scaleX: [0, 1], duration: 1000 * t, ease: 'inOutQuart' }, 0)
      .add(el.querySelector('[data-content]'), { opacity: 0, y: -40, duration: 350 * t, ease: 'inQuad' }, '+=100')
      .call(finishIntro)
      .add(el.querySelectorAll('[data-panel]'), { translateY: ['0%', '-100%'], duration: 750 * t, delay: stagger(60 * t), ease: 'inOutQuart' }, '-=200');
    return () => {
      tl.revert();
      document.documentElement.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  const colors = ['var(--violet)', 'var(--magenta)', 'var(--amber)', 'var(--teal)'];
  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-label="Loading">
      <div className="absolute inset-0 flex">
        {colors.map((c, i) => (
          <div key={i} data-panel className="h-full flex-1 border-r-[3px] border-[#120d2b] last:border-r-0" style={{ background: c }} />
        ))}
      </div>
      <div data-content className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-6 text-[#120d2b]">
        <div className="display flex overflow-hidden text-[14vw] uppercase leading-none md:text-[10vw]">
          {name.split('').map((ch, i) => (
            <span key={i} data-char className="inline-block" style={{ whiteSpace: 'pre' }}>
              {ch}
            </span>
          ))}
        </div>
        <div className="w-[min(520px,80vw)]">
          <div className="h-5 overflow-hidden rounded-md border-[3px] border-[#120d2b] bg-white shadow-[5px_5px_0_#120d2b]">
            <div data-bar className="h-full origin-left bg-[#120d2b]" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="mono mt-3 flex justify-between text-sm font-bold">
            <span>BOOTING PORTFOLIO</span>
            <span><span data-counter>000</span>%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
