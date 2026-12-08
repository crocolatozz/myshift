/**
 * myShift — Firebase Cloud Messaging (FCM), Active NIK Target & Changelog Read-State Sync (v0.7.10)
 * Mengelola izin notifikasi PWA & Capacitor Android PushNotifications, pengambilan
 * token FCM perangkat, pengikatan target fcm_targets/{nik}_{deviceKey} ke Firestore,
 * persistensi status baca riwayat perubahan changelog_read_states/{nik}, serta antrean ulang latar belakang.
 */

import {
  CHANGELOG_READ_STATES_COLLECTION,
  FCM_TARGETS_COLLECTION,
  FIREBASE_CONFIG,
  FIREBASE_SDK_VERSION,
  getFirebaseClientOptions,
  isFirebaseConfigured,
} from './firebase-config.js';

const DEVICE_KEY_STORAGE = 'myshift_urea1b_device_id_v0_7_10';
const LEGACY_DEVICE_KEY_STORAGE_V79 = 'myshift_urea1b_device_id_v0_7_9';
const LEGACY_DEVICE_KEY_STORAGE_V78 = 'myshift_urea1b_device_id_v0_7_8';
const LEGACY_DEVICE_KEY_STORAGE_V77 = 'myshift_urea1b_device_id_v0_7_7';
const LEGACY_DEVICE_KEY_STORAGE_V76 = 'myshift_urea1b_device_id_v0_7_6';
const LEGACY_DEVICE_KEY_STORAGE_V75 = 'myshift_urea1b_device_id_v0_7_5';
const LEGACY_DEVICE_KEY_STORAGE_V74 = 'myshift_urea1b_device_id_v0_7_4';
const LEGACY_DEVICE_KEY_STORAGE_V73 = 'myshift_urea1b_device_id_v0_7_3';
const LEGACY_DEVICE_KEY_STORAGE_V72 = 'myshift_urea1b_device_id_v0_7_2';
const LEGACY_DEVICE_KEY_STORAGE_V71 = 'myshift_urea1b_device_id_v0_7_1';
const LEGACY_DEVICE_KEY_STORAGE_V70 = 'myshift_urea1b_device_id_v0_7_0';
const LEGACY_DEVICE_KEY_STORAGE = 'myshift_urea1b_device_id_v0_6_0';
const LEGACY_DEVICE_KEY_STORAGE_V5 = 'myshift_urea1b_device_id_v0_5_0';
const FCM_SYNC_STORAGE = 'myshift_urea1b_fcm_sync_v0_7_10';
const LEGACY_FCM_SYNC_STORAGE_V79 = 'myshift_urea1b_fcm_sync_v0_7_9';
const LEGACY_FCM_SYNC_STORAGE_V78 = 'myshift_urea1b_fcm_sync_v0_7_8';
const LEGACY_FCM_SYNC_STORAGE_V77 = 'myshift_urea1b_fcm_sync_v0_7_7';
const LEGACY_FCM_SYNC_STORAGE_V76 = 'myshift_urea1b_fcm_sync_v0_7_6';
const LEGACY_FCM_SYNC_STORAGE_V75 = 'myshift_urea1b_fcm_sync_v0_7_5';
const LEGACY_FCM_SYNC_STORAGE_V74 = 'myshift_urea1b_fcm_sync_v0_7_4';
const LEGACY_FCM_SYNC_STORAGE_V73 = 'myshift_urea1b_fcm_sync_v0_7_3';
const LEGACY_FCM_SYNC_STORAGE_V72 = 'myshift_urea1b_fcm_sync_v0_7_2';
const LEGACY_FCM_SYNC_STORAGE_V71 = 'myshift_urea1b_fcm_sync_v0_7_1';
const LEGACY_FCM_SYNC_STORAGE_V70 = 'myshift_urea1b_fcm_sync_v0_7_0';
const LEGACY_FCM_SYNC_STORAGE = 'myshift_urea1b_fcm_sync_v0_6_0';
const LEGACY_FCM_SYNC_STORAGE_V5 = 'myshift_urea1b_fcm_sync_v0_5_0';
const NATIVE_TOKEN_STORAGE = 'myshift_urea1b_native_fcm_token_v0_7_10';
const LEGACY_NATIVE_TOKEN_STORAGE_V79 = 'myshift_urea1b_native_fcm_token_v0_7_9';
const LEGACY_NATIVE_TOKEN_STORAGE_V78 = 'myshift_urea1b_native_fcm_token_v0_7_8';
const LEGACY_NATIVE_TOKEN_STORAGE_V77 = 'myshift_urea1b_native_fcm_token_v0_7_7';
const LEGACY_NATIVE_TOKEN_STORAGE_V76 = 'myshift_urea1b_native_fcm_token_v0_7_6';
const LEGACY_NATIVE_TOKEN_STORAGE_V75 = 'myshift_urea1b_native_fcm_token_v0_7_5';
const LEGACY_NATIVE_TOKEN_STORAGE_V74 = 'myshift_urea1b_native_fcm_token_v0_7_4';
const LEGACY_NATIVE_TOKEN_STORAGE_V73 = 'myshift_urea1b_native_fcm_token_v0_7_3';
const LEGACY_NATIVE_TOKEN_STORAGE_V72 = 'myshift_urea1b_native_fcm_token_v0_7_2';
const LEGACY_NATIVE_TOKEN_STORAGE_V71 = 'myshift_urea1b_native_fcm_token_v0_7_1';
const LEGACY_NATIVE_TOKEN_STORAGE_V70 = 'myshift_urea1b_native_fcm_token_v0_7_0';
const LEGACY_NATIVE_TOKEN_STORAGE = 'myshift_urea1b_native_fcm_token_v0_6_0';
const READ_SYNC_QUEUE_STORAGE = 'myshift_urea1b_read_sync_queue_v0_7_10';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V79 = 'myshift_urea1b_read_sync_queue_v0_7_9';
const BACKOFF_DELAYS_MS = [5000, 15000, 35000, 75000, 150000, 300000];
const READ_SYNC_DEBOUNCE_MS = 1400;
const READ_SYNC_MAX_KEYS_PER_NIK = 400;

