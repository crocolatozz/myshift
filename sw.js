const CACHE_NAME = 'myshift-urea1b-v1.2.4';
const MYSHIFT_META_CACHE = 'myshift-meta-v1';
const ACTIVE_NIK_META_KEY = './__myshift_active_nik__';

// Khusus aplikasi. Landing page tidak disimpan; './' dan './index.html' tetap ada karena APK
// masuk lewat alamat itu, lalu index.html mengalihkannya ke app.html (juga saat offline).
const LANDING_ONLY_PATH = /\/(?:assets\/previews\/|js\/landing|css\/landing)/;
const PRECACHE_URLS = [
  './',
  './index.html',
  './app.html',
  './manifest.webmanifest',
  './css/styles.css?v=1.2.4',
  './js/app.js',
  './js/data.js',
  './js/icons.js',
  './js/state.js',
  './js/firebase-config.js',
  './js/fcm-service.js',
  './js/local-shift-notifier.js',
  './assets/icons/icon.svg?v=1.2.4',
  './assets/icons/icon-dark.svg?v=1.2.4',
  './assets/icons/urea1b-logo.svg?v=1.2.4',
  './assets/icons/favicon-32.png?v=1.2.4',
  './assets/icons/favicon-32-dark.png?v=1.2.4',
  './assets/icons/icon-192.png?v=1.2.4',
  './assets/icons/icon-512.png?v=1.2.4',
  './assets/icons/icon-maskable-512.png?v=1.2.4',
  './assets/icons/apple-touch-icon.png?v=1.2.4',
  './assets/splash/splash-light-1170x2532.png?v=1.2.4',
  './assets/splash/splash-dark-1170x2532.png?v=1.2.4',
  './assets/splash/splash-light-1179x2556.png?v=1.2.4',
  './assets/splash/splash-dark-1179x2556.png?v=1.2.4',
  './assets/splash/splash-light-1284x2778.png?v=1.2.4',
  './assets/splash/splash-dark-1284x2778.png?v=1.2.4',
  './assets/splash/splash-light-1290x2796.png?v=1.2.4',
  './assets/splash/splash-dark-1290x2796.png?v=1.2.4',
];

const recentPushStamps = new Map();
const SW_PUSH_DEDUP_TTL_MS = 120000;
let cachedActiveNikMem = null;

async function readStoredActiveNik() {
  if (typeof cachedActiveNikMem === 'string') return cachedActiveNikMem;
  try {
    const cache = await caches.open(MYSHIFT_META_CACHE);
    const res = await cache.match(ACTIVE_NIK_META_KEY);
    if (!res) {
      cachedActiveNikMem = '';
      return '';
    }
    const val = String(await res.text()).trim();
    cachedActiveNikMem = val;
    return val;
  } catch {
    return '';
  }
}

async function writeStoredActiveNik(nik) {
  const clean = String(nik || '').trim();
  cachedActiveNikMem = clean;
  try {
    const cache = await caches.open(MYSHIFT_META_CACHE);
    await cache.put(
      ACTIVE_NIK_META_KEY,
      new Response(clean, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      }),
    );
  } catch {
    // Abaikan jika penyimpanan meta cache gagal
  }
}

function isDuplicateSwPush(sig) {
  if (!sig) return false;
  const now = Date.now();
  for (const [k, ts] of recentPushStamps.entries()) {
    if (now - ts > SW_PUSH_DEDUP_TTL_MS) {
      recentPushStamps.delete(k);
    }
  }
  const prev = recentPushStamps.get(sig);
  if (prev && now - prev < SW_PUSH_DEDUP_TTL_MS) {
    return true;
  }
  recentPushStamps.set(sig, now);
  return false;
}

function parseDatesList(rawDates, fallbackDateKey = '') {
  let arr = [];
  if (Array.isArray(rawDates)) {
    arr = rawDates;
  } else if (typeof rawDates === 'string') {
    const t = rawDates.trim();
    if (t.startsWith('[')) {
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) arr = parsed;
      } catch {
        arr = [];
      }
    } else if (t) {
      arr = t.split(',');
    }
  }
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    const val = String(item || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val) && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  if (fallbackDateKey && /^\d{4}-\d{2}-\d{2}$/.test(fallbackDateKey) && !seen.has(fallbackDateKey)) {
    out.unshift(fallbackDateKey);
  }
  out.sort();
  return out;
}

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
  const dates = parseDatesList(data.dates, dateKey);
  const primaryDateKey = dateKey || dates[0] || '';
  const rawPeriod = String(data.period || '').trim();
  const period = /^\d{4}-\d{2}$/.test(rawPeriod)
    ? rawPeriod
    : primaryDateKey
      ? primaryDateKey.slice(0, 7)
      : '';
  const countNum = Number(data.count || dates.length || 1);
  const count = Number.isFinite(countNum) && countNum > 0 ? countNum : 1;
  const dedupKey = String(data.dedupKey || data.notificationId || '').trim();
  const notificationId = String(data.notificationId || dedupKey || '').trim();

  const title =
    String(notif.title || data.title || 'Perubahan Jadwal').trim() || 'Perubahan Jadwal';
  const body = String(
    notif.body || data.body || data.message || 'Ada pembaruan jadwal terbaru — ketuk untuk cek'
  ).trim();
  const oldCode = String(data.oldCode || '').trim();
  const newCode = String(data.newCode || '').trim();
  const updatedAtWIB = String(data.updatedAtWIB || '').trim();

  return {
    title,
    body,
    dateKey: primaryDateKey,
    date: primaryDateKey,
    dates,
    period,
    count,
    nik,
    dedupKey,
    notificationId,
    oldCode,
    newCode,
    updatedAtWIB,
  };
}

