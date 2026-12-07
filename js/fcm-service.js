/**
 * myShift — Firebase Cloud Messaging (FCM) & Active NIK Target Manager (v0.6.0)
 * Mengelola izin notifikasi PWA, pengambilan pendaftaran perangkat, pengikatan
 * target notifikasi berbasis NIK aktif, perpindahan NIK atomik, serta antrean
 * ulang latar belakang tanpa suara bila jaringan lemah atau offline.
 */

import {
  FCM_TARGETS_COLLECTION,
  FIREBASE_CONFIG,
  FIREBASE_SDK_VERSION,
  isFirebaseConfigured,
} from './firebase-config.js';

const DEVICE_KEY_STORAGE = 'myshift_urea1b_device_id_v0_6_0';
const LEGACY_DEVICE_KEY_STORAGE = 'myshift_urea1b_device_id_v0_5_0';
const FCM_SYNC_STORAGE = 'myshift_urea1b_fcm_sync_v0_6_0';
const LEGACY_FCM_SYNC_STORAGE = 'myshift_urea1b_fcm_sync_v0_5_0';
const BACKOFF_DELAYS_MS = [5000, 15000, 35000, 75000, 150000, 300000];

let sdkModulesPromise = null;
let firebaseInstancesPromise = null;
let messagingListenerAttached = false;
let foregroundHandler = null;
let retryTimerId = null;
let isReconciling = false;
let hasQueuedReconcile = false;
let lifecycleListenersBound = false;
let latestAppVersion = 'v0.6.0';
let latestStandaloneFlag = false;

function hasStorage() {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function getWebPushSupportStatus() {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return { supported: false, permission: 'unsupported', reason: 'no-window' };
    }
    const hasNotification = 'Notification' in window;
    const permission = hasNotification ? window.Notification.permission || 'default' : 'unsupported';
    const hasServiceWorker = 'serviceWorker' in navigator;
    const hasPushManager = 'PushManager' in window;
    const isSecure = Boolean(window.isSecureContext);
    const supported = Boolean(hasNotification && hasServiceWorker && hasPushManager && isSecure);
    return {
      supported,
      permission,
      reason: supported ? 'ok' : 'unsupported-context',
    };
  } catch {
    return { supported: false, permission: 'unsupported', reason: 'error' };
  }
}

export function getOrCreateDeviceKey() {
  if (!hasStorage()) return 'ephemeral-device';
  try {
    const existing =
      window.localStorage.getItem(DEVICE_KEY_STORAGE) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE);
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
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE);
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

