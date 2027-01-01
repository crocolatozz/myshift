/**
 * myShift — Firebase Cloud Messaging (FCM), Active NIK Target & Changelog Read-State Sync (v1.2.5)
 * Mengelola izin notifikasi PWA & Capacitor Android PushNotifications, pengambilan
 * token FCM perangkat, pengikatan target fcm_targets/{nik}_{deviceKey} ke Firestore,
 * pemutusan & pembersihan aman target NIK lama & legacy dev_* per deviceKey,
 * sinkronisasi realtime status baca changelog_read_states/{nik}, serta antrean ulang latar belakang.
 */

import {
  CHANGELOG_READ_STATES_COLLECTION,
  FCM_TARGETS_COLLECTION,
  FIREBASE_CONFIG,
  FIREBASE_SDK_VERSION,
  getFirebaseClientOptions,
  isFirebaseConfigured,
} from './firebase-config.js';

const DEVICE_KEY_STORAGE = 'myshift_urea1b_device_id_v1_2_2';
const LEGACY_DEVICE_KEY_STORAGE_V121 = 'myshift_urea1b_device_id_v1_2_1';
const LEGACY_DEVICE_KEY_STORAGE_V120 = 'myshift_urea1b_device_id_v1_2_0';
const LEGACY_DEVICE_KEY_STORAGE_V110 = 'myshift_urea1b_device_id_v1_1_0';
const LEGACY_DEVICE_KEY_STORAGE_V102 = 'myshift_urea1b_device_id_v1_0_2';
const LEGACY_DEVICE_KEY_STORAGE_V101 = 'myshift_urea1b_device_id_v1_0_1';
const LEGACY_DEVICE_KEY_STORAGE_V100 = 'myshift_urea1b_device_id_v1_0_0';
const LEGACY_DEVICE_KEY_STORAGE_V88 = 'myshift_urea1b_device_id_v0_8_8';
const LEGACY_DEVICE_KEY_STORAGE_V87 = 'myshift_urea1b_device_id_v0_8_7';
const LEGACY_DEVICE_KEY_STORAGE_V86 = 'myshift_urea1b_device_id_v0_8_6';
const LEGACY_DEVICE_KEY_STORAGE_V85 = 'myshift_urea1b_device_id_v0_8_5';
const LEGACY_DEVICE_KEY_STORAGE_V84 = 'myshift_urea1b_device_id_v0_8_4';
const LEGACY_DEVICE_KEY_STORAGE_V83 = 'myshift_urea1b_device_id_v0_8_3';
const LEGACY_DEVICE_KEY_STORAGE_V82 = 'myshift_urea1b_device_id_v0_8_2';
const LEGACY_DEVICE_KEY_STORAGE_V81 = 'myshift_urea1b_device_id_v0_8_1';
const LEGACY_DEVICE_KEY_STORAGE_V80 = 'myshift_urea1b_device_id_v0_8_0';
const LEGACY_DEVICE_KEY_STORAGE_V710 = 'myshift_urea1b_device_id_v0_7_10';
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
const MIGRATED_DEVICE_KEY_STORAGE = 'myshift_urea1b_migrated_device_id_v1_2_2';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V121 = 'myshift_urea1b_migrated_device_id_v1_2_1';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V120 = 'myshift_urea1b_migrated_device_id_v1_2_0';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V110 = 'myshift_urea1b_migrated_device_id_v1_1_0';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V102 = 'myshift_urea1b_migrated_device_id_v1_0_2';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V101 = 'myshift_urea1b_migrated_device_id_v1_0_1';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V100 = 'myshift_urea1b_migrated_device_id_v1_0_0';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V88 = 'myshift_urea1b_migrated_device_id_v0_8_8';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V87 = 'myshift_urea1b_migrated_device_id_v0_8_7';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V86 = 'myshift_urea1b_migrated_device_id_v0_8_6';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V85 = 'myshift_urea1b_migrated_device_id_v0_8_5';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V84 = 'myshift_urea1b_migrated_device_id_v0_8_4';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V83 = 'myshift_urea1b_migrated_device_id_v0_8_3';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V82 = 'myshift_urea1b_migrated_device_id_v0_8_2';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V81 = 'myshift_urea1b_migrated_device_id_v0_8_1';
const LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V80 = 'myshift_urea1b_migrated_device_id_v0_8_0';
const FCM_SYNC_STORAGE = 'myshift_urea1b_fcm_sync_v1_2_2';
const LEGACY_FCM_SYNC_STORAGE_V121 = 'myshift_urea1b_fcm_sync_v1_2_1';
const LEGACY_FCM_SYNC_STORAGE_V120 = 'myshift_urea1b_fcm_sync_v1_2_0';
const LEGACY_FCM_SYNC_STORAGE_V110 = 'myshift_urea1b_fcm_sync_v1_1_0';
const LEGACY_FCM_SYNC_STORAGE_V102 = 'myshift_urea1b_fcm_sync_v1_0_2';
const LEGACY_FCM_SYNC_STORAGE_V101 = 'myshift_urea1b_fcm_sync_v1_0_1';
const LEGACY_FCM_SYNC_STORAGE_V100 = 'myshift_urea1b_fcm_sync_v1_0_0';
const LEGACY_FCM_SYNC_STORAGE_V88 = 'myshift_urea1b_fcm_sync_v0_8_8';
const LEGACY_FCM_SYNC_STORAGE_V87 = 'myshift_urea1b_fcm_sync_v0_8_7';
const LEGACY_FCM_SYNC_STORAGE_V86 = 'myshift_urea1b_fcm_sync_v0_8_6';
const LEGACY_FCM_SYNC_STORAGE_V85 = 'myshift_urea1b_fcm_sync_v0_8_5';
const LEGACY_FCM_SYNC_STORAGE_V84 = 'myshift_urea1b_fcm_sync_v0_8_4';
const LEGACY_FCM_SYNC_STORAGE_V83 = 'myshift_urea1b_fcm_sync_v0_8_3';
const LEGACY_FCM_SYNC_STORAGE_V82 = 'myshift_urea1b_fcm_sync_v0_8_2';
const LEGACY_FCM_SYNC_STORAGE_V81 = 'myshift_urea1b_fcm_sync_v0_8_1';
const LEGACY_FCM_SYNC_STORAGE_V80 = 'myshift_urea1b_fcm_sync_v0_8_0';
const LEGACY_FCM_SYNC_STORAGE_V710 = 'myshift_urea1b_fcm_sync_v0_7_10';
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
const NATIVE_TOKEN_STORAGE = 'myshift_urea1b_native_fcm_token_v1_2_2';
const LEGACY_NATIVE_TOKEN_STORAGE_V121 = 'myshift_urea1b_native_fcm_token_v1_2_1';
const LEGACY_NATIVE_TOKEN_STORAGE_V120 = 'myshift_urea1b_native_fcm_token_v1_2_0';
const LEGACY_NATIVE_TOKEN_STORAGE_V110 = 'myshift_urea1b_native_fcm_token_v1_1_0';
const LEGACY_NATIVE_TOKEN_STORAGE_V102 = 'myshift_urea1b_native_fcm_token_v1_0_2';
const LEGACY_NATIVE_TOKEN_STORAGE_V101 = 'myshift_urea1b_native_fcm_token_v1_0_1';
const LEGACY_NATIVE_TOKEN_STORAGE_V100 = 'myshift_urea1b_native_fcm_token_v1_0_0';
const LEGACY_NATIVE_TOKEN_STORAGE_V88 = 'myshift_urea1b_native_fcm_token_v0_8_8';
const LEGACY_NATIVE_TOKEN_STORAGE_V87 = 'myshift_urea1b_native_fcm_token_v0_8_7';
const LEGACY_NATIVE_TOKEN_STORAGE_V86 = 'myshift_urea1b_native_fcm_token_v0_8_6';
const LEGACY_NATIVE_TOKEN_STORAGE_V85 = 'myshift_urea1b_native_fcm_token_v0_8_5';
const LEGACY_NATIVE_TOKEN_STORAGE_V84 = 'myshift_urea1b_native_fcm_token_v0_8_4';
const LEGACY_NATIVE_TOKEN_STORAGE_V83 = 'myshift_urea1b_native_fcm_token_v0_8_3';
const LEGACY_NATIVE_TOKEN_STORAGE_V82 = 'myshift_urea1b_native_fcm_token_v0_8_2';
const LEGACY_NATIVE_TOKEN_STORAGE_V81 = 'myshift_urea1b_native_fcm_token_v0_8_1';
const LEGACY_NATIVE_TOKEN_STORAGE_V80 = 'myshift_urea1b_native_fcm_token_v0_8_0';
const LEGACY_NATIVE_TOKEN_STORAGE_V710 = 'myshift_urea1b_native_fcm_token_v0_7_10';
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
const READ_SYNC_QUEUE_STORAGE = 'myshift_urea1b_read_sync_queue_v1_2_2';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V121 = 'myshift_urea1b_read_sync_queue_v1_2_1';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V120 = 'myshift_urea1b_read_sync_queue_v1_2_0';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V110 = 'myshift_urea1b_read_sync_queue_v1_1_0';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V102 = 'myshift_urea1b_read_sync_queue_v1_0_2';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V101 = 'myshift_urea1b_read_sync_queue_v1_0_1';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V100 = 'myshift_urea1b_read_sync_queue_v1_0_0';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V88 = 'myshift_urea1b_read_sync_queue_v0_8_8';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V87 = 'myshift_urea1b_read_sync_queue_v0_8_7';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V86 = 'myshift_urea1b_read_sync_queue_v0_8_6';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V85 = 'myshift_urea1b_read_sync_queue_v0_8_5';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V84 = 'myshift_urea1b_read_sync_queue_v0_8_4';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V83 = 'myshift_urea1b_read_sync_queue_v0_8_3';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V82 = 'myshift_urea1b_read_sync_queue_v0_8_2';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V81 = 'myshift_urea1b_read_sync_queue_v0_8_1';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V80 = 'myshift_urea1b_read_sync_queue_v0_8_0';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V710 = 'myshift_urea1b_read_sync_queue_v0_7_10';
const LEGACY_READ_SYNC_QUEUE_STORAGE_V79 = 'myshift_urea1b_read_sync_queue_v0_7_9';
const BACKOFF_DELAYS_MS = [5000, 15000, 35000, 75000, 150000, 300000];
const READ_SYNC_DEBOUNCE_MS = 1400;
const READ_SYNC_MAX_KEYS_PER_NIK = 450;
const RESUME_SYNC_COOLDOWN_MS = 10000;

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
let latestAppVersion = 'v1.2.5';
let latestStandaloneFlag = false;
let cachedNativePermission = 'default';
let pendingNativeTokenResolve = null;
let readSyncDebounceTimer = null;
let isFlushingReadSync = false;
let hasQueuedReadSyncFlush = false;
const remoteKnownReadKeysByNik = new Map();
let readStateUnsubscribe = null;
let readStateSubscribeSeq = 0;
let activeReadStateNik = '';
let readStateResyncCallback = null;
let lastResumeSyncAt = 0;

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