let coreSdkPromise = null;
let messagingSdkPromise = null;
let firestoreInstancePromise = null;
let webMessagingInstancePromise = null;

let webMessagingListenerAttached = false;
let nativeListenersAttached = false;
let foregroundHandler = null;
let notificationActionHandler = null;
let retryTimerId = null;
let isReconciling = false;
let hasQueuedReconcile = false;
let lifecycleListenersBound = false;
let latestAppVersion = 'v0.7.10';
let latestStandaloneFlag = false;
let cachedNativePermission = 'default';
let pendingNativeTokenResolve = null;
let readSyncDebounceTimer = null;

function hasStorage() {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function isNativeCapacitorAndroid() {
  try {
    if (typeof window === 'undefined' || !window.Capacitor) return false;
    if (typeof window.Capacitor.isNativePlatform === 'function') {
      return Boolean(window.Capacitor.isNativePlatform());
    }
    return true;
  } catch {
    return false;
  }
}

export function getNativePushPlugin() {
  try {
    if (!isNativeCapacitorAndroid()) return null;
    const plugin = window.Capacitor?.Plugins?.PushNotifications;
    if (plugin && typeof plugin.register === 'function') {
      return plugin;
    }
    return null;
  } catch {
    return null;
  }
}

function normalizePermissionState(raw) {
  const val = String(raw || '').toLowerCase();
  if (val === 'granted') return 'granted';
  if (val === 'denied') return 'denied';
  if (val === 'prompt' || val === 'prompt-with-rationale' || val === 'default') return 'default';
  return 'unsupported';
}

export function getWebPushSupportStatus() {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return { supported: false, permission: 'unsupported', reason: 'no-window', mode: 'none' };
    }
    if (isNativeCapacitorAndroid()) {
      const nativePlugin = getNativePushPlugin();
      return {
        supported: Boolean(nativePlugin),
        permission: nativePlugin ? cachedNativePermission : 'unsupported',
        reason: nativePlugin ? 'native-capacitor' : 'native-plugin-missing',
        mode: 'native',
      };
    }
    const hasNotification = 'Notification' in window;
    const permission = hasNotification
      ? normalizePermissionState(window.Notification.permission || 'default')
      : 'unsupported';
    const hasServiceWorker = 'serviceWorker' in navigator;
    const hasPushManager = 'PushManager' in window;
    const isSecure = Boolean(window.isSecureContext);
    const supported = Boolean(hasNotification && hasServiceWorker && hasPushManager && isSecure);
    return {
      supported,
      permission,
      reason: supported ? 'ok' : 'unsupported-context',
      mode: 'web',
    };
  } catch {
    return { supported: false, permission: 'unsupported', reason: 'error', mode: 'none' };
  }
}

export async function refreshNativePushPermissionStatus() {
  const plugin = getNativePushPlugin();
  if (!plugin || typeof plugin.checkPermissions !== 'function') {
    return getWebPushSupportStatus().permission;
  }
  try {
    const res = await plugin.checkPermissions();
    cachedNativePermission = normalizePermissionState(res?.receive || 'default');
  } catch (err) {
    console.warn('[myShift FCM] Gagal memeriksa izin PushNotifications native:', err);
  }
  return cachedNativePermission;
}

