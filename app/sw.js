// guarda o app para abrir sem internet. O essencial vem na instalação; o pesado (ouvido, leitor de PDF, Python…) entra quando for usado.
const SABER = 'saber-1', V = 'vamia-10', NUCLEO = ['./', 'index.html', 'cerebro-dados.js', 'cerebro.js', 'memoria.js', 'escuta.js', 'ouvido.js', 'ouvido-trabalho.js', 'nucleo.wasm', 'ouvido-dados.bin', 'lingua.bin', 'cofre.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), M = await (await fetch('vamia/lista.json', { cache: 'no-cache' })).json();      // feita por ia/lista.py
  await c.addAll(NUCLEO.map(u => new Request(u, { cache: 'no-cache' }))); await Promise.all(M.map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {}))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(vamtech|vamia)-/.test(x) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' && u.search) { e.respondWith(caches.match('./').then(r => r || fetch('./'))); return; }      // texto compartilhado (?texto=) não vai para a rede nem fica no cache
  const guardado = () => caches.match(e.request, { ignoreSearch: true }), busca = () => fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c)).catch(() => {})); } return r; });
  if (/\/vamia\/saber\//.test(u.pathname)) { e.respondWith(caches.open(SABER).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(r => { if (r.ok) e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r; })))); return; }      // a base de conhecimento (16 MB) fica num canto próprio: atualizar o app não baixa de novo
  if (/\.(?:bin|wasm|whl|zip|glb)$|\/lib\//.test(u.pathname)) { e.respondWith(guardado().then(r => r || busca())); return; }      // grandes e estáveis: do aparelho primeiro
  e.respondWith(busca().catch(() => guardado().then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