function getDeviceKeyPrefix() {
  return isNativeCapacitorAndroid() ? 'apk' : 'pwa';
}

function readLegacyMigratedDeviceKey() {
  if (!hasStorage()) return '';
  try {
    return String(
      window.localStorage.getItem(MIGRATED_DEVICE_KEY_STORAGE) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V121) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V120) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V110) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V102) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V101) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V100) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V88) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V87) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V86) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V85) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V84) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V83) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V82) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V81) ||
        window.localStorage.getItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V80) ||
        ''
    ).trim();
  } catch {
    return '';
  }
}

function clearLegacyMigratedDeviceKey() {
  if (!hasStorage()) return;
  try {
    window.localStorage.removeItem(MIGRATED_DEVICE_KEY_STORAGE);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V121);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V120);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V110);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V102);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V101);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V100);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V88);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V87);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V86);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V85);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V84);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V83);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V82);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V81);
    window.localStorage.removeItem(LEGACY_MIGRATED_DEVICE_KEY_STORAGE_V80);
  } catch {
    // Abaikan jika storage terbatas
  }
}

export function getOrCreateDeviceKey() {
  if (!hasStorage()) return 'ephemeral-device';
  const prefix = getDeviceKeyPrefix();
  const expectedStart = `${prefix}_`;
  try {
    const current = window.localStorage.getItem(DEVICE_KEY_STORAGE);
    if (current && /^[a-zA-Z0-9_-]{8,64}$/.test(current) && current.startsWith(expectedStart)) {
      return current;
    }

    const legacy =
      current ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V121) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V120) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V110) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V102) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V101) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V100) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V88) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V87) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V86) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V85) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V84) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V83) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V82) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V81) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V80) ||
      window.localStorage.getItem(LEGACY_DEVICE_KEY_STORAGE_V710) ||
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

    if (legacy && /^[a-zA-Z0-9_-]{8,64}$/.test(legacy)) {
      if (legacy.startsWith(expectedStart)) {
        window.localStorage.setItem(DEVICE_KEY_STORAGE, legacy);
        return legacy;
      }
      if (!readLegacyMigratedDeviceKey()) {
        window.localStorage.setItem(MIGRATED_DEVICE_KEY_STORAGE, legacy);
      }
    }

    let generated = '';
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      generated = `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
    } else {
      generated = `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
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
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V121) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V120) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V110) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V102) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V101) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V100) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V88) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V87) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V86) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V85) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V84) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V83) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V82) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V81) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V80) ||
        window.localStorage.getItem(LEGACY_NATIVE_TOKEN_STORAGE_V710) ||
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