export function getOrCreateDeviceKey() {
  if (!hasStorage()) return 'ephemeral-device';
  try {
    const existing =
      window.localStorage.getItem(DEVICE_KEY_STORAGE) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V79) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V78) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V77) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V76) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V75) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V74) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V73) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V72) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V71) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V70) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V5);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      window.localStorage.setItem(DEVICE_KEY_STORAGE, existing);
      return existing;
    }
    let generated = '';
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      generated = `dev_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
    } else {
      generated = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    }
    window.localStorage.setItem(DEVICE_KEY_STORAGE, generated);
    return generated;
  } catch {
    return 'ephemeral-device';
  }
}

function getStoredNativeToken() {
  if (!hasStorage()) return '';
  try {
    return String(
      window.localStorage.getItem(NATIVE_TOKEN_STORAGE) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V79) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V78) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V77) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V76) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V75) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V74) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V73) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V72) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V71) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V70) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE) ||
        ''
    ).trim();
  } catch {
    return '';
  }
}

function saveStoredNativeToken(token) {
  if (!hasStorage()) return;
  try {
    const clean = String(token || '').trim();
    if (clean) {
      window.localStorage.setItem(NATIVE_TOKEN_STORAGE, clean);
    } else {
      window.localStorage.removeItem(NATIVE_TOKEN_STORAGE);
    }
  } catch {
    // Abaikan jika storage terbatas
  }
}

function createDefaultSyncRecord() {
  return {
    desiredEnabled: false,
    desiredNik: '',
    syncedNik: '',
    syncedToken: '',
    deviceId: getOrCreateDeviceKey(),
    retryCount: 0,
    lastAttemptAt: 0,
  };
}

export function loadFcmSyncRecord() {
  const base = createDefaultSyncRecord();
  if (!hasStorage()) return base;
  try {
    const raw =
      window.localStorage.getItem(FCM_SYNC_STORAGE) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V79) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V78) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V77) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V76) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V75) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V74) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V73) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V72) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V71) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V70) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V5);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      desiredEnabled: Boolean(parsed.desiredEnabled),
      desiredNik: String(parsed.desiredNik || '').trim(),
      syncedNik: String(parsed.syncedNik || '').trim(),
      syncedToken: String(parsed.syncedToken || '').trim(),
      deviceId: String(parsed.deviceId || base.deviceId).trim() || base.deviceId,
      retryCount: Math.max(0, Number(parsed.retryCount || 0) || 0),
      lastAttemptAt: Math.max(0, Number(parsed.lastAttemptAt || 0) || 0),
    };
  } catch {
    return base;
  }
}

function saveFcmSyncRecord(record) {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(FCM_SYNC_STORAGE, JSON.stringify(record));
  } catch {
    // Abaikan jika penyimpanan penuh atau dibatasi mode privat
  }
}

export function needsTargetReconcile(
  record = loadFcmSyncRecord(),
  permission = getWebPushSupportStatus().permission
) {
  if (!record.desiredEnabled || !record.desiredNik) {
    return Boolean(record.syncedNik);
  }
  if (permission !== 'granted') {
    return Boolean(record.syncedNik && permission === 'denied');
  }
  return record.syncedNik !== record.desiredNik || !record.syncedToken;
}

export function getBackoffDelayMs(retryCount = 0) {
  const idx = Math.max(0, Math.min(BACKOFF_DELAYS_MS.length - 1, Number(retryCount) || 0));
  return BACKOFF_DELAYS_MS[idx];
}

export function formatUpdatedAtWib(dateInput = new Date()) {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
  const wibMs = dt.getTime() + 7 * 3600000;
  const wib = new Date(wibMs);
  const dd = String(wib.getUTCDate()).padStart(2, '0');
  const mm = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = wib.getUTCFullYear();
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const min = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min} WIB`;
}

export function buildFcmTargetDocId(nik, deviceKey) {
  const cleanNik = String(nik || '').trim();
  const cleanDevice = String(deviceKey || '').trim();
  if (!cleanNik || !cleanDevice) return '';
  return `${cleanNik}_${cleanDevice}`;
}

export function buildFcmTargetPayload({
  nik,
  deviceKey,
  token,
  enabled = true,
  platform = 'pwa',
  appVersion = 'v0.7.10',
  now = new Date(),
}) {
  return {
    nik: String(nik || '').trim(),
    deviceKey: String(deviceKey || '').trim(),
    token: String(token || '').trim(),
    enabled: Boolean(enabled),
    platform: String(platform || 'pwa'),
    appVersion: String(appVersion || 'v0.7.10'),
    updatedAt: now.toISOString(),
    updatedAtWIB: formatUpdatedAtWib(now),
  };
}

