import { useEffect, useRef } from 'react';
import { useBackground } from '../contexts/BackgroundContext';
import { rippleDamping } from '../lib/background';
import { prefersReduced } from '../lib/motion';

// Background pattern that behaves like water. A coarse height-field simulation
// (two buffers, classic wave propagation) runs underneath; the pattern bends
// along the slope of the surface as a crest passes, so pointer moves, clicks
// and the odd raindrop send soft rings through it. When the water is calm and
// the pattern has no motion of its own, the loop sleeps.
const isLite = () => window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

const DOT = 1.5; // resting dot radius, CSS px
const LEVELS = 16; // marks are grouped by opacity, one path per group
const CALM = 0.6; // surface height below which a mark counts as resting

// Stable random number per grid cell, for twinkling
const noise = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export default function Ripples() {
  const { background } = useBackground();
  const canvas = useRef(null);
  const settings = useRef(background);
  const refresh = useRef(null);

  // Settings are read live, so moving a slider never restarts the water
  useEffect(() => {
    settings.current = background;
    refresh.current?.();
  }, [background]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const reduce = prefersReduced();
    const lite = isLite();
    const CELL = lite ? 12 : 8; // CSS px per simulation cell
    let vw = 0;
    let vh = 0;
    let w = 0;
    let h = 0;
    let cur;
    let prev;
    let color = '#120d2b';
    let raf = 0;
    let running = false;
    let wet = false; // the surface is moving
    let calm = 0;
    let clock = 0; // seconds of pattern motion

    const readColor = () => {
      color = getComputedStyle(document.documentElement).getPropertyValue('--text-1').trim() || color;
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
      if (!wet) return 0;
      const fx = Math.min(w - 2, Math.max(0, x / CELL + 1));
      const fy = Math.min(h - 2, Math.max(0, y / CELL + 1));
      const ix = fx | 0;
      const iy = fy | 0;
      const tx = fx - ix;
      const ty = fy - iy;
      const i = iy * w + ix;
      const a = cur[i] + (cur[i + 1] - cur[i]) * tx;
      const b = cur[i + w] + (cur[i + w + 1] - cur[i + w]) * tx;
      return a + (b - a) * ty;
    };

    // Dots, dashes and crosses: one mark per grid point
    const drawMarks = ({ pattern, patternMotion, gap, ink }) => {
      const groups = Array.from({ length: LEVELS }, () => []);
      const shift = patternMotion === 'flow' ? (clock * 14) % gap : 0;
      const col0 = patternMotion === 'flow' ? Math.floor((clock * 14) / gap) : 0;
      for (let y = gap / 2 - gap + shift, row = -col0; y < vh + gap; y += gap, row++) {
        for (let x = gap / 2 - gap + shift, col = -col0; x < vw + gap; x += gap, col++) {
          const z = height(x, y);
          const az = Math.abs(z);
          let alpha = ink;
          let scale = 1;
          let mx = x;
          let my = y;
          let angle = 0;
          if (patternMotion === 'breathe') {
            const swell = Math.sin(clock * 1.6 - Math.hypot(x - vw / 2, y - vh / 2) / 140);
            scale = 1 + swell * 0.45;
            alpha *= 1 + swell * 0.5;
          } else if (patternMotion === 'twinkle') {
            alpha *= 0.35 + 1.5 * Math.max(0, Math.sin(clock * (0.8 + noise(col, row) * 1.6) + noise(row, col) * 6.28)) ** 3;
          }
          if (az >= CALM) {
            // Slope pushes the mark sideways, like light bending through the surface
            const sx = height(x + 4, y) - height(x - 4, y);
            const sy = height(x, y + 4) - height(x, y - 4);
            mx -= sx * 0.9;
            my -= sy * 0.9;
            angle = Math.max(-1.2, Math.min(1.2, (sx + sy) * 0.06));
            scale = Math.min(2.4, scale + az * 0.033);
            alpha = Math.min(0.85, alpha + az * 0.012);
          }
          groups[Math.max(0, Math.min(LEVELS - 1, Math.round(alpha * LEVELS)))].push(mx, my, scale, angle);
        }
      }
      const arm = pattern === 'dashes' ? Math.min(7, gap * 0.22) : Math.min(4.5, gap * 0.15);
      groups.forEach((marks, level) => {
        if (!marks.length || !level) return;
        // Resting marks keep their exact opacity; rounding is only for moving ones
        ctx.globalAlpha = Math.abs(level / LEVELS - ink) <= 0.5 / LEVELS ? ink : level / LEVELS;
        ctx.beginPath();
        for (let k = 0; k < marks.length; k += 4) {
          const [x, y, s, a] = [marks[k], marks[k + 1], marks[k + 2], marks[k + 3]];
          if (pattern === 'dots') {
            ctx.moveTo(x + DOT * s, y);
            ctx.arc(x, y, DOT * s, 0, Math.PI * 2);
            continue;
          }
          const cx = Math.cos(a) * arm * s;
          const cy = Math.sin(a) * arm * s;
          ctx.moveTo(x - cx, y - cy);
          ctx.lineTo(x + cx, y + cy);
          if (pattern === 'crosses') {
            ctx.moveTo(x + cy, y - cx);
            ctx.lineTo(x - cy, y + cx);
          }
        }
        if (pattern === 'dots') ctx.fill();
        else ctx.stroke();
      });
    };

    // Lines, grid, waves and diagonals: long strokes that bend with the surface
    const drawLines = ({ pattern, patternMotion, gap, ink }) => {
      const flow = patternMotion === 'flow' ? clock : 0;
      const wavy = pattern === 'waves';
      const shift = wavy ? 0 : (flow * 14) % gap;
      const strokeLine = (index, point, length) => {
        let alpha = ink * 0.8;
        if (patternMotion === 'breathe') alpha *= 1 + 0.7 * Math.sin(clock * 1.6 - index * 0.45);
        if (patternMotion === 'twinkle') alpha *= 0.4 + 1.4 * Math.max(0, Math.sin(clock * (0.7 + noise(index, 3) * 1.3) + noise(3, index) * 6.28)) ** 2;
        ctx.globalAlpha = Math.min(0.9, alpha);
        ctx.beginPath();
        // Straight, calm lines need two points only
        const step = wet || wavy ? 10 : length;
        for (let d = 0; ; d += step) {
          const at = Math.min(d, length);
          const [x, y] = point(at);
          const z = height(x, y);
          const push = Math.max(-gap * 0.7, Math.min(gap * 0.7, z * 0.22));
          if (d === 0) ctx.moveTo(x, y - push);
          else ctx.lineTo(x + (pattern === 'grid' ? push * 0.5 : 0), y - push);
          if (at >= length) break;
        }
        ctx.stroke();
      };
      if (pattern === 'diagonal') {
        const slant = vh * 0.6;
        for (let x = -slant - gap + shift * 1.17, i = 0; x < vw + gap; x += gap * 1.17, i++) {
          strokeLine(i, (d) => [x + (d / vh) * slant, vh - d], vh);
        }
        return;
      }
      for (let y = gap / 2 - gap + shift, i = 0; y < vh + gap; y += gap, i++) {
        strokeLine(i, wavy ? (d) => [d, y + Math.sin(d / 38 + flow * 1.4 + i * 0.6) * gap * 0.22] : (d) => [d, y], vw);
      }
      if (pattern === 'grid') {
        for (let x = gap / 2 - gap + shift, i = 0; x < vw + gap; x += gap, i++) strokeLine(i, (d) => [x, d], vh);
      }
    };

    function draw() {
      const s = settings.current;
      ctx.clearRect(0, 0, vw, vh);
      if (s.pattern === 'none') return;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineWidth = s.pattern === 'dashes' || s.pattern === 'crosses' ? 1.8 : 1.2;
      if (['dots', 'dashes', 'crosses'].includes(s.pattern)) drawMarks(s);
      else drawLines(s);
      ctx.globalAlpha = 1;
    }

    // Re-colour the pattern when the theme changes
    const themeWatch = new MutationObserver(() => { readColor(); if (!running) draw(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-contrast'] });

    if (reduce) {
      // Still pattern only
      readColor();
      resize();
      refresh.current = draw;
      window.addEventListener('resize', resize);
      return () => {
        themeWatch.disconnect();
        window.removeEventListener('resize', resize);
      };
    }

    const moving = () => settings.current.patternMotion !== 'still' && settings.current.pattern !== 'none';

    const drop = (cx, cy, radius, power) => {
      if (settings.current.pattern === 'none' || document.hidden) return;
      const force = power * settings.current.strength;
      const gx = Math.round(cx / CELL) + 1;
      const gy = Math.round(cy / CELL) + 1;
      for (let y = -radius; y <= radius; y++) {
        for (let x = -radius; x <= radius; x++) {
          const d = Math.sqrt(x * x + y * y);
          if (d > radius) continue;
          const px = gx + x;
          const py = gy + y;
          if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue;
          cur[py * w + px] += force * (Math.cos((d / radius) * Math.PI) + 1) * 0.5;
        }
      }
      wet = true;
      calm = 0;
      wake();
    };

    // Moves the water one step and returns how much of it is still moving
    const step = () => {
      const damp = rippleDamping(settings.current.reach);
      let energy = 0;
      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const i = row + x;
          const v = ((cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) * 0.5 - prev[i]) * damp;
          prev[i] = v;
          if (v > CALM || v < -CALM) energy++;
        }
      }
      const t = prev;
      prev = cur;
      cur = t;
      return energy;
    };

    let last = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      // Pattern motion alone is slow enough for 30 frames a second
      if (now - last < (lite || !wet ? 32 : 15)) return;
      clock += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (wet) {
        calm = step() ? 0 : calm + 1;
        if (calm > 20) {
          wet = false;
          cur.fill(0);
          prev.fill(0);
        }
      }
      draw();
      if (!wet && !moving()) sleep();
    };

    function wake() {
      if (running || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function sleep() {
      running = false;
      cancelAnimationFrame(raf);
    }

    let lx = -999;
    let ly = -999;
    const onMove = (e) => {
      if (e.pointerType === 'touch' || !settings.current.trail) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (dx * dx + dy * dy < 1600) return;
      lx = e.clientX;
      ly = e.clientY;
      drop(e.clientX, e.clientY, 4, 22);
    };
    const onDown = (e) => { if (settings.current.tap) drop(e.clientX, e.clientY, lite ? 5 : 6, 90); };
    const onVis = () => { if (document.hidden) sleep(); else if (wet || moving()) wake(); };

    let rainTimer = 0;
    let rainRate = -1;
    const rainfall = () => {
      clearTimeout(rainTimer);
      rainRate = settings.current.rain;
      if (!rainRate) return;
      rainTimer = setTimeout(() => {
        drop(Math.random() * vw, Math.random() * vh, lite ? 4 : 5, 40);
        rainfall();
      }, (60000 / rainRate) * (lite ? 1.3 : 1));
    };
    // The water only starts moving once the page has finished loading,
    // so the simulation never competes with first paint
    let started = false;
    let startTimer = 0;
    const start = () => {
      startTimer = setTimeout(() => { started = true; refresh.current(); }, 1200);
    };
    refresh.current = () => {
      if (started && rainRate !== settings.current.rain) rainfall();
      if (started && moving()) wake();
      if (!running) draw();
    };

    readColor();
    resize();
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      sleep();
      refresh.current = null;
      clearTimeout(rainTimer);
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
      data-pattern={background.pattern}
      className="absolute inset-0 h-full w-full"
      style={{ maskImage: 'radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)' }}
    />
  );
}
