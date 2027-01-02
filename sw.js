// Diisi saat Deploy oleh .github/scripts/stamp-sw.mjs: sidik jari tiap berkas di PRECACHE_URLS.
// Kosong (tanpa Deploy) berarti berkas selalu diambil dari jaringan dulu.
const FILE_HASHES = {
  "./": "118e114934ded56bc2e3fbe1553134030c5c2f72ad2941684a1ba03f96ed53a3",
  "./index.html": "118e114934ded56bc2e3fbe1553134030c5c2f72ad2941684a1ba03f96ed53a3",
  "./app.html": "bfea96a3ca12b4463bf041ad24863d2d12b1b168a13e094c6b0639df2eac5a8c",
  "./manifest.webmanifest": "548c35f67fc2d28467d961b9ce676553aafd5da6ccd1dfd3c2866a9a3d15a6e0",
  "./css/styles.css?v=1.2.5": "560e8bca94fbc1624cd85dd045c2f06aa1ea5f2733f688adc1f1c16f3683e6ec",
  "./assets/fonts/plus-jakarta-sans-latin.woff2": "153fc85b70298beeb1d61a5f723331649e7f23bb77302a66e61cb3e2fbdb5e79",
  "./assets/fonts/jetbrains-mono-latin.woff2": "83c005d49d8a6a50474c73a5a36ac0468076e9c4a29da7bdb14995d80560a5be",
  "./js/app.js": "f3733fe23ad0e81f7891ca1f68d928aff51553a320c06e7fec71e12a7fd64d5b",
  "./js/data.js": "69152031927e6786528428add4fa9321af23589adaa05d477e68f3c71fc5a784",
  "./js/overtime.js": "ccd6415b2d61990cf47abbbd6bb66f36dbf601e624e17fbc333df0599c69977b",
  "./js/icons.js": "6a1083e5b4c3303b6a735bfd4ff654d20ff8567a3d0683ed1fc48f050748e2a7",
  "./js/help.js": "d9e204f6980bdf39847d3c41970da60f1baf5037f91c0291fd37cc509fccfe8e",
  "./js/state.js": "b761baeff6090e1b34e15507a0e34855560025a9b689a4ac12c34336cc1941dd",
  "./js/firebase-config.js": "1ef7f1c225f5439f111511f50cc9ed1f2a124dc9d5e6f0893200017584ce80c3",
  "./js/fcm-service.js": "d28200320d5bd3c141d70ef13c76e77743913fe68aaa0c34d23c950d05e666dc",
  "./js/local-shift-notifier.js": "d0ffd1c86ed9ded09de333519a29a43deff237c263c881999b0dafe68e6c648f",
  "./assets/icons/icon.svg?v=1.2.5": "94d6696dea50cbeadf0bb45aa97ee9f57d23e0d3029753b2d3a8542c7c7c9a35",
  "./assets/icons/icon-dark.svg?v=1.2.5": "f135a01361078fd7d6a8d12176d2118de331530c2b3e24f5b6ff6c1732d1623e",
  "./assets/icons/urea1b-logo.svg?v=1.2.5": "96afcb1fa44631c34fec28ab225297e7664fd44db564f166f50e2ccc63eba512",
  "./assets/icons/favicon-32.png?v=1.2.5": "b62803afa38c8ca7d298fe10f608084c5467e69a31beb83a7ea40b8a24d4cf0e",
  "./assets/icons/favicon-32-dark.png?v=1.2.5": "b62803afa38c8ca7d298fe10f608084c5467e69a31beb83a7ea40b8a24d4cf0e",
  "./assets/icons/icon-192.png?v=1.2.5": "49deeabba265ce020e5fc94fe36f21c756efc715adb0e918d2636e303359e3ed",
  "./assets/icons/icon-512.png?v=1.2.5": "d26ca1ec05fca9fab1ba35e929714b291c9eef33431b7ecc3e55b9737ad8b45b",
  "./assets/icons/icon-maskable-512.png?v=1.2.5": "360b954ee9936a2a3a2c105fb821529969135723c6a839d4223edae2ffa92eb3",
  "./assets/icons/apple-touch-icon.png?v=1.2.5": "f33172a776ecdd6d2dc3c573f8c9577075dd5e468fa2c97c081e1f3fee5cd44a",
  "./assets/splash/splash-light-1170x2532.png?v=1.2.5": "a91a7439d3e0e5d946eb676052a125baac43bd1621335ad76d72cffe863a04fc",
  "./assets/splash/splash-dark-1170x2532.png?v=1.2.5": "eb45451ec401e55c930013c2ceaa39c08528eabb211ec9dfe83bdab951d5a9fc",
  "./assets/splash/splash-light-1179x2556.png?v=1.2.5": "955a461d25fce62a3512e1dc0f6e6dc66b354e875fc08a9e2d9fe603101963be",
  "./assets/splash/splash-dark-1179x2556.png?v=1.2.5": "d4393e2807cf0e4eb4240ca58edf801e928252cf19e78e52b5fb620be8a31c85",
  "./assets/splash/splash-light-1284x2778.png?v=1.2.5": "bd00d091ff42efa3f7a8f4d83b56934c6456274c8fc434370a545c5d4291b356",
  "./assets/splash/splash-dark-1284x2778.png?v=1.2.5": "b3399d4e4ffda42619eb5a931373605b4eea637f3beaddc8e2448f66aabac949",
  "./assets/splash/splash-light-1290x2796.png?v=1.2.5": "2eea6291b6223f97b6ca23d9bebe5e2640de4199ef2466528b66daf24b90d5c3",
  "./assets/splash/splash-dark-1290x2796.png?v=1.2.5": "c73eec54427400ac9895c7d2205bc88de8d5e672207c37b4606bac538f7dc3e0"
};
const IS_STAMPED = Object.keys(FILE_HASHES).length > 0;
const BUILD_ID = '-92e43609dd8c';
const CACHE_NAME = 'myshift-urea1b-v1.2.5' + BUILD_ID;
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
  './css/styles.css?v=1.2.5',
  './assets/fonts/plus-jakarta-sans-latin.woff2',
  './assets/fonts/jetbrains-mono-latin.woff2',
  './js/app.js',
  './js/data.js',
  './js/overtime.js',
  './js/icons.js',
  './js/help.js',
  './js/state.js',
  './js/firebase-config.js',
  './js/fcm-service.js',
  './js/local-shift-notifier.js',
  './assets/icons/icon.svg?v=1.2.5',
  './assets/icons/icon-dark.svg?v=1.2.5',
  './assets/icons/urea1b-logo.svg?v=1.2.5',
  './assets/icons/favicon-32.png?v=1.2.5',
  './assets/icons/favicon-32-dark.png?v=1.2.5',
  './assets/icons/icon-192.png?v=1.2.5',
  './assets/icons/icon-512.png?v=1.2.5',
  './assets/icons/icon-maskable-512.png?v=1.2.5',
  './assets/icons/apple-touch-icon.png?v=1.2.5',
  './assets/splash/splash-light-1170x2532.png?v=1.2.5',
  './assets/splash/splash-dark-1170x2532.png?v=1.2.5',
  './assets/splash/splash-light-1179x2556.png?v=1.2.5',
  './assets/splash/splash-dark-1179x2556.png?v=1.2.5',
  './assets/splash/splash-light-1284x2778.png?v=1.2.5',
  './assets/splash/splash-dark-1284x2778.png?v=1.2.5',
  './assets/splash/splash-light-1290x2796.png?v=1.2.5',
  './assets/splash/splash-dark-1290x2796.png?v=1.2.5',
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

