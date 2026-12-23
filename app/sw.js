// guarda o app para abrir sem internet. O essencial vem na instalação; o pesado (ouvido, leitor de PDF, Python…) entra quando for usado.
const V = 'vamia-4', NUCLEO = ['./', 'index.html', 'cerebro-dados.js', 'cerebro.js', 'memoria.js', 'escuta.js', 'ouvido.js', 'ouvido-trabalho.js', 'nucleo.wasm', 'ouvido-dados.bin', 'lingua.bin', 'cofre.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), t = await (await fetch('index.html', { cache: 'no-cache' })).text(), M = [...t.matchAll(/(?:src|href)="(vamia\/[^"]+)"/g)].map(m => m[1]);
  await c.addAll(NUCLEO.map(u => new Request(u, { cache: 'no-cache' }))); await Promise.all(M.map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {}))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(vamtech|vamia)-/.test(x) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' && u.search) { e.respondWith(caches.match('./').then(r => r || fetch('./'))); return; }      // texto compartilhado (?texto=) não vai para a rede nem fica no cache
  const guardado = () => caches.match(e.request, { ignoreSearch: true }), busca = () => fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c)).catch(() => {})); } return r; });
  if (/\.(?:bin|wasm|whl|zip)$|\/lib\//.test(u.pathname)) { e.respondWith(guardado().then(r => r || busca())); return; }      // grandes e estáveis: do aparelho primeiro
  e.respondWith(busca().catch(() => guardado().then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
