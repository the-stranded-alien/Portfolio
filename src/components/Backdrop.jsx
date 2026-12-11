import { useEffect, useRef } from 'react';
import { animate, createAnimatable, createTimeline, stagger, utils } from 'animejs';
import { prefersReduced } from '../lib/motion';
import Ripples from './Ripples';

// Aurora / mesh backdrop (Promptuary marketing style) that gives the liquid
// glass something vivid to refract, plus a layer of drifting brutal shapes
// with scroll + pointer parallax and a light beam sweeping the grid.
const BLOBS = [
  { color: 'var(--violet)', size: 46, x: 8, y: 6 },
  { color: 'var(--magenta)', size: 38, x: 70, y: 0 },
  { color: 'var(--amber)', size: 30, x: 78, y: 58 },
  { color: 'var(--teal)', size: 34, x: 0, y: 62 },
  { color: 'var(--cyan)', size: 22, x: 42, y: 40 },
];

const FILLS = ['var(--violet)', 'var(--magenta)', 'var(--amber)', 'var(--teal)', 'var(--cyan)', 'var(--coral)'];
const KINDS = ['ring', 'square', 'plus', 'star', 'zigzag', 'triangle', 'dot'];

// Fixed layout so the scene looks composed rather than random
const SHAPES = [
  { k: 'ring', x: 6, y: 18, s: 70, d: 0.25, m: 1 },
  { k: 'square', x: 88, y: 12, s: 54, d: 0.5, m: 1 },
  { k: 'plus', x: 46, y: 8, s: 38, d: 0.8 },
  { k: 'star', x: 18, y: 72, s: 58, d: 0.4, m: 1 },
  { k: 'zigzag', x: 72, y: 80, s: 90, d: 0.3 },
  { k: 'triangle', x: 92, y: 52, s: 56, d: 0.65, m: 1 },
  { k: 'dot', x: 32, y: 40, s: 22, d: 0.9 },
  { k: 'ring', x: 62, y: 34, s: 34, d: 0.75 },
  { k: 'plus', x: 8, y: 50, s: 30, d: 0.55, m: 1 },
  { k: 'square', x: 52, y: 64, s: 30, d: 0.85 },
  { k: 'star', x: 80, y: 30, s: 30, d: 0.95 },
  { k: 'dot', x: 74, y: 6, s: 16, d: 0.6 },
  { k: 'triangle', x: 26, y: 90, s: 36, d: 0.7, m: 1 },
  { k: 'zigzag', x: 4, y: 92, s: 60, d: 0.45 },
];

