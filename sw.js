const CACHE = 'die-schule-v3';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './src/styles.css',
  './src/school.js', './src/practice.js', './src/lessons.de.js', './src/dictionary.de.js', './src/school.css', './src/content.de.js', './src/game.js', './src/app.js', './src/updates.js', './assets/schoolhouse-180.png', './assets/schoolhouse-192.png', './assets/schoolhouse-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(asset => new Request(new URL(asset, self.location.href), { cache: 'reload' })))).then(() => self.skipWaiting()));
});

async function activate() {
  const previous = (await caches.keys()).filter(key => key.startsWith('die-schule-') && key !== CACHE);
  await Promise.all(previous.map(key => caches.delete(key)));
  await self.clients.claim();
}

self.addEventListener('activate', event => event.waitUntil(activate()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const key = request.mode === 'navigate' ? './index.html' : request;
  event.respondWith(caches.match(key, { cacheName: CACHE }).then(cached => cached || fetch(request)));
});
