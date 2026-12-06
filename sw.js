const CACHE_NAME = 'myshift-urea1b-v0.4.8-1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './landing.html',
  './manifest.webmanifest',
  './css/styles.css?v=0.4.8-1',
  './css/landing.css?v=0.4.8-1',
  './js/app.js',
  './js/data.js',
  './js/icons.js',
  './js/state.js',
  './js/landing.js',
  './js/landing-view.js',
  './assets/icons/icon.svg?v=0.4.8-1',
  './assets/icons/favicon-32.png?v=0.4.8',
  './assets/icons/icon-192.png?v=0.4.8-1',
  './assets/icons/icon-512.png?v=0.4.8-1',
  './assets/icons/icon-maskable-512.png?v=0.4.8-1',
  './assets/icons/apple-touch-icon.png?v=0.4.8',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => null),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return Promise.resolve(false);
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!request || request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Pastikan endpoint Google Apps Script Hub dan origin eksternal selalu memakai jaringan langsung
  if (
    url.origin !== self.location.origin ||
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('script.googleusercontent.com')
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
          const responseClone = networkResponse.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, responseClone))
            .catch(() => null);
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached =
          (await caches.match(request)) ||
          (await caches.match(request, { ignoreSearch: true }));
        if (cached) return cached;
        if (request.mode === 'navigate') {
          if (url.pathname.endsWith('/landing.html')) {
            const fallbackLanding = await caches.match('./landing.html', { ignoreSearch: true });
            if (fallbackLanding) return fallbackLanding;
          }
          const fallbackIndex = await caches.match('./index.html', { ignoreSearch: true });
          if (fallbackIndex) return fallbackIndex;
        }
        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }),
  );
});