function normalizePendingDisableNiks(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  const seen = new Set();
  for (const item of rawList) {
    const val = String(item || '').trim();
    if (/^\d+$/.test(val) && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

function normalizePendingDisablePairs(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  const seen = new Set();
  for (const item of rawList) {
    const nik = String(item?.nik || '').trim();
    const deviceKey = String(item?.deviceKey || '').trim();
    if (!/^\d+$/.test(nik) || !deviceKey) continue;
    const id = `${nik}_${deviceKey}`;
    if (!seen.has(id)) {
      seen.add(id);
      out.push({ nik, deviceKey });
    }
  }
  return out;
}

function createDefaultSyncRecord() {
  return {
    desiredEnabled: false,
    desiredNik: '',
    syncedNik: '',
    syncedToken: '',
    syncedAppVersion: '',
    syncedDay: '',
    deviceId: getOrCreateDeviceKey(),
    pendingDisableNiks: [],
    pendingDisablePairs: [],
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
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V121) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V120) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V110) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V102) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V101) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V100) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V88) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V87) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V86) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V85) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V84) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V83) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V82) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V81) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V80) ||
      window.localStorage.getItem(LEGACY_FCM_SYNC_STORAGE_V710) ||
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
    const syncedNik = String(parsed.syncedNik || '').trim();
    const desiredNik = String(parsed.desiredNik || '').trim();
    const storedDevId = String(parsed.deviceId || '').trim();
    const pairs = normalizePendingDisablePairs(parsed.pendingDisablePairs);
    if (storedDevId && storedDevId !== base.deviceId) {
      const legacyNik = syncedNik || desiredNik;
      if (/^\d+$/.test(legacyNik) && !pairs.some((p) => p.nik === legacyNik && p.deviceKey === storedDevId)) {
        pairs.push({ nik: legacyNik, deviceKey: storedDevId });
      }
    }
    return {
      desiredEnabled: Boolean(parsed.desiredEnabled),
      desiredNik,
      syncedNik: storedDevId && storedDevId !== base.deviceId ? '' : syncedNik,
      syncedToken: storedDevId && storedDevId !== base.deviceId ? '' : String(parsed.syncedToken || '').trim(),
      syncedAppVersion: storedDevId && storedDevId !== base.deviceId ? '' : String(parsed.syncedAppVersion || '').trim(),
      syncedDay: String(parsed.syncedDay || ''),
      deviceId: base.deviceId,
      pendingDisableNiks: normalizePendingDisableNiks(parsed.pendingDisableNiks),
      pendingDisablePairs: pairs,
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
  const hasPendingDisables =
    (Array.isArray(record.pendingDisableNiks) && record.pendingDisableNiks.length > 0) ||
    (Array.isArray(record.pendingDisablePairs) && record.pendingDisablePairs.length > 0);
  if (hasPendingDisables) {
    return true;
  }
  if (!record.desiredEnabled || !record.desiredNik) {
    return Boolean(record.syncedNik);
  }
  if (permission !== 'granted') {
    return Boolean(record.syncedNik && permission === 'denied');
  }
  return (
    record.syncedNik !== record.desiredNik ||
    !record.syncedToken ||
    record.syncedAppVersion !== latestAppVersion
  );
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

/** Awal hari ini (WIB). Tanda aktif hanya mencatat tanggal, bukan jam. */
function startOfDayWib(now) {
  return new Date(`${new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10)}T00:00:00+07:00`);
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
  appVersion = 'v1.2.5',
  now = new Date(),
}) {
  const isEnabled = Boolean(enabled);
  return {
    nik: String(nik || '').trim(),
    deviceKey: String(deviceKey || '').trim(),
    token: isEnabled ? String(token || '').trim() : '',
    enabled: isEnabled,
    platform: String(platform || 'pwa'),
    appVersion: String(appVersion || 'v1.2.5'),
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
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V121) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V120) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V110) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V102) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V101) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V100) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V88) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V87) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V86) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V85) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V84) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V83) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V82) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V81) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V80) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V710) ||
      window.localStorage.getItem(LEGACY_READ_SYNC_QUEUE_STORAGE_V79);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function getPendingReadKeysForNik(nik) {
  const cleanNik = String(nik || '').trim();
  if (!/^\d+$/.test(cleanNik)) return [];
  const queue = loadPendingReadSyncQueue();
  const entry = queue[cleanNik];
  if (!entry || !Array.isArray(entry.keys)) return [];
  return entry.keys.map((k) => String(k || '').trim()).filter(Boolean);
}

