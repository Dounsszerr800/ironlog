const CACHE_NAME = 'ironlog-shell-v25-calendrier';
const APP_FILES = ['./', './index.html', './styles.css', './styles.css?v=25', './styles.css?v=24', './app.js', './app.js?v=25', './cloud.js?v=25', './spotify.js?v=24', './spotify-auth.js?v=24', './spotify-callback.html', './spotify-callback.js?v=24', './spotify-confidentialite.html', './manifest.json', './manifest.json?v=21', './icon.svg', './icon.svg?v=21', './icon-192.png', './icon-192.png?v=21', './icon-512.png', './icon-512.png?v=21', './apple-touch-icon.png', './apple-touch-icon.png?v=21', './ATTRIBUTION.md'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ironlog-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const own = url.origin === self.location.origin && url.href.startsWith(self.registration.scope);
  // Only public static libraries/model are cached. Never intercept Supabase API or auth.
  const staticCDN = url.hostname === 'cdn.jsdelivr.net' && (/^\/npm\/(three@|@supabase\/supabase-js@)/.test(url.pathname) || url.pathname.startsWith('/gh/Charleeh/ecorche@'));
  if (!own && !staticCDN) return;
  // Never cache a callback containing a temporary authorization code.
  if (own && url.pathname.endsWith('/spotify-callback.html')) {
    event.respondWith(fetch(request, {cache:'no-store'}).catch(async () => (await caches.match('./spotify-callback.html')) || Response.error()));
    return;
  }
  if (request.mode === 'navigate' && own) {
    event.respondWith(fetch(request).catch(async () => (await caches.match('./index.html')) || Response.error()));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') await cache.put(request,response.clone()).catch(() => {});
    return response;
  })());
});
