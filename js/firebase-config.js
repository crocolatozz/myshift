/**
 * myShift — Centralized Firebase Web & Push Configuration (v0.7.10)
 * Konfigurasi terpusat Firebase Web, Firestore (urea1b-project-database),
 * dan Web Push VAPID agar aman dipakai di browser, PWA, maupun WebView Android.
 */

export const FIREBASE_SDK_VERSION = '10.14.1';
export const FCM_TARGETS_COLLECTION = 'fcm_targets';
export const CHANGELOG_READ_STATES_COLLECTION = 'changelog_read_states';
export const ANDROID_PACKAGE_NAME = 'com.urea1b.myshift';

export const FIREBASE_CONFIG = Object.freeze({
  apiKey: 'AIzaSyDtjaf21KYBUIqjhQUa9g0JLKrAhn65PzE',
  authDomain: 'urea1b-project-database.firebaseapp.com',
  projectId: 'urea1b-project-database',
  messagingSenderId: '81558545497',
  appId: '1:81558545497:web:87a87c0c337f3e2812bd48',
  vapidKey:
    'BAW7rJpMt2S7BeM3M8MTX-z_MwDGNEUJSIgVXf8Lbl-fD2rCiybQWc9Ds4rgg62DfVdZhdgYWAJQnSnPCr8TuGY',
  firestoreDatabaseId: '(default)',
});

const REQUIRED_FIREBASE_KEYS = [
  'apiKey',
  'authDomain',
  'projectId',
  'messagingSenderId',
  'appId',
  'vapidKey',
];

function isPlaceholderValue(value) {
  const clean = String(value || '').trim();
  if (!clean) return true;
  const upper = clean.toUpperCase();
  return (
    upper.startsWith('YOUR_') ||
    upper.startsWith('ISI_') ||
    upper.includes('REPLACE_ME') ||
    upper === 'TODO'
  );
}

export function isFirebaseConfigured(config = FIREBASE_CONFIG) {
  if (!config || typeof config !== 'object') return false;
  return REQUIRED_FIREBASE_KEYS.every((key) => !isPlaceholderValue(config[key]));
}

export function getFirebaseClientOptions(config = FIREBASE_CONFIG) {
  const src = config && typeof config === 'object' ? config : FIREBASE_CONFIG;
  return {
    apiKey: String(src.apiKey || '').trim(),
    authDomain: String(src.authDomain || '').trim(),
    projectId: String(src.projectId || '').trim(),
    messagingSenderId: String(src.messagingSenderId || '').trim(),
    appId: String(src.appId || '').trim(),
  };
}
