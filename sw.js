// Cambia el número al publicar una versión nueva.
const V = 'migym-f6f7aefe', BASE = ['./', 'index.html', 'app.js', 'local.js', 'manifest.webmanifest', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('migym-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), fuente = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fuente) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: !fuente }).then(r => r || fetch(e.request).then(n => {
    if (n.ok || n.type === 'opaque') { const c = n.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c))); }
    return n;
  })));
});