function detectPlatformLabel(isStandalone) {
  try {
    if (isNativeCapacitorAndroid()) {
      return 'android-apk';
    }
    const ua = String(navigator?.userAgent || '').toLowerCase();
    const isIos =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator?.platform === 'MacIntel' && Number(navigator?.maxTouchPoints || 0) > 1);
    if (isIos) return isStandalone ? 'ios-pwa' : 'ios-web';
    if (/android/.test(ua)) return isStandalone ? 'android-pwa' : 'android-web';
    return isStandalone ? 'desktop-pwa' : 'web';
  } catch {
    return 'pwa';
  }
}

function parseDateArrayField(rawDates, fallbackDateKey = '') {
  let list = [];
  if (Array.isArray(rawDates)) {
    list = rawDates;
  } else if (typeof rawDates === 'string') {
    const trimmed = rawDates.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = [];
      }
    } else if (trimmed) {
      list = trimmed.split(',');
    }
  }
  const clean = [];
  const seen = new Set();
  for (const item of list) {
    const val = String(item || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val) && !seen.has(val)) {
      seen.add(val);
      clean.push(val);
    }
  }
  if (fallbackDateKey && /^\d{4}-\d{2}-\d{2}$/.test(fallbackDateKey) && !seen.has(fallbackDateKey)) {
    clean.unshift(fallbackDateKey);
  }
  clean.sort();
  return clean;
}

export function extractPushDetails(rawPayload) {
  const data =
    (rawPayload && typeof rawPayload.data === 'object' ? rawPayload.data : null) ||
    (rawPayload && typeof rawPayload.extra === 'object' ? rawPayload.extra : null) ||
    {};
  const notif =
    (rawPayload && typeof rawPayload.notification === 'object' ? rawPayload.notification : null) ||
    {};

  const nik = String(data.nik || data.targetNik || rawPayload?.nik || '').trim();
  const rawDateKey = String(
    data.dateKey || data.date || data.tanggal || rawPayload?.dateKey || rawPayload?.date || ''
  ).trim();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(rawDateKey) ? rawDateKey : '';
  const dates = parseDateArrayField(data.dates ?? rawPayload?.dates, dateKey);
  const primaryDateKey = dateKey || dates[0] || '';
  const rawPeriod = String(data.period || rawPayload?.period || '').trim();
  const period = /^\d{4}-\d{2}$/.test(rawPeriod)
    ? rawPeriod
    : primaryDateKey
      ? primaryDateKey.slice(0, 7)
      : '';
  const parsedCount = Number(data.count ?? rawPayload?.count ?? dates.length);
  const count = Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : dates.length;
  const dedupKey = String(
    data.dedupKey || data.notificationId || rawPayload?.dedupKey || rawPayload?.notificationId || ''
  ).trim();
  const notificationId = String(
    data.notificationId || rawPayload?.notificationId || dedupKey || ''
  ).trim();

  const title =
    String(notif.title || rawPayload?.title || data.title || 'Perubahan Jadwal').trim() ||
    'Perubahan Jadwal';
  const body = String(
    notif.body || rawPayload?.body || data.body || data.message || 'Ada pembaruan jadwal terbaru — ketuk untuk cek'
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
    raw: rawPayload,
  };
}

