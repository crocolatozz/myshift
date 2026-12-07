const CACHE_NAME = 'myshift-urea1b-v0.7.7';

const PRECACHE_URLS = [
  './',
  './index.html',
  './app.html',
  './manifest.webmanifest',
  './css/styles.css?v=0.7.7',
  './css/landing.css?v=0.7.7',
  './js/app.js',
  './js/data.js',
  './js/icons.js',
  './js/state.js',
  './js/firebase-config.js',
  './js/fcm-service.js',
  './js/local-shift-notifier.js',
  './js/landing.js',
  './js/landing-view.js',
  './assets/icons/icon.svg?v=0.7.7',
  './assets/icons/icon-dark.svg?v=0.7.7',
  './assets/icons/urea1b-logo.svg?v=0.7.7',
  './assets/icons/favicon-32.png?v=0.7.7',
  './assets/icons/favicon-32-dark.png?v=0.7.7',
  './assets/icons/icon-192.png?v=0.7.7',
  './assets/icons/icon-512.png?v=0.7.7',
  './assets/icons/icon-maskable-512.png?v=0.7.7',
  './assets/icons/apple-touch-icon.png?v=0.7.7',
  './assets/previews/monthly-dark.webp?v=0.7.7',
  './assets/previews/monthly-light.webp?v=0.7.7',
  './assets/previews/detail-tanggal-dark.webp?v=0.7.7',
  './assets/previews/detail-tanggal-light.webp?v=0.7.7',
  './assets/previews/yearly-dark.webp?v=0.7.7',
  './assets/previews/yearly-light.webp?v=0.7.7',
  './assets/previews/settings-dark.webp?v=0.7.7',
  './assets/previews/settings-light.webp?v=0.7.7',
  './assets/splash/splash-light-1170x2532.png?v=0.7.7',
  './assets/splash/splash-dark-1170x2532.png?v=0.7.7',
  './assets/splash/splash-light-1179x2556.png?v=0.7.7',
  './assets/splash/splash-dark-1179x2556.png?v=0.7.7',
  './assets/splash/splash-light-1284x2778.png?v=0.7.7',
  './assets/splash/splash-dark-1284x2778.png?v=0.7.7',
  './assets/splash/splash-light-1290x2796.png?v=0.7.7',
  './assets/splash/splash-dark-1290x2796.png?v=0.7.7',
];

function parsePushEventPayload(event) {
  let raw = {};
  if (event && event.data) {
    try {
      raw = event.data.json() || {};
    } catch {
      try {
        const text = event.data.text();
        raw = text ? { notification: { body: text } } : {};
      } catch {
        raw = {};
      }
    }
  }

  const notif = raw && typeof raw.notification === 'object' ? raw.notification : {};
  const data = raw && typeof raw.data === 'object' ? raw.data : {};
  const nik = String(data.nik || data.targetNik || '').trim();
  const rawDateKey = String(data.dateKey || data.date || data.tanggal || '').trim();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDateKey) ? rawDateKey : '';

  const title = String(notif.title || data.title || 'myShift').trim() || 'myShift';
  const body = String(
    notif.body || data.body || data.message || 'Ada pembaruan jadwal shift Anda.'
  ).trim();
  const oldCode = String(data.oldCode || '').trim();
  const newCode = String(data.newCode || '').trim();
  const updatedAtWIB = String(data.updatedAtWIB || '').trim();

  return { title, body, dateKey, nik, oldCode, newCode, updatedAtWIB };
}

function buildTargetUrl(dateKey) {
  const base = self.registration && self.registration.scope ? self.registration.scope : './';
  const target = new URL('./app.html', base);
  if (dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    target.searchParams.set('openDate', dateKey);
  }
  return target.toString();
}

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

  // Pastikan endpoint Google Apps Script Hub, Vite dev modules, preview dev AI Studio, dan origin eksternal selalu memakai jaringan langsung
  if (
    url.origin !== self.location.origin ||
    url.hostname.startsWith('ais-dev-') ||
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('script.googleusercontent.com') ||
    url.pathname.startsWith('/@vite/') ||
    url.pathname.startsWith('/@fs/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        const isCssRequest = url.pathname.endsWith('.css');
        const contentType = (networkResponse && networkResponse.headers
          ? networkResponse.headers.get('content-type') || ''
          : ''
        ).toLowerCase();
        const isValidMime = !isCssRequest || contentType.includes('text/css');

        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic' && isValidMime) {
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
          if (url.pathname.endsWith('/app.html')) {
            const fallbackApp = await caches.match('./app.html', { ignoreSearch: true });
            if (fallbackApp) return fallbackApp;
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

self.addEventListener('push', (event) => {
  const detail = parsePushEventPayload(event);

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (windowClients) => {
        let hasFocusedClient = false;
        for (const client of windowClients) {
          if (client.focused) {
            hasFocusedClient = true;
          }
          try {
            client.postMessage({
              type: 'MYSHIFT_PUSH_RECEIVED',
              detail,
            });
          } catch {
            // Abaikan kegagalan postMessage per client
          }
        }

        if (hasFocusedClient) {
          return;
        }

        const targetUrl = buildTargetUrl(detail.dateKey);
        await self.registration.showNotification(detail.title, {
          body: detail.body,
          icon: './assets/icons/icon-192.png?v=0.7.7',
          badge: './assets/icons/favicon-32.png?v=0.7.7',
          tag: detail.dateKey ? `myshift-shift-${detail.dateKey}` : 'myshift-urea1b-alert',
          renotify: true,
          data: {
            dateKey: detail.dateKey,
            nik: detail.nik,
            url: targetUrl,
          },
        });
      })
      .catch(() => null),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const notifData = event.notification && event.notification.data ? event.notification.data : {};
  const fcmData = notifData && typeof notifData.FCM_MSG === 'object' ? notifData.FCM_MSG.data || {} : {};
  const rawDateKey = String(notifData.dateKey || fcmData.dateKey || fcmData.date || '').trim();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDateKey) ? rawDateKey : '';
  const nik = String(notifData.nik || fcmData.nik || fcmData.targetNik || '').trim();
  const targetUrl = notifData.url || buildTargetUrl(dateKey);

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (windowClients) => {
        const appClient = windowClients.find((client) => {
          try {
            const clientUrl = new URL(client.url);
            return (
              clientUrl.origin === self.location.origin &&
              (clientUrl.pathname.endsWith('/app.html') ||
                (!clientUrl.pathname.endsWith('/') &&
                  !clientUrl.pathname.endsWith('/index.html') &&
                  !clientUrl.pathname.endsWith('/landing.html')))
            );
          } catch {
            return false;
          }
        });

        if (appClient) {
          await appClient.focus();
          appClient.postMessage({
            type: 'MYSHIFT_OPEN_DATE',
            dateKey,
            nik,
          });
          return;
        }

        if (self.clients.openWindow) {
          await self.clients.openWindow(targetUrl);
        }
      })
      .catch(() => null),
  );
});
