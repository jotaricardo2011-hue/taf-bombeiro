// Funciona sem internet: responde do cache e atualiza em segundo plano.
// Suba a versão a cada mudança publicada. Ponha em FILES todo arquivo que o app precisa offline.
const CACHE = 'taf-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'emblema.webp', 'icones/corda.webp', 'icones/abdominal.webp', 'icones/corrida.webp', 'icones/tiro.webp', 'icones/natacao.webp', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(CACHE.replace(/\d+$/, '')) && k !== CACHE) /* só apaga as versões antigas DESTE app: o domínio tem vários apps */.map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
