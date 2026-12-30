const V = 'diu24-v17';
const CORE = ["./", "index.html", "style.css", "ui.js", "data.js", "geo.js", "routes.js", "map-art.js", "scene.js", "lib/leaflet.js", "lib/leaflet.css", "lib/marcellus.woff2", "lib/hanken.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'tiles').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    // map tiles: cache as you browse, so map works offline later
    e.respondWith(caches.open('tiles').then(c => c.match(e.request).then(hit => hit ||
      fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // app shell: cached copy first (fast on weak signal), refresh in background
  const fresh = fetch(e.request).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fresh));
});
