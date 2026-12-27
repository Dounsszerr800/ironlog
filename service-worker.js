const CACHE_NAME = 'ironlog-shell-v6-1';
const APP_FILES = ['./', './index.html', './styles.css?v=6', './app.js?v=6', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './ATTRIBUTION.md'];

self.addEventListener('install', (event) => {
  // cache: 'reload' oblige à télécharger la version publiée, pas la copie gardée par le navigateur.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES.map((url) => new Request(url, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('ironlog-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Sans cela, le navigateur peut réutiliser un ancien fichier pendant 10 minutes sans repasser par ici.
function noReuse(response) {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// Internet d'abord (les nouveautés arrivent), copie locale si hors ligne ou si le réseau traîne.
async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request) || (request.mode === 'navigate' ? await cache.match('./index.html') : undefined);
  try {
    const response = await fetch(request.url, { cache: 'no-cache', signal: cached ? AbortSignal.timeout(2500) : undefined });
    if (!response.ok) return cached || response;
    await cache.put(request, response.clone());
    return response;
  } catch (error) {
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(event.request).then(noReuse));
});