async function hashOf(buffer) {
  const digest = await self.crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

// Satu versi utuh atau tidak sama sekali: berkas yang isinya belum sesuai (misalnya server masih
// mengirim versi lama) menggagalkan pemasangan, lalu dicoba lagi saat app dibuka berikutnya.
async function installVerifiedFiles() {
  const cache = await caches.open(CACHE_NAME);
  const results = await Promise.allSettled(
    PRECACHE_URLS.map(async (url) => {
      if (await cache.match(url)) return;
      const expected = FILE_HASHES[url];
      // Berkas yang tidak berubah disalin dari versi sebelumnya, tanpa mengunduh
      const saved = await caches.match(url);
      let response = saved;
      let body = saved && (await saved.arrayBuffer());
      if (!body || (await hashOf(body)) !== expected) {
        const fresh = new URL(url, self.location.href);
        fresh.searchParams.set('h', expected.slice(0, 12));
        response = await fetch(fresh, { cache: 'reload' });
        body = await response.arrayBuffer();
        if (!response.ok || (await hashOf(body)) !== expected) throw new Error(`Belum sesuai: ${url}`);
      }
      const type = response.headers.get('content-type') || 'application/octet-stream';
      await cache.put(url, new Response(body, { headers: { 'Content-Type': type } }));
    }),
  );
  const failed = results.find((result) => result.status === 'rejected');
  if (failed) throw failed.reason;
}

self.addEventListener('install', (event) => {
  if (IS_STAMPED) {
    event.waitUntil(installVerifiedFiles().then(() => self.skipWaiting()));
    return;
  }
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
  if (IS_STAMPED) return installVerifiedFiles().catch(() => null);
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
  if (data.type === 'MYSHIFT_SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'MYSHIFT_SET_ACTIVE_NIK') {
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
    if (!IS_STAMPED && response.ok && response.type === 'basic' && isValidMime) {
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

// Versi yang terpasang selalu utuh, jadi langsung dipakai. Versi baru diunduh di latar belakang
// lewat pemasangan sw.js baru, dan tampil saat app dibuka berikutnya.
async function respondFromSaved(request, url) {
  const cache = await caches.open(CACHE_NAME);
  return (await cache.match(request, { ignoreSearch: true })) || respondFromNetworkOrSaved(request, url);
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

  event.respondWith(IS_STAMPED ? respondFromSaved(request, url) : respondFromNetworkOrSaved(request, url));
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
        icon: './assets/icons/icon-192.png?v=1.2.5',
        badge: './assets/icons/favicon-32.png?v=1.2.5',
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
