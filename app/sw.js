// guarda o app para abrir sem internet (clima, mapas e voz ainda precisam de rede)
const V = 'vamtech-3', F = ['./', 'index.html', 'cerebro-dados.js', 'cerebro.js', 'memoria.js', 'escuta.js', 'ouvido.js', 'ouvido-trabalho.js', 'nucleo.wasm', 'ouvido-dados.bin', 'lingua.bin', 'cofre.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
