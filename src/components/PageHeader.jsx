import { useRef } from 'react';
import { animate, stagger } from 'animejs';
import { useAnime, splitIn } from '../lib/motion';
import { useTour } from '../contexts/TourContext';
import { SECTIONS, sectionIndex } from '../lib/sections';
import { useLocation } from 'react-router-dom';

// Section opener: numbered sticker, giant split-text title, short lede.
export default function PageHeader({ title, lede, children }) {
  const { pathname } = useLocation();
  const s = SECTIONS[sectionIndex(pathname)];
  const { introDone } = useTour();
  const h = useRef(null);
  const root = useAnime(({ root, reduce }) => {
    if (!introDone) return;
    splitIn(h.current, { delay: 250, reduce });
    if (!reduce) {
      animate(root.querySelectorAll('[data-hd]'), { y: [30, 0], opacity: [0, 1], duration: 900, delay: stagger(90, { start: 450 }), ease: 'outExpo' });
      animate(root.querySelector('[data-sticker]'), { rotate: [-25, -3], scale: [0, 1], duration: 900, delay: 150, ease: 'outElastic(1, .6)' });
    }
  }, [introDone]);

  return (
    <header ref={root} className="wrap pb-8 pt-28 sm:pb-10 sm:pt-40">
      <div data-sticker className="sticker mb-4 -rotate-3 sm:mb-6" style={{ background: s.color === 'var(--violet)' ? 'var(--amber)' : s.color }}>
        {s.num} / {s.name}
      </div>
      <h1 ref={h} className="display max-w-6xl text-[13vw] uppercase sm:text-7xl lg:text-[7.5rem]" style={{ opacity: 0 }}>
        {title}
      </h1>
      {lede && (
        <p data-hd className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2 sm:mt-6 sm:text-xl">
          {lede}
        </p>
      )}
      {children && <div data-hd>{children}</div>}
    </header>
  );
}
