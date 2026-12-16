// Offline: guarda o app e as fontes no celular.
const V = 'bora-sueca-v18';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/mark.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);

  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    // Fontes: usa a guardada direto.
    if (isFont && hit) return hit;
    // App: tenta a versão nova (até 2,5s); sem internet, usa a guardada.
    const net = fetch(req, isFont ? {} : { cache: 'no-cache' }).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    });
    if (!hit) return net;
    const timeout = new Promise(res => setTimeout(() => res(hit), 2500));
    return Promise.race([net.catch(() => hit), timeout]);
  }));
});
