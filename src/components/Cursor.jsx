import { useEffect, useRef } from 'react';
import { createAnimatable } from 'animejs';
import { prefersReduced } from '../lib/motion';

// Two-part cursor: a dot that sticks to the pointer and a ring that trails
// (anime.js animatables). The ring swells over anything clickable.
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (prefersReduced() || window.matchMedia('(pointer: coarse)').matches) return undefined;
    document.documentElement.classList.add('has-cursor');
    const d = createAnimatable(dot.current, { x: 60, y: 60, ease: 'outQuad' });
    const r = createAnimatable(ring.current, { x: 450, y: 450, ease: 'outExpo' });
    const onMove = (e) => {
      d.x(e.clientX); d.y(e.clientY);
      r.x(e.clientX); r.y(e.clientY);
      const hot = e.target.closest?.('a, button, [role="button"], [data-cursor], input, label, [tabindex="0"]');
      ring.current.classList.toggle('is-hover', !!hot);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      d.revert(); r.revert();
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
