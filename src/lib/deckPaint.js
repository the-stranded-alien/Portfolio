// Paints everything soft on a slide into one flat picture: colour glows, the
// background pattern, the style's scenery, frosted cards and their shadows.
// PDF viewers draw blurs and see-through gradients differently (or as huge
// images), and a picture looks the same in all of them. Text, outlines and
// shapes stay real and sit on top.
import { SLIDE } from './deck';

const { width: W, height: H } = SLIDE;
const SCALE = 2;
const QUALITY = 0.86;

const board = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// Turns any CSS colour, variables and color-mix() included, into numbers
const colorReader = () => {
  const probe = document.createElement('i');
  probe.style.display = 'none';
  document.body.append(probe);
  const read = (css) => {
    probe.style.color = '';
    probe.style.color = css;
    const text = getComputedStyle(probe).color;
    const n = text.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);
    const [r, g, b, a = 1] = text.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3]] : n;
    return (alpha = 1) => `rgba(${r.toFixed(0)}, ${g.toFixed(0)}, ${b.toFixed(0)}, ${(a * alpha).toFixed(4)})`;
  };
  return { read, done: () => probe.remove() };
};

// Repeatable "random" numbers, so the same slide always comes out the same
const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const BELL = [[100, 0], [94, 25], [74, 42], [46, 58], [21, 73], [6, 87], [0, 100]];
const glow = (ctx, color, x, y, r, alpha) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  BELL.forEach(([a, at]) => g.addColorStop(at / 100, color((a / 100) * alpha)));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

// Where the five colours sit: a different arrangement for each slide
const GLOWS = [
  [[0.16, 0.2, 0.36], [0.9, 0.12, 0.3], [0.94, 0.86, 0.28], [0.06, 0.96, 0.27], [0.55, 0.55, 0.2]],
  [[0.86, 0.1, 0.36], [0.05, 0.3, 0.27], [0.4, 1, 0.28], [0.98, 0.85, 0.27], [0.42, 0.1, 0.18]],
  [[0.3, 0.95, 0.36], [0.98, 0.35, 0.28], [0.04, 0.12, 0.26], [0.7, 0, 0.26], [0.8, 0.98, 0.2]],
];

const pattern = (ctx, { pattern: kind, gap, ink }, color) => {
  if (kind === 'none') return;
  ctx.fillStyle = ctx.strokeStyle = color(ink);
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (['dots', 'dashes', 'crosses'].includes(kind)) {
    const arm = kind === 'dashes' ? Math.min(7, gap * 0.22) : Math.min(4.5, gap * 0.15);
    for (let y = gap / 2; y < H; y += gap) {
      for (let x = gap / 2; x < W; x += gap) {
        if (kind === 'dots') { ctx.moveTo(x + 1.5, y); ctx.arc(x, y, 1.5, 0, 7); continue; }
        ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
        if (kind === 'crosses') { ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm); }
      }
    }
  } else if (kind === 'diagonal') {
    for (let x = -H; x < W; x += gap * 1.4) { ctx.moveTo(x, H); ctx.lineTo(x + H, 0); }
  } else {
    for (let y = gap / 2; y < H; y += gap) {
      ctx.moveTo(0, y);
      if (kind === 'waves') for (let x = 0; x <= W; x += 6) ctx.lineTo(x, y + Math.sin(x / 34) * gap * 0.16);
      else ctx.lineTo(W, y);
    }
    if (kind === 'grid') for (let x = gap / 2; x < W; x += gap) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  }
  if (kind === 'dots') ctx.fill(); else ctx.stroke();
};

const grain = (ctx, amount) => {
  const size = 256;
  const tile = board(size, size);
  const tctx = tile.getContext('2d');
  const image = tctx.createImageData(size, size);
  const next = random(7);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 1] = image.data[i + 2] = next() > 0.5 ? 255 : 0;
    image.data[i + 3] = next() * 255 * amount;
  }
  tctx.putImageData(image, 0, 0);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, W, H);
};

const checks = (ctx, color, x, y, cols, rows, size, turn) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) for (let c = r % 2; c < cols; c += 2) ctx.fillRect(c * size, r * size, size, size);
  ctx.restore();
};