function savePendingReadSyncQueue(queueObj) {
  if (!hasStorage()) return;
  try {
    if (!queueObj || Object.keys(queueObj).length === 0) {
      window.localStorage.removeItem(READ_SYNC_QUEUE_STORAGE);
    } else {
      window.localStorage.setItem(READ_SYNC_QUEUE_STORAGE, JSON.stringify(queueObj));
    }
    for (const legacyKey of [
      LEGACY_READ_SYNC_QUEUE_STORAGE_V121,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V120,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V110,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V102,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V101,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V100,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V88,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V87,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V86,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V85,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V84,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V83,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V82,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V81,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V80,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V710,
      LEGACY_READ_SYNC_QUEUE_STORAGE_V79,
    ]) {
      window.localStorage.removeItem(legacyKey);
    }
  } catch {
    // Abaikan jika storage terbatas
  }
}

export function extractReadKeysFromDocData(data) {
  if (!data || typeof data !== 'object') return [];
  const merged = [];
  const seen = new Set();
  const pushVal = (raw) => {
    const val = String(raw || '').trim();
    if (!val || seen.has(val)) return;
    seen.add(val);
    merged.push(val);
  };

  for (const field of ['keys', 'readKeys', 'readDedupKeys']) {
    if (Array.isArray(data[field])) {
      for (const entry of data[field]) {
        pushVal(entry);
      }
    }
  }

  if (Array.isArray(data.items)) {
    for (const entry of data.items) {
      if (typeof entry === 'string') {
        pushVal(entry);
      } else if (entry && typeof entry === 'object') {
        pushVal(entry.key || entry.dedupKey || entry.id);
      }
    }
  }

  return merged.slice(-READ_SYNC_MAX_KEYS_PER_NIK);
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
      remoteKnownReadKeysByNik.set(cleanNik, new Set());
      return { nik: cleanNik, keys: [] };
    }
    const data = snap.data() || {};
    const keys = extractReadKeysFromDocData(data);
    remoteKnownReadKeysByNik.set(cleanNik, new Set(keys));
    return {
      nik: cleanNik,
      keys,
      updatedAt: String(data.updatedAt || data.syncedAt || ''),
    };
  } catch (err) {
    console.error('[myShift Sync] Gagal membaca status baca dari Firestore:', err?.message || err);
    return null;
  }
}

export function unsubscribeChangelogReadState() {
  readStateSubscribeSeq += 1;
  activeReadStateNik = '';
  if (typeof readStateUnsubscribe === 'function') {
    try {
      readStateUnsubscribe();
    } catch {
      // Abaikan error pembersihan listener
    }
  }
  readStateUnsubscribe = null;
}

