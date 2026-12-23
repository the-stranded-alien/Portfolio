import { forwardRef, useImperativeHandle, useRef } from 'react';
import { createTimeline, stagger, utils } from 'animejs';

// Route change wipe: five facet bars sweep up, the next section's number and
// name punch in, then the bars leave through the top.
const BARS = ['var(--curtain-1)', 'var(--curtain-2)', 'var(--curtain-3)', 'var(--curtain-4)', 'var(--curtain-5)'];

const Curtain = forwardRef(function Curtain(_, ref) {
  const root = useRef(null);
  const label = useRef(null);
  const num = useRef(null);

  useImperativeHandle(ref, () => ({
    play(section, onCovered) {
      const el = root.current;
      const bars = el.querySelectorAll('[data-bar]');
      label.current.textContent = section.name;
      num.current.textContent = section.num;
      utils.set(el, { visibility: 'visible' });
      const tl = createTimeline({
        defaults: { ease: 'inOutQuart' },
        onComplete: () => utils.set(el, { visibility: 'hidden' }),
      });
      tl.add(bars, { translateY: ['100%', '0%'], duration: 520, delay: stagger(45) })
        .add(el.querySelector('[data-title]'), { opacity: [0, 1], scale: [0.85, 1], rotate: [-4, -2], duration: 380, ease: 'outBack(2)' }, '-=220')
        .call(() => onCovered(tl))
        .add(el.querySelector('[data-title]'), { opacity: 0, y: -30, duration: 260, ease: 'inQuad' }, '+=220')
        .add(bars, { translateY: ['0%', '-100%'], duration: 560, delay: stagger(45) }, '-=120');
      return tl;
    },
  }));

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" style={{ visibility: 'hidden' }}>
      <div className="absolute inset-0 flex">
        {BARS.map((c, i) => (
          <div key={i} data-bar className="h-full flex-1 border-x-[1.5px] border-line" style={{ background: c, transform: 'translateY(100%)' }} />
        ))}
      </div>
      <div data-title className="absolute inset-0 flex items-center justify-center opacity-0">
        <div className="rounded-2xl border-[3px] border-line bg-surface px-8 py-5 text-ink-1 shadow-[10px_10px_0_var(--shadow-ink)]">
          <div className="mono text-sm font-bold tracking-[0.2em]">SECTION <span ref={num} /></div>
          <div ref={label} className="display text-5xl uppercase md:text-7xl" />
        </div>
      </div>
    </div>
  );
});

export default Curtain;
