// Fa funzionare l'app senza internet. Con la rete prende sempre la versione nuova.
const CACHE = 'villarrr-b3a2a45a';
const FILES = ['./', 'index.html', 'fonts.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'fonts/marcellus-latin-400-normal.woff2', 'fonts/nunito-latin-400-normal.woff2', 'fonts/nunito-latin-600-normal.woff2', 'fonts/nunito-latin-700-normal.woff2', 'fonts/nunito-latin-800-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(async k => {
    const old = k.filter(x => x.startsWith('villarrr-') && x !== CACHE);
    await Promise.all(old.map(x => caches.delete(x)));
    await self.clients.claim();
    // le prime due versioni non sapevano ricaricarsi da sole; senza await, o la pagina aspetterebbe se stessa
    if (old.some(x => ['villarrr-1c85ea05', 'villarrr-2c2beed6'].includes(x))) for (const c of await self.clients.matchAll({type: 'window'})) c.navigate(c.url).catch(() => {});
  })));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // al massimo 4 secondi di attesa, poi la copia salvata
    const net = fetch(e.request, {cache: 'no-cache'}).then(r => { if (!r.ok) throw r; const k = r.clone(); caches.open(CACHE).then(c => c.put('index.html', k)); return r; });
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => caches.match('index.html').then(c => c || net)));
  } else e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(c => c || fetch(e.request)));
});