export async function subscribeChangelogReadState(nik, onKeysUpdate, onResyncRequested = null) {
  if (typeof onResyncRequested === 'function') {
    readStateResyncCallback = onResyncRequested;
  }
  if (typeof readStateUnsubscribe === 'function') {
    try {
      readStateUnsubscribe();
    } catch {
      // Abaikan error cleanup listener lama
    }
    readStateUnsubscribe = null;
  }

  const mySeq = ++readStateSubscribeSeq;
  const cleanNik = String(nik || '').trim();
  if (!/^\d+$/.test(cleanNik) || !isFirebaseConfigured() || typeof onKeysUpdate !== 'function') {
    activeReadStateNik = '';
    return false;
  }
  activeReadStateNik = cleanNik;

  try {
    const fsInst = await getFirestoreInstance();
    if (!fsInst || mySeq !== readStateSubscribeSeq || activeReadStateNik !== cleanNik) {
      return false;
    }
    const { db, firestoreMod } = fsInst;
    const { doc, onSnapshot } = firestoreMod;
    if (typeof onSnapshot !== 'function') {
      return false;
    }

    const docRef = doc(db, CHANGELOG_READ_STATES_COLLECTION, cleanNik);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (mySeq !== readStateSubscribeSeq || activeReadStateNik !== cleanNik) {
          return;
        }
        if (!snap || typeof snap.exists !== 'function' || !snap.exists()) {
          remoteKnownReadKeysByNik.set(cleanNik, new Set());
          return;
        }
        const data = snap.data() || {};
        const keys = extractReadKeysFromDocData(data);
        remoteKnownReadKeysByNik.set(cleanNik, new Set(keys));
        onKeysUpdate({
          nik: cleanNik,
          keys,
          updatedAt: String(data.updatedAt || data.syncedAt || ''),
        });
      },
      (err) => {
        console.error('[myShift Sync] Listener realtime status baca terhenti:', err?.message || err);
      }
    );

    if (mySeq !== readStateSubscribeSeq || activeReadStateNik !== cleanNik) {
      try {
        unsub();
      } catch {
        // Abaikan cleanup stale listener
      }
      return false;
    }

    readStateUnsubscribe = unsub;
    return true;
  } catch (err) {
    console.error('[myShift Sync] Gagal memasang listener status baca Firestore:', err?.message || err);
    return false;
  }
}

export async function flushPendingChangelogReadSync() {
  if (!isFirebaseConfigured()) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  if (isFlushingReadSync) {
    hasQueuedReadSyncFlush = true;
    return false;
  }

  isFlushingReadSync = true;
  let allSucceeded = true;

  try {
    do {
      hasQueuedReadSyncFlush = false;
      const queue = loadPendingReadSyncQueue();
      const entries = Object.entries(queue);
      if (entries.length === 0) {
        break;
      }

      const fsInst = await getFirestoreInstance();
      if (!fsInst) {
        allSucceeded = false;
        break;
      }

      const { db, firestoreMod } = fsInst;
      const { doc, getDoc, setDoc } = firestoreMod;
      const remaining = { ...queue };

      for (const [nik, item] of entries) {
        const localKeys = Array.isArray(item?.keys)
          ? item.keys.map((k) => String(k || '').trim()).filter(Boolean)
          : [];
        if (!/^\d+$/.test(nik) || localKeys.length === 0) {
          delete remaining[nik];
          continue;
        }

        const docRef = doc(db, CHANGELOG_READ_STATES_COLLECTION, nik);
        try {
          if (!remoteKnownReadKeysByNik.has(nik) && typeof getDoc === 'function') {
            try {
              const existingSnap = await getDoc(docRef);
              if (existingSnap && typeof existingSnap.exists === 'function' && existingSnap.exists()) {
                remoteKnownReadKeysByNik.set(nik, new Set(extractReadKeysFromDocData(existingSnap.data() || {})));
              } else {
                remoteKnownReadKeysByNik.set(nik, new Set());
              }
            } catch (readErr) {
              console.warn('[myShift Sync] Gagal membaca state remote sebelum flush:', readErr?.message || readErr);
            }
          }

          const remoteSet = remoteKnownReadKeysByNik.get(nik) || new Set();
          const mergedSet = new Set(remoteSet);
          for (const k of localKeys) {
            mergedSet.add(k);
          }
          const mergedBounded = Array.from(mergedSet).slice(-READ_SYNC_MAX_KEYS_PER_NIK);
          const nowIso = new Date().toISOString();
          const syncVersion = String(item?.version || item?.appVersion || latestAppVersion || 'v1.2.5');

          await setDoc(
            docRef,
            {
              nik,
              keys: mergedBounded,
              readKeys: mergedBounded,
              readDedupKeys: mergedBounded,
              updatedAt: nowIso,
              syncedAt: nowIso,
              version: syncVersion,
            },
            { merge: true }
          );

          remoteKnownReadKeysByNik.set(nik, new Set(mergedBounded));
          delete remaining[nik];
        } catch (err) {
          allSucceeded = false;
          console.error('[myShift Sync] Gagal menulis changelog_read_states ke Firestore:', err?.message || err, err);
        }
      }

      savePendingReadSyncQueue(remaining);
      if (Object.keys(remaining).length > 0) {
        allSucceeded = false;
      }
    } while (hasQueuedReadSyncFlush);

    return allSucceeded;
  } finally {
    isFlushingReadSync = false;
  }
}