function buildTargetUrl(detail) {
  const base = self.registration && self.registration.scope ? self.registration.scope : './';
  const target = new URL('./app.html', base);
  const count = Number(detail?.count || (detail?.dates?.length || 1));
  const datesLen = Array.isArray(detail?.dates) ? detail.dates.length : 0;
  const primaryDate = String(detail?.dateKey || detail?.date || detail?.dates?.[0] || '').trim();
  const period = String(detail?.period || (primaryDate ? primaryDate.slice(0, 7) : '')).trim();
  const isMulti = count > 1 || datesLen > 1 || Boolean(detail?.openHistory);

  if (isMulti) {
    target.searchParams.set('openHistory', '1');
    if (period) target.searchParams.set('period', period);
    if (primaryDate) target.searchParams.set('date', primaryDate);
  } else if (primaryDate && /^\d{4}-\d{2}-\d{2}$/.test(primaryDate)) {
    target.searchParams.set('openDate', primaryDate);
  }
  if (detail?.nik) {
    target.searchParams.set('nik', String(detail.nik));
  }
  if (detail?.dedupKey || detail?.notificationId) {
    target.searchParams.set('nid', String(detail.dedupKey || detail.notificationId));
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

// Berkas yang gagal tersimpan saat pemasangan dilengkapi tiap app dibuka
async function fillMissingCache() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(
    PRECACHE_URLS.map(async (url) => {
      if (!(await cache.match(url))) await cache.add(new Request(url, { cache: 'reload' })).catch(() => null);
    }),
  );
}

// Versi sebelumnya ikut menyimpan gambar dan kode landing page
async function deleteLandingFromCache() {
  const cache = await caches.open(CACHE_NAME);
  const requests = await cache.keys();
  await Promise.all(
    requests.filter((request) => LANDING_ONLY_PATH.test(request.url)).map((request) => cache.delete(request)),
  );
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME && key !== MYSHIFT_META_CACHE) {
              return caches.delete(key);
            }
            return Promise.resolve(false);
          }),
        ),
      )
      .then(deleteLandingFromCache)
      .then(() => self.clients.claim()),
  );
});

async function clearScheduleChangeNotifications() {
  if (!self.registration || typeof self.registration.getNotifications !== 'function') {
    return 0;
  }
  try {
    const notifications = await self.registration.getNotifications();
    let closedCount = 0;
    for (const notif of notifications) {
      try {
        const tag = String(notif.tag || '').trim();
        const data = notif.data && typeof notif.data === 'object' ? notif.data : {};
        const fcmData =
          data.FCM_MSG && typeof data.FCM_MSG === 'object' ? data.FCM_MSG.data || {} : {};
        const dedupKey = String(data.dedupKey || fcmData.dedupKey || '').trim();

        if (
          tag.startsWith('myshift-h1-') ||
          tag.startsWith('h1-') ||
          dedupKey.startsWith('h1-') ||
          data.isH1Reminder === true ||
          fcmData.isH1Reminder === true
        ) {
          continue;
        }

        const isScheduleNotif =
          tag.startsWith('sync:') ||
          tag.startsWith('myshift-shift-') ||
          tag === 'myshift-schedule-alert' ||
          /^\d{4}-\d{2}-\d{2}$/.test(tag) ||
          Boolean(
            data.dedupKey ||
              data.notificationId ||
              data.dates ||
              data.dateKey ||
              fcmData.dedupKey ||
              fcmData.notificationId ||
              fcmData.dates ||
              fcmData.dateKey
          );

        if (!isScheduleNotif) {
          continue;
        }
        notif.close();
        closedCount += 1;
      } catch {
        // Abaikan error per notifikasi
      }
    }
    return closedCount;
  } catch {
    return 0;
  }
}

