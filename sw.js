const CACHE = 'fox systems-v2';
const PRECACHE_ASSETS = ["./","./index.html","./systems-data.js","./js/systems-market.js","./style.css","./fox-web-enterprise.css","./manifest.json"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    if (res && res.status === 200) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cl)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
