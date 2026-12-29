// 網路優先：連線時一律向伺服器確認最新版，離線時才使用快取。
// 更新 index.html 後不需要修改這個檔案。
const PREFIX = 'sucoot-qto-';
const CACHE = PREFIX + 'pages-v1';
const ASSETS = ['./', './manifest.webmanifest', './icon.svg', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
})()));

// 同網域還有其他 app，只清除本 app 自己的舊快取。
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch {
      return (await cache.match(request)) || (request.mode === 'navigate' && await cache.match('./')) || Response.error();
    }
  })());
});