export function queueSyncChangelogReadState(
  nik,
  readChangeKeysMap,
  appVersion = 'v1.2.5',
  options = {}
) {
  const cleanNik = String(nik || '').trim();
  if (!/^\d+$/.test(cleanNik) || !readChangeKeysMap || typeof readChangeKeysMap !== 'object') {
    return Promise.resolve(false);
  }
  const prefix = `${cleanNik}|`;
  const nikKeys = Object.entries(readChangeKeysMap)
    .filter(([k, v]) => Boolean(v) && (k.startsWith(prefix) || !k.includes('|')))
    .map(([k]) => k.trim())
    .filter(Boolean);

  if (nikKeys.length === 0) return Promise.resolve(true);

  const queue = loadPendingReadSyncQueue();
  const existingKeys = Array.isArray(queue[cleanNik]?.keys) ? queue[cleanNik].keys : [];
  const mergedSet = new Set([...existingKeys, ...nikKeys]);
  queue[cleanNik] = {
    keys: Array.from(mergedSet).slice(-READ_SYNC_MAX_KEYS_PER_NIK),
    version: String(appVersion || latestAppVersion || 'v1.2.5'),
    queuedAt: Date.now(),
  };
  savePendingReadSyncQueue(queue);

  if (options && options.immediate === true) {
    if (readSyncDebounceTimer !== null) {
      clearTimeout(readSyncDebounceTimer);
      readSyncDebounceTimer = null;
    }
    return flushPendingChangelogReadSync().catch((err) => {
      console.error('[myShift Sync] Flush status baca langsung gagal:', err?.message || err);
      return false;
    });
  }

  if (readSyncDebounceTimer !== null) {
    clearTimeout(readSyncDebounceTimer);
  }
  readSyncDebounceTimer = setTimeout(() => {
    readSyncDebounceTimer = null;
    flushPendingChangelogReadSync().catch((err) => {
      console.error('[myShift Sync] Flush debounce status baca gagal:', err?.message || err);
    });
  }, READ_SYNC_DEBOUNCE_MS);

  return Promise.resolve(true);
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

export function postActiveNikToServiceWorker(nik = '') {
  if (isNativeCapacitorAndroid()) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const payload = {
    type: 'MYSHIFT_SET_ACTIVE_NIK',
    nik: String(nik || '').trim(),
  };
  try {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage(payload);
    }
    if (typeof navigator.serviceWorker.getRegistration === 'function') {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg && reg.active) {
            reg.active.postMessage(payload);
          }
        })
        .catch(() => null);
    }
  } catch {
    // Abaikan jika SW belum siap
  }
}

export async function clearWebScheduleNotifications({ nik = '', dateKey = '' } = {}) {
  if (isNativeCapacitorAndroid()) return false;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  const payload = {
    type: 'MYSHIFT_CLEAR_SCHEDULE_NOTIFICATIONS',
    nik: String(nik || '').trim(),
    dateKey: String(dateKey || '').trim(),
  };
  let triggered = false;
  try {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage(payload);
      triggered = true;
    }
    if (typeof navigator.serviceWorker.getRegistration === 'function') {
      const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
      if (reg?.active) {
        reg.active.postMessage(payload);
        triggered = true;
      }
      if (reg && typeof reg.getNotifications === 'function') {
        const list = await reg.getNotifications().catch(() => []);
        for (const notif of list) {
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
            if (isScheduleNotif) {
              notif.close();
              triggered = true;
            }
          } catch {
            // Abaikan error per notifikasi
          }
        }
      }
    }
  } catch {
    return triggered;
  }
  return triggered;
}

function isLegacyDevDocEntry(docId, data = {}) {
  const idStr = String(docId || '').trim();
  const devField = String(data?.deviceKey || '').trim();
  if (/^\d+_(?:dev|ephemeral)(?:[_-].*)?$/i.test(idStr)) {
    return true;
  }
  if (/^(?:dev|ephemeral)(?:[_-].*)?$/i.test(devField)) {
    return true;
  }
  return false;
}

async function discoverLegacyDevTargetsToCleanup(db, firestoreMod, nikCandidates = []) {
  const found = [];
  const { collection, query, where, getDocs } = firestoreMod || {};
  if (typeof collection !== 'function' || typeof query !== 'function' || typeof where !== 'function' || typeof getDocs !== 'function') {
    return found;
  }
  const cleanNiks = Array.from(
    new Set(
      (Array.isArray(nikCandidates) ? nikCandidates : [])
        .map((n) => String(n || '').trim())
        .filter((n) => /^\d+$/.test(n))
    )
  ).slice(0, 10);

  if (cleanNiks.length === 0) return found;

  try {
    const q = query(collection(db, FCM_TARGETS_COLLECTION), where('nik', 'in', cleanNiks));
    const snap = await getDocs(q);
    if (snap && typeof snap.forEach === 'function') {
      snap.forEach((docSnap) => {
        const docId = String(docSnap?.id || '').trim();
        const data = typeof docSnap.data === 'function' ? docSnap.data() || {} : {};
        if (!isLegacyDevDocEntry(docId, data)) return;
        const firstSep = docId.indexOf('_');
        const nikPart = firstSep > 0 ? docId.slice(0, firstSep) : String(data.nik || '').trim();
        const devPart =
          firstSep > 0 ? docId.slice(firstSep + 1) : String(data.deviceKey || '').trim();
        if (/^\d+$/.test(nikPart) && devPart) {
          found.push({
            docId,
            nik: nikPart,
            deviceKey: devPart,
            alreadyDisabled: data.enabled === false && !String(data.token || '').trim(),
          });
        }
      });
    }
  } catch (err) {
    console.warn('[myShift FCM] Pembersihan legacy dev_* dilewati:', err?.message || err);
  }
  return found;
}

