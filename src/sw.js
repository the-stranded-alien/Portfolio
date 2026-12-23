// Offline support for the installed app. vite.config.js fills in the two
// placeholders at build time and writes the result to /sw.js.
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = `portfolio-${VERSION}`;
const PAGE_WAIT = 4000; // ms before a slow network gives way to the saved page

self.addEventListener('install', (event) => {
  // No skipWaiting: open tabs keep the files they were loaded with
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('portfolio-') && key !== CACHE).map((key) => caches.delete(key)),
  )));
});

const save = (request, response) => {
  if (response.status !== 200 || response.type !== 'basic') return;
  const copy = response.clone();
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
};

// Pages: always the latest from the network, the saved copy when offline
const page = async (event) => {
  const { pathname } = new URL(event.request.url);
  const saved = async () => (await caches.match(pathname)) || caches.match('/');
  const network = fetch(event.request);
  event.waitUntil(network.catch(() => {}));
  const slow = new Promise((resolve) => { setTimeout(resolve, PAGE_WAIT); }).then(saved);
  try {
    return (await Promise.race([network, slow])) || (await network);
  } catch {
    return (await saved()) || Response.error();
  }
};

// Built files carry a hash in their name, so a saved copy is never out of date
const asset = async (request) => {
  const hit = await caches.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  save(request, response);
  return response;
};

// Images and icons: show the saved copy at once, refresh it in the background
const image = async (event) => {
  const fresh = fetch(event.request).then((response) => { save(event.request, response); return response; });
  const hit = await caches.match(event.request);
  if (!hit) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return hit;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range')) return;
  if (url.pathname.endsWith('.pdf')) return; // the browser's PDF viewer loads these itself
  if (request.mode === 'navigate') event.respondWith(page(event));
  else if (url.pathname.startsWith('/assets/')) event.respondWith(asset(request));
  else if (request.destination === 'image') event.respondWith(image(event));
});
