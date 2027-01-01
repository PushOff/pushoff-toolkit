/* Cache only the versioned public app shell, never tool inputs or arbitrary requests. */
const CACHE_PREFIX = 'pushoff-toolkit-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v0.5.0';
const FILES = [
  './', './index.html', './styles.css', './app.mjs', './lib/tools.mjs',
  './lib/i18n.mjs', './lib/workflows.mjs', './lib/diagnostics.mjs', './portable.html', './manifest.webmanifest', './icons/icon-192.png',
  './icons/icon-512.png', './icons/apple-touch-icon.png'
];
const URLS = new Set(FILES.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...URLS].map(url => new Request(url, { cache: 'reload' })));
  })());
});
// Let existing tabs finish with their old version; no forced skipWaiting.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !URLS.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    return cached || fetch(request);
  })());
});
