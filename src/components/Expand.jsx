import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { prefersReduced } from '../lib/motion';
import { ChevronDown } from './icons';

// Accordion body that springs open with anime.js and staggers its children in.
export default function Expand({ label, closeLabel = 'Show less', children, count }) {
  const [open, setOpen] = useState(false);
  const body = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = body.current;
    const reduce = prefersReduced();
    if (open) {
      const h = el.scrollHeight;
      animate(el, { height: [0, h], duration: reduce ? 0 : 650, ease: 'outExpo', onComplete: () => (el.style.height = 'auto') });
      if (!reduce) animate(el.querySelectorAll('[data-item]'), { x: [-24, 0], opacity: [0, 1], duration: 600, delay: stagger(45, { start: 80 }), ease: 'outExpo' });
    } else {
      animate(el, { height: [el.scrollHeight, 0], duration: reduce ? 0 : 450, ease: 'inOutQuart' });
    }
  }, [open]);

  return (
    <div>
      <div ref={body} className="overflow-hidden" style={{ height: 0 }} aria-hidden={!open} inert={open ? undefined : ''}>
        {children}
      </div>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn btn-sm btn-glass mt-4">
        {open ? closeLabel : label}
        {count != null && !open && <span className="rounded-md bg-amber px-1.5 text-xs text-[#120d2b]">{count}</span>}
        <ChevronDown size={16} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
}
