import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { prefersReduced } from '../lib/motion';

// Brutal ticker tape. Two copies of the track loop on anime.js; hovering
// slows it to a crawl.
export default function Marquee({ items, reverse = false, speed = 40, className = '', bg = 'var(--amber)', color = '#120d2b', rotate = 0 }) {
  const track = useRef(null);
  useEffect(() => {
    if (prefersReduced()) return undefined;
    const el = track.current;
    const anim = animate(el, {
      x: reverse ? ['-50%', '0%'] : ['0%', '-50%'],
      duration: (el.scrollWidth / 2 / speed) * 1000,
      ease: 'linear',
      loop: true,
    });
    const slow = () => (anim.speed = 0.25);
    const fast = () => (anim.speed = 1);
    el.addEventListener('pointerenter', slow);
    el.addEventListener('pointerleave', fast);
    return () => {
      anim.revert();
      el.removeEventListener('pointerenter', slow);
      el.removeEventListener('pointerleave', fast);
    };
  }, [reverse, speed, items.length]);

  const row = (key) =>
    items.map((it, i) => (
      <span key={`${key}-${i}`} className="flex items-center gap-6 whitespace-nowrap px-6">
        <span>{it}</span>
        <span aria-hidden="true" className="text-[0.6em]">✦</span>
      </span>
    ));

  return (
    <div
      className={`relative z-10 overflow-hidden border-y-[3px] border-line py-3 ${className}`}
      style={{ background: bg, color, transform: rotate ? `rotate(${rotate}deg) scale(1.03)` : undefined }}
    >
      <div ref={track} className="flex w-max text-xl font-extrabold uppercase tracking-tight sm:text-2xl" aria-hidden="true">
        {row('a')}
        {row('b')}
      </div>
      <span className="sr-only">{items.join(', ')}</span>
    </div>
  );
}