function Shape({ k, s, fill }) {
  const stroke = { stroke: 'var(--line)', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
  switch (k) {
    case 'ring':
      return <svg width={s} height={s} viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="none" {...stroke} strokeWidth={5} style={{ stroke: fill }} /><circle cx="20" cy="20" r="15" fill="none" {...stroke} strokeWidth={1.5} /></svg>;
    case 'square':
      return <svg width={s} height={s} viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill={fill} {...stroke} /></svg>;
    case 'plus':
      return <svg width={s} height={s} viewBox="0 0 40 40"><path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" fill={fill} {...stroke} /></svg>;
    case 'star':
      return <svg width={s} height={s} viewBox="0 0 40 40"><path d="M20 2l4 12 13 1-10 8 4 13-11-7-11 7 4-13L3 15l13-1z" fill={fill} {...stroke} /></svg>;
    case 'zigzag':
      return <svg width={s} height={s / 3} viewBox="0 0 90 30"><path d="M3 22l12-14 12 14 12-14 12 14 12-14 12 14 12-14" fill="none" {...stroke} strokeWidth={5} style={{ stroke: fill }} /></svg>;
    case 'triangle':
      return <svg width={s} height={s} viewBox="0 0 40 40"><path d="M20 4l17 30H3z" fill={fill} {...stroke} /></svg>;
    default:
      return <svg width={s} height={s} viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill={fill} {...stroke} /></svg>;
  }
}

// Phones / touch: fewer, smaller, cheaper layers
const isLite = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

export default function Backdrop() {
  const lite = useRef(isLite()).current;
  const field = useRef(null);
  const shapes = useRef(null);
  const beam = useRef(null);

  useEffect(() => {
    if (prefersReduced()) return undefined;
    const blobs = field.current.querySelectorAll('[data-blob]');
    const items = shapes.current.querySelectorAll('[data-shape]');
    const cleanups = [];

    // Colour blobs wander, swell and shrink
    Array.from(blobs).forEach((b, i) => {
      cleanups.push(
        animate(b, {
          x: () => utils.random(-220, 220) + 'px',
          y: () => utils.random(-160, 160) + 'px',
          scale: () => utils.random(80, 135) / 100,
          duration: () => utils.random(6000, 9000),
          delay: i * 250,
          ease: 'inOutSine',
          loop: true,
          alternate: true,
        })
      );
    });

    // Shapes pop in, then bob and turn on their own loops
    cleanups.push(animate(items, { scale: [0, 1], duration: 1200, delay: stagger(90, { start: 400 }), ease: 'outElastic(1, .6)' }));
    items.forEach((el) => {
      const inner = el.firstElementChild;
      cleanups.push(
        animate(inner, {
          y: () => utils.random(-36, 36),
          x: () => utils.random(-24, 24),
          rotate: () => utils.random(-35, 35),
          duration: () => utils.random(3200, 6000),
          ease: 'inOutSine',
          loop: true,
          alternate: true,
        })
      );
    });

    // Light beam sweeps diagonally across the grid every few seconds
    const sweep = createTimeline({ loop: true, loopDelay: 2600 });
    sweep.add(beam.current, { x: ['-60vw', '160vw'], duration: 2600, ease: 'inOutQuad' });
    cleanups.push(sweep);

    if (lite) {
      return () => cleanups.forEach((c) => c.revert());
    }

    // Pointer leans the whole scene; each shape gets its own depth
    const lean = createAnimatable(field.current, { x: 1600, y: 1600, ease: 'outQuint' });
    const depthers = Array.from(items).map((el) => ({ el, d: Number(el.dataset.depth), a: createAnimatable(el, { x: 900, y: 900, ease: 'outQuart' }) }));
    let px = 0;
    let py = 0;
    const place = () => {
      const sy = window.scrollY;
      depthers.forEach(({ d, a }) => {
        a.x(px * d * 60);
        a.y(py * d * 60 - sy * d * 0.35);
      });
    };
    const onMove = (e) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      lean.x(px * -60);
      lean.y(py * -60);
      place();
    };
    let raf = 0;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cleanups.forEach((c) => c.revert());
      lean.revert();
      depthers.forEach(({ a }) => a.revert());
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div ref={field} className="absolute -inset-[10%]">
        {(lite ? BLOBS.slice(0, 3) : BLOBS).map((b, i) => (
          <div
            key={i}
            data-blob
            className={`absolute rounded-full opacity-60 dark:opacity-45 dim:opacity-30 ${lite ? 'blur-[48px]' : 'blur-[80px]'}`}
            style={{ background: b.color, width: `${lite ? b.size * 1.6 : b.size}vw`, height: `${lite ? b.size * 1.6 : b.size}vw`, left: `${b.x}%`, top: `${b.y}%` }}
          />
        ))}
      </div>
      {/* Dot grid that ripples like water */}
      <Ripples />
      <div className="absolute inset-0 rotate-[18deg] scale-150">
        <div
          ref={beam}
          className="absolute inset-y-0 left-0 w-[22vw] opacity-40 mix-blend-overlay dark:opacity-25"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)', transform: 'translateX(-60vw)' }}
        />
      </div>
      <div ref={shapes} className="absolute inset-0">
        {SHAPES.map((sh, i) => (lite && !sh.m ? null : (
          <div
            key={i}
            data-shape
            data-depth={sh.d}
            className={`absolute ${lite ? 'opacity-40 dark:opacity-35' : 'opacity-70 dark:opacity-55'} dim:opacity-35`}
            style={{ left: `${sh.x}%`, top: `${sh.y}%`, width: lite ? sh.s * 0.6 : sh.s, height: lite ? sh.s * 0.6 : sh.s }}
          >
            <div className="flex h-full w-full items-center justify-center">
              <Shape k={sh.k} s={lite ? sh.s * 0.6 : sh.s} fill={FILLS[(i + KINDS.indexOf(sh.k)) % FILLS.length]} />
            </div>
          </div>
        )))}
      </div>
      <div className="grain" />

      {/* Lens used by .glass-liquid (Chromium backdrop-filter: url()) */}
      <svg width="0" height="0" className="absolute">
        <filter id="liquid-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="38" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  );
}
