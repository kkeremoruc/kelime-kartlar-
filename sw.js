// Uygulamayı internetsiz de açılabilir yapar.
// Önce önbellekteki sürümü gösterir, arka planda yenisini indirir (bir sonraki açılışta güncel olur).
const CACHE = 'kelime-kartlari-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  const network = fetch(req).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(cache => cache.put(req, copy));
    }
    return res;
  });

  event.respondWith(
    caches.match(req, { ignoreSearch: true })
      .then(cached => cached || network)
      .catch(() => caches.match('./index.html'))
  );
  event.waitUntil(network.then(() => {}, () => {}));
});
