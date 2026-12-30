// Gör att Yr i bollen fungerar utan nät och startar snabbt.
// Sidan hämtas helst från nätet, så att nya versioner syns direkt; utan nät används den sparade kopian.
// fysik.js hämtas också från nätet i första hand, eftersom servern räknar med samma fil.
// Typsnitt och bilder hämtas från den sparade kopian. Topplistan (/api/) går alltid via nätet.
// Byt namnet nedan när typsnitt eller bilder ändras, så rensas den gamla kopian.
const CACHE = 'yr-v3';
const SKAL = [
  '/',
  '/fysik.js',
  '/fonts/shrikhand-latin-400-normal.woff2',
  '/fonts/nunito-latin-wght-normal.woff2',
  '/favicon.svg',
  '/icon-192.png',
  '/manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SKAL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          // Spara bara själva sidan, inte en bild eller fil som någon öppnat direkt i en flik
          const sida = url.pathname === '/' || url.pathname === '/index.html';
          if (res.ok && sida && (res.headers.get('content-type') || '').includes('text/html')) {
            const kopia = res.clone(); caches.open(CACHE).then((c) => c.put('/', kopia));
          }
          return res;
        })
        // En utmaningslänk utan nät: gå till spelet, som finns sparat. Adressen måste bli / så att typsnitt och skript hittas.
        .catch(() => {
          const u = /^\/u\/r(\d{1,3})\/?$/.exec(url.pathname);
          return u ? Response.redirect('/#utmaning-' + u[1]) : caches.match('/');
        })
    );
    return;
  }

  if (url.pathname === '/fysik.js') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const kopia = res.clone(); caches.open(CACHE).then((c) => c.put('/fysik.js', kopia)); }
          return res;
        })
        .catch(() => caches.match('/fysik.js'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((sparad) => sparad || fetch(req).then((res) => {
      if (res.ok) { const kopia = res.clone(); caches.open(CACHE).then((c) => c.put(req, kopia)); }
      return res;
    }))
  );
});
