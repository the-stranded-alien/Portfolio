// Motion presets on anime.js v4 (Promptuary motion: settle into place, outExpo,
// stagger, always honour prefers-reduced-motion). Marketing-page durations.
import { useEffect, useRef } from 'react';
import { animate, createScope, onScroll, splitText, stagger, utils } from 'animejs';

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const EASE = 'outExpo';

/**
 * Run anime.js code scoped to a root ref. Everything created inside is
 * reverted on unmount (or when deps change).
 */
export function useAnime(setup, deps = []) {
  const root = useRef(null);
  useEffect(() => {
    if (!root.current) return undefined;
    const reduce = prefersReduced();
    const scope = createScope({ root }).add((self) => setup({ root: root.current, reduce, self }));
    return () => scope.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return root;
}

const FROM = {
  up: { y: [48, 0], opacity: [0, 1] },
  down: { y: [-40, 0], opacity: [0, 1] },
  left: { x: [-60, 0], opacity: [0, 1] },
  right: { x: [60, 0], opacity: [0, 1] },
  pop: { scale: [0.6, 1], rotate: [-6, 0], opacity: [0, 1] },
  tilt: { rotateX: [-55, 0], y: [40, 0], opacity: [0, 1] },
  fade: { opacity: [0, 1] },
};

/**
 * Scroll reveals for everything under root:
 *  - [data-reveal="up|left|right|pop|tilt|fade"]  single element
 *  - [data-stagger="up|pop|..."]                  its direct children, staggered
 */
export function revealAll(root, reduce) {
  const once = (target) => onScroll({ target, enter: 'bottom-=60 top', repeat: false });

  root.querySelectorAll('[data-reveal]').forEach((el) => {
    if (reduce) return utils.set(el, { opacity: 1 });
    const kind = FROM[el.dataset.reveal] || FROM.up;
    animate(el, {
      ...kind,
      duration: 1000,
      delay: Number(el.dataset.delay || 0),
      ease: EASE,
      autoplay: once(el),
    });
  });

  root.querySelectorAll('[data-stagger]').forEach((group) => {
    const kids = Array.from(group.children);
    if (!kids.length) return;
    if (reduce) return utils.set(kids, { opacity: 1 });
    utils.set(kids, { opacity: 0 });
    const kind = FROM[group.dataset.stagger] || FROM.up;
    animate(kids, {
      ...kind,
      duration: 900,
      delay: stagger(Number(group.dataset.step || 70), { start: Number(group.dataset.delay || 0) }),
      ease: EASE,
      autoplay: once(group),
    });
  });
}

/** Split a heading into characters and drop them into place. */
export function splitIn(el, { delay = 0, step = 28, reduce = false } = {}) {
  if (!el) return null;
  if (reduce) {
    utils.set(el, { opacity: 1 });
    return null;
  }
  const split = splitText(el, { chars: { wrap: 'clip' }, words: true });
  // The wrappers hide each letter until it rises, but a tight box also cuts wide
  // letters and title shadows. Leave room around it, and drop it once they land.
  const boxes = split.chars.map((c) => c.parentElement);
  boxes.forEach((b) => { b.style.overflow = 'visible'; b.style.clipPath = 'inset(-0.3em -0.3em -0.15em)'; });
  utils.set(el, { opacity: 1 });
  animate(split.chars, {
    y: ['135%', '0%'],
    rotate: [12, 0],
    duration: 900,
    delay: stagger(step, { start: delay }),
    ease: EASE,
    onComplete: () => boxes.forEach((x) => { x.style.clipPath = 'none'; }),
  });
  return split;
}

/** Count a number up when it scrolls into view. Keeps any suffix ("+", "%"). */
export function countUp(el, reduce) {
  const raw = el.dataset.count;
  const target = parseFloat(raw);
  const decimals = (raw.split('.')[1] || '').length;
  const suffix = el.dataset.suffix || '';
  if (reduce || Number.isNaN(target)) {
    el.textContent = raw + suffix;
    return;
  }
  const o = { v: 0 };
  animate(o, {
    v: target,
    duration: 1800,
    ease: 'outExpo',
    autoplay: onScroll({ target: el, enter: 'bottom-=40 top', repeat: false }),
    onUpdate: () => {
      el.textContent = o.v.toFixed(decimals) + suffix;
    },
  });
}

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01';
/** Decode-style text change (scramble → settle), returns a stop() fn. */
export function scrambleTo(el, text, { duration = 700, reduce = false } = {}) {
  if (reduce) {
    el.textContent = text;
    return () => {};
  }
  const from = el.textContent || '';
  const len = Math.max(from.length, text.length);
  const o = { p: 0 };
  const anim = animate(o, {
    p: 1,
    duration,
    ease: 'linear',
    onUpdate: () => {
      let out = '';
      for (let i = 0; i < len; i++) {
        const settle = i / len;
        if (o.p > settle + 0.25 || o.p === 1) out += text[i] ?? '';
        else if (o.p > settle) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        else out += from[i] ?? '';
      }
      el.textContent = out;
    },
  });
  return () => anim.pause();
}

/** Pointer-tracked specular highlight for .glass elements (sets --mx/--my). */
export function useGlassPointer() {
  useEffect(() => {
    const onMove = (e) => {
      const el = e.target.closest?.('.glass');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}
