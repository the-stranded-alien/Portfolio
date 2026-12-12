// Renders the link-preview (Open Graph) image for every section into public/og/.
// Run after changing sections or the look: node scripts/og-images.mjs
// Needs Google Chrome installed; the images are committed, so the build never needs it.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { SECTIONS } from '../src/lib/sections.js';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'public/og');
const font = join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2');
const mono = join(root, 'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2');
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ink = '#120d2b';
const onDark = (hex) => ['#6a1bff', '#ff2d95', '#ff4d4f'].includes(hex);

const page = (s) => {
  const home = s.path === '/';
  const title = home ? 'Sahil<br>Gupta' : s.name;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; src: url('file://${font}'); font-weight: 100 900; }
@font-face { font-family: Mono; src: url('file://${mono}'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { font-family: Inter; color: ${ink}; background: #f1ecff;
  background-image: radial-gradient(${ink}33 1.6px, transparent 1.7px); background-size: 28px 28px; position: relative; }
.blob { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .55; }
.card { position: absolute; left: 64px; top: 56px; right: 64px; bottom: 76px; background: #fff;
  border: 5px solid ${ink}; border-radius: 28px; box-shadow: 14px 14px 0 ${ink}; padding: 52px 60px; display: flex; flex-direction: column; }
.tag { align-self: flex-start; font-family: Mono; font-weight: 700; font-size: 24px; letter-spacing: .06em; text-transform: uppercase;
  background: ${s.hex}; color: ${onDark(s.hex) ? '#fff' : ink}; border: 4px solid ${ink}; border-radius: 10px; padding: 8px 16px; box-shadow: 5px 5px 0 ${ink}; transform: rotate(-2deg); }
h1 { font-weight: 900; text-transform: uppercase; letter-spacing: -.04em; line-height: .86; font-size: ${home ? 132 : s.name.length > 10 ? 120 : 150}px; margin-top: 34px; }
.blurb { font-size: 34px; font-weight: 600; color: #342c63; margin-top: 18px; }
.foot { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; font-size: 26px; font-weight: 700; }
.foot small { display: block; font-size: 21px; font-weight: 500; color: #514a80; margin-top: 4px; }
.url { font-family: Mono; font-size: 24px; font-weight: 700; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 22px; display: flex; }
.bar i { flex: 1; }
</style></head><body>
<div class="blob" style="width:520px;height:420px;left:-80px;top:-120px;background:${s.hex}"></div>
<div class="blob" style="width:560px;height:440px;right:-120px;bottom:-140px;background:#1ec8ff"></div>
<div class="card">
  <div class="tag">${s.num} / ${home ? 'Portfolio' : s.name}</div>
  <h1>${title}</h1>
  ${home ? '' : `<div class="blurb">${s.blurb}</div>`}
  <div class="foot">
    <div>${home ? 'Senior Forward Deployed AI Engineer' : 'Sahil Gupta'}<small>${home ? 'Agentic AI · Cloud · Distributed systems' : 'Senior Forward Deployed AI Engineer'}</small></div>
    <div class="url">guptasahil.in${home ? '' : s.path}</div>
  </div>
</div>
<div class="bar"><i style="background:#6a1bff"></i><i style="background:#ff2d95"></i><i style="background:#ffb000"></i><i style="background:#00c49a"></i></div>
</body></html>`;
};

mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'og-'));
for (const s of SECTIONS) {
  const slug = s.path === '/' ? 'home' : s.path.slice(1);
  const html = join(tmp, `${slug}.html`);
  writeFileSync(html, page(s));
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--virtual-time-budget=1500',
    `--screenshot=${join(out, `${slug}.png`)}`, '--window-size=1200,630', `file://${html}`,
  ], { stdio: 'ignore' });
  console.log('og', slug);
}
