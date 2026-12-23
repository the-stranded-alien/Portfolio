import { useEffect, useRef } from 'react';
import { animate, createAnimatable, createTimeline, utils } from 'animejs';
import { prefersReduced } from '../lib/motion';
import FloatingShapes from './FloatingShapes';
import Ripples from './Ripples';
import StyleScene from './StyleScene';

// Aurora / mesh backdrop (Promptuary marketing style) that gives the liquid
// glass something vivid to refract, plus the floating shapes and a light beam
// sweeping the grid.
const BLOBS = [
  { color: 'var(--violet)', size: 46, x: 8, y: 6 },
  { color: 'var(--magenta)', size: 38, x: 70, y: 0 },
  { color: 'var(--amber)', size: 30, x: 78, y: 58 },
  { color: 'var(--teal)', size: 34, x: 0, y: 62 },
  { color: 'var(--cyan)', size: 22, x: 42, y: 40 },
];

// Soft discs drawn as gradients with a bell-shaped falloff. No blur filter: it is
// costly on tablets and leaves the discs with a visible edge there.
const glow = (color) => `radial-gradient(closest-side, ${[[100, 0], [94, 25], [74, 42], [46, 58], [21, 73], [6, 87], [0, 100]]
  .map(([alpha, at]) => `color-mix(in srgb, ${color} ${alpha}%, transparent) ${at}%`).join(', ')})`;
// Same idea for the light beam: a sharp crest shows up as a straight line
const BEAM = `linear-gradient(90deg, ${[0, 4, 16, 38, 58, 65, 58, 38, 16, 4, 0]
  .map((alpha, i) => `rgba(255,255,255,${alpha / 100}) ${i * 10}%`).join(', ')})`;

// Phones / touch: fewer, smaller, cheaper layers
const isLite = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

export default function Backdrop() {
  const lite = useRef(isLite()).current;
  const phone = useRef(window.innerWidth <= 768).current;
  const spread = phone ? 2 : 1.35; // gradients fade out well inside their box
  const field = useRef(null);
  const beam = useRef(null);

  useEffect(() => {
    if (prefersReduced()) return undefined;
    const blobs = field.current.querySelectorAll('[data-blob]');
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

    // Touch screens get neither the beam nor the pointer lean
    if (lite) {
      return () => cleanups.forEach((c) => c.revert());
    }

    // Light beam sweeps diagonally across the page every few seconds
    const sweep = createTimeline({ loop: true, loopDelay: 2600 });
    sweep.add(beam.current, { x: ['-60vw', '160vw'], duration: 2600, ease: 'inOutQuad' });
    cleanups.push(sweep);

    // Pointer leans the colour field
    const lean = createAnimatable(field.current, { x: 1600, y: 1600, ease: 'outQuint' });
    const onMove = (e) => {
      lean.x((e.clientX / window.innerWidth - 0.5) * -60);
      lean.y((e.clientY / window.innerHeight - 0.5) * -60);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cleanups.forEach((c) => c.revert());
      lean.revert();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div ref={field} className="absolute -inset-[10%]">
        {(phone ? BLOBS.slice(0, 3) : BLOBS).map((b, i) => (
          <div
            key={i}
            data-blob
            className="absolute opacity-60 dark:opacity-45"
            style={{
              background: glow(b.color),
              width: `${b.size * spread}vw`,
              height: `${b.size * spread}vw`,
              // Grow from the centre, so the composition stays put
              left: `calc(${b.x}% - ${(b.size * (spread - 1)) / 2}vw)`,
              top: `calc(${b.y}% - ${(b.size * (spread - 1)) / 2}vw)`,
            }}
          />
        ))}
      </div>
      <StyleScene />
      {/* Dot grid that ripples like water */}
      <Ripples />
      {!lite && (
        <div className="absolute inset-0 rotate-[18deg] scale-150">
          <div ref={beam} className="absolute inset-y-0 left-0 w-[34vw] opacity-40 dark:opacity-20" style={{ background: BEAM, transform: 'translateX(-60vw)' }} />
        </div>
      )}
      <FloatingShapes lite={lite} />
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
