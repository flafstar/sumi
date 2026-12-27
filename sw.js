const CACHE = 'sumi-v25'; // bump on every change
const FILES = ['./', './index.html', './cat.js', './app.js', './data.js', './hints.js', './manifest.json', './icon.png', './icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sumi-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).then(n => { // put back anything the browser or another app on this site removed
    if (n.ok && n.type === 'basic') { const copy = n.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return n;
  })));
});
