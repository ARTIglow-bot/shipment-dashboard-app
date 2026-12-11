/* Service worker: offline start for the app shell; data.enc is network-first
   with a fallback to the last saved copy. Bump VERSION when shell files change. */
const VERSION = 'v1';
const SHELL = 'shipdash-shell-' + VERSION;
const DATA = 'shipdash-data-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SHELL && k !== DATA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/data.enc')) { e.respondWith(dataFirst(req, url)); return; }
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, {ignoreSearch: true})));
});
async function dataFirst(req, url) {
  const key = new Request(url.origin + url.pathname);   /* cache key without the cache-busting query */
  try {
    const r = await fetch(req);
    if (r.ok) { const c = await caches.open(DATA); await c.put(key, r.clone()); }
    return r;                                           /* 404 etc. pass through unchanged */
  } catch (err) {
    const hit = await (await caches.open(DATA)).match(key);
    if (!hit) return Response.error();
    const h = new Headers(hit.headers); h.set('x-saved-copy', '1');
    return new Response(await hit.blob(), {status: 200, headers: h});
  }
}