const SCENES = {
  retro(ctx, c, n) {
    const horizon = H * 0.7;
    const [cx, cy, r] = [W * [0.5, 0.79, 0.22][n % 3], H * 0.45, 200];
    // Sun, cut into bands that grow towards the horizon
    const sun = ctx.createLinearGradient(0, cy - r, 0, cy + r * 0.6);
    sun.addColorStop(0, c.amber(0.5));
    sun.addColorStop(1, c.magenta(0.5));
    ctx.save();
    ctx.beginPath();
    [[-1, -0.08], [-0.04, 0.12], [0.18, 0.32], [0.4, 0.52], [0.62, 0.72], [0.84, 0.9]]
      .forEach(([a, b]) => ctx.rect(cx - r, cy + a * r, r * 2, (b - a) * r));
    ctx.clip();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
    ctx.fillStyle = sun; ctx.fill();
    ctx.restore();
    // Floor grid running to the horizon
    ctx.strokeStyle = c.magenta(0.55);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = -26; i <= 26; i++) { ctx.moveTo(cx + i * 26, horizon); ctx.lineTo(cx + i * 150, H); }
    for (let i = 0; i < 11; i++) { const y = horizon + (H - horizon) * (i / 10) ** 2.1; ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  },
  film(ctx, c, n, dark) {
    const side = n % 2 ? 0 : W;
    const leak = (x, y, r, [red, green, blue], a) => glow(ctx, (alpha) => `rgba(${red}, ${green}, ${blue}, ${alpha})`, x, y, r, a);
    leak(side, H * 0.1, 620, [255, 120, 40], 0.42);
    leak(W - side, H * 0.95, 440, [255, 190, 70], 0.34);
    const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.5, W / 2, H * 0.45, W * 0.62);
    v.addColorStop(0, 'rgba(0, 0, 0, 0)');
    v.addColorStop(1, dark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(30, 14, 4, 0.34)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  },
  chaos(ctx, c, n) {
    const [cx, cy] = [[0.72, 0.4], [0.2, 0.2], [0.6, 0.75]][n % 3].map((v, i) => v * (i ? H : W));
    for (let i = 0; i < 40; i++) {
      if (i % 2) continue;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 1600, (i * Math.PI) / 20, ((i + 1) * Math.PI) / 20);
      ctx.fillStyle = (i / 2) % 2 ? c.amber(0.2) : c.magenta(0.16);
      ctx.fill();
    }
    checks(ctx, c.violet(0.34), W - 250, 40, 8, 5, 42, 0.21);
    checks(ctx, c.teal(0.36), -60, H - 130, 8, 5, 42, -0.24);
  },
  cyber(ctx, c, n) {
    const next = random(31 + n * 97);
    // Rain
    for (let i = 0; i < 54; i++) {
      const [x, y, len] = [next() * W, next() * H, 60 + next() * 120];
      const color = [c.cyan, c.teal, c.magenta][i % 3];
      const g = ctx.createLinearGradient(0, y, 0, y + len);
      g.addColorStop(0, color(0)); g.addColorStop(1, color(0.5));
      ctx.fillStyle = g; ctx.fillRect(x, y, 1.6, len);
    }
    // Two rows of towers, the near one with lit windows
    [[0.34, 0.22, false], [0.24, 0.6, true]].forEach(([tall, alpha, lit]) => {
      for (let x = -10; x < W;) {
        const w = 46 + next() * 70;
        const h = H * tall * (0.35 + next() * 0.75);
        const g = ctx.createLinearGradient(0, H - h, 0, H);
        g.addColorStop(0, c.violet(alpha * 0.7)); g.addColorStop(1, c.deep(alpha));
        ctx.fillStyle = g; ctx.fillRect(x, H - h, w, h);
        if (lit) {
          ctx.fillStyle = c.amber(0.55);
          for (let wy = H - h + 10; wy < H - 6; wy += 15) for (let wx = x + 9; wx < x + w - 8; wx += 14) if (next() > 0.55) ctx.fillRect(wx, wy, 4, 5);
        }
        x += w + (lit ? 3 : 0);
      }
    });
  },
};

// Film strips run down both sides, over everything else
const strips = (ctx) => [0, W - 30].forEach((x) => {
  ctx.fillStyle = '#17120d'; ctx.fillRect(x, 0, 30, H);
  ctx.fillStyle = '#efe3cd';
  for (let y = 9; y < H; y += 40) { ctx.beginPath(); ctx.roundRect(x + 8, y, 14, 22, 3); ctx.fill(); }
});

// Position inside the slide, before any preview scaling
const place = (el, slide) => {
  let [x, y] = [0, 0];
  for (let node = el; node && node !== slide; node = node.offsetParent) { x += node.offsetLeft; y += node.offsetTop; }
  const style = getComputedStyle(el);
  const radii = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map((k) => parseFloat(style[`border${k}Radius`]) || 0);
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, radii, turn: ((parseFloat(style.rotate) || 0) * Math.PI) / 180 };
};

// Soft shadows per style: offset down, blur, strength
const SHADOW = { glass: [9, 30, 1], retro: [0, 24, 1], film: [5, 16, 1], cyber: [0, 18, 1] };

