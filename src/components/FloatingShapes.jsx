import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, createAnimatable, stagger, utils } from 'animejs';
import { useBackground } from '../contexts/BackgroundContext';
import { layoutShapes, shapeCount } from '../lib/background';
import { prefersReduced } from '../lib/motion';
import Shape from './Shape';

const FILLS = ['var(--violet)', 'var(--magenta)', 'var(--amber)', 'var(--teal)', 'var(--cyan)', 'var(--coral)'];
const FILL_STEP = 5; // coprime with the palette, so neighbours never share a colour

const useWidth = () => {
  const [width, setWidth] = useState(() => window.innerWidth);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return width;
};

// One endless loop per shape. Durations are at speed 1.
const LOOPS = {
  float: () => ({ y: utils.random(-36, 36), x: utils.random(-24, 24), rotate: utils.random(-35, 35), duration: utils.random(3200, 6000), alternate: true, ease: 'inOutSine' }),
  drift: () => ({ x: [utils.random(-160, -60), utils.random(60, 160)], y: [utils.random(-50, 50), utils.random(-50, 50)], rotate: utils.random(-20, 20), duration: utils.random(12000, 20000), alternate: true, ease: 'inOutSine' }),
  spin: () => ({ rotate: utils.random(0, 1) ? 360 : -360, duration: utils.random(9000, 18000), ease: 'linear' }),
  pulse: () => ({ scale: [0.8, 1.2], duration: utils.random(1600, 3000), alternate: true, ease: 'inOutSine' }),
};

export default function FloatingShapes({ lite }) {
  const { background } = useBackground();
  const { bundle, count: range, size, motion, speed } = background;
  const count = shapeCount(range, useWidth());
  const root = useRef(null);
  const items = useMemo(() => layoutShapes({ bundle, size }, count), [bundle, size, count]);

  // A new bundle pops in
  useEffect(() => {
    const els = root.current.querySelectorAll('[data-shape]');
    if (prefersReduced() || !els.length) return undefined;
    const pop = animate(els, { scale: [0, 1], duration: 1200, delay: stagger(60, { start: 250 }), ease: 'outElastic(1, .6)' });
    return () => pop.revert();
  }, [bundle]);

  useEffect(() => {
    if (prefersReduced() || !LOOPS[motion]) return undefined;
    const loops = Array.from(root.current.querySelectorAll('[data-shape-inner]'), (el) => {
      const { duration, ...loop } = LOOPS[motion]();
      return animate(el, { ...loop, duration: duration / speed, loop: true });
    });
    return () => loops.forEach((loop) => loop.revert());
  }, [bundle, count, motion, speed]);

  // Pointer and scroll parallax: each shape sits at its own depth
  useEffect(() => {
    if (lite || prefersReduced() || motion === 'still') return undefined;
    const layers = Array.from(root.current.querySelectorAll('[data-shape-depth]'), (el) => (
      { depth: Number(el.dataset.shapeDepth), move: createAnimatable(el, { x: 900, y: 900, ease: 'outQuart' }) }
    ));
    let px = 0;
    let py = 0;
    let raf = 0;
    const place = () => {
      raf = 0;
      layers.forEach(({ depth, move }) => {
        move.x(px * depth * 60);
        move.y(py * depth * 60 - window.scrollY * depth * 0.35);
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    const onMove = (e) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      queue();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', queue);
      layers.forEach(({ move }) => move.revert());
    };
  }, [bundle, count, lite, motion]);

  return (
    <div ref={root} className="absolute inset-0" data-shapes={bundle}>
      {items.map((shape) => {
        const px = lite ? shape.size * 0.6 : shape.size;
        return (
          <div key={`${bundle}${shape.id}`} data-shape-depth={shape.depth} className="absolute" style={{ left: `${shape.x}%`, top: `${shape.y}%` }}>
            <div data-shape className={lite ? 'opacity-40 dark:opacity-35' : 'opacity-70 dark:opacity-55'}>
              <div data-shape-inner>
                <Shape kind={shape.kind} size={px} fill={FILLS[(shape.id * FILL_STEP) % FILLS.length]} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