async function cleanupLegacyDevTargetDocs(db, firestoreMod, legacyDocs = [], excludeDocId = '', buildDisablePayload) {
  if (!Array.isArray(legacyDocs) || legacyDocs.length === 0) return;
  const { doc, deleteDoc, setDoc } = firestoreMod || {};
  if (typeof doc !== 'function') return;

  for (const leg of legacyDocs) {
    if (!leg?.docId || leg.docId === excludeDocId) continue;
    const ref = doc(db, FCM_TARGETS_COLLECTION, leg.docId);
    if (typeof deleteDoc === 'function') {
      try {
        await deleteDoc(ref);
        continue;
      } catch {
        // Jika delete tidak diizinkan aturan Firestore, fallback ke nonaktifkan + kosongkan token
      }
    }
    if (!leg.alreadyDisabled && typeof setDoc === 'function') {
      try {
        await setDoc(ref, buildDisablePayload(leg.nik, leg.deviceKey), { merge: true });
      } catch (err) {
        console.warn('[myShift FCM] Gagal menonaktifkan target legacy dev_*:', leg.docId, err?.message || err);
      }
    }
  }
}

async function disableTargetDocsSafely(db, firestoreMod, disableTargets, buildDisablePayload) {
  const { doc, setDoc } = firestoreMod || {};
  const failedPairs = [];
  if (typeof doc !== 'function' || typeof setDoc !== 'function') return failedPairs;

  for (const [docId, entry] of disableTargets.entries()) {
    try {
      await setDoc(
        doc(db, FCM_TARGETS_COLLECTION, docId),
        buildDisablePayload(entry.nik, entry.deviceKey),
        { merge: true }
      );
    } catch (err) {
      console.warn('[myShift FCM] Gagal menonaktifkan target lama:', docId, err?.message || err);
      failedPairs.push({ nik: entry.nik, deviceKey: entry.deviceKey });
    }
  }
  return failedPairs;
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
    const deviceId = getOrCreateDeviceKey();
    const migratedOldDeviceId = readLegacyMigratedDeviceKey();
    const shouldBind =
      record.desiredEnabled &&
      Boolean(record.desiredNik) &&
      support.permission === 'granted' &&
      (isNative || latestStandaloneFlag);

    const pendingNiks = normalizePendingDisableNiks(record.pendingDisableNiks);
    const pendingPairs = normalizePendingDisablePairs(record.pendingDisablePairs);
    const hasPendingDisables =
      pendingNiks.length > 0 || pendingPairs.length > 0 || Boolean(migratedOldDeviceId);

    if (!shouldBind && !record.syncedNik && !hasPendingDisables) {
      return { status: 'idle' };
    }

    const fsInst = await getFirestoreInstance();
    if (!fsInst) {
      scheduleBackgroundRetry();
      return { status: 'unavailable', reason: 'firestore-unavailable' };
    }

    const { db, firestoreMod } = fsInst;
    const { doc, setDoc } = firestoreMod;
    const platformLabel = detectPlatformLabel(latestStandaloneFlag);
    const now = new Date();

    const buildDisablePayload = (nikVal, devKey) =>
      buildFcmTargetPayload({
        nik: nikVal,
        deviceKey: devKey,
        token: '',
        enabled: false,
        platform: platformLabel,
        appVersion: latestAppVersion,
        now,
      });

    const candidateNiksForDevCleanup = [
      record.desiredNik,
      record.syncedNik,
      ...pendingNiks,
      ...pendingPairs.map((p) => p.nik),
    ];

    if (!shouldBind) {
      const disableTargets = new Map();
      const registerDisable = (nikVal, devKey) => {
        const docId = buildFcmTargetDocId(nikVal, devKey);
        if (docId) disableTargets.set(docId, { nik: String(nikVal).trim(), deviceKey: String(devKey).trim() });
      };

      if (record.syncedNik) registerDisable(record.syncedNik, deviceId);
      if (record.desiredNik && !record.desiredEnabled) {
        registerDisable(record.desiredNik, deviceId);
      }
      for (const oldNik of pendingNiks) {
        registerDisable(oldNik, deviceId);
      }
      for (const pair of pendingPairs) {
        registerDisable(pair.nik, pair.deviceKey);
      }
      if (migratedOldDeviceId && migratedOldDeviceId !== deviceId) {
        if (record.syncedNik) registerDisable(record.syncedNik, migratedOldDeviceId);
        if (record.desiredNik) registerDisable(record.desiredNik, migratedOldDeviceId);
      }

      const failedPairs = await disableTargetDocsSafely(db, firestoreMod, disableTargets, buildDisablePayload);
      const legacyDevDocs = await discoverLegacyDevTargetsToCleanup(db, firestoreMod, candidateNiksForDevCleanup);
      await cleanupLegacyDevTargetDocs(db, firestoreMod, legacyDevDocs, '', buildDisablePayload);

      clearLegacyMigratedDeviceKey();
      saveFcmSyncRecord({
        ...record,
        deviceId,
        syncedNik: '',
        syncedToken: '',
        syncedAppVersion: '',
        pendingDisableNiks: [],
        pendingDisablePairs: failedPairs,
        retryCount: failedPairs.length > 0 ? Math.min(10, (record.retryCount || 0) + 1) : 0,
        lastAttemptAt: Date.now(),
      });
      if (failedPairs.length > 0) {
        scheduleBackgroundRetry();
      }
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

    const disableTargets = new Map();
    const queueDisableIfDifferent = (nikVal, devKey) => {
      const cleanNik = String(nikVal || '').trim();
      const cleanDev = String(devKey || '').trim();
      if (!cleanNik || !cleanDev) return;
      if (cleanNik === record.desiredNik && cleanDev === deviceId) return;
      const docId = buildFcmTargetDocId(cleanNik, cleanDev);
      if (docId) {
        disableTargets.set(docId, { nik: cleanNik, deviceKey: cleanDev });
      }
    };

    if (record.syncedNik && record.syncedNik !== record.desiredNik) {
      queueDisableIfDifferent(record.syncedNik, deviceId);
    }
    for (const oldNik of pendingNiks) {
      queueDisableIfDifferent(oldNik, deviceId);
    }
    for (const pair of pendingPairs) {
      queueDisableIfDifferent(pair.nik, pair.deviceKey);
    }
    if (migratedOldDeviceId && migratedOldDeviceId !== deviceId) {
      if (record.syncedNik) queueDisableIfDifferent(record.syncedNik, migratedOldDeviceId);
      if (record.desiredNik) queueDisableIfDifferent(record.desiredNik, migratedOldDeviceId);
    }

    // Ditulis ulang sekali sehari sebagai tanda aktif; halaman admin membacanya dari updatedAt
    const today = startOfDayWib(now);
    const todayKey = today.toISOString();
    const targetUpToDate =
      record.syncedDay === todayKey &&
      record.syncedNik === record.desiredNik &&
      record.syncedToken === token &&
      record.syncedAppVersion === latestAppVersion;

    if (!targetUpToDate) {
      const targetPayload = buildFcmTargetPayload({
        nik: record.desiredNik,
        deviceKey: deviceId,
        token,
        enabled: true,
        platform: platformLabel,
        appVersion: latestAppVersion,
        now: today,
      });
      await setDoc(doc(db, FCM_TARGETS_COLLECTION, targetDocId), targetPayload, { merge: true });
    }

    // Pembersihan target lama & entri Dev/ephemeral dijalankan terpisah agar rule Firestore tidak menggagalkan target aktif
    const failedPairs =
      disableTargets.size > 0
        ? await disableTargetDocsSafely(db, firestoreMod, disableTargets, buildDisablePayload)
        : [];
    const legacyDevDocs = await discoverLegacyDevTargetsToCleanup(db, firestoreMod, candidateNiksForDevCleanup);
    await cleanupLegacyDevTargetDocs(db, firestoreMod, legacyDevDocs, targetDocId, buildDisablePayload);

    clearLegacyMigratedDeviceKey();
    saveFcmSyncRecord({
      ...record,
      deviceId,
      syncedNik: record.desiredNik,
      syncedToken: token,
      syncedAppVersion: latestAppVersion,
      syncedDay: todayKey,
      pendingDisableNiks: [],
      pendingDisablePairs: failedPairs,
      retryCount: failedPairs.length > 0 ? Math.min(10, (record.retryCount || 0) + 1) : 0,
      lastAttemptAt: Date.now(),
    });
    if (failedPairs.length > 0) {
      scheduleBackgroundRetry();
    }

    return {
      status: targetUpToDate && disableTargets.size === 0 ? 'up-to-date' : 'bound',
      nik: record.desiredNik,
      docId: targetDocId,
    };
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
  previousNik = '',
  appVersion = 'v1.2.5',
  isStandalone = false,
} = {}) {
  latestAppVersion = String(appVersion || 'v1.2.5');
  latestStandaloneFlag = Boolean(isStandalone || isNativeCapacitorAndroid());

  const cleanNik = String(nik || '').trim();
  const cleanPrevArg = String(previousNik || '').trim();
  postActiveNikToServiceWorker(cleanNik);

  const prev = loadFcmSyncRecord();
  const deviceId = getOrCreateDeviceKey();
  const desiredEnabled = Boolean(enabled && cleanNik && latestStandaloneFlag);

  const disableSet = new Set(normalizePendingDisableNiks(prev.pendingDisableNiks));
  for (const candidate of [prev.syncedNik, prev.desiredNik, cleanPrevArg]) {
    const oldVal = String(candidate || '').trim();
    if (/^\d+$/.test(oldVal) && (!desiredEnabled || oldVal !== cleanNik)) {
      disableSet.add(oldVal);
    }
  }
  if (desiredEnabled && cleanNik) {
    disableSet.delete(cleanNik);
  }

  const next = {
    ...prev,
    deviceId,
    desiredEnabled,
    desiredNik: cleanNik,
    pendingDisableNiks: Array.from(disableSet),
    pendingDisablePairs: normalizePendingDisablePairs(prev.pendingDisablePairs),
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
  onReadStateResync = null,
  appVersion = 'v1.2.5',
  isStandalone = false,
} = {}) {
  foregroundHandler = typeof onForegroundMessage === 'function' ? onForegroundMessage : null;
  notificationActionHandler =
    typeof onNotificationAction === 'function' ? onNotificationAction : null;
  if (typeof onReadStateResync === 'function') {
    readStateResyncCallback = onReadStateResync;
  }
  latestAppVersion = String(appVersion || 'v1.2.5');
  latestStandaloneFlag = Boolean(isStandalone || isNativeCapacitorAndroid());

  if (!lifecycleListenersBound && typeof window !== 'undefined') {
    lifecycleListenersBound = true;
    const handleResumeSync = () => {
      flushPendingChangelogReadSync().catch(() => {});
      const now = Date.now();
      if (now - lastResumeSyncAt < RESUME_SYNC_COOLDOWN_MS) {
        return;
      }
      lastResumeSyncAt = now;
      reconcileFcmTarget().catch(() => {});
      if (typeof readStateResyncCallback === 'function') {
        readStateResyncCallback();
      }
    };
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('online', handleResumeSync);
      window.addEventListener('focus', handleResumeSync);
    }
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          handleResumeSync();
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