export function paintSlide(slide, index, { uiStyle, dark, background, contrast }) {
  const { read, done } = colorReader();
  const c = Object.fromEntries(['violet', 'magenta', 'amber', 'teal', 'cyan', 'bg', 'surface', 'deep', 'text-1', 'glass-fill', 'glass-fill-2', 'shadow-ink'].map((k) => [k, read(`var(--${k})`)]));
  done();
  const canvas = board(W * SCALE, H * SCALE);
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = c.bg(); ctx.fillRect(0, 0, W, H);
  const strength = dark ? 0.45 : 0.6;
  GLOWS[index % GLOWS.length].forEach(([x, y, r], i) => glow(ctx, [c.violet, c.magenta, c.amber, c.teal, c.cyan][i], x * W, y * H, r * W * 1.3, strength));
  SCENES[uiStyle]?.(ctx, c, index, dark);
  // A soft patch of the page colour behind text that has no card of its own
  slide.querySelectorAll('[data-paint="wash"]').forEach((el) => {
    const { x, y, w, h } = place(el, slide);
    ctx.save();
    ctx.shadowColor = c.bg(contrast ? 1 : 0.82);
    ctx.shadowBlur = Math.min(70, 16 + h * 0.5) * SCALE; // a thin line of text needs a tighter patch
    ctx.shadowOffsetX = W * 2 * SCALE; // only the shadow lands on the slide
    ctx.fillStyle = '#000'; // solid, or the shadow fades with it
    ctx.fillRect(x - W * 2 - 26, y - 14, w + 52, h + 28);
    ctx.restore();
  });
  pattern(ctx, background, c['text-1']);

  // Frost: the picture so far, shrunk until it is smooth, then stretched back.
  // Halving step by step averages every pixel, with no blur filter needed.
  let frost = canvas;
  for (let s = 0; s < 5; s++) {
    const half = board(Math.ceil(frost.width / 2), Math.ceil(frost.height / 2));
    const hctx = half.getContext('2d');
    hctx.imageSmoothingQuality = 'high';
    hctx.drawImage(frost, 0, 0, half.width, half.height);
    frost = half;
  }
  // Growing it in steps keeps the squares of the small copy from showing
  for (let s = 0; s < 3; s++) {
    const twice = board(frost.width * 2, frost.height * 2);
    const tctx = twice.getContext('2d');
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(frost, 0, 0, twice.width, twice.height);
    frost = twice;
  }

  slide.querySelectorAll('[data-paint="card"], [data-paint="lift"]').forEach((el) => {
    const { x, y, w, h, radii, turn } = place(el, slide);
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(turn);
    const box = new Path2D();
    box.roundRect(-w / 2, -h / 2, w, h, radii.map((r) => Math.min(r, w / 2, h / 2)));
    if (SHADOW[uiStyle]) {
      const [down, blur, alpha] = SHADOW[uiStyle];
      ctx.save();
      // Only outside the box, or it would darken the glass
      const outside = new Path2D();
      outside.rect(-W * 2, -H * 2, W * 4, H * 4);
      outside.addPath(box);
      ctx.clip(outside, 'evenodd');
      ctx.shadowColor = c['shadow-ink'](alpha);
      ctx.shadowBlur = blur * SCALE;
      ctx.shadowOffsetY = down * SCALE;
      ctx.fillStyle = '#000';
      ctx.fill(box);
      ctx.restore();
    }
    if (el.dataset.paint === 'card') {
      ctx.save();
      ctx.clip(box);
      ctx.save();
      ctx.rotate(-turn);
      ctx.translate(-x - w / 2, -y - h / 2);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(frost, 0, 0, W, H);
      ctx.restore();
      ctx.fillStyle = c.surface(0.34); // steadier than glass on screen: nothing here can be moved to read it
      ctx.fillRect(-w / 2, -h / 2, w, h);
      const fill = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      fill.addColorStop(0, c['glass-fill']());
      fill.addColorStop(1, c['glass-fill-2']());
      ctx.fillStyle = contrast ? c.bg() : fill;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      if (uiStyle === 'glass') { // light catching the top edge
        const rim = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + 70);
        rim.addColorStop(0, `rgba(255, 255, 255, ${dark ? 0.13 : 0.5})`);
        rim.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = rim; ctx.fillRect(-w / 2, -h / 2, w, 70);
      } else if (uiStyle === 'retro') { // scan lines
        ctx.fillStyle = c.violet(0.07);
        for (let line = -h / 2; line < h / 2; line += 4) ctx.fillRect(-w / 2, line, w, 1);
      }
      ctx.restore();
    }
    ctx.restore();
  });
  if (uiStyle === 'film') { grain(ctx, 0.07); strips(ctx); }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('The slide could not be drawn'))), 'image/jpeg', QUALITY);
  });
}
