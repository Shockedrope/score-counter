// Keeps the app working offline. Pages come from the network first, so updates
// show up on the next visit. Change VERSION when a font or icon changes.
const VERSION = 'score-counter-1';
const FILES = ['./', 'manifest.webmanifest', 'fonts/shoulders-800.woff2', 'fonts/figtree-400.woff2',
  'fonts/figtree-600.woff2', 'fonts/figtree-700.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('score-counter-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put('./', copy))); }
      return res;
    }).catch(() => caches.match('./')));
  } else {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
  }
});
