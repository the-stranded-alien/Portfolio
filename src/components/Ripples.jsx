import { useEffect, useRef } from 'react';
import { prefersReduced } from '../lib/motion';

// Dot-grid backdrop that behaves like water. A coarse height-field simulation
// (two buffers, classic wave propagation) runs underneath; each dot of the grid
// is nudged along the slope of the surface and swells as a crest passes, so
// pointer moves, clicks and the odd raindrop send soft rings through the dots.
// When the water is calm the loop sleeps and the grid stays still.
const isLite = () => window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

const GAP = 28; // distance between dots, CSS px
const DOT = 1.5; // resting dot radius, CSS px

export default function Ripples() {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const reduce = prefersReduced();
    const lite = isLite();
    const CELL = lite ? 12 : 8; // CSS px per simulation cell
    const DAMP = 0.955;
    let vw = 0;
    let vh = 0;
    let w = 0;
    let h = 0;
    let cur;
    let prev;
    let color = 'rgba(18,13,43,0.22)';
    let raf = 0;
    let running = false;
    let calm = 0;
    let lastDrop = 0;

    const readColor = () => {
      const ink = getComputedStyle(document.documentElement).getPropertyValue('--text-1').trim() || '#120d2b';
      color = ink;
    };

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(vw * dpr);
      el.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      w = Math.ceil(vw / CELL) + 3;
      h = Math.ceil(vh / CELL) + 3;
      cur = new Float32Array(w * h);
      prev = new Float32Array(w * h);
      draw();
    };

    // Surface height at a point, smoothly interpolated between cells
    const height = (x, y) => {
      const fx = x / CELL + 1;
      const fy = y / CELL + 1;
      const ix = Math.min(w - 2, Math.max(0, fx | 0));
      const iy = Math.min(h - 2, Math.max(0, fy | 0));
      const tx = fx - ix;
      const ty = fy - iy;
      const i = iy * w + ix;
      const a = cur[i] + (cur[i + 1] - cur[i]) * tx;
      const b = cur[i + w] + (cur[i + w + 1] - cur[i + w]) * tx;
      return a + (b - a) * ty;
    };

    function draw() {
      ctx.clearRect(0, 0, vw, vh);
      ctx.fillStyle = color;
      let energy = 0;
      // Resting dots share one path; disturbed dots are drawn on their own so they can swell and brighten
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      const lifted = [];
      for (let y = GAP / 2; y < vh; y += GAP) {
        for (let x = GAP / 2; x < vw; x += GAP) {
          const z = height(x, y);
          const az = Math.abs(z);
          if (az < 0.6) {
            ctx.moveTo(x + DOT, y);
            ctx.arc(x, y, DOT, 0, Math.PI * 2);
            continue;
          }
          energy += az;
          // Slope pushes the dot sideways, like light bending through the surface
          const sx = height(x + 4, y) - height(x - 4, y);
          const sy = height(x, y + 4) - height(x, y - 4);
          lifted.push(x - sx * 0.9, y - sy * 0.9, Math.min(DOT * 2.4, DOT + az * 0.05), Math.min(0.6, 0.22 + az * 0.012));
        }
      }
      ctx.fill();
      for (let k = 0; k < lifted.length; k += 4) {
        ctx.globalAlpha = lifted[k + 3];
        ctx.beginPath();
        ctx.arc(lifted[k], lifted[k + 1], lifted[k + 2], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return energy;
    }

    if (reduce) {
      // Still dots only
      readColor();
      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const drop = (cx, cy, radius, strength) => {
      const gx = Math.round(cx / CELL) + 1;
      const gy = Math.round(cy / CELL) + 1;
      for (let y = -radius; y <= radius; y++) {
        for (let x = -radius; x <= radius; x++) {
          const d = Math.sqrt(x * x + y * y);
          if (d > radius) continue;
          const px = gx + x;
          const py = gy + y;
          if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue;
          cur[py * w + px] += strength * (Math.cos((d / radius) * Math.PI) + 1) * 0.5;
        }
      }
      wake();
    };

    const step = () => {
      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const i = row + x;
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) * 0.5 - prev[i]) * DAMP;
        }
      }
      const t = prev;
      prev = cur;
      cur = t;
    };

    let last = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (now - last < (lite ? 33 : 16)) return;
      last = now;
      if (now - lastDrop > (lite ? 6500 : 5000)) {
        lastDrop = now;
        drop(Math.random() * vw, Math.random() * vh, lite ? 4 : 5, 40);
      }
      step();
      const energy = draw();
      calm = energy < 1 ? calm + 1 : 0;
      if (calm > 30) sleep();
    };

    function wake() {
      if (running || document.hidden) return;
      running = true;
      calm = 0;
      raf = requestAnimationFrame(frame);
    }
    function sleep() {
      running = false;
      cancelAnimationFrame(raf);
      cur.fill(0);
      prev.fill(0);
      draw();
    }

    let lx = -999;
    let ly = -999;
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (dx * dx + dy * dy < 1600) return;
      lx = e.clientX;
      ly = e.clientY;
      drop(e.clientX, e.clientY, 4, 22);
    };
    const onDown = (e) => drop(e.clientX, e.clientY, lite ? 5 : 6, 90);
    const onVis = () => { if (document.hidden) sleep(); else wake(); };
    // The water only starts moving once the page has finished loading,
    // so the simulation never competes with first paint
    let idle = 0;
    let startTimer = 0;
    const start = () => {
      startTimer = setTimeout(() => {
        idle = setInterval(() => wake(), 6000);
        wake();
      }, 1200);
    };
    // Re-colour the dots when the theme changes
    const themeWatch = new MutationObserver(() => { readColor(); if (!running) draw(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });

    readColor();
    resize();
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      clearInterval(idle);
      clearTimeout(startTimer);
      window.removeEventListener('load', start);
      themeWatch.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      style={{ maskImage: 'radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)' }}
    />
  );
}