self.addEventListener('message', (event) => {
  const data = event && event.data ? event.data : null;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'MYSHIFT_SET_ACTIVE_NIK') {
    const task = writeStoredActiveNik(data.nik || '');
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(task);
    }
  } else if (data.type === 'MYSHIFT_FILL_CACHE') {
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(fillMissingCache());
    }
  } else if (data.type === 'MYSHIFT_CLEAR_SCHEDULE_NOTIFICATIONS') {
    const task = clearScheduleChangeNotifications();
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(task);
    }
  }
});

async function matchSaved(request, url) {
  const cached =
    (await caches.match(request)) ||
    (await caches.match(request, { ignoreSearch: true }));
  if (cached || request.mode !== 'navigate') return cached;
  return (
    (url.pathname.endsWith('/app.html') && (await caches.match('./app.html', { ignoreSearch: true }))) ||
    caches.match('./index.html', { ignoreSearch: true })
  );
}

async function respondFromNetworkOrSaved(request, url) {
  // Saat offline langsung dari simpanan, tanpa mencoba jaringan yang pasti gagal
  if (self.navigator.onLine === false) {
    const saved = await matchSaved(request, url);
    if (saved) return saved;
  }
  try {
    const response = await fetch(request);
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const isValidMime = !url.pathname.endsWith('.css') || contentType.includes('text/css');
    if (response.ok && response.type === 'basic' && isValidMime) {
      const copy = response.clone();
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.put(request, copy))
        .catch(() => null);
    }
    return response;
  } catch {
    return (
      (await matchSaved(request, url)) ||
      new Response('Offline', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    );
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!request || request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Pastikan landing page, version.json, endpoint Google Apps Script Hub, Vite dev modules, preview dev AI Studio, dan origin eksternal selalu memakai jaringan langsung
  if (
    url.origin !== self.location.origin ||
    url.pathname.endsWith('/version.json') ||
    LANDING_ONLY_PATH.test(url.pathname) ||
    url.pathname === '/version.json' ||
    url.hostname.startsWith('ais-dev-') ||
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('script.googleusercontent.com') ||
    url.pathname.startsWith('/@vite/') ||
    url.pathname.startsWith('/@fs/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  event.respondWith(respondFromNetworkOrSaved(request, url));
});

self.addEventListener('push', (event) => {
  const detail = parsePushEventPayload(event);
  const sig = detail.dedupKey || `${detail.nik}|${detail.dateKey}|${detail.title}|${detail.body}`;
  if (isDuplicateSwPush(sig)) {
    return;
  }

  event.waitUntil(
    (async () => {
      const activeNik = await readStoredActiveNik();
      if (activeNik && detail.nik && detail.nik !== activeNik) {
        return;
      }

      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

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

      const targetUrl = buildTargetUrl(detail);
      const tag = detail.dedupKey
        ? detail.dedupKey.slice(0, 120)
        : detail.dateKey
          ? `myshift-shift-${detail.dateKey}`
          : 'myshift-schedule-alert';

      await self.registration.showNotification(detail.title, {
        body: detail.body,
        icon: './assets/icons/icon-192.png?v=1.2.4',
        badge: './assets/icons/favicon-32.png?v=1.2.4',
        tag,
        renotify: false,
        data: {
          dateKey: detail.dateKey,
          date: detail.date,
          dates: detail.dates,
          period: detail.period,
          count: detail.count,
          nik: detail.nik,
          dedupKey: detail.dedupKey,
          notificationId: detail.notificationId,
          url: targetUrl,
        },
      });
    })().catch(() => null),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const notifData = event.notification && event.notification.data ? event.notification.data : {};
  const fcmData = notifData && typeof notifData.FCM_MSG === 'object' ? notifData.FCM_MSG.data || {} : {};
  const rawDateKey = String(notifData.dateKey || notifData.date || fcmData.dateKey || fcmData.date || '').trim();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDateKey) ? rawDateKey : '';
  const dates = parseDatesList(notifData.dates ?? fcmData.dates, dateKey);
  const primaryDateKey = dateKey || dates[0] || '';
  const rawPeriod = String(notifData.period || fcmData.period || '').trim();
  const period = /^\d{4}-\d{2}$/.test(rawPeriod)
    ? rawPeriod
    : primaryDateKey
      ? primaryDateKey.slice(0, 7)
      : '';
  const countNum = Number(notifData.count || fcmData.count || dates.length || 1);
  const count = Number.isFinite(countNum) && countNum > 0 ? countNum : 1;
  const nik = String(notifData.nik || fcmData.nik || fcmData.targetNik || '').trim();
  const dedupKey = String(
    notifData.dedupKey || notifData.notificationId || fcmData.dedupKey || fcmData.notificationId || ''
  ).trim();

  const detail = {
    dateKey: primaryDateKey,
    date: primaryDateKey,
    dates,
    period,
    count,
    nik,
    dedupKey,
    notificationId: dedupKey,
  };
  const targetUrl = notifData.url || buildTargetUrl(detail);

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
            type: 'MYSHIFT_OPEN_NOTIFICATION',
            detail,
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