async function loadFirebaseCoreModules() {
  if (!coreSdkPromise) {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    coreSdkPromise = Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-firestore.js`),
    ])
      .then(([appMod, firestoreMod]) => ({ appMod, firestoreMod }))
      .catch((err) => {
        coreSdkPromise = null;
        throw err;
      });
  }
  return coreSdkPromise;
}

async function loadFirebaseMessagingModule() {
  if (!messagingSdkPromise) {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    messagingSdkPromise = import(`${base}/firebase-messaging.js`).catch((err) => {
      messagingSdkPromise = null;
      throw err;
    });
  }
  return messagingSdkPromise;
}

async function getFirestoreInstance() {
  if (!isFirebaseConfigured()) return null;
  if (!firestoreInstancePromise) {
    firestoreInstancePromise = (async () => {
      const { appMod, firestoreMod } = await loadFirebaseCoreModules();
      const existingApps = typeof appMod.getApps === 'function' ? appMod.getApps() : [];
      const app =
        existingApps.length > 0
          ? appMod.getApp()
          : appMod.initializeApp(getFirebaseClientOptions(FIREBASE_CONFIG));

      const databaseId = String(FIREBASE_CONFIG.firestoreDatabaseId || '').trim();
      const db =
        databaseId && databaseId !== '(default)'
          ? firestoreMod.getFirestore(app, databaseId)
          : firestoreMod.getFirestore(app);

      return { app, db, firestoreMod };
    })().catch((err) => {
      firestoreInstancePromise = null;
      console.warn('[myShift FCM] Gagal menginisialisasi Firestore:', err);
      return null;
    });
  }
  return firestoreInstancePromise;
}

/* ==========================================================================
   Persistent Changelog Read-State Sync (Firebase Firestore + Retry Queue)
   ========================================================================== */

function loadPendingReadSyncQueue() {
  if (!hasStorage()) return {};
  try {
    const raw =
      window.localStorage.getItem(READ_SYNC_QUEUE_STORAGE) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V79);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function savePendingReadSyncQueue(queueObj) {
  if (!hasStorage()) return;
  try {
    if (!queueObj || Object.keys(queueObj).length === 0) {
      window.localStorage.removeItem(READ_SYNC_QUEUE_STORAGE);
    } else {
      window.localStorage.setItem(READ_SYNC_QUEUE_STORAGE, JSON.stringify(queueObj));
    }
  } catch {
    // Abaikan jika storage terbatas
  }
}

export async function fetchChangelogReadStateFromFirestore(nik) {
  const cleanNik = String(nik || '').trim();
  if (!/^\d+$/.test(cleanNik) || !isFirebaseConfigured()) return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  try {
    const fsInst = await getFirestoreInstance();
    if (!fsInst) return null;
    const { db, firestoreMod } = fsInst;
    const { doc, getDoc } = firestoreMod;
    const snap = await getDoc(doc(db, CHANGELOG_READ_STATES_COLLECTION, cleanNik));
    if (!snap || typeof snap.exists !== 'function' || !snap.exists()) {
      return { nik: cleanNik, keys: [] };
    }
    const data = snap.data() || {};
    const rawKeys = Array.isArray(data.keys) ? data.keys : [];
    const keys = rawKeys.map((k) => String(k || '').trim()).filter(Boolean);
    return {
      nik: cleanNik,
      keys,
      updatedAt: String(data.updatedAt || ''),
    };
  } catch (err) {
    console.warn('[myShift Sync] Gagal membaca status baca dari Firestore:', err?.message || err);
    return null;
  }
}

export async function flushPendingChangelogReadSync() {
  if (!isFirebaseConfigured()) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  const queue = loadPendingReadSyncQueue();
  const entries = Object.entries(queue);
  if (entries.length === 0) return true;

  const fsInst = await getFirestoreInstance();
  if (!fsInst) return false;

  const { db, firestoreMod } = fsInst;
  const { doc, setDoc, arrayUnion } = firestoreMod;
  const remaining = { ...queue };

  for (const [nik, item] of entries) {
    const keys = Array.isArray(item?.keys)
      ? item.keys.map((k) => String(k || '').trim()).filter(Boolean)
      : [];
    if (!/^\d+$/.test(nik) || keys.length === 0) {
      delete remaining[nik];
      continue;
    }
    try {
      const bounded = keys.slice(-READ_SYNC_MAX_KEYS_PER_NIK);
      await setDoc(
        doc(db, CHANGELOG_READ_STATES_COLLECTION, nik),
        {
          nik,
          keys: arrayUnion(...bounded),
          updatedAt: new Date().toISOString(),
          updatedAtWIB: formatUpdatedAtWib(new Date()),
          appVersion: String(item?.appVersion || latestAppVersion || 'v0.7.10'),
        },
        { merge: true }
      );
      delete remaining[nik];
    } catch (err) {
      console.warn('[myShift Sync] Antrean tulis status baca tertunda:', err?.message || err);
    }
  }

  savePendingReadSyncQueue(remaining);
  return Object.keys(remaining).length === 0;
}

export function queueSyncChangelogReadState(nik, readChangeKeysMap, appVersion = 'v0.7.10') {
  const cleanNik = String(nik || '').trim();
  if (!/^\d+$/.test(cleanNik) || !readChangeKeysMap || typeof readChangeKeysMap !== 'object') {
    return;
  }
  const prefix = `${cleanNik}|`;
  const nikKeys = Object.entries(readChangeKeysMap)
    .filter(([k, v]) => Boolean(v) && (k.startsWith(prefix) || !k.includes('|')))
    .map(([k]) => k.trim())
    .filter(Boolean);

  if (nikKeys.length === 0) return;

  const queue = loadPendingReadSyncQueue();
  const existingKeys = Array.isArray(queue[cleanNik]?.keys) ? queue[cleanNik].keys : [];
  const mergedSet = new Set([...existingKeys, ...nikKeys]);
  queue[cleanNik] = {
    keys: Array.from(mergedSet).slice(-READ_SYNC_MAX_KEYS_PER_NIK),
    appVersion: String(appVersion || latestAppVersion || 'v0.7.10'),
    queuedAt: Date.now(),
  };
  savePendingReadSyncQueue(queue);

  if (readSyncDebounceTimer !== null) {
    clearTimeout(readSyncDebounceTimer);
  }
  readSyncDebounceTimer = setTimeout(() => {
    readSyncDebounceTimer = null;
    flushPendingChangelogReadSync().catch(() => {});
  }, READ_SYNC_DEBOUNCE_MS);
}

async function getWebMessagingInstance() {
  if (!isFirebaseConfigured() || isNativeCapacitorAndroid()) return null;
  const pushSupport = getWebPushSupportStatus();
  if (!pushSupport.supported) return null;

  if (!webMessagingInstancePromise) {
    webMessagingInstancePromise = (async () => {
      const [fsInst, messagingMod] = await Promise.all([
        getFirestoreInstance(),
        loadFirebaseMessagingModule(),
      ]);
      if (!fsInst) return null;
      const messagingOk = await messagingMod.isSupported().catch(() => false);
      if (!messagingOk) return null;

      const messaging = messagingMod.getMessaging(fsInst.app);
      return { messaging, messagingMod };
    })().catch((err) => {
      webMessagingInstancePromise = null;
      console.warn('[myShift FCM] Web Push Messaging tidak tersedia:', err);
      return null;
    });
  }
  return webMessagingInstancePromise;
}

async function attachForegroundListenerIfReady() {
  if (webMessagingListenerAttached || !isFirebaseConfigured() || isNativeCapacitorAndroid()) return;
  const pushSupport = getWebPushSupportStatus();
  if (!pushSupport.supported) return;

  const webMsg = await getWebMessagingInstance();
  if (!webMsg || webMessagingListenerAttached) return;

  try {
    webMsg.messagingMod.onMessage(webMsg.messaging, (payload) => {
      if (typeof foregroundHandler === 'function') {
        foregroundHandler(extractPushDetails(payload));
      }
    });
    webMessagingListenerAttached = true;
  } catch (err) {
    console.warn('[myShift FCM] Gagal memasang listener foreground web:', err);
  }
}

export function attachNativePushListeners() {
  if (nativeListenersAttached) return;
  const plugin = getNativePushPlugin();
  if (!plugin || typeof plugin.addListener !== 'function') return;

  try {
    plugin.addListener('registration', (tokenObj) => {
      const token = String(tokenObj?.value || '').trim();
      if (!token) return;
      saveStoredNativeToken(token);
      if (typeof pendingNativeTokenResolve === 'function') {
        const resolveFn = pendingNativeTokenResolve;
        pendingNativeTokenResolve = null;
        resolveFn(token);
      }
      reconcileFcmTarget().catch((err) => {
        console.warn('[myShift FCM] Reconcile pasca registrasi native gagal:', err);
      });
    });

    plugin.addListener('registrationError', (err) => {
      console.warn('[myShift FCM] Registrasi PushNotifications native gagal:', err);
      if (typeof pendingNativeTokenResolve === 'function') {
        const resolveFn = pendingNativeTokenResolve;
        pendingNativeTokenResolve = null;
        resolveFn('');
      }
    });

    plugin.addListener('pushNotificationReceived', (notification) => {
      if (typeof foregroundHandler === 'function') {
        foregroundHandler(extractPushDetails(notification));
      }
    });

    plugin.addListener('pushNotificationActionPerformed', (action) => {
      const detail = extractPushDetails(action?.notification || action);
      if (typeof notificationActionHandler === 'function' && (detail.dateKey || detail.dates.length > 0)) {
        notificationActionHandler(detail);
      }
    });

    nativeListenersAttached = true;
  } catch (err) {
    console.warn('[myShift FCM] Gagal mendaftarkan listener native PushNotifications:', err);
  }
}

async function resolveNativeFcmToken(timeoutMs = 8000) {
  const plugin = getNativePushPlugin();
  if (!plugin) {
    throw new Error('native-push-plugin-unavailable');
  }
  attachNativePushListeners();

  const cached = getStoredNativeToken();
  if (cached) {
    // Tetap segarkan registrasi di latar belakang tanpa memblokir
    plugin.register().catch(() => {});
    return cached;
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      if (pendingNativeTokenResolve === onToken) {
        pendingNativeTokenResolve = null;
      }
      const latest = getStoredNativeToken();
      if (latest) {
        resolve(latest);
      } else {
        reject(new Error('native-token-timeout'));
      }
    }, timeoutMs);

    const onToken = (token) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (token) {
        resolve(token);
      } else {
        reject(new Error('native-token-empty'));
      }
    };

    pendingNativeTokenResolve = onToken;
    Promise.resolve(plugin.register()).catch((err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (pendingNativeTokenResolve === onToken) {
        pendingNativeTokenResolve = null;
      }
      reject(err || new Error('native-register-failed'));
    });
  });
}

async function getActiveServiceWorkerRegistration() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) return existing;
    const registered = await navigator.serviceWorker.register('./sw.js');
    if (registered) return registered;
  } catch {
    // Lanjutkan ke fallback navigator.serviceWorker.ready
  }
  try {
    const readyPromise = navigator.serviceWorker.ready;
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 5000));
    return await Promise.race([readyPromise, timeoutPromise]);
  } catch {
    return null;
  }
}

function clearRetryTimer() {
  if (retryTimerId !== null) {
    clearTimeout(retryTimerId);
    retryTimerId = null;
  }
}

function scheduleBackgroundRetry() {
  clearRetryTimer();
  const record = loadFcmSyncRecord();
  const support = getWebPushSupportStatus();
  if (!isFirebaseConfigured() || !support.supported || !needsTargetReconcile(record, support.permission)) {
    return;
  }
  const delay = getBackoffDelayMs(record.retryCount);
  retryTimerId = setTimeout(() => {
    retryTimerId = null;
    reconcileFcmTarget().catch(() => {});
  }, delay);
}

export async function reconcileFcmTarget() {
  if (!isFirebaseConfigured()) {
    return { status: 'skipped', reason: 'firebase-unconfigured' };
  }

  const isNative = isNativeCapacitorAndroid();
  if (isNative) {
    await refreshNativePushPermissionStatus();
  }

  const support = getWebPushSupportStatus();
  if (!support.supported) {
    return { status: 'skipped', reason: support.reason };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const cur = loadFcmSyncRecord();
    if (needsTargetReconcile(cur, support.permission)) {
      scheduleBackgroundRetry();
    }
    return { status: 'offline' };
  }

  if (isReconciling) {
    hasQueuedReconcile = true;
    return { status: 'queued' };
  }

  isReconciling = true;
  clearRetryTimer();

  try {
    const record = loadFcmSyncRecord();
    const shouldBind =
      record.desiredEnabled &&
      Boolean(record.desiredNik) &&
      support.permission === 'granted' &&
      (isNative || latestStandaloneFlag);

    if (!shouldBind && !record.syncedNik) {
      return { status: 'idle' };
    }

    const fsInst = await getFirestoreInstance();
    if (!fsInst) {
      scheduleBackgroundRetry();
      return { status: 'unavailable', reason: 'firestore-unavailable' };
    }

    const { db, firestoreMod } = fsInst;
    const { doc, writeBatch, deleteDoc } = firestoreMod;
    const deviceId = record.deviceId || getOrCreateDeviceKey();

    if (!shouldBind) {
      const targetIds = new Set();
      if (record.syncedNik) targetIds.add(buildFcmTargetDocId(record.syncedNik, deviceId));
      if (record.desiredNik && !record.desiredEnabled) {
        targetIds.add(buildFcmTargetDocId(record.desiredNik, deviceId));
      }

      for (const docId of targetIds) {
        if (docId) {
          await deleteDoc(doc(db, FCM_TARGETS_COLLECTION, docId));
        }
      }

      saveFcmSyncRecord({
        ...record,
        deviceId,
        syncedNik: '',
        syncedToken: '',
        retryCount: 0,
        lastAttemptAt: Date.now(),
      });
      return { status: 'unbound' };
    }

    let token = '';
    if (isNative) {
      token = await resolveNativeFcmToken();
    } else {
      await attachForegroundListenerIfReady();
      const webMsg = await getWebMessagingInstance();
      if (!webMsg) {
        throw new Error('web-messaging-unavailable');
      }
      const swReg = await getActiveServiceWorkerRegistration();
      if (!swReg) {
        throw new Error('sw-unavailable');
      }
      token = await webMsg.messagingMod.getToken(webMsg.messaging, {
        vapidKey: String(FIREBASE_CONFIG.vapidKey || '').trim(),
        serviceWorkerRegistration: swReg,
      });
    }

    if (!token) {
      throw new Error('token-empty');
    }

    const targetDocId = buildFcmTargetDocId(record.desiredNik, deviceId);
    if (!targetDocId) {
      throw new Error('target-doc-id-invalid');
    }

    if (record.syncedNik === record.desiredNik && record.syncedToken === token) {
      saveFcmSyncRecord({
        ...record,
        deviceId,
        retryCount: 0,
        lastAttemptAt: Date.now(),
      });
      return { status: 'up-to-date', nik: record.desiredNik, docId: targetDocId };
    }

    const batch = writeBatch(db);
    if (record.syncedNik && record.syncedNik !== record.desiredNik) {
      const oldDocId = buildFcmTargetDocId(record.syncedNik, deviceId);
      if (oldDocId) {
        batch.delete(doc(db, FCM_TARGETS_COLLECTION, oldDocId));
      }
    }

    const targetPayload = buildFcmTargetPayload({
      nik: record.desiredNik,
      deviceKey: deviceId,
      token,
      enabled: true,
      platform: detectPlatformLabel(latestStandaloneFlag),
      appVersion: latestAppVersion,
      now: new Date(),
    });

    batch.set(doc(db, FCM_TARGETS_COLLECTION, targetDocId), targetPayload, { merge: true });
    await batch.commit();

    saveFcmSyncRecord({
      ...record,
      deviceId,
      syncedNik: record.desiredNik,
      syncedToken: token,
      retryCount: 0,
      lastAttemptAt: Date.now(),
    });

    return { status: 'bound', nik: record.desiredNik, docId: targetDocId };
  } catch (err) {
    console.warn('[myShift FCM] Sinkronisasi target perangkat tertunda:', err?.message || err);
    const record = loadFcmSyncRecord();
    if (needsTargetReconcile(record, getWebPushSupportStatus().permission)) {
      saveFcmSyncRecord({
        ...record,
        retryCount: Math.min(10, (record.retryCount || 0) + 1),
        lastAttemptAt: Date.now(),
      });
      scheduleBackgroundRetry();
    }
    return { status: 'deferred', error: err?.message || String(err) };
  } finally {
    isReconciling = false;
    if (hasQueuedReconcile) {
      hasQueuedReconcile = false;
      reconcileFcmTarget().catch(() => {});
    }
  }
}

export async function syncFcmTarget({
  enabled = false,
  nik = '',
  appVersion = 'v0.7.10',
  isStandalone = false,
} = {}) {
  latestAppVersion = String(appVersion || 'v0.7.10');
  latestStandaloneFlag = Boolean(isStandalone || isNativeCapacitorAndroid());

  const cleanNik = String(nik || '').trim();
  const prev = loadFcmSyncRecord();
  const desiredEnabled = Boolean(enabled && cleanNik && latestStandaloneFlag);
  const next = {
    ...prev,
    desiredEnabled,
    desiredNik: cleanNik,
    retryCount:
      prev.desiredNik !== cleanNik || prev.desiredEnabled !== desiredEnabled ? 0 : prev.retryCount,
  };
  saveFcmSyncRecord(next);

  return reconcileFcmTarget();
}

export async function requestPushPermissionSafely() {
  if (isNativeCapacitorAndroid()) {
    const plugin = getNativePushPlugin();
    if (!plugin) return 'unsupported';
    try {
      let current = cachedNativePermission;
      if (typeof plugin.checkPermissions === 'function') {
        const res = await plugin.checkPermissions();
        current = normalizePermissionState(res?.receive || 'default');
      }
      if (current === 'default' && typeof plugin.requestPermissions === 'function') {
        const req = await plugin.requestPermissions();
        current = normalizePermissionState(req?.receive || 'default');
      }
      cachedNativePermission = current;
      if (current === 'granted') {
        attachNativePushListeners();
        plugin.register().catch((err) => {
          console.warn('[myShift FCM] Gagal memanggil PushNotifications.register():', err);
        });
      }
      return current;
    } catch (err) {
      console.warn('[myShift FCM] Gagal meminta izin PushNotifications native:', err);
      return cachedNativePermission;
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    let result = window.Notification.permission || 'default';
    if (result === 'default') {
      const req = window.Notification.requestPermission();
      if (req && typeof req.then === 'function') {
        result = await req;
      } else {
        result = await new Promise((resolve) => {
          try {
            window.Notification.requestPermission(resolve);
          } catch {
            resolve('default');
          }
        });
      }
    }
    return normalizePermissionState(result || 'default');
  } catch {
    return getWebPushSupportStatus().permission;
  }
}

export function initFcmService({
  onForegroundMessage = null,
  onNotificationAction = null,
  appVersion = 'v0.7.10',
  isStandalone = false,
} = {}) {
  foregroundHandler = typeof onForegroundMessage === 'function' ? onForegroundMessage : null;
  notificationActionHandler =
    typeof onNotificationAction === 'function' ? onNotificationAction : null;
  latestAppVersion = String(appVersion || 'v0.7.10');
  latestStandaloneFlag = Boolean(isStandalone || isNativeCapacitorAndroid());

  if (!lifecycleListenersBound && typeof window !== 'undefined') {
    lifecycleListenersBound = true;
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => {
        reconcileFcmTarget().catch(() => {});
        flushPendingChangelogReadSync().catch(() => {});
      });
    }
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          reconcileFcmTarget().catch(() => {});
          flushPendingChangelogReadSync().catch(() => {});
        }
      });
    }
  }

  if (isNativeCapacitorAndroid()) {
    attachNativePushListeners();
    refreshNativePushPermissionStatus()
      .then((perm) => {
        if (perm === 'granted') {
          reconcileFcmTarget().catch(() => {});
        }
      })
      .catch(() => {});
    return;
  }

  if (latestStandaloneFlag && isFirebaseConfigured() && getWebPushSupportStatus().supported) {
    attachForegroundListenerIfReady().catch(() => {});
  }
}