export function needsTargetReconcile(record = loadFcmSyncRecord(), permission = getWebPushSupportStatus().permission) {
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

function detectPlatformLabel(isStandalone) {
  try {
    if (
      typeof window !== 'undefined' &&
      window.Capacitor &&
      (typeof window.Capacitor.isNativePlatform !== 'function' || window.Capacitor.isNativePlatform())
    ) {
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

export function extractPushDetails(rawPayload) {
  const data = (rawPayload && typeof rawPayload.data === 'object' ? rawPayload.data : {}) || {};
  const notif = (rawPayload && typeof rawPayload.notification === 'object' ? rawPayload.notification : {}) || {};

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

  return {
    title,
    body,
    dateKey,
    nik,
    oldCode,
    newCode,
    updatedAtWIB,
    raw: rawPayload,
  };
}

async function loadFirebaseSdkModules() {
  if (!sdkModulesPromise) {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    sdkModulesPromise = Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-messaging.js`),
      import(`${base}/firebase-firestore.js`),
    ])
      .then(([appMod, messagingMod, firestoreMod]) => ({
        appMod,
        messagingMod,
        firestoreMod,
      }))
      .catch((err) => {
        sdkModulesPromise = null;
        throw err;
      });
  }
  return sdkModulesPromise;
}

async function getFirebaseInstances() {
  if (!isFirebaseConfigured()) return null;
  const pushSupport = getWebPushSupportStatus();
  if (!pushSupport.supported) return null;

  if (!firebaseInstancesPromise) {
    firebaseInstancesPromise = (async () => {
      const { appMod, messagingMod, firestoreMod } = await loadFirebaseSdkModules();
      const messagingOk = await messagingMod.isSupported().catch(() => false);
      if (!messagingOk) return null;

      const existingApps = typeof appMod.getApps === 'function' ? appMod.getApps() : [];
      const firebaseConfigObj = {
        apiKey: FIREBASE_CONFIG.apiKey.trim(),
        authDomain: FIREBASE_CONFIG.authDomain.trim(),
        projectId: FIREBASE_CONFIG.projectId.trim(),
        messagingSenderId: FIREBASE_CONFIG.messagingSenderId.trim(),
        appId: FIREBASE_CONFIG.appId.trim(),
      };
      const app =
        existingApps.length > 0 ? appMod.getApp() : appMod.initializeApp(firebaseConfigObj);

      const databaseId = String(FIREBASE_CONFIG.firestoreDatabaseId || '').trim();
      const db =
        databaseId && databaseId !== '(default)'
          ? firestoreMod.getFirestore(app, databaseId)
          : firestoreMod.getFirestore(app);
      const messaging = messagingMod.getMessaging(app);

      return { app, db, messaging, messagingMod, firestoreMod };
    })().catch(() => {
      firebaseInstancesPromise = null;
      return null;
    });
  }

  return firebaseInstancesPromise;
}

async function attachForegroundListenerIfReady() {
  if (messagingListenerAttached || !isFirebaseConfigured()) return;
  const pushSupport = getWebPushSupportStatus();
  if (!pushSupport.supported) return;

  const instances = await getFirebaseInstances();
  if (!instances || messagingListenerAttached) return;

  try {
    instances.messagingMod.onMessage(instances.messaging, (payload) => {
      if (typeof foregroundHandler === 'function') {
        foregroundHandler(extractPushDetails(payload));
      }
    });
    messagingListenerAttached = true;
  } catch {
    // Abaikan jika browser memblokir messaging saat latar belakang
  }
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
  const support = getWebPushSupportStatus();
  if (!isFirebaseConfigured() || !support.supported) {
    return { status: 'skipped' };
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
      latestStandaloneFlag;

    if (!shouldBind && !record.syncedNik) {
      return { status: 'idle' };
    }

    const instances = await getFirebaseInstances();
    if (!instances) {
      scheduleBackgroundRetry();
      return { status: 'unavailable' };
    }

    const { db, messaging, messagingMod, firestoreMod } = instances;
    const { doc, writeBatch, deleteDoc } = firestoreMod;
    const deviceId = record.deviceId || getOrCreateDeviceKey();

    if (!shouldBind) {
      // Hapus ikatan NIK saat fitur dimatikan atau izin ditolak
      const targetIds = new Set();
      if (record.syncedNik) targetIds.add(`${record.syncedNik}_${deviceId}`);
      if (record.desiredNik && !record.desiredEnabled) targetIds.add(`${record.desiredNik}_${deviceId}`);

      for (const docId of targetIds) {
        await deleteDoc(doc(db, FCM_TARGETS_COLLECTION, docId));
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

    await attachForegroundListenerIfReady();
    const swReg = await getActiveServiceWorkerRegistration();
    if (!swReg) {
      throw new Error('sw-unavailable');
    }

    const token = await messagingMod.getToken(messaging, {
      vapidKey: FIREBASE_CONFIG.vapidKey.trim(),
      serviceWorkerRegistration: swReg,
    });

    if (!token) {
      throw new Error('token-empty');
    }

    if (record.syncedNik === record.desiredNik && record.syncedToken === token) {
      saveFcmSyncRecord({
        ...record,
        deviceId,
        retryCount: 0,
        lastAttemptAt: Date.now(),
      });
      return { status: 'up-to-date' };
    }

    const batch = writeBatch(db);
    if (record.syncedNik && record.syncedNik !== record.desiredNik) {
      batch.delete(doc(db, FCM_TARGETS_COLLECTION, `${record.syncedNik}_${deviceId}`));
    }

    batch.set(
      doc(db, FCM_TARGETS_COLLECTION, `${record.desiredNik}_${deviceId}`),
      {
        nik: record.desiredNik,
        token,
        deviceKey: deviceId,
        enabled: true,
        platform: detectPlatformLabel(latestStandaloneFlag),
        appVersion: latestAppVersion,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    await batch.commit();

    saveFcmSyncRecord({
      ...record,
      deviceId,
      syncedNik: record.desiredNik,
      syncedToken: token,
      retryCount: 0,
      lastAttemptAt: Date.now(),
    });

    return { status: 'bound', nik: record.desiredNik };
  } catch {
    const record = loadFcmSyncRecord();
    if (needsTargetReconcile(record, getWebPushSupportStatus().permission)) {
      saveFcmSyncRecord({
        ...record,
        retryCount: Math.min(10, (record.retryCount || 0) + 1),
        lastAttemptAt: Date.now(),
      });
      scheduleBackgroundRetry();
    }
    return { status: 'deferred' };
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
  appVersion = 'v0.6.0',
  isStandalone = false,
} = {}) {
  latestAppVersion = String(appVersion || 'v0.6.0');
  latestStandaloneFlag = Boolean(isStandalone);

  const cleanNik = String(nik || '').trim();
  const prev = loadFcmSyncRecord();
  const next = {
    ...prev,
    desiredEnabled: Boolean(enabled && cleanNik && latestStandaloneFlag),
    desiredNik: cleanNik,
    retryCount:
      prev.desiredNik !== cleanNik || prev.desiredEnabled !== Boolean(enabled && cleanNik)
        ? 0
        : prev.retryCount,
  };
  saveFcmSyncRecord(next);

  return reconcileFcmTarget();
}

export async function requestPushPermissionSafely() {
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
    return result || 'default';
  } catch {
    return getWebPushSupportStatus().permission;
  }
}

export function initFcmService({
  onForegroundMessage = null,
  appVersion = 'v0.6.0',
  isStandalone = false,
} = {}) {
  foregroundHandler = typeof onForegroundMessage === 'function' ? onForegroundMessage : null;
  latestAppVersion = String(appVersion || 'v0.6.0');
  latestStandaloneFlag = Boolean(isStandalone);

  if (!lifecycleListenersBound && typeof window !== 'undefined') {
    lifecycleListenersBound = true;
    window.addEventListener('online', () => {
      reconcileFcmTarget().catch(() => {});
    });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          reconcileFcmTarget().catch(() => {});
        }
      });
    }
  }

  if (latestStandaloneFlag && isFirebaseConfigured() && getWebPushSupportStatus().supported) {
    attachForegroundListenerIfReady().catch(() => {});
  }
}
