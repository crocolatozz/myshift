/**
 * myShift — Schedule Shift Urea 1B
 * Main Application Controller (Pure Vanilla ES Module, v1.2.5)
 */

import {
  JOINT_LEAVE_FOOTNOTE,
  APP_VERSION,
  GAS_ENDPOINT_URL,
  MAX_PICKER_YEAR,
  MIN_MONTH,
  MIN_YEAR,
  MONTH_UPPER_FULL_ID,
  MONTH_UPPER_SHORT_ID,
  SHIFT_GROUPS,
  TENTATIVE_HOLIDAY_FOOTNOTE,
  SHIFT_META,
  formatDateFull,
  WEEKDAYS_SHORT_ID,
  MONTH_NAMES_ID,
  WEEKDAYS_ID,
  getRunningShift,
  buildChangelogEntryDedupKey,
  detectPersonScheduleChanges,
  formatCleanShiftDescription,
  formatDateDDMMYYYY,
  formatDateShortUpper,
  formatMonthPickerLabel,
  formatShiftChangeNotificationCopy,
  formatShiftReminderCopy,
  getActiveAssignmentForMonth,
  getChangelogForMonth,
  getDayOfWeekIndex,
  getDayScheduleDetail,
  getDefaultFormationShift,
  getDaysInMonth,
  getHolidayMapForYear,
  getMonthRoster,
  getMonthScheduleMap,
  getPersonnelByNik,
  getRealCurrentContext,
  getRealWibNow,
  getShiftCategoryClass,
  getShiftFormation,
  getTomorrowWibDateKey,
  getYearlyDayShiftCode,
  isMonthPublished,
  makeDateKey,
  makeMonthKey,
  getHolidayListWithJointLeaves,
  getJointLeaveName,
  getJointLeaveStatus,
  normalizeHubData,
  normalizePersonName,
  parseDateKey,
} from './data.js';
import {
  OVERTIME_GRADE_GROUPS,
  OVERTIME_MULTIPLIERS,
  getGradeGroupKey,
  WORKDAY_OVERTIME_LIMIT,
  getHourlyWage,
  getMonthOvertime,
  getOvertimePay,
  getPresetAllowance,
  getPresetRate,
  hasPresetRate,
  isFlatRateGrade,
} from './overtime.js';
import { getRoleIconName, iconSvg } from './icons.js';
import { getHelpGroups, renderHelpHtml } from './help.js';
import {
  clearWebScheduleNotifications,
  fetchChangelogReadStateFromFirestore,
  flushPendingChangelogReadSync,
  getOrCreateDeviceKey,
  getPendingReadKeysForNik,
  getWebPushSupportStatus,
  initFcmService,
  postActiveNikToServiceWorker,
  queueSyncChangelogReadState,
  refreshNativePushPermissionStatus,
  requestPushPermissionSafely,
  subscribeChangelogReadState,
  syncFcmTarget,
  unsubscribeChangelogReadState,
} from './fcm-service.js';
import {
  getNativeLocalNotificationPermissionStatus,
  hasH1ReminderFired,
  initLocalShiftNotificationTapHandler,
  isNativeAndroidApp,
  markH1ReminderFired,
  requestLocalNotificationPermissionIfNative,
  rescheduleLocalShiftNotifications,
  showNativeImmediateNotification,
} from './local-shift-notifier.js';
import {
  applyThemeAttributes,
  areDatesRecentlySuppressedFromTap,
  hasNotificationDedupKey,
  isDateChangesUnread,
  isUsableHubPayload,
  loadAppState,
  loadGasCache,
  loadOvertimeStore,
  makeReadKey,
  recordNotificationDedupKey,
  recordTappedNotificationDates,
  resolveEffectiveTheme,
  sanitizeGroup,
  saveAppState,
  saveGasCache,
  saveOvertimeStore,
} from './state.js';

// Nomor update web sejak rilis APK terakhir: naik 1 tiap kali tayang, 0 saat APK baru rilis.
// Terpisah dari APP_VERSION supaya cek update APK tidak terpengaruh.
const WEB_BUILD = 5;
const WEB_VERSION_LABEL = WEB_BUILD > 0 ? `${APP_VERSION} web ${WEB_BUILD}` : APP_VERSION;

const SYNC_TIMEOUT_MS = 15000;
const SYNC_COOLDOWN_MS = 5000;
const RESUME_GAS_REFRESH_MIN_MS = 60000;
const WIDGET_REFRESH_DEBOUNCE_MS = 320;
const WIDGET_REFRESH_MIN_INTERVAL_MS = 850;
const GITHUB_RELEASES_LATEST_API_URL =
  'https://api.github.com/repos/crocolatozz/myshift/releases/latest';
const GITHUB_RELEASES_PAGE_URL =
  'https://github.com/crocolatozz/myshift/releases';
const GITHUB_LATEST_APK_URL =
  'https://github.com/crocolatozz/myshift/releases/latest/download/myShift.apk';
const PWA_SPLASH_VARIANTS = [
  { width: 1170, height: 2532, suffix: '1170x2532' },
  { width: 1179, height: 2556, suffix: '1179x2556' },
  { width: 1284, height: 2778, suffix: '1284x2778' },
  { width: 1290, height: 2796, suffix: '1290x2796' },
];

let hubData = loadGasCache();
let state = loadAppState(hubData);
ensureLockedPersonnel();
let lastRealMonthKey = getRealCurrentContext().currentRealYearMonth;
let isSyncing = false;
let isPtrSyncing = false;
let isUsingCacheFallback = hubData.sourceMode !== 'live';
let lastSyncCompletedAt = 0;
let lastResumeSyncAttemptAt = 0;
let activeModal = null; // { type: 'monthPicker' | 'wage' | 'rosterFull' | 'yearFull' | 'dayDetail' | 'overtimeDetail' | 'excessDetail' | 'formation' | 'switchPerson' | 'confirm' | 'apkUpdate', payload?: any, nik?: pemilik detail yang dibuka dari Shift Bulanan, shift?: shift di Formasi Shift, canPickDate?: Formasi Shift dari Shift Bulanan }
let setupStep = 1; // 1 | 2 | 3 | 4
let onboardingSearch = '';
let onboardingSelectedNik = state.setupCompleted
  ? state.lockedNik || hubData.personnel[0]?.nik || ''
  : '';
let modalSearchQuery = '';
let monthPickerYear = state.viewYear;
let toastTimer = null;
let splashDismissed = false;
let lastHandledPushStamp = { sig: '', at: 0 };
let lastHandledNotifTap = { sig: '', at: 0 };
let pendingNotificationTarget = null;
let pendingToastTarget = null;
let activeSyncPromise = null;
let cachedNativePermissionStatus = 'default';
let androidDiagnostics = null;
let nativeApkInfo = null;
let isCheckingApkUpdate = false;
let apkCheckDotTimer = null;
let apkCheckDotCount = 1;
let apkUpdateInfo = null;
// Di sessionStorage supaya "Nanti" tetap berlaku saat layar dimuat ulang untuk versi web baru
const APK_DISMISS_KEY = 'myshift_apk_dismissed';
let apkUpdateDismissedVersionCode = readSessionValue(APK_DISMISS_KEY);

// Tombol menu baru dan tab tempatnya. Diberi titik hijau sampai dibuka pertama kali; titik di tab
// hilang setelah tabnya dibuka. Tambahkan di sini setiap ada menu baru, hapus yang sudah lama.
const NEW_FEATURES = { overtime: 'monthly', help: 'settings', formation: 'people', rosterFull: 'people', yearFull: 'yearly' };
const SEEN_FEATURES_KEY = 'myshift_seen_features';
const seenFeatures = new Set(readSeenFeatures());

function readSeenFeatures() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SEEN_FEATURES_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function markSeen(...keys) {
  const added = keys.filter((key) => !seenFeatures.has(key));
  if (!added.length) return;
  added.forEach((key) => seenFeatures.add(key));
  try {
    window.localStorage.setItem(SEEN_FEATURES_KEY, JSON.stringify([...seenFeatures]));
  } catch {
    // Abaikan jika storage penuh
  }
}

function markFeatureSeen(id) {
  markSeen(id);
  document.querySelectorAll(`[data-new="${id}"]`).forEach((dot) => dot.remove());
}

function renderNewDot(id) {
  return id in NEW_FEATURES && !seenFeatures.has(id) ? `<span class="new-dot" data-new="${id}" aria-hidden="true"></span>` : '';
}

const getTabFeatures = (tab) => Object.keys(NEW_FEATURES).filter((id) => NEW_FEATURES[id] === tab);
const hasNewInTab = (tab) => getTabFeatures(tab).some((id) => !seenFeatures.has(id) && !seenFeatures.has(`${id}@tab`));

let openHelpId = '';
let helpQuery = null; // null = kolom pencarian tertutup
function readSessionValue(key) {
  try {
    return window.sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}
let apkUpdateDownloadState = { status: 'idle', percent: 0, error: '' };
let lastApkCheckAt = 0;
let nativePluginListenersBound = false;
let isModalBackgroundSyncing = false;
let isLegendOpen = false; // Keterangan Kode Shift selalu tertutup saat app dibuka
let notifTapSyncSeq = 0;
let readStateSyncSeq = 0;
let widgetRefreshDebounceTimer = null;
let lastWidgetRefreshSentAt = 0;
let pwaSleepSplashEl = null;
let pwaSleepSplashGuardTimer = null;
let pwaSleepWakePointerBound = false;

const appEl = document.getElementById('app');
const bottomNavRootEl = document.getElementById('bottom-nav-root');
const modalRootEl = document.getElementById('modal-root');
const toastRootEl = document.getElementById('toast-root');

/* ==========================================================================
   PWA Standalone Detection & Platform Helpers
   ========================================================================== */

function isStandalonePwa() {
  try {
    if (isNativeAndroidApp()) return true;
    const mqlStandalone =
      window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    const navStandalone = window.navigator && window.navigator.standalone === true;
    return Boolean(mqlStandalone || navStandalone);
  } catch {
    return false;
  }
}

/* ==========================================================================
   Helpers & Security Escaping
   ========================================================================== */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRealTodayKey() {
  return getRealWibNow().dateKey;
}

// 'ANDI CONTOH' menjadi 'Andi Contoh'; profil tanpa nama ('NIK 123') dibiarkan
function formatPersonName(name) {
  const text = String(name || '');
  if (/^NIK \d/.test(text)) return text;
  return text.toLowerCase().replace(/(^|[^\p{L}])\p{L}/gu, (part) => part.toUpperCase());
}

function renderShiftPill(badge, category, extraClass = '') {
  if (!badge) {
    return `<span class="shift-pill shift-cat-NONE ${extraClass}">—</span>`;
  }
  const catCls = getShiftCategoryClass(category || badge);
  const isLong = badge.length > 4 && !extraClass.includes('is-compact') ? 'is-long' : '';
  return `<span class="shift-pill ${catCls} ${extraClass} ${isLong}">${escapeHtml(badge)}</span>`;
}

const VIEW_ONLY_STATE_KEYS = new Set(['activeTab', 'viewYear', 'viewMonth', 'yearlyViewYear']);

function updateState(patch, shouldRender = true) {
  const leavingSettings =
    (patch &&
      Object.prototype.hasOwnProperty.call(patch, 'activeTab') &&
      patch.activeTab !== 'settings') ||
    (patch && patch.setupCompleted === false);
  if (leavingSettings && isCheckingApkUpdate) {
    stopApkUpdateCheckUi(false);
  }
  state = { ...state, ...patch };
  if (patch && Object.prototype.hasOwnProperty.call(patch, 'lockedNik')) {
    ensureLockedPersonnel();
  }
  // Tab dan bulan yang dibuka tidak dipulihkan saat app dibuka lagi, jadi tidak perlu ditulis ke HP
  if (!patch || Object.keys(patch).some((key) => !VIEW_ONLY_STATE_KEYS.has(key))) {
    saveAppState(state);
  }
  applyThemeAttributes(state);
  if (!isNativeAndroidApp()) {
    preloadPwaSleepSplash();
  }
  const hasThemePatch = Boolean(patch && Object.prototype.hasOwnProperty.call(patch, 'themeMode'));
  const hasGoldPatch = Boolean(patch && Object.prototype.hasOwnProperty.call(patch, 'goldShiftEnabled'));
  if (hasThemePatch) {
    syncNativeThemeModeToWidget(state.themeMode);
  }
  if (hasGoldPatch) {
    syncNativeGoldShiftEnabledToWidget(state.goldShiftEnabled);
  }
  if (
    patch &&
    (hasGoldPatch ||
      Object.prototype.hasOwnProperty.call(patch, 'lockedNik') ||
      Object.prototype.hasOwnProperty.call(patch, 'setupCompleted') ||
      Object.prototype.hasOwnProperty.call(patch, 'readChangeKeys') ||
      Object.prototype.hasOwnProperty.call(patch, 'readEditsByDate'))
  ) {
    syncNativeWidgetSnapshot();
    scheduleNativeWidgetRefresh(hasGoldPatch ? 'gold-toggle' : 'state-update', {
      immediate: hasGoldPatch,
    });
  }
  if (shouldRender) render();
}

// Jaga profil terkunci tetap ada walau NIK-nya hilang dari Hub: tampil kosong dengan
// peringatan, bukan jadwal orang lain atau kembali ke setup.
function ensureLockedPersonnel() {
  const nik = state.lockedNik;
  hubData.personnel = hubData.personnel.filter((p) => !p.missingFromHub);
  if (!nik) return;
  const found = hubData.personnel.find((p) => p.nik === nik);
  if (found) {
    const prev = state.lockedProfile;
    if (!prev || prev.nik !== nik || prev.nama !== found.nama || prev.grup !== found.grup) {
      state = { ...state, lockedProfile: { nik, nama: found.nama, grup: found.grup } };
      saveAppState(state);
    }
    return;
  }
  const known = state.lockedProfile?.nik === nik ? state.lockedProfile : null;
  hubData.personnel.push({
    nik,
    nama: known?.nama || `NIK ${nik}`,
    normName: known?.nama ? normalizePersonName(known.nama) : '',
    grup: known?.grup || '',
    roleCode: '',
    roleLabel: '',
    missingFromHub: true,
  });
}

// App yang dibiarkan terbuka melewati pergantian bulan ikut pindah ke bulan berjalan,
// kecuali pengguna memang sedang melihat bulan lain.
function followRealMonthChange() {
  const { realYear, realMonthIndex, currentRealYearMonth } = getRealCurrentContext();
  if (currentRealYearMonth === lastRealMonthKey) return;
  const wasOnRealMonth = makeMonthKey(state.viewYear, state.viewMonth) === lastRealMonthKey;
  lastRealMonthKey = currentRealYearMonth;
  if (wasOnRealMonth && !activeModal) {
    updateState({ viewYear: realYear, viewMonth: realMonthIndex });
  }
}

function getHubDataSignature(data) {
  return JSON.stringify({
    roles: data?.roles || [],
    schedules: data?.schedules || [],
    logs: data?.logs || [],
    holidays: data?.holidays || [],
  });
}

function hasUnreadChangesInMonth(person, year, monthIndex) {
  if (!person || !isMonthPublished(year, monthIndex, hubData)) return false;
  const allEdits = getChangelogForMonth(person, year, monthIndex, hubData);
  const editsByDate = {};
  for (const e of allEdits) {
    if (!editsByDate[e.dateKey]) editsByDate[e.dateKey] = [];
    editsByDate[e.dateKey].push(e);
  }
  return Object.entries(editsByDate).some(([dateKey, edits]) =>
    isDateChangesUnread(state, person.nik, dateKey, edits)
  );
}

function hasAnyUnreadScheduleChanges(person) {
  if (!person || !hubData) return true;
  for (const period of hubData.publishedPeriods || []) {
    if (!/^\d{4}-\d{2}$/.test(period)) continue;
    const [yStr, mStr] = period.split('-');
    const year = Number(yStr);
    const monthIndex = Number(mStr) - 1;
    if (!Number.isFinite(year) || !Number.isFinite(monthIndex) || monthIndex < 0 || monthIndex > 11) {
      continue;
    }
    if (hasUnreadChangesInMonth(person, year, monthIndex)) {
      return true;
    }
  }
  return false;
}

function clearScheduleNotificationsIfAllRead(person, { allowBaseline = false, dateKey = '' } = {}) {
  try {
    if (!state.setupCompleted || !state.lockedNik || !person) return;
    if (String(person.nik || '').trim() !== String(state.lockedNik || '').trim()) return;
    // Pembersihan otomatis hanya boleh memakai data hasil sync; data tersimpan belum tentu
    // memuat perubahan yang notifnya baru saja masuk.
    if (!allowBaseline && (hubData?.sourceMode !== 'live' || isUsingCacheFallback)) return;
    if (hasAnyUnreadScheduleChanges(person)) return;

    if (isNativeAndroidApp()) {
      const nativePlugin = getMyShiftNativePlugin();
      if (nativePlugin && typeof nativePlugin.clearScheduleNotifications === 'function') {
        nativePlugin.clearScheduleNotifications().catch(() => {});
      }
      return;
    }

    clearWebScheduleNotifications({ nik: person.nik, dateKey }).catch(() => {});
  } catch {
    // Abaikan error pembersihan notifikasi latar belakang
  }
}

function mergeRemoteReadKeys(targetNik, remoteKeys) {
  const cleanNik = String(targetNik || '').trim();
  if (!cleanNik || !state.setupCompleted || cleanNik !== String(state.lockedNik || '').trim()) {
    return false;
  }
  if (!Array.isArray(remoteKeys) || remoteKeys.length === 0) return false;

  const currentMap =
    state.readChangeKeys && typeof state.readChangeKeys === 'object'
      ? state.readChangeKeys
      : {};
  const nikPrefix = `${cleanNik}|`;
  let added = false;
  const merged = { ...currentMap };
  for (const rawKey of remoteKeys) {
    const k = String(rawKey || '').trim();
    if (!k) continue;
    if (k.includes('|') && !k.startsWith(nikPrefix)) continue;
    if (!merged[k]) {
      merged[k] = true;
      added = true;
    }
  }
  if (added) {
    updateState({ readChangeKeys: merged }, true);
    const person = getPersonnelByNik(cleanNik, hubData);
    clearScheduleNotificationsIfAllRead(person);
  }
  return added;
}

function hydrateReadStateFromFirestore(nik) {
  const cleanNik = String(nik || '').trim();
  if (!cleanNik || !state.setupCompleted || cleanNik !== String(state.lockedNik || '').trim()) {
    return Promise.resolve(false);
  }
  const mySeq = ++readStateSyncSeq;
  return fetchChangelogReadStateFromFirestore(cleanNik)
    .then((res) => {
      if (mySeq !== readStateSyncSeq) return false;
      if (!state.setupCompleted || cleanNik !== String(state.lockedNik || '').trim()) return false;
      const remoteKeys = Array.isArray(res) ? res : res?.keys;
      const pendingLocalKeys = getPendingReadKeysForNik(cleanNik);
      const unionKeys = [
        ...(Array.isArray(remoteKeys) ? remoteKeys : []),
        ...pendingLocalKeys,
      ];
      const mergedAdded = mergeRemoteReadKeys(cleanNik, unionKeys);

      // Pastikan key lokal yang belum tersinkron ke Firestore ikut terkirim ulang
      const remoteSet = new Set(Array.isArray(remoteKeys) ? remoteKeys : []);
      const nikPrefix = `${cleanNik}|`;
      const hasUnsyncedLocalKeys = Object.entries(state.readChangeKeys || {}).some(
        ([k, v]) => Boolean(v) && (k.startsWith(nikPrefix) || !k.includes('|')) && !remoteSet.has(k)
      );
      if (hasUnsyncedLocalKeys) {
        queueSyncChangelogReadState(cleanNik, state.readChangeKeys, APP_VERSION, {
          immediate: true,
        }).catch(() => {});
      }

      const person = getPersonnelByNik(cleanNik, hubData);
      clearScheduleNotificationsIfAllRead(person);
      return mergedAdded;
    })
    .catch((err) => {
      console.error('[myShift Sync] Gagal hidrasi status baca dari Firestore:', err?.message || err);
      return false;
    });
}

async function syncReadStateWithScheduleRefresh(nik) {
  const cleanNik = String(nik || '').trim();
  if (!cleanNik || !state.setupCompleted || cleanNik !== String(state.lockedNik || '').trim()) {
    return false;
  }
  await flushPendingChangelogReadSync().catch(() => {});
  return hydrateReadStateFromFirestore(cleanNik);
}

/* ==========================================================================
   Notification API & Safe H-1 / Change Alert Helpers
   ========================================================================== */

async function refreshNativePermissionCache() {
  if (!isNativeAndroidApp()) return getWebPushSupportStatus().permission;
  const [localPerm, pushPerm] = await Promise.all([
    getNativeLocalNotificationPermissionStatus().catch(() => null),
    refreshNativePushPermissionStatus().catch(() => null),
  ]);
  const nextPerm =
    localPerm === 'granted' || pushPerm === 'granted'
      ? 'granted'
      : localPerm === 'denied' || pushPerm === 'denied'
        ? 'denied'
        : localPerm || pushPerm || 'default';
  if (nextPerm !== cachedNativePermissionStatus) {
    cachedNativePermissionStatus = nextPerm;
    render();
  }
  return cachedNativePermissionStatus;
}

function getNotificationPermissionStatus() {
  if (isNativeAndroidApp()) {
    return cachedNativePermissionStatus;
  }
  return getWebPushSupportStatus().permission;
}

function getNotificationStatusLabel(status) {
  switch (status) {
    case 'granted':
      return 'Diizinkan';
    case 'denied':
      return 'Diblokir';
    case 'default':
      return 'Belum Diizinkan';
    default:
      return 'Tidak Didukung';
  }
}

function syncPushTargetFromState(previousNik = '') {
  const shouldEnable = Boolean(
    isStandalonePwa() &&
      state.setupCompleted &&
      state.lockedNik &&
      state.notifyOnScheduleChange
  );
  syncFcmTarget({
    enabled: shouldEnable,
    nik: state.lockedNik || '',
    previousNik: String(previousNik || '').trim(),
    appVersion: APP_VERSION,
    isStandalone: isStandalonePwa(),
  }).catch(() => {});
}

function activateProfileRealtimeAndPush(activeNik, previousNik = '') {
  const cleanNik = String(activeNik || '').trim();
  if (!cleanNik) {
    unsubscribeChangelogReadState();
    postActiveNikToServiceWorker('');
    syncPushTargetFromState(previousNik);
    return;
  }
  syncPushTargetFromState(previousNik);
  subscribeChangelogReadState(
    cleanNik,
    (res) => {
      if (res && Array.isArray(res.keys)) {
        mergeRemoteReadKeys(res.nik, res.keys);
      }
    },
    () => {
      if (state.setupCompleted && state.lockedNik) {
        hydrateReadStateFromFirestore(state.lockedNik);
      }
    }
  ).catch((err) => {
    console.error('[myShift Sync] Gagal subscribe status baca:', err?.message || err);
  });
  hydrateReadStateFromFirestore(cleanNik);
  flushPendingChangelogReadSync().catch((err) => {
    console.error('[myShift Sync] Gagal flush antrean status baca:', err?.message || err);
  });
}

function syncLocalShiftReminders() {
  if (!isStandalonePwa() || !state.setupCompleted || !state.lockedNik) {
    rescheduleLocalShiftNotifications({ person: null, hubData: null, enabled: false }).catch(
      () => {}
    );
    return;
  }
  const person = getPersonnelByNik(state.lockedNik, hubData);
  rescheduleLocalShiftNotifications({
    person,
    hubData,
    enabled: Boolean(state.notifyHMinus1),
  }).catch(() => {});
}

async function requestNotificationPermissionSafely() {
  if (!isNativeAndroidApp() && (typeof window === 'undefined' || !('Notification' in window))) {
    showToast('warning', 'Perangkat atau aplikasi ini belum mendukung notifikasi.');
    return 'unsupported';
  }
  try {
    let result = 'default';
    if (isNativeAndroidApp()) {
      const localPerm = await requestLocalNotificationPermissionIfNative();
      const pushPerm = await requestPushPermissionSafely();
      result =
        localPerm === 'granted' || pushPerm === 'granted'
          ? 'granted'
          : localPerm === 'denied' || pushPerm === 'denied'
            ? 'denied'
            : localPerm || pushPerm || 'default';
      cachedNativePermissionStatus = result;
    } else {
      result = await requestPushPermissionSafely();
    }

    if (result === 'granted') {
      showToast('success', 'Izin notifikasi berhasil diaktifkan.');
      showSystemNotification(
        'myShift Aktif',
        'Info perubahan jadwal dan pengingat shift siap digunakan.'
      );
      if (state.setupCompleted) {
        syncPushTargetFromState();
        syncLocalShiftReminders();
      }
    } else if (result === 'denied') {
      showToast('warning', 'Izin notifikasi ditolak. Aktifkan melalui setelan aplikasi atau HP.');
      if (state.setupCompleted) {
        syncPushTargetFromState();
      }
    } else {
      showToast('info', 'Permintaan izin notifikasi belum disetujui.');
    }
    render();
    return result;
  } catch {
    showToast('warning', 'Izin notifikasi tidak dapat diminta saat ini.');
    render();
    return getNotificationPermissionStatus();
  }
}

function getMyShiftNativePlugin() {
  if (!isNativeAndroidApp()) return null;
  return window.Capacitor?.Plugins?.MyShiftNative || null;
}

function syncNativeThemeModeToWidget(themeMode) {
  try {
    const nativePlugin = getMyShiftNativePlugin();
    if (!nativePlugin || typeof nativePlugin.setNativeThemeMode !== 'function') return;
    const mode =
      themeMode === 'dark' || themeMode === 'light' || themeMode === 'auto' ? themeMode : 'auto';
    nativePlugin.setNativeThemeMode({ themeMode: mode }).catch(() => {});
  } catch {
    // Abaikan jika bridge widget native tidak tersedia
  }
}

function syncNativeGoldShiftEnabledToWidget(enabled) {
  try {
    const nativePlugin = getMyShiftNativePlugin();
    if (!nativePlugin || typeof nativePlugin.setNativeGoldShiftEnabled !== 'function') return;
    nativePlugin.setNativeGoldShiftEnabled({ enabled: Boolean(enabled) }).catch(() => {});
  } catch {
    // Abaikan jika bridge widget native tidak tersedia
  }
}

function syncNativeWidgetSnapshot(personOverride = null) {
  try {
    const nativePlugin = getMyShiftNativePlugin();
    if (!nativePlugin || typeof nativePlugin.syncWidgetState !== 'function') return;

    const themeMode =
      state.themeMode === 'dark' || state.themeMode === 'light' || state.themeMode === 'auto'
        ? state.themeMode
        : 'auto';

    const holidayPayload = [];
    const seenHolidayDates = new Set();
    const hubHolidays = Array.isArray(hubData?.holidays) ? hubData.holidays : [];
    for (const h of hubHolidays) {
      if (h?.dateKey && !seenHolidayDates.has(h.dateKey)) {
        seenHolidayDates.add(h.dateKey);
        holidayPayload.push({ dateKey: h.dateKey, name: h.name || '' });
      }
    }

    if (!state.setupCompleted || !state.lockedNik) {
      nativePlugin
        .syncWidgetState({
          nik: '',
          personName: '',
          groupLabel: '',
          roleLabel: '',
          themeMode,
          goldShiftEnabled: Boolean(state.goldShiftEnabled),
          lastSyncLabel: '',
          readKeys: [],
          unreadDates: [],
          holidays: holidayPayload,
          snapshots: {},
        })
        .catch(() => {});
      return;
    }

    const person = personOverride || getPersonnelByNik(state.lockedNik, hubData);
    if (!person) return;

    const nikPrefix = `${person.nik}|`;
    const readKeySet = new Set(
      Object.entries(state.readChangeKeys || {})
        .filter(([k, v]) => Boolean(v) && (!k.includes('|') || k.startsWith(nikPrefix)))
        .map(([k]) => k)
    );
    const unreadDateSet = new Set();

    const { currentRealYearMonth } = getRealCurrentContext();
    const viewPeriod = makeMonthKey(state.viewYear, state.viewMonth);
    const orderedPeriods = Array.from(hubData?.publishedPeriods || []).sort((a, b) => {
      if (a === currentRealYearMonth) return -1;
      if (b === currentRealYearMonth) return 1;
      if (a === viewPeriod) return -1;
      if (b === viewPeriod) return 1;
      return b.localeCompare(a);
    });
    const selectedPeriods = orderedPeriods.slice(0, 12);
    const lastSyncLabel =
      hubData?.lastSyncFormatted && hubData.lastSyncFormatted !== '-'
        ? String(hubData.lastSyncFormatted)
        : '';

    // Data tersimpan bisa lebih lama dari hasil sync widget sendiri, jadi jadwal
    // hanya dikirim ke widget setelah sync berhasil.
    const canSendSnapshots = hubData?.sourceMode === 'live' && !isUsingCacheFallback;
    const snapshots = {};
    for (const period of selectedPeriods) {
      if (!/^\d{4}-\d{2}$/.test(period)) continue;
      const [yStr, mStr] = period.split('-');
      const year = Number(yStr);
      const monthIndex = Number(mStr) - 1;
      if (!Number.isFinite(year) || !Number.isFinite(monthIndex) || monthIndex < 0 || monthIndex > 11) {
        continue;
      }
      const daysCount = getDaysInMonth(year, monthIndex);
      const monthMap = getMonthScheduleMap(person, year, monthIndex, hubData);
      const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);
      const days = [];
      for (let d = 1; d <= daysCount; d++) {
        const detail = monthMap[d];
        const dateKey = makeDateKey(year, monthIndex, d);
        const unread = Boolean(
          detail && isDateChangesUnread(state, person.nik, dateKey, detail.edits)
        );
        if (unread) {
          unreadDateSet.add(dateKey);
        } else if (detail && Array.isArray(detail.edits) && detail.edits.length > 0) {
          for (const edit of detail.edits) {
            const entryKey = edit?.dedupKey || buildChangelogEntryDedupKey(edit);
            if (entryKey) readKeySet.add(entryKey);
          }
        }
        days.push({
          d,
          code: detail?.code || '—',
          cat: detail?.category || 'NONE',
          unread,
          holiday: Boolean(detail?.isHoliday),
          gold: Boolean(detail?.isWidgetGold),
        });
      }
      if (!canSendSnapshots || Object.keys(monthMap).length === 0) continue;
      snapshots[period] = {
        period,
        published: true,
        group: assignment?.group || '',
        roleLabel: assignment?.roleLabel || '',
        updatedAt: lastSyncLabel,
        days,
      };
    }

    const activeAssign = getActiveAssignmentForMonth(
      person,
      state.viewYear,
      state.viewMonth,
      hubData
    );
    nativePlugin
      .syncWidgetState({
        nik: String(person.nik || ''),
        personName: String(person.nama || ''),
        groupLabel: String(activeAssign?.group || ''),
        roleLabel: String(activeAssign?.roleLabel || ''),
        themeMode,
        goldShiftEnabled: Boolean(state.goldShiftEnabled),
        lastSyncLabel,
        readKeys: Array.from(readKeySet),
        unreadDates: Array.from(unreadDateSet).sort(),
        holidays: holidayPayload,
        snapshots,
      })
      .catch(() => {});
  } catch {
    // Abaikan jika sinkronisasi snapshot widget gagal
  }
}

function scheduleNativeWidgetRefresh(reason = 'auto', { immediate = false } = {}) {
  try {
    const nativePlugin = getMyShiftNativePlugin();
    if (!nativePlugin) return;
    if (widgetRefreshDebounceTimer !== null) {
      clearTimeout(widgetRefreshDebounceTimer);
      widgetRefreshDebounceTimer = null;
    }

    const trigger = () => {
      widgetRefreshDebounceTimer = null;
      const now = Date.now();
      if (!immediate && now - lastWidgetRefreshSentAt < WIDGET_REFRESH_MIN_INTERVAL_MS) {
        return;
      }
      lastWidgetRefreshSentAt = now;
      if (typeof nativePlugin.refreshWidget === 'function') {
        nativePlugin
          .refreshWidget({ reason: String(reason || 'auto'), force: Boolean(immediate) })
          .catch(() => {});
      } else {
        syncNativeWidgetSnapshot();
      }
    };

    if (immediate) {
      trigger();
    } else {
      widgetRefreshDebounceTimer = setTimeout(trigger, WIDGET_REFRESH_DEBOUNCE_MS);
    }
  } catch {
    // Abaikan jika bridge refresh widget tidak tersedia
  }
}

let lastAppliedAndroidSafeAreaSig = '';

function isIosDevice() {
  try {
    if (typeof navigator === 'undefined') return false;
    const ua = String(navigator.userAgent || '').toLowerCase();
    return (
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1)
    );
  } catch {
    return false;
  }
}

function isSoftKeyboardLikelyOpen() {
  try {
    if (typeof document !== 'undefined') {
      const active = document.activeElement;
      if (active) {
        const tag = String(active.tagName || '').toUpperCase();
        if (tag === 'TEXTAREA' || active.isContentEditable) {
          return true;
        }
        if (tag === 'INPUT') {
          const inputType = String(active.getAttribute('type') || 'text').toLowerCase();
          if (
            inputType !== 'checkbox' &&
            inputType !== 'radio' &&
            inputType !== 'button' &&
            inputType !== 'submit' &&
            inputType !== 'reset' &&
            inputType !== 'file' &&
            inputType !== 'range'
          ) {
            return true;
          }
        }
      }
    }
    if (typeof window !== 'undefined' && window.visualViewport && window.innerHeight > 0) {
      return window.innerHeight - window.visualViewport.height > 120;
    }
  } catch {
    // Abaikan error pengecekan keyboard
  }
  return false;
}

function clearAndroidThreeButtonSafeArea() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  if (lastAppliedAndroidSafeAreaSig === 'clear') return;
  lastAppliedAndroidSafeAreaSig = 'clear';
  const root = document.documentElement;
  root.removeAttribute('data-android-nav-mode');
  root.style.setProperty('--native-nav-inset-bottom', '0px');
}

function applyNativeSystemInsets(payload) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  if (!isNativeAndroidApp() || isIosDevice()) {
    clearAndroidThreeButtonSafeArea();
    return;
  }
  if (!payload || typeof payload !== 'object') return;
  const rawMode =
    payload.navMode !== undefined && payload.navMode !== null
      ? payload.navMode
      : payload.navigationMode;
  const mode = String(rawMode || '').trim().toLowerCase();
  const imeVisible = Boolean(payload.imeVisible);
  const rawBottomVal =
    payload.bottomInsetPx !== undefined && payload.bottomInsetPx !== null
      ? payload.bottomInsetPx
      : payload.bottomPx;
  const rawBottom = Number(rawBottomVal);
  const clampedBottom =
    !imeVisible && Number.isFinite(rawBottom) && rawBottom > 0
      ? Math.min(96, Math.round(rawBottom * 100) / 100)
      : 0;

  if (mode === '3button' && clampedBottom > 0) {
    const nextSig = `native:3button:${clampedBottom}`;
    if (lastAppliedAndroidSafeAreaSig === nextSig) return;
    lastAppliedAndroidSafeAreaSig = nextSig;
    const root = document.documentElement;
    root.setAttribute('data-android-nav-mode', '3button');
    root.style.setProperty('--native-nav-inset-bottom', `${clampedBottom}px`);
    return;
  }

  clearAndroidThreeButtonSafeArea();
}

if (typeof window !== 'undefined') {
  window.__myshiftApplyNativeInsets = applyNativeSystemInsets;
}

async function syncNativeNavigationInsets() {
  if (!isNativeAndroidApp() || isIosDevice()) {
    clearAndroidThreeButtonSafeArea();
    return null;
  }
  const nativePlugin = getMyShiftNativePlugin();
  if (!nativePlugin || typeof nativePlugin.getSystemNavigationInsets !== 'function') {
    return null;
  }
  try {
    const payload = await nativePlugin.getSystemNavigationInsets();
    applyNativeSystemInsets(payload);
    return payload;
  } catch {
    return null;
  }
}

function measureWebEnvSafeAreaBottomPx() {
  if (typeof document === 'undefined' || !document.body) return 0;
  try {
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
      'position:fixed;bottom:0;left:0;width:1px;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden;z-index:-1;';
    document.body.appendChild(probe);
    const height = probe.getBoundingClientRect().height || 0;
    probe.remove();
    return Number.isFinite(height) ? height : 0;
  } catch {
    return 0;
  }
}

function syncWebAndroidThreeButtonSafeArea() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  if (isNativeAndroidApp() || isIosDevice()) {
    if (isIosDevice()) {
      clearAndroidThreeButtonSafeArea();
    }
    return;
  }
  const ua = String(navigator?.userAgent || '').toLowerCase();
  const isAndroidBrowser = /android/.test(ua);
  if (!isAndroidBrowser || isSoftKeyboardLikelyOpen()) {
    clearAndroidThreeButtonSafeArea();
    return;
  }
  const envBottom = measureWebEnvSafeAreaBottomPx();
  if (envBottom >= 32 && envBottom <= 96) {
    const clamped = Math.round(envBottom * 100) / 100;
    const nextSig = `web:3button:${clamped}`;
    if (lastAppliedAndroidSafeAreaSig === nextSig) return;
    lastAppliedAndroidSafeAreaSig = nextSig;
    const root = document.documentElement;
    root.setAttribute('data-android-nav-mode', '3button');
    root.style.setProperty('--native-nav-inset-bottom', `${clamped}px`);
    return;
  }
  clearAndroidThreeButtonSafeArea();
}

async function refreshNativeApkVersionInfo() {
  const nativePlugin = getMyShiftNativePlugin();
  if (!nativePlugin || typeof nativePlugin.getAppVersionInfo !== 'function') {
    return null;
  }
  try {
    const info = await nativePlugin.getAppVersionInfo();
    if (info && typeof info === 'object') {
      const prevSig = JSON.stringify(nativeApkInfo || null);
      const nextSig = JSON.stringify(info);
      nativeApkInfo = info;
      if (prevSig !== nextSig && state.activeTab === 'settings' && state.setupCompleted) {
        render();
      }
    }
    return nativeApkInfo;
  } catch {
    return nativeApkInfo;
  }
}

function formatNativeApkVersionLabel(info) {
  const rawName = String(info?.versionName || '').trim();
  const cleanName = rawName.replace(/^v+/i, '');
  const rawCode = Number(info?.versionCode);
  const code = Number.isFinite(rawCode) && rawCode > 0 ? Math.trunc(rawCode) : null;
  if (!cleanName || !code) {
    return 'Memuat...';
  }
  return `v${cleanName} · build ${code}`;
}

async function refreshAndroidDiagnostics() {
  const nativePlugin = getMyShiftNativePlugin();
  if (!nativePlugin || typeof nativePlugin.getDeviceNotificationDiagnostics !== 'function') {
    return null;
  }
  try {
    const diag = await nativePlugin.getDeviceNotificationDiagnostics();
    if (diag && typeof diag === 'object') {
      const prevSig = JSON.stringify(androidDiagnostics || null);
      const nextSig = JSON.stringify(diag);
      androidDiagnostics = diag;
      if (prevSig !== nextSig) {
        render();
      }
    }
    return androidDiagnostics;
  } catch {
    return androidDiagnostics;
  }
}

async function showSystemNotification(title, body, data = {}) {
  if (getNotificationPermissionStatus() !== 'granted') return;
  const dateKey = data && typeof data.dateKey === 'string' ? data.dateKey : '';
  const targetNik = data?.nik || state.lockedNik || '';
  const dedupKey = data && typeof data.dedupKey === 'string' ? data.dedupKey : '';
  const dates = Array.isArray(data?.dates) ? data.dates : dateKey ? [dateKey] : [];
  const period = typeof data?.period === 'string' ? data.period : dateKey ? dateKey.slice(0, 7) : '';
  const count = Number(data?.count || dates.length || (dateKey ? 1 : 0));

  if (isNativeAndroidApp()) {
    await showNativeImmediateNotification({
      title,
      body,
      dateKey,
      dates,
      period,
      count,
      dedupKey,
      nik: targetNik,
    });
    return;
  }

  const options = {
    body,
    icon: './assets/icons/icon-192.png?v=1.2.5',
    badge: './assets/icons/favicon-32.png?v=1.2.5',
    tag: dedupKey
      ? `myshift-${dedupKey}`
      : dateKey
        ? `myshift-shift-${dateKey}`
        : 'myshift-urea1b-alert',
    renotify: false,
    data: {
      dateKey,
      date: dateKey,
      dates,
      period,
      count,
      dedupKey,
      nik: targetNik,
      isH1Reminder: Boolean(data?.isH1Reminder),
    },
  };
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return;
      }
    }
  } catch {
    // Fallback ke notifikasi standar bila tersedia
  }
  try {
    // eslint-disable-next-line no-new
    new window.Notification(title, options);
  } catch {
    // Abaikan jika browser mewajibkan notifikasi lewat latar belakang
  }
}

function normalizeNotificationTarget(rawInput, fallbackNik = '') {
  if (typeof rawInput === 'string') {
    const dk = rawInput.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dk)) return null;
    return {
      nik: String(fallbackNik || '').trim(),
      period: dk.slice(0, 7),
      dateKey: dk,
      dates: [dk],
      count: 1,
      openHistory: false,
      dedupKey: '',
      notificationId: '',
    };
  }
  if (!rawInput || typeof rawInput !== 'object') return null;

  let linkParams = null;
  if (typeof rawInput.link === 'string' && rawInput.link.includes('?')) {
    try {
      linkParams = new URL(rawInput.link, window.location.origin).searchParams;
    } catch {
      linkParams = null;
    }
  }

  const pick = (k) => rawInput[k] ?? linkParams?.get(k) ?? '';
  const nik = String(pick('nik') || fallbackNik || '').trim();
  const openHistory =
    String(pick('openHistory') || '') === '1' || rawInput.openHistory === true;

  const dateList = [];
  const pushDate = (val) => {
    const clean = String(val || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean) && !dateList.includes(clean)) {
      dateList.push(clean);
    }
  };
  const rawDates = pick('dates');
  if (Array.isArray(rawDates)) {
    rawDates.forEach(pushDate);
  } else if (typeof rawDates === 'string' && rawDates.trim()) {
    // Mendukung daftar koma maupun teks JSON dari notifikasi FCM
    (rawDates.match(/\d{4}-\d{2}-\d{2}/g) || []).forEach(pushDate);
  }
  pushDate(pick('dateKey'));
  pushDate(pick('date'));
  pushDate(pick('openDate'));
  dateList.sort();

  const rawPeriod = String(pick('period') || '').trim();
  const period = /^\d{4}-\d{2}$/.test(rawPeriod)
    ? rawPeriod
    : dateList[0]
      ? dateList[0].slice(0, 7)
      : '';
  const parsedCount = Number(pick('count') || 0);
  const count = Math.max(
    dateList.length,
    Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : 0
  );

  if (dateList.length === 0 && !openHistory && !period) {
    return null;
  }

  return {
    nik,
    period,
    dateKey: dateList[0] || '',
    dates: dateList,
    count: count || (openHistory ? 2 : 1),
    openHistory,
    dedupKey: String(pick('dedupKey') || '').trim(),
    notificationId: String(pick('notificationId') || '').trim(),
  };
}

function clampViewYearMonth(rawYear, rawMonthIndex) {
  let y = Number(rawYear);
  let m = Number(rawMonthIndex);
  if (!Number.isFinite(y) || y < MIN_YEAR) {
    return { year: MIN_YEAR, monthIndex: MIN_MONTH, belowMin: true };
  }
  if (y === MIN_YEAR && (!Number.isFinite(m) || m < MIN_MONTH)) {
    return { year: MIN_YEAR, monthIndex: MIN_MONTH, belowMin: true };
  }
  if (y > MAX_PICKER_YEAR) {
    y = MAX_PICKER_YEAR;
  }
  m = Math.min(11, Math.max(0, Number.isFinite(m) ? m : 0));
  return { year: y, monthIndex: m, belowMin: false };
}

function handleNotificationTargetInvocation(rawInput, fallbackNik = '') {
  const target = normalizeNotificationTarget(rawInput, fallbackNik);
  if (!target) return;

  if (!state.setupCompleted || !state.lockedNik) {
    pendingNotificationTarget = target;
    return;
  }

  const currentPerson = getPersonnelByNik(state.lockedNik, hubData);
  if (!currentPerson) {
    pendingNotificationTarget = target;
    return;
  }

  if (target.nik && target.nik !== String(currentPerson.nik)) {
    return;
  }

  const tapSig = `${target.nik}|${target.dedupKey || target.dates.join(',') || target.period}|${target.count}`;
  const now = Date.now();
  if (lastHandledNotifTap.sig === tapSig && now - lastHandledNotifTap.at < 2500) {
    return;
  }
  lastHandledNotifTap = { sig: tapSig, at: now };

  if (target.dedupKey) {
    recordNotificationDedupKey(target.dedupKey);
  }
  if (target.notificationId && target.notificationId !== target.dedupKey) {
    recordNotificationDedupKey(target.notificationId);
  }
  const tappedDates =
    target.dates.length > 0 ? target.dates : target.dateKey ? [target.dateKey] : [];
  if (tappedDates.length > 0) {
    recordTappedNotificationDates(currentPerson.nik, tappedDates);
  }

  const isMulti = target.openHistory || target.count > 1 || target.dates.length > 1;
  activeModal = null;

  if (!isMulti && target.dateKey) {
    const parsed = parseDateKey(target.dateKey);
    const clamped = clampViewYearMonth(parsed.year, parsed.monthIndex);
    if (clamped.belowMin) {
      updateState({ activeTab: 'monthly' });
      replaceNavEntry(0);
      return;
    }

    isModalBackgroundSyncing = true;
    state = {
      ...state,
      activeTab: 'monthly',
      viewYear: clamped.year,
      viewMonth: clamped.monthIndex,
    };
    saveAppState(state);
    applyThemeAttributes(state);
    replaceNavEntry(0);
    render();
    markDateEditsReadAndOpenModal(currentPerson, target.dateKey);
  } else {
    let focusYear = state.viewYear;
    let focusMonth = state.viewMonth;
    if (target.dates[0]) {
      const first = parseDateKey(target.dates[0]);
      const clamped = clampViewYearMonth(first.year, first.monthIndex);
      focusYear = clamped.year;
      focusMonth = clamped.monthIndex;
    } else if (/^\d{4}-\d{2}$/.test(target.period)) {
      const [pY, pM] = target.period.split('-').map(Number);
      const clamped = clampViewYearMonth(pY, pM - 1);
      focusYear = clamped.year;
      focusMonth = clamped.monthIndex;
    }

    isModalBackgroundSyncing = true;
    updateState({
      activeTab: 'history',
      viewYear: focusYear,
      viewMonth: focusMonth,
    });
    replaceNavEntry(0);
    pushNavEntry(1);
  }

  // Segarkan jadwal dari GAS di latar belakang tanpa memblokir UI (update mulus begitu selesai)
  const myTapSyncSeq = ++notifTapSyncSeq;
  syncWithGas({ silent: true, skipDiffToast: true, force: true })
    .catch(() => null)
    .finally(() => {
      if (myTapSyncSeq !== notifTapSyncSeq) return;
      isModalBackgroundSyncing = false;
      const latestPerson = state.lockedNik ? getPersonnelByNik(state.lockedNik, hubData) : null;
      if (
        latestPerson &&
        !isMulti &&
        target.dateKey &&
        activeModal?.type === 'dayDetail' &&
        activeModal.payload === target.dateKey &&
        (!activeModal.nik || activeModal.nik === latestPerson.nik)
      ) {
        markDateEditsReadAndOpenModal(latestPerson, target.dateKey, { skipHistoryPush: true });
      } else {
        render();
      }
    });
}

function handleIncomingPushMessage(detail) {
  if (!detail || typeof detail !== 'object') return;
  if (!state.setupCompleted || !state.lockedNik) return;

  const targetNik = String(detail.nik || '').trim();
  if (targetNik && targetNik !== String(state.lockedNik)) {
    return;
  }

  const dedupKey = String(detail.dedupKey || '').trim();
  if (dedupKey) {
    if (hasNotificationDedupKey(dedupKey)) {
      syncWithGas({ silent: true, skipDiffToast: true }).catch(() => {});
      return;
    }
    recordNotificationDedupKey(dedupKey);
  }

  const normalized = normalizeNotificationTarget(detail, targetNik);
  const body = String(detail.body || 'Ada pembaruan jadwal shift Anda.').trim().replace(/\n/g, ', ');
  const sig = `${targetNik}|${dedupKey || normalized?.dateKey || ''}|${body}`;
  const now = Date.now();
  if (lastHandledPushStamp.sig === sig && now - lastHandledPushStamp.at < 2500) {
    return;
  }
  lastHandledPushStamp = { sig, at: now };

  showToast(
    'info',
    body,
    normalized
      ? {
          dateKey: normalized.dateKey,
          dates: normalized.dates,
          period: normalized.period,
          count: normalized.count,
          openHistory: normalized.openHistory,
          dedupKey,
          nik: targetNik,
          actionLabel: 'Lihat',
        }
      : undefined
  );
  syncWithGas({ silent: true, skipDiffToast: true }).catch(() => {});
}

function checkHMinus1Reminder() {
  if (
    isNativeAndroidApp() ||
    !isStandalonePwa() ||
    !state.setupCompleted ||
    !state.lockedNik ||
    !state.notifyHMinus1
  ) {
    return;
  }
  const person = getPersonnelByNik(state.lockedNik, hubData);
  if (!person) return;

  const tomorrowKey = getTomorrowWibDateKey();
  if (state.lastHMinus1NotifiedDateKey === tomorrowKey) return;

  const { year, monthIndex, day } = parseDateKey(tomorrowKey);
  if (!isMonthPublished(year, monthIndex, hubData)) return;

  const detail = getDayScheduleDetail(person, year, monthIndex, day, hubData);
  if (
    !detail.published ||
    !detail.code ||
    detail.category === 'OFF' ||
    detail.category === 'SAKIT' ||
    detail.category === 'CYAN' ||
    detail.category === 'ND' ||
    detail.category === 'NONE'
  ) {
    return;
  }

  if (hasH1ReminderFired(person.nik, tomorrowKey, detail.code, 24)) {
    updateState({ lastHMinus1NotifiedDateKey: tomorrowKey }, false);
    return;
  }

  const { title, body } = formatShiftReminderCopy(detail);
  const dedupKey = `h1-${getOrCreateDeviceKey()}-${person.nik}-${tomorrowKey}-${String(detail.code || 'SHIFT').replace(/\s+/g, '_')}`;

  markH1ReminderFired(person.nik, tomorrowKey, detail.code, 24);
  updateState({ lastHMinus1NotifiedDateKey: tomorrowKey }, false);
  showToast('info', `Pengingat shift: ${body}`);
  showSystemNotification(title, body, {
    dateKey: tomorrowKey,
    nik: person.nik,
    dedupKey,
    isH1Reminder: true,
  });
}

/* ==========================================================================
   History Stack Manager (Single-Level Back to Beranda & Modal Dismissal)
   ========================================================================== */

// Gestur "kembali" bawaan iOS menampilkan layar gelap bila halaman sebelumnya di-scroll jauh:
// Safari masih menunjuk posisi scroll lama saat isinya sudah diganti. Di app iPhone yang terpasang
// riwayat halaman disimpan sendiri, jadi gestur bawaan tidak aktif dan diganti initEdgeBackGesture.
const ownsBackGesture = isIosDevice() && isStandalonePwa();
const ownNavStack = [];
const nav = ownsBackGesture
  ? {
      get state() {
        return ownNavStack[ownNavStack.length - 1] || null;
      },
      push: (snap) => ownNavStack.push(snap),
      replace: (snap) => ownNavStack.splice(-1, 1, snap),
      back() {
        const canPop = ownNavStack.length > 1;
        if (canPop) ownNavStack.pop();
        applyNavSnapshot(canPop ? nav.state : null);
      },
    }
  : {
      get state() {
        return window.history.state;
      },
      push: (snap) => window.history.pushState(snap, '', window.location.href),
      replace: (snap) => window.history.replaceState(snap, '', window.location.href),
      back: () => window.history.back(),
    };

function buildNavSnapshot(depthOverride = null) {
  const currentDepth =
    typeof depthOverride === 'number'
      ? depthOverride
      : Number(nav.state?.depth || 0);
  return {
    __myshift: true,
    setupCompleted: Boolean(state.setupCompleted),
    setupStep,
    activeTab: state.activeTab,
    modal: activeModal
      ? { type: activeModal.type, payload: activeModal.payload ?? null, nik: activeModal.nik || '' }
      : null,
    depth: currentDepth,
  };
}

function isSameNavSnapshot(a, b) {
  if (!a || !b) return false;
  return (
    a.setupCompleted === b.setupCompleted &&
    a.setupStep === b.setupStep &&
    a.activeTab === b.activeTab &&
    JSON.stringify(a.modal || null) === JSON.stringify(b.modal || null)
  );
}

function initHistoryStack() {
  try {
    if (isStandalonePwa() && state.setupCompleted && state.activeTab !== 'monthly') {
      nav.replace({
        __myshift: true,
        setupCompleted: true,
        setupStep: 1,
        activeTab: 'monthly',
        modal: null,
        depth: 0,
      });
      nav.push(buildNavSnapshot(1));
      return;
    }
    nav.replace(buildNavSnapshot(0));
  } catch {
    // Abaikan jika history API dibatasi sandbox
  }
}

function pushNavEntry(depthOverride = null) {
  try {
    const current = nav.state;
    const nextDepth =
      typeof depthOverride === 'number'
        ? depthOverride
        : current && current.__myshift
          ? Number(current.depth || 0) + 1
          : 1;
    const nextSnap = buildNavSnapshot(nextDepth);
    if (isSameNavSnapshot(current, nextSnap)) return;
    nav.push(nextSnap);
  } catch {
    // Abaikan jika history API dibatasi sandbox
  }
}

function replaceNavEntry(depthOverride = 0) {
  try {
    nav.replace(buildNavSnapshot(depthOverride));
  } catch {
    // Abaikan jika history API dibatasi sandbox
  }
}

function navigateBackViaHistoryOrFallback(fallbackFn) {
  const current = nav.state;
  if (current && current.__myshift && Number(current.depth || 0) > 0) {
    nav.back();
    return;
  }
  fallbackFn();
  replaceNavEntry(state.activeTab === 'monthly' ? 0 : 1);
}

function navigateBackToHome() {
  if (activeModal) {
    activeModal = null;
  }
  const current = nav.state;
  if (current && current.__myshift && Number(current.depth || 0) > 0 && state.activeTab !== 'monthly') {
    nav.back();
    return;
  }
  updateState({ activeTab: 'monthly' });
  replaceNavEntry(0);
}

function applyNavSnapshot(snap) {
  if (snap && snap.__myshift) {
    activeModal = snap.modal ? { type: snap.modal.type, payload: snap.modal.payload, nik: snap.modal.nik || '' } : null;
    if (activeModal?.type === 'monthPicker') {
      monthPickerYear = state.viewYear;
    }
    if (!state.setupCompleted && typeof snap.setupStep === 'number') {
      setupStep = Math.max(1, Math.min(4, snap.setupStep));
    }
    state = {
      ...state,
      activeTab: snap.activeTab || 'monthly',
    };
    saveAppState(state);
    applyThemeAttributes(state);
    render();
    return;
  }

  // Fallback jika stack browser keluar dari entri internal saat modal/halaman sekunder masih terbuka
  if (!state.setupCompleted && setupStep > 1) {
    setupStep = Math.max(1, setupStep - 1);
    render();
    replaceNavEntry(setupStep > 1 ? 1 : 0);
    return;
  }
  if (activeModal !== null) {
    activeModal = null;
    render();
    replaceNavEntry(state.activeTab === 'monthly' ? 0 : 1);
    return;
  }
  if (state.activeTab !== 'monthly') {
    state = { ...state, activeTab: 'monthly' };
    saveAppState(state);
    applyThemeAttributes(state);
    render();
    replaceNavEntry(0);
  }
}

window.addEventListener('popstate', (event) => applyNavSnapshot(event.state));

let nativeBackListenerBound = false;

function handleNativeHardwareBackButton() {
  // Formasi Shift kembali ke tempat membukanya: rincian tanggal atau Shift Bulanan. Detail tanggal di Rekap Lembur kembali ke uraian jamnya.
  if (activeModal?.type === 'formation' || (activeModal?.type === 'dayDetail' && state.activeTab === 'overtime')) {
    nav.back();
    return;
  }

  if (activeModal) {
    activeModal = null;
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    replaceNavEntry(
      !state.setupCompleted ? (setupStep > 1 ? 1 : 0) : state.activeTab === 'monthly' ? 0 : 1
    );
    return;
  }

  if (state.activeTab === 'help') {
    navigateBackToHome();
    return;
  }

  if (!state.setupCompleted) {
    if (setupStep > 1) {
      setupStep = Math.max(1, setupStep - 1);
      render();
      replaceNavEntry(setupStep > 1 ? 1 : 0);
      return;
    }
    try {
      window.Capacitor?.Plugins?.App?.exitApp?.();
    } catch {
      // Abaikan jika exitApp tidak tersedia
    }
    return;
  }

  if (state.activeTab !== 'monthly') {
    updateState({ activeTab: 'monthly' });
    replaceNavEntry(0);
    return;
  }

  try {
    window.Capacitor?.Plugins?.App?.exitApp?.();
  } catch {
    // Abaikan jika exitApp tidak tersedia
  }
}

function initAndroidBackButtonHandler() {
  if (nativeBackListenerBound || !isNativeAndroidApp()) return true;
  const appPlugin = window.Capacitor?.Plugins?.App;
  if (!appPlugin || typeof appPlugin.addListener !== 'function') {
    return false;
  }
  nativeBackListenerBound = true;
  try {
    appPlugin.addListener('backButton', () => {
      handleNativeHardwareBackButton();
    });
  } catch {
    nativeBackListenerBound = false;
    return false;
  }
  return true;
}

function markDateEditsReadAndOpenModal(person, dateKey, { skipHistoryPush = false, nik = '' } = {}) {
  if (!person || !dateKey) return;
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const detail = getDayScheduleDetail(person, year, monthIndex, day, hubData);
  let nextReadMap = state.readEditsByDate;
  let nextReadChangeKeys =
    state.readChangeKeys && typeof state.readChangeKeys === 'object'
      ? state.readChangeKeys
      : {};
  let hasChanges = false;

  if ((detail.published || isMonthPublished(year, monthIndex, hubData)) && detail.edits.length > 0) {
    const rKey = makeReadKey(person.nik, dateKey);
    const prevRead = Number(state.readEditsByDate?.[rKey] || 0);
    if (detail.edits.length > prevRead) {
      nextReadMap = {
        ...state.readEditsByDate,
        [rKey]: detail.edits.length,
      };
      hasChanges = true;
    }

    const updatedChangeKeys = { ...nextReadChangeKeys };
    let addedNewKey = false;
    for (const edit of detail.edits) {
      const entryKey = edit?.dedupKey || buildChangelogEntryDedupKey(edit);
      if (entryKey && !updatedChangeKeys[entryKey]) {
        updatedChangeKeys[entryKey] = true;
        addedNewKey = true;
      }
    }
    if (addedNewKey) {
      nextReadChangeKeys = updatedChangeKeys;
      hasChanges = true;
    }
  }

  activeModal = { type: 'dayDetail', payload: dateKey, nik };
  if (!skipHistoryPush) {
    pushNavEntry();
  }
  if (hasChanges) {
    updateState({
      readEditsByDate: nextReadMap,
      readChangeKeys: nextReadChangeKeys,
    });
    scheduleNativeWidgetRefresh('read-date', { immediate: true });
    queueSyncChangelogReadState(person.nik, nextReadChangeKeys, APP_VERSION, {
      immediate: true,
    }).catch((err) => {
      console.error('[myShift Sync] Gagal mengirim status baca ke Firestore:', err?.message || err);
    });
  } else {
    renderModal(person);
  }
  if (!isModalBackgroundSyncing) {
    clearScheduleNotificationsIfAllRead(person, { allowBaseline: true, dateKey });
  }
}

async function markAllMonthlyChangesRead(person) {
  if (!person) return;
  const filtered = getChangelogForMonth(person, state.viewYear, state.viewMonth, hubData);
  if (filtered.length === 0) return;

  const editsByDateCount = {};
  for (const e of filtered) {
    editsByDateCount[e.dateKey] = (editsByDateCount[e.dateKey] || 0) + 1;
  }

  const nextReadMap = { ...(state.readEditsByDate || {}) };
  const nextReadChangeKeys = { ...(state.readChangeKeys || {}) };
  let hasChanges = false;

  for (const [dateKey, totalCount] of Object.entries(editsByDateCount)) {
    const rKey = makeReadKey(person.nik, dateKey);
    const prevRead = Number(nextReadMap[rKey] || 0);
    if (totalCount > prevRead) {
      nextReadMap[rKey] = totalCount;
      hasChanges = true;
    }
  }

  for (const edit of filtered) {
    const entryKey = edit?.dedupKey || buildChangelogEntryDedupKey(edit);
    if (entryKey && !nextReadChangeKeys[entryKey]) {
      nextReadChangeKeys[entryKey] = true;
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    clearScheduleNotificationsIfAllRead(person, { allowBaseline: true });
    showToast('info', 'Semua perubahan bulan ini sudah ditandai dibaca.');
    return;
  }

  updateState({
    readEditsByDate: nextReadMap,
    readChangeKeys: nextReadChangeKeys,
  });
  scheduleNativeWidgetRefresh('mark-all-read', { immediate: true });
  clearScheduleNotificationsIfAllRead(person, { allowBaseline: true });

  const synced = await queueSyncChangelogReadState(person.nik, nextReadChangeKeys, APP_VERSION, {
    immediate: true,
  });
  if (synced) {
    showToast('success', 'Semua perubahan bulan ini ditandai sudah dibaca.');
  } else {
    showToast('info', 'Ditandai dibaca secara lokal — menunggu sinkronisasi jaringan.');
  }
}

/* ==========================================================================
   Toast Notification System (Single Active Slot Below Header)
   ========================================================================== */

function showToast(type, message, options = null) {
  if (!toastRootEl) return;
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }

  const iconMap = {
    success: 'toast-success',
    info: 'toast-info',
    warning: 'toast-warning',
    error: 'toast-error',
  };

  const iconName = iconMap[type] || 'toast-info';
  const normalizedTarget = options
    ? normalizeNotificationTarget(options, options.nik || state.lockedNik)
    : null;
  pendingToastTarget = normalizedTarget;
  const actionLabel =
    options && typeof options.actionLabel === 'string' && options.actionLabel
      ? options.actionLabel
      : 'Lihat';

  toastRootEl.innerHTML = `
    <div class="toast-card toast-${escapeHtml(type)}" ${options?.reload ? 'data-toast-reload' : normalizedTarget ? 'data-toast-open-target="1"' : ''} role="status">
      ${iconSvg(iconName, 19)}
      <span class="toast-msg">${escapeHtml(message)}</span>
      ${normalizedTarget || options?.reload ? `<button type="button" class="toast-action-chip">${escapeHtml(actionLabel)}</button>` : ''}
      <button type="button" class="toast-close" data-toast-close aria-label="Tutup pemberitahuan">${iconSvg('close', 16)}</button>
    </div>
  `;
  startToastTimer();
}

function startToastTimer() {
  clearTimeout(toastTimer);
  toastTimer = setTimeout(dismissToast, toastRootEl.querySelector('.toast-action-chip') ? 5400 : 3200);
}

function dismissToast() {
  clearTimeout(toastTimer);
  toastTimer = null;
  pendingToastTarget = null;
  toastRootEl.innerHTML = '';
}

/* ==========================================================================
   Navigation & Google Apps Script Hub Sync (With Diff Alert & Anti-Spam)
   ========================================================================== */

function getMonthAtOffset(delta) {
  const index = state.viewYear * 12 + state.viewMonth + delta;
  const year = Math.floor(index / 12);
  const monthIndex = index % 12;
  const belowMin = year < MIN_YEAR || (year === MIN_YEAR && monthIndex < MIN_MONTH);
  return { year, monthIndex, belowMin, aboveMax: year > MAX_PICKER_YEAR };
}

function navigateMonth(delta) {
  const { year: targetYear, monthIndex: targetMonth, belowMin, aboveMax } = getMonthAtOffset(delta);

  if (belowMin) return;

  if (aboveMax) {
    showToast('info', `Pratinjau kalender tersedia hingga Desember ${MAX_PICKER_YEAR}.`);
    return;
  }

  updateState({ viewYear: targetYear, viewMonth: targetMonth });
}

function navigateYearlyYear(delta) {
  const nextYear = state.yearlyViewYear + delta;
  if (nextYear < MIN_YEAR) return;
  if (nextYear > MAX_PICKER_YEAR) {
    showToast('info', `Pratinjau tahunan tersedia hingga ${MAX_PICKER_YEAR}.`);
    return;
  }
  updateState({ yearlyViewYear: nextYear });
}

async function syncWithGas({ silent = false, skipDiffToast = false, manual = false, force = false } = {}) {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  if (!silent && !force && lastSyncCompletedAt > 0) {
    const elapsed = Date.now() - lastSyncCompletedAt;
    if (elapsed < SYNC_COOLDOWN_MS) {
      isPtrSyncing = false;
      updatePtrVisual(0, false);
      const waitSec = Math.max(1, Math.ceil((SYNC_COOLDOWN_MS - elapsed) / 1000));
      showToast('warning', `Tunggu ${waitSec} detik sebelum memuat ulang jadwal.`);
      return;
    }
  }

  isSyncing = true;
  if (!silent && !isPtrSyncing) {
    showToast('info', 'Memperbarui data jadwal...');
  }
  render();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);

  activeSyncPromise = (async () => {
    try {
      const response = await fetch(GAS_ENDPOINT_URL, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = await response.json();
      if (!isUsableHubPayload(payload)) {
        throw new Error('Respons data jadwal tidak valid');
      }

      const prevHub = hubData;
      const prevSig = getHubDataSignature(prevHub);
      const nextHub = normalizeHubData(payload, 'live', prevHub);
      if (nextHub.personnel.length === 0 || nextHub.publishedPeriods.size === 0) {
        throw new Error('Respons data jadwal tidak berisi jadwal');
      }
      const nextSig = getHubDataSignature(nextHub);

      saveGasCache(payload, prevHub?.holidays);
      hubData = nextHub;
      ensureLockedPersonnel();
      isUsingCacheFallback = false;

      if (
        state.setupCompleted &&
        state.lockedNik &&
        !hubData.personnel.some((p) => p.nik === onboardingSelectedNik)
      ) {
        onboardingSelectedNik = hubData.personnel[0]?.nik || '';
      }

      const activePerson = state.lockedNik ? getPersonnelByNik(state.lockedNik, hubData) : null;
      const personDiff =
        state.setupCompleted && activePerson
          ? detectPersonScheduleChanges(activePerson, prevHub, nextHub)
          : { count: 0, changedDates: [] };

      if (personDiff.count > 0) {
        const notifCopy = formatShiftChangeNotificationCopy(
          personDiff.changedDates,
          activePerson.nik
        );
        if (notifCopy) {
          const alreadyNotifiedOrTapped =
            (notifCopy.dedupKey && hasNotificationDedupKey(notifCopy.dedupKey)) ||
            areDatesRecentlySuppressedFromTap(activePerson.nik, notifCopy.dates);
          if (notifCopy.dedupKey) {
            recordNotificationDedupKey(notifCopy.dedupKey);
          }
          if (!skipDiffToast) {
            showToast('info', notifCopy.body.replace(/\n/g, ', '), {
              dateKey: notifCopy.primaryDateKey,
              dates: notifCopy.dates,
              period: notifCopy.period,
              count: notifCopy.count,
              openHistory: notifCopy.count > 1,
              dedupKey: notifCopy.dedupKey,
              nik: activePerson.nik,
              actionLabel: 'Lihat',
            });
          }
        }
      } else if (!silent) {
        if (nextSig !== prevSig) {
          showToast('success', 'Jadwal terbaru berhasil dimuat.');
        } else {
          showToast('info', 'Jadwal sudah paling baru.');
        }
      }
      if (state.setupCompleted && state.lockedNik) {
        // Tidak ditunggu: Firestore yang lambat/diblokir tidak boleh menahan sync jadwal
        syncReadStateWithScheduleRefresh(state.lockedNik).catch(() => {});
      }
    } catch (err) {
      isUsingCacheFallback = true;
      if (!silent) {
        const msg =
          err && err.name === 'AbortError'
            ? 'Koneksi lambat. Menampilkan data tersimpan di HP.'
            : 'Tidak bisa terhubung ke pusat data. Menampilkan data tersimpan di HP.';
        showToast('warning', msg);
      }
    } finally {
      clearTimeout(timeoutId);
      isSyncing = false;
      isPtrSyncing = false;
      activeSyncPromise = null;
      if (!silent) {
        lastSyncCompletedAt = Date.now();
      }
      render();
      syncLocalShiftReminders();
      syncNativeWidgetSnapshot();
      scheduleNativeWidgetRefresh('gas-sync', { immediate: true });
      checkHMinus1Reminder();
      clearScheduleNotificationsIfAllRead(
        state.lockedNik ? getPersonnelByNik(state.lockedNik, hubData) : null
      );
    }
  })();

  return activeSyncPromise;
}

/* ==========================================================================
   Native APK Update Checker & Installer (via /version.json)
   ========================================================================== */

function syncApkCheckButtonDom() {
  const btn = document.getElementById('btn-check-apk-update');
  if (!btn) return;
  const labelEl = document.getElementById('apk-check-btn-label');
  if (isCheckingApkUpdate) {
    btn.classList.add('is-checking');
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    if (labelEl) {
      const dotsEl = labelEl.querySelector('.apk-check-dots');
      if (dotsEl) {
        dotsEl.textContent = '.'.repeat(apkCheckDotCount);
      } else {
        labelEl.innerHTML = `<span>Memeriksa update</span><span class="apk-check-dots" aria-hidden="true">${'.'.repeat(apkCheckDotCount)}</span>`;
      }
    }
  } else {
    btn.classList.remove('is-checking');
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    if (labelEl) {
      labelEl.textContent = 'Cek Update Aplikasi';
    }
  }
}

function startApkUpdateCheckUi() {
  if (apkCheckDotTimer) {
    clearInterval(apkCheckDotTimer);
    apkCheckDotTimer = null;
  }
  isCheckingApkUpdate = true;
  apkCheckDotCount = 1;
  syncApkCheckButtonDom();
  apkCheckDotTimer = setInterval(() => {
    if (!isCheckingApkUpdate || state.activeTab !== 'settings') {
      stopApkUpdateCheckUi(false);
      return;
    }
    apkCheckDotCount = (apkCheckDotCount % 3) + 1;
    const dotsEl = document.querySelector('#btn-check-apk-update .apk-check-dots');
    if (dotsEl) {
      dotsEl.textContent = '.'.repeat(apkCheckDotCount);
    }
  }, 360);
}

function stopApkUpdateCheckUi(syncDom = true) {
  if (apkCheckDotTimer) {
    clearInterval(apkCheckDotTimer);
    apkCheckDotTimer = null;
  }
  isCheckingApkUpdate = false;
  apkCheckDotCount = 1;
  if (syncDom) {
    syncApkCheckButtonDom();
  }
}

function extractNumericVersionCode(rawInput) {
  if (typeof rawInput === 'number') {
    return Number.isFinite(rawInput) && rawInput > 0 ? Math.trunc(rawInput) : 0;
  }
  const text = String(rawInput || '');
  if (!text) return 0;
  const vcMatch = text.match(/version\s*code\s*[:=]\s*(\d+)/i);
  if (vcMatch) {
    const num = Number(vcMatch[1]);
    if (Number.isFinite(num) && num > 0) return Math.trunc(num);
  }
  const buildMatch = text.match(/\bbuild\s*[:#-]?\s*(\d{2,6})\b/i);
  if (buildMatch) {
    const num = Number(buildMatch[1]);
    if (Number.isFinite(num) && num > 0) return Math.trunc(num);
  }
  return 0;
}

function normalizeSemverLabel(rawVersion) {
  const clean = String(rawVersion || '').trim().replace(/^v+/i, '');
  const match = clean.match(/(\d+(?:\.\d+){1,3})/);
  return match ? match[1] : clean;
}

function compareSemverVersion(aRaw, bRaw) {
  const aParts = normalizeSemverLabel(aRaw)
    .split('.')
    .map((n) => Number(n));
  const bParts = normalizeSemverLabel(bRaw)
    .split('.')
    .map((n) => Number(n));
  const len = Math.max(aParts.length, bParts.length, 3);
  for (let i = 0; i < len; i += 1) {
    const av = Number.isFinite(aParts[i]) ? aParts[i] : 0;
    const bv = Number.isFinite(bParts[i]) ? bParts[i] : 0;
    if (av > bv) return 1;
    if (av < bv) return -1;
  }
  return 0;
}

function parseReleaseNotesLines(rawInput) {
  const rawList = Array.isArray(rawInput) ? rawInput : String(rawInput || '').split(/\r?\n/);
  const seen = new Set();
  const result = [];

  for (const rawLine of rawList) {
    const trimmed = String(rawLine || '').trim();
    if (!trimmed || /^#{1,6}\s*/.test(trimmed)) continue;

    const cleaned = trimmed
      .replace(/^[-*•\u2022]+\s*/, '')
      .replace(/^\d+[.)]\s*/, '')
      .replace(/\*\*|`/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) continue;

    if (
      /^version\s*(?:code|name)\s*[:=]/i.test(cleaned) ||
      /^web\s*version\s*[:=]/i.test(cleaned) ||
      /^rilis\s+apk\s+android\s+myshift\b/i.test(cleaned) ||
      /^myshift(?:\s+android)?(?:\s+v?\d+\.\d+\.\d+)?(?:\s*[-–—:]\s*schedule\s+shift\s+urea\s*1b)?$/i.test(
        cleaned
      ) ||
      /^v?\d+\.\d+\.\d+(?:\s*\(\s*build\s*\d+\s*\))?$/i.test(cleaned) ||
      /^(?:changelog|catatan\s+rilis|release\s+notes|apa\s+yang\s+baru)\s*:?$/i.test(cleaned)
    ) {
      continue;
    }

    const concise = cleaned.length > 110 ? `${cleaned.slice(0, 107).trimEnd()}...` : cleaned;
    const dedupKey = concise.toLowerCase();
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    result.push(concise);
    if (result.length >= 4) break;
  }

  return result;
}

async function fetchGitHubLatestReleaseCandidate() {
  try {
    const res = await fetch(GITHUB_RELEASES_LATEST_API_URL, {
      method: 'GET',
      cache: 'no-store',
    });
    if (res.status === 403 || res.status === 429) {
      return { ok: false, rateLimited: true, error: `HTTP ${res.status}` };
    }
    if (!res.ok) {
      return { ok: false, rateLimited: false, error: `HTTP ${res.status}` };
    }
    const release = await res.json();
    if (!release || typeof release !== 'object' || release.draft) {
      return { ok: false, rateLimited: false, error: 'invalid-release-payload' };
    }
    const versionName = normalizeSemverLabel(release.tag_name || release.name || '');
    const versionCode =
      extractNumericVersionCode(release.body) ||
      extractNumericVersionCode(release.name) ||
      extractNumericVersionCode(release.tag_name);
    if (!versionName && versionCode <= 0) {
      return { ok: false, rateLimited: false, error: 'missing-release-version' };
    }
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const apkAsset =
      assets.find((a) => String(a?.name || '').toLowerCase() === 'myshift.apk') ||
      assets.find((a) => String(a?.name || '').toLowerCase().endsWith('.apk'));
    const apkUrl = String(apkAsset?.browser_download_url || '').trim() || GITHUB_LATEST_APK_URL;
    return {
      ok: true,
      source: 'github',
      versionCode,
      versionName: versionName || '',
      apkUrl,
      releasesUrl: String(release.html_url || '').trim() || GITHUB_RELEASES_PAGE_URL,
      releaseNotes: parseReleaseNotesLines(release.body),
      mandatory: false,
    };
  } catch (err) {
    return { ok: false, rateLimited: false, error: err?.message || 'network-error' };
  }
}

async function fetchVersionManifestCandidate(now) {
  try {
    const res = await fetch(`./version.json?t=${now}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const remote = await res.json();
    if (!remote || typeof remote !== 'object') {
      return { ok: false, error: 'invalid-manifest-payload' };
    }
    const versionCode = extractNumericVersionCode(remote.versionCode);
    const versionName = normalizeSemverLabel(remote.versionName || '');
    if (versionCode <= 0 && !versionName) {
      return { ok: false, error: 'missing-manifest-version' };
    }
    return {
      ok: true,
      source: 'manifest',
      versionCode,
      versionName,
      apkUrl: String(remote.apkUrl || '').trim() || GITHUB_LATEST_APK_URL,
      releasesUrl: String(remote.releasesUrl || '').trim() || GITHUB_RELEASES_PAGE_URL,
      releaseNotes: parseReleaseNotesLines(remote.releaseNotes),
      mandatory: Boolean(remote.mandatory),
    };
  } catch (err) {
    return { ok: false, error: err?.message || 'network-error' };
  }
}

async function checkForApkUpdate({ manual = false } = {}) {
  const nativePlugin = getMyShiftNativePlugin();
  if (!nativePlugin || typeof nativePlugin.getAppVersionInfo !== 'function') {
    if (manual) {
      showToast('info', 'Pemeriksaan update APK hanya tersedia di aplikasi Android.');
    }
    return false;
  }

  if (manual && isCheckingApkUpdate) {
    return false;
  }

  const now = Date.now();
  if (!manual && lastApkCheckAt > 0 && now - lastApkCheckAt < 15 * 60 * 1000) {
    return false;
  }

  if (manual) {
    startApkUpdateCheckUi();
  }

  try {
    const [localInfo, githubRes, manifestRes] = await Promise.all([
      nativePlugin.getAppVersionInfo(),
      fetchGitHubLatestReleaseCandidate(),
      fetchVersionManifestCandidate(now),
    ]);

    if (localInfo && typeof localInfo === 'object') {
      nativeApkInfo = localInfo;
    }

    const candidates = [githubRes, manifestRes].filter((c) => c && c.ok);
    if (candidates.length === 0) {
      if (manual) {
        if (githubRes?.rateLimited) {
          showToast('warning', 'Batas permintaan GitHub tercapai. Coba lagi beberapa menit lagi.');
        } else if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          showToast('warning', 'Tidak dapat memeriksa pembaruan saat offline.');
        } else {
          showToast('warning', 'Gagal memeriksa pembaruan aplikasi saat ini.');
        }
      }
      return false;
    }

    lastApkCheckAt = Date.now();

    const localCode = Number(localInfo?.versionCode || 0);
    const localName = normalizeSemverLabel(localInfo?.versionName || '');

    // Gabungkan metadata bila GitHub Release cocok versi dengan version.json tetapi belum memuat tag versionCode
    if (
      githubRes?.ok &&
      manifestRes?.ok &&
      githubRes.versionCode <= 0 &&
      manifestRes.versionCode > 0 &&
      githubRes.versionName &&
      manifestRes.versionName &&
      compareSemverVersion(githubRes.versionName, manifestRes.versionName) === 0
    ) {
      githubRes.versionCode = manifestRes.versionCode;
    }

    candidates.sort((a, b) => {
      const codeDiff = (Number(b.versionCode) || 0) - (Number(a.versionCode) || 0);
      if (codeDiff !== 0) return codeDiff;
      const semverDiff = compareSemverVersion(b.versionName, a.versionName);
      if (semverDiff !== 0) return semverDiff;
      return a.source === 'github' ? -1 : 1;
    });

    const bestRemote = candidates[0];
    const remoteCode = Number(bestRemote.versionCode || 0);
    const hasNumericUpdate = remoteCode > 0 && localCode > 0 ? remoteCode > localCode : false;
    const hasSemverFallbackUpdate =
      remoteCode <= 0 &&
      Boolean(bestRemote.versionName) &&
      compareSemverVersion(bestRemote.versionName, localName) > 0;

    if (!hasNumericUpdate && !hasSemverFallbackUpdate) {
      if (manual) {
        showToast('success', 'Aplikasi Android myShift sudah versi terbaru.');
      }
      return false;
    }

    if (
      githubRes?.ok &&
      manifestRes?.ok &&
      bestRemote.source === 'manifest' &&
      bestRemote.versionName &&
      githubRes.versionName &&
      compareSemverVersion(githubRes.versionName, bestRemote.versionName) === 0
    ) {
      if (githubRes.apkUrl) bestRemote.apkUrl = githubRes.apkUrl;
      if (githubRes.releasesUrl) bestRemote.releasesUrl = githubRes.releasesUrl;
      if ((!bestRemote.releaseNotes || bestRemote.releaseNotes.length === 0) && githubRes.releaseNotes.length > 0) {
        bestRemote.releaseNotes = githubRes.releaseNotes;
      }
    }

    const dismissKey =
      remoteCode > 0 ? `code:${remoteCode}` : `name:${bestRemote.versionName || 'unknown'}`;
    apkUpdateInfo = bestRemote;

    if (
      manual ||
      (state.setupCompleted &&
        !activeModal &&
        !pendingNotificationTarget &&
        dismissKey !== apkUpdateDismissedVersionCode)
    ) {
      apkUpdateDownloadState = { status: 'idle', percent: 0, error: '' };
      activeModal = {
        type: 'apkUpdate',
        payload: {
          remote: bestRemote,
          local: localInfo,
          dismissKey,
        },
      };
      pushNavEntry();
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
    }
    return true;
  } catch {
    if (manual) {
      showToast('warning', 'Tidak dapat memeriksa pembaruan saat offline.');
    }
    return false;
  } finally {
    if (manual) {
      stopApkUpdateCheckUi(true);
    }
  }
}

async function startNativeApkUpdateDownload() {
  const nativePlugin = getMyShiftNativePlugin();
  const remote = activeModal?.payload?.remote || apkUpdateInfo;
  if (!nativePlugin || typeof nativePlugin.downloadAndInstallApk !== 'function' || !remote) {
    return;
  }
  const apkUrl =
    String(remote.apkUrl || '').trim() ||
    'https://github.com/crocolatozz/myshift/releases/latest/download/myShift.apk';

  apkUpdateDownloadState = { status: 'downloading', percent: 0, error: '' };
  renderModal(getPersonnelByNik(state.lockedNik, hubData));

  try {
    const res = await nativePlugin.downloadAndInstallApk({ url: apkUrl });
    if (res && res.status === 'needs_permission') {
      apkUpdateDownloadState = { status: 'needs_permission', percent: 0, error: '' };
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
      return;
    }
    apkUpdateDownloadState = { status: 'launched', percent: 100, error: '' };
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    showToast('success', 'Installer pembaruan dibuka. Ketuk Pasang pada layar Android.');
  } catch (err) {
    apkUpdateDownloadState = {
      status: 'error',
      percent: 0,
      error: err?.message || 'Gagal mengunduh berkas pembaruan APK.',
    };
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
  }
}

/* ==========================================================================
   Wizard & Personnel Picker List Helpers
   ========================================================================== */

function renderWizardPersonnelListHtml() {
  const listAll = Array.isArray(hubData?.personnel) ? hubData.personnel : [];
  const query = onboardingSearch.trim().toLowerCase();
  const filtered = listAll.filter(
    (p) =>
      (p.nama || '').toLowerCase().includes(query) ||
      String(p.nik || '').includes(query)
  );

  if (listAll.length === 0) {
    return `
      <div class="wizard-empty-guard">
        <div>Daftar personil belum termuat.</div>
        <button type="button" id="btn-wizard-reload-data" class="btn-secondary" ${isSyncing ? 'disabled' : ''}>
          ${iconSvg('refresh', 16)}
          <span>${isSyncing ? 'Memuat Data...' : 'Muat Ulang Data'}</span>
        </button>
      </div>
    `;
  }

  if (filtered.length === 0) {
    return `<div class="wizard-empty-guard">Nama atau NIK tidak ditemukan.</div>`;
  }

  return filtered
    .map((p) => {
      const isSel = p.nik === onboardingSelectedNik;
      return `
        <button
          type="button"
          class="personnel-option-btn ${isSel ? 'is-selected' : ''}"
          data-select-onboarding-nik="${escapeHtml(p.nik)}"
          role="option"
          aria-selected="${isSel ? 'true' : 'false'}"
        >
          <div>
            <div class="personnel-option-name">${escapeHtml(formatPersonName(p.nama))}</div>
            <div class="personnel-option-meta mono">NIK ${escapeHtml(p.nik)}</div>
          </div>
          ${isSel ? iconSvg('check', 18) : ''}
        </button>
      `;
    })
    .join('');
}

function renderSwitchPersonListHtml(currentNik) {
  const q = modalSearchQuery.trim().toLowerCase();
  const list = (hubData.personnel || []).filter(
    (p) => (p.nama || '').toLowerCase().includes(q) || String(p.nik || '').includes(q)
  );

  if (list.length === 0) {
    return `<div class="wizard-empty-guard">Tidak ada hasil cocok.</div>`;
  }

  return list
    .map((p) => {
      const isCurrent = p.nik === currentNik;
      return `
        <button type="button" class="personnel-option-btn ${isCurrent ? 'is-selected' : ''}" data-switch-nik="${escapeHtml(p.nik)}">
          <div>
            <div class="personnel-option-name">${escapeHtml(formatPersonName(p.nama))}</div>
            <div class="personnel-option-meta mono">NIK ${escapeHtml(p.nik)}</div>
          </div>
          ${isCurrent ? iconSvg('check', 18) : ''}
        </button>
      `;
    })
    .join('');
}

/* ==========================================================================
   Setup Wizard 4 Halaman Full-Screen (100dvh, Aman Keyboard & Safe Area)
   ========================================================================== */

function buildWizardConfettiSvgMarkup() {
  return `
    <svg class="wizard-confetti-svg" viewBox="0 0 520 128" fill="none" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <rect x="14" y="6" width="22" height="8" rx="4" transform="rotate(-22 14 6)" fill="var(--confetti-emerald, #059669)" opacity="0.9" />
      <circle cx="54" cy="28" r="5.5" fill="var(--confetti-amber, #d97706)" opacity="0.86" />
      <path d="M68 10c14-10 24 10 38-2" stroke="var(--confetti-violet, #7c3aed)" stroke-width="5.2" stroke-linecap="round" opacity="0.84" />
      <polygon points="122,12 132,22 122,32 112,22" fill="var(--confetti-rose, #e11d48)" opacity="0.88" />
      <rect x="148" y="8" width="20" height="7.5" rx="3.75" transform="rotate(26 148 8)" fill="var(--confetti-sky, #0284c7)" opacity="0.86" />
      <circle cx="192" cy="24" r="4.8" fill="var(--confetti-emerald, #059669)" opacity="0.82" />
      <rect x="216" y="6" width="24" height="8" rx="4" transform="rotate(-14 216 6)" fill="var(--confetti-amber, #d97706)" opacity="0.9" />
      <polygon points="266,14 275,23 266,32 257,23" fill="var(--confetti-violet, #7c3aed)" opacity="0.86" />
      <path d="M292 14c15 9 25-11 40 0" stroke="var(--confetti-emerald, #059669)" stroke-width="5.2" stroke-linecap="round" opacity="0.86" />
      <circle cx="354" cy="22" r="5.2" fill="var(--confetti-sky, #0284c7)" opacity="0.88" />
      <rect x="376" y="7" width="22" height="8" rx="4" transform="rotate(20 376 7)" fill="var(--confetti-rose, #e11d48)" opacity="0.88" />
      <polygon points="424,10 434,20 424,30 414,20" fill="var(--confetti-amber, #d97706)" opacity="0.86" />
      <path d="M446 14c12-10 22 8 34-3" stroke="var(--confetti-sky, #0284c7)" stroke-width="5" stroke-linecap="round" opacity="0.84" />
      <rect x="488" y="16" width="19" height="7.5" rx="3.75" transform="rotate(-28 488 16)" fill="var(--confetti-violet, #7c3aed)" opacity="0.88" />

      <rect x="28" y="54" width="18" height="7" rx="3.5" transform="rotate(32 28 54)" fill="var(--confetti-sky, #0284c7)" opacity="0.78" />
      <polygon points="82,48 90,56 82,64 74,56" fill="var(--confetti-emerald, #059669)" opacity="0.82" />
      <circle cx="136" cy="64" r="4.6" fill="var(--confetti-amber, #d97706)" opacity="0.78" />
      <path d="M168 48c11 8 20-8 31 1" stroke="var(--confetti-rose, #e11d48)" stroke-width="4.6" stroke-linecap="round" opacity="0.76" />
      <rect x="228" y="52" width="19" height="7" rx="3.5" transform="rotate(22 228 52)" fill="var(--confetti-sky, #0284c7)" opacity="0.8" />
      <circle cx="284" cy="62" r="4.8" fill="var(--confetti-rose, #e11d48)" opacity="0.8" />
      <rect x="320" y="48" width="18" height="7" rx="3.5" transform="rotate(-18 320 48)" fill="var(--confetti-amber, #d97706)" opacity="0.8" />
      <polygon points="374,50 383,59 374,68 365,59" fill="var(--confetti-violet, #7c3aed)" opacity="0.8" />
      <rect x="412" y="54" width="17" height="6.8" rx="3.4" transform="rotate(-26 412 54)" fill="var(--confetti-emerald, #059669)" opacity="0.78" />
      <circle cx="468" cy="58" r="5" fill="var(--confetti-amber, #d97706)" opacity="0.8" />
      <circle cx="502" cy="48" r="4.2" fill="var(--confetti-rose, #e11d48)" opacity="0.76" />

      <circle cx="52" cy="92" r="4" fill="var(--confetti-violet, #7c3aed)" opacity="0.68" />
      <rect x="104" y="88" width="16" height="6.4" rx="3.2" transform="rotate(-24 104 88)" fill="var(--confetti-rose, #e11d48)" opacity="0.66" />
      <polygon points="184,86 191,93 184,100 177,93" fill="var(--confetti-emerald, #059669)" opacity="0.68" />
      <path d="M244 92c10-7 17 7 27-1" stroke="var(--confetti-amber, #d97706)" stroke-width="4.2" stroke-linecap="round" opacity="0.64" />
      <circle cx="312" cy="96" r="4.2" fill="var(--confetti-sky, #0284c7)" opacity="0.68" />
      <rect x="358" y="88" width="16" height="6.4" rx="3.2" transform="rotate(28 358 88)" fill="var(--confetti-emerald, #059669)" opacity="0.66" />
      <polygon points="440,86 447,93 440,100 433,93" fill="var(--confetti-rose, #e11d48)" opacity="0.66" />
      <circle cx="486" cy="98" r="3.8" fill="var(--confetti-violet, #7c3aed)" opacity="0.64" />
    </svg>
  `;
}

function buildWizardBrandIconSvgMarkup() {
  return `
    <svg class="wizard-brand-svg" viewBox="0 0 512 512" width="68" height="68" fill="none" role="img" aria-label="Ikon myShift">
      <path
        d="M 228 440 H 100 A 62 62 0 0 1 38 378 V 146 A 62 62 0 0 1 100 84 H 362 A 62 62 0 0 1 424 146 V 210"
        stroke="var(--wizard-icon-frame, #0f172a)"
        stroke-width="34"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M 132 36 V 118" stroke="var(--wizard-icon-tabs, #1e293b)" stroke-width="34" stroke-linecap="round" />
      <path d="M 231 36 V 118" stroke="var(--wizard-icon-tabs, #1e293b)" stroke-width="34" stroke-linecap="round" />
      <path d="M 330 36 V 118" stroke="var(--wizard-icon-tabs, #1e293b)" stroke-width="34" stroke-linecap="round" />
      <rect x="102" y="174" width="148" height="42" rx="21" fill="#10b981" />
      <rect x="270" y="174" width="96" height="42" rx="21" fill="#f59e0b" />
      <rect x="102" y="244" width="126" height="42" rx="21" fill="#8b5cf6" />
      <rect x="102" y="314" width="102" height="42" rx="21" fill="#f43f5e" />
      <circle cx="366" cy="368" r="104" stroke="var(--wizard-icon-ring, #0f172a)" stroke-width="34" />
      <path d="M 366 314 V 368" stroke="var(--wizard-icon-hour, #1e293b)" stroke-width="30" stroke-linecap="round" />
      <path d="M 366 368 L 410 392" stroke="var(--wizard-icon-min, #334155)" stroke-width="30" stroke-linecap="round" />
    </svg>
  `;
}

function renderSetupWizard() {
  const stepTitles = [
    'Selamat Datang',
    'Pilih Personil',
    'Tema',
    'Notifikasi & Pengingat',
  ];
  const progressBars = [1, 2, 3, 4]
    .map((n) => `<span class="wizard-progress-seg ${n <= setupStep ? 'is-active' : ''}"></span>`)
    .join('');

  let bodyHtml = '';
  let footerHtml = '';

  if (setupStep === 1) {
    bodyHtml = `
      <div class="wizard-hero-card">
        <div class="wizard-hero-icon">
          ${buildWizardBrandIconSvgMarkup()}
        </div>
        <div class="wizard-welcome-head">
          <h1 class="wizard-heading wizard-heading-welcome">
            <span>Selamat datang di myShift</span>
            ${iconSvg('waving-hand', '1.05em')}
          </h1>
          <p class="wizard-subtitle">Aplikasi monitoring schedule shift Urea 1B</p>
        </div>
        <div class="wizard-feature-list">
          <div class="wizard-feature-row">
            ${iconSvg('tab-mine', 20)}
            <span>Jadwal pribadi dan semua personil dari spreadsheet schedule shift</span>
          </div>
          <div class="wizard-feature-row">
            ${iconSvg('tab-yearly', 20)}
            <span>Jadwal shift tahunan beserta tanggal merah</span>
          </div>
          <div class="wizard-feature-row">
            ${iconSvg('bell', 20)}
            <span>Info perubahan jadwal dan pengingat jadwal shift</span>
          </div>
          <div class="wizard-feature-row">
            ${iconSvg('widget', 20)}
            <span>Widget kalender home screen Android dengan tema otomatis</span>
          </div>
        </div>
      </div>
    `;
    footerHtml = `
      <button type="button" class="btn-emerald" data-wizard-next="2">
        <span>Mulai Pengaturan</span>
        ${iconSvg('btn-arrow-right', 18)}
      </button>
    `;
  } else if (setupStep === 2) {
    bodyHtml = `
      <div>
        <h1 class="wizard-heading wizard-heading-with-icon">${iconSvg('user', 20)}<span>Pilih Personil</span></h1>
        <p class="wizard-lead" style="margin-top:4px;font-size:var(--text-md);">
          Pilih 1 nama personil yang jadwalnya akan dipantau di HP ini.
        </p>
      </div>

      <div class="wizard-step2-wrap">
        <div class="search-input-wrap">
          <span class="search-input-icon">${iconSvg('search', 16)}</span>
          <input
            id="onboarding-search"
            type="search"
            class="text-input"
            placeholder="Cari nama atau NIK..."
            value="${escapeHtml(onboardingSearch)}"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="search"
          />
        </div>

        <div id="wizard-personnel-list" class="wizard-personnel-list" role="listbox" aria-label="Daftar personil">
          ${renderWizardPersonnelListHtml()}
        </div>
      </div>
    `;
    footerHtml = `
      <button type="button" class="btn-secondary" data-wizard-prev="1">
        ${iconSvg('btn-arrow-left', 18)}
        <span>Kembali</span>
      </button>
      <button type="button" class="btn-emerald" data-wizard-next="3" ${onboardingSelectedNik ? '' : 'disabled'}>
        <span>Lanjut</span>
        ${iconSvg('btn-arrow-right', 18)}
      </button>
    `;
  } else if (setupStep === 3) {
    bodyHtml = `
      <div>
        <h1 class="wizard-heading wizard-heading-with-icon">${iconSvg('theme', 20)}<span>Tema</span></h1>
        <p class="wizard-lead" style="margin-top:4px;font-size:var(--text-md);">
          Pilih mode Otomatis, Terang, atau Gelap.
        </p>
      </div>

      <div class="segmented-control" role="group" aria-label="Pilihan tema">
        <button type="button" class="segmented-btn ${state.themeMode === 'auto' ? 'is-active' : ''}" data-set-theme="auto">Otomatis</button>
        <button type="button" class="segmented-btn ${state.themeMode === 'light' ? 'is-active' : ''}" data-set-theme="light">Terang</button>
        <button type="button" class="segmented-btn ${state.themeMode === 'dark' ? 'is-active' : ''}" data-set-theme="dark">Gelap</button>
      </div>

      <div class="theme-preview-card" aria-label="Pratinjau langsung tema">
        <div class="theme-preview-header">
          <span>Pratinjau Langsung</span>
        </div>
        <div class="theme-preview-row">
          <div class="theme-preview-cell">
            <span class="day-num">1</span>
            ${renderShiftPill('P', 'P')}
          </div>
          <div class="theme-preview-cell">
            <span class="day-num">2</span>
            ${renderShiftPill('S', 'S')}
          </div>
          <div class="theme-preview-cell">
            <span class="day-num">3</span>
            ${renderShiftPill('M', 'M')}
          </div>
          <div class="theme-preview-cell">
            <span class="day-num">4</span>
            ${renderShiftPill('OFF', 'OFF')}
          </div>
          <div class="theme-preview-cell">
            <span class="day-num">5</span>
            ${renderShiftPill('SPPD', 'CYAN', 'is-preview-sppd')}
          </div>
        </div>
        <div style="font-size:var(--text-sm);color:var(--text-secondary);">
          Setelan tema bisa diubah kapan saja lewat tab Pengaturan.
        </div>
      </div>
    `;
    footerHtml = `
      <button type="button" class="btn-secondary" data-wizard-prev="2">
        ${iconSvg('btn-arrow-left', 18)}
        <span>Kembali</span>
      </button>
      <button type="button" class="btn-emerald" data-wizard-next="4">
        <span>Lanjut</span>
        ${iconSvg('btn-arrow-right', 18)}
      </button>
    `;
  } else {
    const permStatus = getNotificationPermissionStatus();
    const permLabel = getNotificationStatusLabel(permStatus);

    bodyHtml = `
      <div>
        <h1 class="wizard-heading wizard-heading-with-icon">${iconSvg('bell', 20)}<span>Notifikasi &amp; Pengingat</span></h1>
        <p class="wizard-lead" style="margin-top:4px;font-size:var(--text-md);">
          Aktifkan info perubahan jadwal dan pengingat jadwal shift besok.
        </p>
      </div>

      <div class="toggle-card">
        <div class="toggle-card-info">
          <div class="toggle-card-title">Info Perubahan Jadwal</div>
          <div class="toggle-card-desc">Kabar langsung ke HP saat jadwal Anda berubah atau diperbarui.</div>
        </div>
        <button
          type="button"
          class="switch-btn ${state.notifyOnScheduleChange ? 'is-on' : ''}"
          data-toggle-notify="change"
          role="switch"
          aria-checked="${state.notifyOnScheduleChange ? 'true' : 'false'}"
          aria-label="Info perubahan jadwal"
        >
          <span class="switch-knob"></span>
        </button>
      </div>

      <div class="toggle-card">
        <div class="toggle-card-info">
          <div class="toggle-card-title">Pengingat Jadwal Shift</div>
          <div class="toggle-card-desc">${getReminderTimeHint()}</div>
        </div>
        <button
          type="button"
          class="switch-btn ${state.notifyHMinus1 ? 'is-on' : ''}"
          data-toggle-notify="h1"
          role="switch"
          aria-checked="${state.notifyHMinus1 ? 'true' : 'false'}"
          aria-label="Pengingat jadwal shift"
        >
          <span class="switch-knob"></span>
        </button>
      </div>

      <div class="notif-status-box">
        <div class="about-version-row">
          <span>Izin Notifikasi HP</span>
          <span class="about-source-pill ${permStatus === 'granted' ? 'is-live' : 'is-cache'}">${escapeHtml(permLabel)}</span>
        </div>
        <button
          type="button"
          id="btn-request-notif-permission"
          class="btn-secondary"
          style="width:100%;"
          ${permStatus === 'unsupported' ? 'disabled' : ''}
        >
          ${iconSvg('bell', 17)}
          <span>${permStatus === 'granted' ? 'Izin Notifikasi Sudah Aktif' : 'Aktifkan Izin Notifikasi'}</span>
        </button>
        <div style="font-size:var(--text-xs);line-height:1.5;color:var(--text-secondary);">
          Catatan: Aktifkan izin notifikasi di atas agar info perubahan jadwal dan pengingat shift berjalan lancar di HP Anda.
        </div>
      </div>
    `;
    footerHtml = `
      <button type="button" class="btn-secondary" data-wizard-prev="3">
        ${iconSvg('btn-arrow-left', 18)}
        <span>Kembali</span>
      </button>
      <button type="button" id="btn-onboarding-save" class="btn-emerald" ${onboardingSelectedNik ? '' : 'disabled'}>
        ${iconSvg('btn-check', 18)}
        <span>Selesai &amp; Masuk</span>
      </button>
    `;
  }

  return `
    <div class="wizard-screen ${setupStep === 1 ? 'wizard-screen--step1' : ''}" aria-label="Setup Awal Aplikasi">
      <div class="wizard-topbar">
        <div class="wizard-step-meta">
          <span>Langkah ${setupStep} dari 4</span>
          <span>${escapeHtml(stepTitles[setupStep - 1] || '')}</span>
        </div>
        <div class="wizard-progress-track" aria-hidden="true">${progressBars}</div>
      </div>

      ${setupStep === 1 ? `<div class="wizard-confetti-stage" aria-hidden="true">${buildWizardConfettiSvgMarkup()}</div>` : ''}

      <div class="wizard-body">${bodyHtml}</div>

      <div class="wizard-footer">
        <div class="wizard-footer-inner">${footerHtml}</div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   Header & Tab Renderers
   ========================================================================== */

function renderBackHomeButtonHtml(label = 'Kembali ke Shift Saya') {
  return `
    <button
      type="button"
      id="btn-back-home"
      class="icon-btn-circle"
      aria-label="${label}"
      title="Kembali"
    >
      ${iconSvg('arrow-left', 18)}
    </button>
  `;
}

function renderSyncButtonHtml() {
  return `
    <button
      type="button"
      id="btn-sync"
      class="icon-btn-circle ${isSyncing ? 'is-spinning' : ''}"
      aria-label="Perbarui jadwal"
      title="Perbarui jadwal"
      ${isSyncing ? 'disabled aria-busy="true"' : ''}
    >
      ${iconSvg('refresh', 18)}
    </button>
  `;
}

function renderHeader(person) {
  if (state.activeTab === 'people') {
    const isAtMin = isRosterAtMinMonth();
    return `
      <header class="top-header">
        <div class="top-header-inner">
          <div class="header-left">
            <button type="button" id="btn-roster-formation" class="icon-btn-circle" aria-haspopup="dialog" aria-label="Formasi Shift yang sedang berjalan" title="Formasi Shift">
              ${iconSvg('group', 21)}${renderNewDot('formation')}
            </button>
          </div>
          <div class="header-center">
            <div class="month-picker-bar">
              <button type="button" class="month-nav-btn ${isAtMin ? 'is-locked' : ''}" data-roster-step="-1" aria-label="Bulan sebelumnya" aria-disabled="${isAtMin}">
                ${iconSvg('chevron-left', 18)}
              </button>
              <span class="roster-month" aria-live="polite">${escapeHtml(formatMonthPickerLabel(roster.year, roster.monthIndex))}</span>
              <button type="button" class="month-nav-btn" data-roster-step="1" aria-label="Bulan berikutnya">
                ${iconSvg('chevron-right', 18)}
              </button>
            </div>
          </div>
          <div class="header-right">
            <button type="button" id="btn-roster-full" class="icon-btn-circle" aria-label="Lihat layar penuh" title="Layar penuh">
              ${iconSvg('expand', 20)}${renderNewDot('rosterFull')}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  if (state.activeTab === 'yearly') {
    const year = state.yearlyViewYear;
    const isMinYear = year <= MIN_YEAR;
    const activeGroup = sanitizeGroup(state.yearlySelectedGroup, person.nik, hubData);

    return `
      <header class="top-header">
        <div class="top-header-inner has-wide-left">
          <div class="header-left">
            <div class="select-wrap">
              <select id="select-yearly-group" class="group-select" aria-label="Pilih grup shift tahunan">
                ${SHIFT_GROUPS.map(
                  (g) => `<option value="${g}" ${g === activeGroup ? 'selected' : ''}>Grup ${g}</option>`
                ).join('')}
              </select>
              <span class="select-chevron">${iconSvg('chevron-down', 15)}</span>
            </div>
          </div>

          <div class="header-center">
            <div class="year-picker-bar">
              <button
                type="button"
                id="btn-prev-year"
                class="month-nav-btn ${isMinYear ? 'is-locked' : ''}"
                aria-label="Tahun sebelumnya"
                aria-disabled="${isMinYear ? 'true' : 'false'}"
              >
                ${iconSvg('chevron-left', 17)}
              </button>
              <span class="mp-year-label" style="padding:0 8px;">${year}</span>
              <button type="button" id="btn-next-year" class="month-nav-btn" aria-label="Tahun berikutnya">
                ${iconSvg('chevron-right', 17)}
              </button>
            </div>
          </div>

          <div class="header-right">
            <button type="button" id="btn-year-full" class="icon-btn-circle" aria-label="Lihat setahun untuk semua grup, layar penuh" title="Layar penuh">
              ${iconSvg('expand', 20)}${renderNewDot('yearFull')}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  if (state.activeTab === 'settings') {
    return `
      <header class="top-header">
        <div class="top-header-inner">
          <div class="header-left">${renderBackHomeButtonHtml()}</div>
          <div class="header-center">
            <h1 class="header-page-title">Pengaturan</h1>
          </div>
          <div class="header-right">
            <button type="button" id="btn-help" class="icon-btn-circle" aria-label="Buka bantuan" title="Bantuan">
              ${iconSvg('help', 20)}${renderNewDot('help')}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  if (state.activeTab === 'help') {
    const isSearching = helpQuery !== null;
    return `
      <header class="top-header">
        <div class="top-header-inner ${isSearching ? 'is-search' : ''}">
          <div class="header-left">${renderBackHomeButtonHtml('Kembali')}</div>
          ${
            isSearching
              ? `<div class="header-center">
                  <input id="help-search" type="search" class="text-input" placeholder="Cari di Bantuan..." aria-label="Cari di Bantuan" value="${escapeHtml(helpQuery)}"
                    autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" />
                </div>`
              : '<div class="header-center"><h1 class="header-page-title">Bantuan</h1></div>'
          }
          <div class="header-right">
            <button type="button" id="btn-help-search" class="icon-btn-circle" aria-label="${isSearching ? 'Tutup pencarian' : 'Cari di Bantuan'}">
              ${iconSvg(isSearching ? 'close' : 'search', 20)}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  const isOvertimeView = state.activeTab === 'overtime';
  const isHistoryView = state.activeTab === 'history';
  const isAtMinMonth = state.viewYear === MIN_YEAR && state.viewMonth === MIN_MONTH;
  const monthTitle = formatMonthPickerLabel(state.viewYear, state.viewMonth);
  const hasUnread = hasUnreadChangesInMonth(person, state.viewYear, state.viewMonth);

  const leftButtonHtml = isHistoryView || isOvertimeView
    ? renderBackHomeButtonHtml()
    : `
        <button
          type="button"
          id="btn-open-history"
          class="icon-btn-circle"
          aria-label="Buka riwayat perubahan"
          title="Riwayat perubahan"
        >
          ${iconSvg('tab-history', 18)}
          ${hasUnread ? '<span class="header-badge-dot" aria-hidden="true"></span>' : ''}
        </button>
      `;

  return `
    <header class="top-header">
      <div class="top-header-inner">
        <div class="header-left">${leftButtonHtml}</div>

        <div class="header-center">
          <div class="month-picker-bar">
            <button
              type="button"
              id="btn-prev-month"
              class="month-nav-btn ${isAtMinMonth ? 'is-locked' : ''}"
              aria-label="Bulan sebelumnya"
              aria-disabled="${isAtMinMonth ? 'true' : 'false'}"
            >
              ${iconSvg('chevron-left', 18)}
            </button>
            <button
              type="button"
              id="btn-open-month-picker"
              class="month-label-btn"
              aria-label="Pilih bulan dan tahun"
            >
              <span class="month-label-text">${escapeHtml(monthTitle)}</span>
            </button>
            <button
              type="button"
              id="btn-next-month"
              class="month-nav-btn"
              aria-label="Bulan berikutnya"
            >
              ${iconSvg('chevron-right', 18)}
            </button>
          </div>
        </div>

        <div class="header-right">${
          isOvertimeView
            ? `<button type="button" class="icon-btn-circle" data-open-wage aria-haspopup="dialog" aria-label="Data Upah" title="Data Upah">${iconSvg('wallet', 20)}</button>`
            : renderSyncButtonHtml()
        }</div>
      </div>
    </header>
  `;
}

const CALENDAR_ROWS = 6;
// Baris tak terlihat yang memberi bulan tanpa jadwal tinggi yang sama dengan kalender biasa
const EMPTY_MONTH_SIZER_HTML = `<div class="empty-month-sizer" aria-hidden="true">${`
  <div class="day-cell">
    <div class="day-cell-top"><span class="day-num">0</span></div>
    <div class="day-cell-shift">${renderShiftPill('P', 'P')}</div>
  </div>
`.repeat(CALENDAR_ROWS)}</div>`;

// Januari 2027 adalah bulan pertama; sebelum itu tidak ada "hari ini" untuk dituju
function canReturnToToday() {
  const { realYear, realMonthIndex } = getRealCurrentContext();
  return (
    getRealWibNow().year >= MIN_YEAR &&
    (state.viewYear !== realYear || state.viewMonth !== realMonthIndex)
  );
}

// Isi bingkai kalender untuk satu bulan; dipakai juga untuk bulan sebelah saat swipe
function renderMonthBodyHtml(person, year, monthIndex) {
  const published = isMonthPublished(year, monthIndex, hubData);
  const showGoldShift = Boolean(state.goldShiftEnabled);
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const firstWeekday = getDayOfWeekIndex(year, monthIndex, 1);
  const todayKey = getRealTodayKey();

  const currentMap = getMonthScheduleMap(person, year, monthIndex, hubData);

  // Soft Preview bulan sebelumnya & berikutnya
  const prevYear = monthIndex === 0 ? year - 1 : year;
  const prevMonth = monthIndex === 0 ? 11 : monthIndex - 1;
  const canShowPrevAdjacent = prevYear >= MIN_YEAR; // Januari 2027 tidak menampilkan sisa Desember 2026
  const prevDaysInMonth = getDaysInMonth(prevYear, prevMonth);
  const prevMap = canShowPrevAdjacent
    ? getMonthScheduleMap(person, prevYear, prevMonth, hubData)
    : {};

  const nextYear = monthIndex === 11 ? year + 1 : year;
  const nextMonth = monthIndex === 11 ? 0 : monthIndex + 1;
  const nextMap = getMonthScheduleMap(person, nextYear, nextMonth, hubData);

  const cellsHtml = [];
  const lineHtml = (cellClass = '') => `<i${cellClass ? ` class="${cellClass}"` : ''}></i>`;

  // Leading cells
  for (let i = 0; i < firstWeekday; i++) {
    if (!canShowPrevAdjacent) {
      cellsHtml.push(`<div class="day-cell is-empty" aria-hidden="true"></div>`);
    } else {
      const prevDay = prevDaysInMonth - firstWeekday + 1 + i;
      const prevDetail = prevMap[prevDay];
      const shiftHtml = prevDetail?.code
        ? renderShiftPill(
            prevDetail.code,
            prevDetail.category,
            prevDetail.isGold && showGoldShift ? 'is-compact is-gold' : 'is-compact'
          )
        : '';
      cellsHtml.push(`
        <div class="day-cell is-adjacent" aria-hidden="true">
          <div class="day-cell-top"><span class="day-num">${prevDay}</span></div>
          <div class="day-cell-shift">${shiftHtml}</div>
        </div>
      `);
    }
  }

  // Active month cells
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = makeDateKey(year, monthIndex, d);
    const isToday = dateKey === todayKey;
    const detail = currentMap[d];
    const isHoliday = Boolean(detail?.isHoliday);

    const jointLeave = getJointLeaveStatus(dateKey, hubData);
    const hasUnread = Boolean(
      published && detail && isDateChangesUnread(state, person.nik, dateKey, detail.edits)
    );
    const goldClass = published && showGoldShift && detail?.isGold ? 'is-gold' : '';
    const shiftPill = published
      ? renderShiftPill(detail?.code, detail?.category, goldClass)
      : renderShiftPill(null, 'NONE');
    const holidayLabelSuffix =
      isHoliday && detail?.holidayName ? `, libur ${escapeHtml(detail.holidayName)}` : jointLeave ? `, ${getJointLeaveName(dateKey, hubData).replace('*', ', menunggu surat keputusan')}` : '';

    cellsHtml.push(`
      <button
        type="button"
        class="day-cell is-interactive ${isToday ? 'is-today' : ''} ${isHoliday || jointLeave === 'official' ? 'is-holiday' : ''} ${jointLeave ? 'is-joint' : ''}"
        data-open-day="${dateKey}"
        aria-label="Tanggal ${formatDateDDMMYYYY(dateKey)}, shift ${published && detail?.code ? detail.code : 'belum tersedia'}${holidayLabelSuffix}"
      >
        <div class="day-cell-top">
          <span class="day-num">${d}</span>
          ${hasUnread ? '<span class="day-change-dot" title="Perubahan jadwal belum dibaca"></span>' : ''}
        </div>
        <div class="day-cell-shift">${shiftPill}</div>
      </button>
    `);
  }

  // Selalu 6 baris supaya tinggi bingkai sama di semua bulan
  const totalSoFar = firstWeekday + daysInMonth;
  const trailingCount = CALENDAR_ROWS * 7 - totalSoFar;
  for (let i = 1; i <= trailingCount; i++) {
    const nextDetail = nextMap[i];
    const shiftHtml = nextDetail?.code
      ? renderShiftPill(
          nextDetail.code,
          nextDetail.category,
          nextDetail.isGold && showGoldShift ? 'is-compact is-gold' : 'is-compact'
        )
      : '';
    cellsHtml.push(`
      <div class="day-cell is-adjacent" aria-hidden="true">
        <div class="day-cell-top"><span class="day-num">${i}</span></div>
        <div class="day-cell-shift">${shiftHtml}</div>
      </div>
    `);
  }

  if (published) {
    const linesHtml =
      lineHtml(canShowPrevAdjacent ? 'is-adjacent' : '').repeat(firstWeekday) +
      lineHtml().repeat(daysInMonth) +
      lineHtml('is-adjacent').repeat(trailingCount);
    return `<div class="calendar-lines" aria-hidden="true">${linesHtml}</div><div class="calendar-grid">${cellsHtml.join('')}</div>`;
  }
  return `
    <div class="empty-month-frame">
      ${EMPTY_MONTH_SIZER_HTML}
      <div class="empty-month-state">
        ${iconSvg('tab-calendar', 28)}
        <h2 class="empty-month-title">Jadwal ${escapeHtml(formatMonthPickerLabel(year, monthIndex))} Belum Tersedia</h2>
        <p class="empty-month-desc">
          Jadwal resmi bulan ini belum tersedia. Ketuk tombol muat ulang di kanan atas untuk mengecek lagi.
        </p>
      </div>
    </div>
  `;
}

function renderSourceBannerHtml() {
  return isUsingCacheFallback
    ? `
      <div class="cache-status-strip" role="status">
        <span class="cache-status-dot" aria-hidden="true"></span>
        <span>Menampilkan data tersimpan${hubData.lastSyncFormatted && hubData.lastSyncFormatted !== '-' ? ` (Diperbarui ${escapeHtml(hubData.lastSyncFormatted)})` : ''}</span>
      </div>
    `
    : '';
}

// Tombol mengambang yang sama untuk Shift Saya dan Shift Bulanan
function renderTodayButtonHtml(id) {
  return `<button type="button" id="${id}" class="today-btn" aria-label="Kembali ke bulan ini">Hari ini</button>`;
}

function renderMonthlyTab(person) {
  const year = state.viewYear;
  const monthIndex = state.viewMonth;
  const showGoldShift = Boolean(state.goldShiftEnabled);
  const weekdayHeaders = WEEKDAYS_SHORT_ID.map(
    (day, idx) => `<div class="weekday-cell ${idx === 0 || idx === 6 ? 'is-weekend' : ''}">${day}</div>`
  ).join('');

  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);
  // Grup dan posisi bisa berpindah tiap bulan, jadi hanya diambil dari jadwal bulan itu
  const activeGroupLabel = assignment ? `Grup ${assignment.group || '-'}` : 'Grup dan posisi belum tersedia';
  const activeRoleCode = assignment?.roleCode || '';
  const activeRoleFull = assignment?.roleLabel || 'Posisi belum tersedia';

  const missingPersonBannerHtml = person?.missingFromHub && hubData.sourceMode !== 'baseline'
    ? `
      <div class="cache-status-strip" role="status">
        <span class="cache-status-dot" aria-hidden="true"></span>
        <span>NIK ${escapeHtml(person.nik)} tidak ada di data jadwal terbaru. Hubungi pengelola jadwal atau ganti personil di Pengaturan.</span>
      </div>
    `
    : '';

  const showToday = canReturnToToday();
  return `
    ${showToday ? renderTodayButtonHtml('btn-today') : ''}
    <div id="ptr-indicator" class="ptr-indicator" aria-hidden="true">
      <span class="ptr-pill">
        ${iconSvg('refresh', 15)}
        <span id="ptr-label">Tarik untuk perbarui</span>
      </span>
    </div>
    <div id="monthly-ptr-stage" class="monthly-ptr-stage${showToday ? ' has-today-btn' : ''}">
      <section class="calendar-shell" aria-label="Kalender jadwal bulanan">
        <div class="calendar-weekdays">${weekdayHeaders}</div>
        <div class="calendar-body">${renderMonthBodyHtml(person, year, monthIndex)}</div>
        <div class="calendar-footer-meta" aria-label="Informasi grup dan posisi bulan aktif">
          <span class="calendar-footer-group">
            ${iconSvg('group', 16)}
            <span>${escapeHtml(activeGroupLabel)}</span>
          </span>
          ${assignment ? `<span class="calendar-footer-role">
            ${iconSvg(getRoleIconName(activeRoleCode), 16)}
            <span class="calendar-footer-role-text">${escapeHtml(activeRoleFull)}</span>
          </span>` : ''}
        </div>
      </section>

      ${missingPersonBannerHtml}
      ${renderSourceBannerHtml()}
      ${renderOvertimeCardHtml(person)}

      <section class="surface-card" style="margin-top:12px;">
        <h2 class="card-title">
          <button type="button" id="btn-legend" class="legend-toggle" aria-expanded="${isLegendOpen}" aria-controls="shift-legend">
            ${iconSvg('palette', 17)}<span>Keterangan Kode Shift</span>${iconSvg('chevron-down', 18)}
          </button>
        </h2>
        <div id="shift-legend" class="legend-grid" ${isLegendOpen ? '' : 'hidden'}>
          <span class="legend-item"><span class="shift-pill is-compact shift-cat-P">P</span> Pagi</span>
          <span class="legend-item"><span class="shift-pill is-compact shift-cat-S">S</span> Sore</span>
          <span class="legend-item"><span class="shift-pill is-compact shift-cat-M">M</span> Malam</span>
          <span class="legend-item"><span class="shift-pill is-compact shift-cat-OFF">OFF</span> Libur</span>
          <span class="legend-item"><span class="shift-pill is-compact shift-cat-I">I</span> Lembur Pagi</span>
          <span class="legend-item"><span class="shift-pill is-compact shift-cat-II">II</span> Lembur Malam</span>
          ${showGoldShift ? '<span class="legend-item"><span class="shift-pill is-compact shift-cat-P is-gold">P</span> Libur Nasional / OFF Masuk</span>' : ''}
          <span class="legend-item"><span class="day-change-dot" style="margin-top:0;"></span> Perubahan belum dibaca</span>
        </div>
      </section>
    </div>
  `;
}

/* ==========================================================================
   Rekap Lembur: hanya jadwal pengguna sendiri. Data upah tidak pernah meninggalkan HP.
   ========================================================================== */

let overtimeStore = loadOvertimeStore();
let wageDraft = null; // Isian Data Upah yang belum disimpan
const WAGE_MAX_DIGITS = 9;

function getOvertimeProfile() {
  return overtimeStore.people[state.lockedNik] || {};
}

function saveOvertimeProfile(patch) {
  const people = { ...overtimeStore.people, [state.lockedNik]: { ...getOvertimeProfile(), ...patch } };
  return updateOvertimeStore({ people });
}

function updateOvertimeStore(patch) {
  const next = { ...overtimeStore, ...patch };
  if (!saveOvertimeStore(next)) {
    showToast('error', 'Gagal menyimpan. Penyimpanan HP penuh atau diblokir.');
    return false;
  }
  overtimeStore = next;
  return true;
}

/** PWA tidak bisa memasang pengingat di HP, jadi waktunya berbeda dari APK. */
const getReminderTimeHint = () =>
  isNativeAndroidApp() ? '12 jam sebelum masuk, shift Sore 8 jam.' : 'Muncul saat aplikasi dibuka sehari sebelum masuk.';

function getViewedOvertime(person) {
  return getMonthOvertime(person, state.viewYear, state.viewMonth, hubData);
}

const formatDigits = (value) => String(value || '').replace(/\B(?=(\d{3})+$)/g, '.');
const formatRupiah = (value) => `Rp ${formatDigits(value)}`;
const formatClock = (hour) => `${String(hour > 24 ? hour - 24 : hour).padStart(2, '0')}:00`;

function renderOvertimeCardHtml(person) {
  const { published, days, hours } = getViewedOvertime(person);
  if (!published) return '';
  const { realYear, realMonthIndex } = getRealCurrentContext();
  const isCurrent = state.viewYear === realYear && state.viewMonth === realMonthIndex;
  const when = isCurrent ? 'bulan ini' : `di ${MONTH_NAMES_ID[state.viewMonth]}`;
  return `
    <button type="button" id="btn-open-overtime" class="overtime-card">
      ${iconSvg('overtime', 20)}
      <span><b>Rekap Lembur &amp; KJK <i class="beta-tag">Beta</i>${renderNewDot('overtime')}</b><small>${days ? `${days} hari, ${hours} jam ${when}` : `Belum ada lembur ${when}`}</small></span>
      ${iconSvg('chevron-right', 18)}
    </button>
  `;
}

const isPendingJointLeave = (holiday) => Boolean(holiday.isJointLeave && holiday.name.endsWith('*'));
const PENDING_JOINT_LEAVE_LABEL = 'Cuti bersama belum resmi';
const HOLIDAY_TYPE_LABELS = { holiday: 'Tanggal merah', jointLeave: 'Cuti bersama' };

function getOvertimeHolidayLabel(entry, part) {
  if (part.kind !== 'rest' || !part.holidayType) return '';
  const label = HOLIDAY_TYPE_LABELS[part.holidayType];
  const { monthIndex, day } = parseDateKey(part.dateKey);
  // Dua tanggal dalam satu shift malam: keduanya diberi tanggal supaya jelas
  const isOnlyDate = entry.parts.every((other) => !other.holidayType || other.dateKey === part.dateKey);
  return part.dateKey === entry.dateKey && isOnlyDate ? label : `${label} ${day} ${MONTH_NAMES_ID[monthIndex]}`;
}

// Di tanggal 1, jam 00:00–07:00 milik shift malam akhir bulan lalu
const getOvertimeShiftDateKey = (entry) => entry.parts[entry.parts.length - 1]?.shiftDateKey || entry.dateKey;

const formatOvertimePartTime = (part) => `${formatClock(part.start)} – ${formatClock(part.end)}`;

const formatDecimal = (value) => String(value).replace('.', ',');

function getOvertimeRates() {
  const { wage } = getOvertimeProfile();
  const hourly = getHourlyWage(wage);
  return { wage, hourly, isFlat: isFlatRateGrade(wage?.grade), showAmount: hourly > 0 && !overtimeStore.hideAmount };
}

/** Cukup sekali di ringkasan: uraian lembur dan KJK hanya dibuka dari sana. */
const renderEstimateNote = () =>
  `<p class="overtime-note is-estimate">${iconSvg('info', 15)}<span>Nominal lembur dan KJK <b>hanya perkiraan</b>, bukan patokan.</span></p>`;

function renderOvertimeDetailHeader(title) {
  return `
    <div class="modal-header">
      <h2 class="modal-title">${iconSvg('overtime', 19)}<span>${title}</span></h2>
      <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
    </div>
  `;
}

/**
 * Kolom Jam I-IV (khusus JG 8-12) dan hitungannya; kosong sebelum data upah diisi.
 * `totalLabel` diisi bila hitungan ini sudah totalnya, supaya nominalnya tidak ditulis dua kali.
 */
function renderOvertimeCalcHtml({ hours, weight, tiers }, pay, { hourly, isFlat, showAmount }, totalLabel = '') {
  if (!hourly) return '';
  const rate = showAmount ? formatRupiah(Math.round(hourly)) : isFlat ? 'tarif' : 'upah per jam';
  const tiersHtml = isFlat
    ? ''
    : `<div class="overtime-tiers">${tiers
        .map((count, tier) => `<div class="${count ? '' : 'is-empty'}"><small>Jam ${['I', 'II', 'III', 'IV'][tier]}</small><b>${formatDecimal(count)}</b><small>x ${formatDecimal(OVERTIME_MULTIPLIERS[tier])}</small></div>`)
        .join('')}</div>`;
  const formula = `${isFlat ? `${formatDecimal(hours)} jam` : formatDecimal(weight)} x ${rate}`;
  return totalLabel
    ? `${tiersHtml}<div class="overtime-part-row is-total is-final"><span>${totalLabel}<small>${formula}</small></span><strong>${showAmount ? formatRupiah(pay) : 'Rp ***'}</strong></div>`
    : `${tiersHtml}<div class="overtime-part-row is-total"><span>${formula}</span>${showAmount ? `<b>${formatDigits(pay)}</b>` : ''}</div>`;
}

function renderOvertimeDetailTotal({ hours }, total, { hourly, showAmount }) {
  return `
    <section class="overtime-part">
      <div class="overtime-part-row is-total is-final"><span>Total ${formatDecimal(hours)} jam</span>${hourly ? `<strong>${showAmount ? formatRupiah(total) : 'Rp ***'}</strong>` : ''}</div>
    </section>
  `;
}

const DETAIL_WAGE_BUTTON = '<button type="button" id="btn-detail-wage" class="btn-emerald">Isi Data Upah</button>';

/** Uraian jam lembur satu tanggal, susunannya mengikuti slip lembur. */
function renderOvertimeDetailHtml(person) {
  const dateKey = activeModal.payload;
  const entry = getViewedOvertime(person).entries.find((item) => item.dateKey === dateKey);
  const header = renderOvertimeDetailHeader(formatDateFull(dateKey));
  // Jadwalnya bisa berubah selagi jendela ini terbuka
  if (!entry) return `${header}<div class="modal-body"><p class="confirm-text">Tidak ada lembur lagi di tanggal ini.</p></div>`;

  const rates = getOvertimeRates();
  const shiftDateKey = getOvertimeShiftDateKey(entry);
  const shiftDate = parseDateKey(shiftDateKey);
  // "(+4 Jam)" dibuang: jam P+ dan M+ sudah memuatnya
  const shiftHours = getDayScheduleDetail(person, shiftDate.year, shiftDate.monthIndex, shiftDate.day, hubData).hours?.replace(' (+4 Jam)', '');
  const startedOn = shiftDateKey === dateKey ? '' : `Masuk ${shiftDate.day} ${MONTH_NAMES_ID[shiftDate.monthIndex]}, `;

  const total = getOvertimePay(entry, rates.wage);
  let unpaid = total - entry.bonus;
  const isSingle = entry.parts.length === 1 && !entry.bonus && rates.hourly > 0;
  const partsHtml = entry.parts
    .map((part, index) => {
      // Sisa pembulatan masuk potongan terakhir, supaya jumlahnya sama dengan total
      const pay = index === entry.parts.length - 1 ? unpaid : getOvertimePay(part, rates.wage);
      unpaid -= pay;
      const time = formatOvertimePartTime(part);
      return `
        <section class="overtime-part">
          <div class="overtime-part-row"><span>${part.isOff ? 'Masuk saat OFF' : getOvertimeHolidayLabel(entry, part) || 'Hari kerja'}${getJointLeaveStatus(part.dateKey, hubData) === 'pending' ? `<small>${PENDING_JOINT_LEAVE_LABEL}</small>` : ''}</span>${shiftHours === time ? '' : `<b>${time}</b>`}</div>
          ${renderOvertimeCalcHtml(part, pay, rates, isSingle ? `Total ${formatDecimal(part.hours)} jam` : '')}
        </section>
      `;
    })
    .join('');

  return `
    ${header}
    <div class="modal-body">
      <p class="overtime-shift">
        ${renderShiftPill(entry.code, entry.category, state.goldShiftEnabled && entry.isGold ? 'is-gold' : '')}
        <span>${entry.isUnknown ? 'Jam kerjanya tidak tertulis di jadwal' : `${startedOn}${escapeHtml(shiftHours || '')}`}</span>
      </p>
      ${partsHtml}
      ${
        entry.bonus && rates.hourly
          ? `<section class="overtime-part"><div class="overtime-part-row"><span>Kompensasi cuti bersama</span>${rates.showAmount ? `<b>${formatDigits(entry.bonus)}</b>` : ''}</div></section>`
          : ''
      }
      ${entry.hours && !isSingle ? renderOvertimeDetailTotal(entry, total, rates) : ''}
      ${rates.hourly ? '' : DETAIL_WAGE_BUTTON}
      <button type="button" id="btn-overtime-day" class="formation-btn">${iconSvg('tab-calendar', 18)}<span>Detail tanggal</span>${iconSvg('chevron-right', 18)}</button>
    </div>
  `;
}

/** Kartu KJK, terpisah dari kartu lembur karena hitungannya berbeda. */
function renderExcessCardHtml(excess) {
  const { wage, hourly, showAmount } = getOvertimeRates();
  return `
    <button type="button" id="btn-open-excess" class="surface-card overtime-excess">
      <span><span class="overtime-label">Estimasi KJK <i class="beta-tag">Beta</i></span><b>${excess.hours ? `${formatDecimal(excess.hours)} <small>jam</small>` : 'Tidak ada'}</b></span>
      ${excess.hours && hourly ? `<strong>${showAmount ? formatRupiah(getOvertimePay(excess, wage)) : 'Rp ***'}</strong>` : ''}
      ${iconSvg('chevron-right', 18)}
    </button>
  `;
}

function renderExcessDetailHtml(person) {
  const recap = getViewedOvertime(person);
  const { excess } = recap;
  const header = renderOvertimeDetailHeader(`KJK ${MONTH_NAMES_ID[state.viewMonth]} ${state.viewYear}`);
  if (!excess) return `${header}<div class="modal-body"><p class="confirm-text">Jadwal bulan ini belum tersedia.</p></div>`;
  const rates = getOvertimeRates();
  const pay = getOvertimePay(excess, rates.wage);
  const row = (label, hint, hours, isTotal = false) => `<div class="overtime-part-row ${isTotal ? 'is-total' : ''}"><span>${label}${hint ? `<small>${hint}</small>` : ''}</span><b>${hours} jam</b></div>`;
  return `
    ${header}
    <div class="modal-body">
      <section class="overtime-part">
        ${row('Jadwal shift grup', `${excess.workDays} shift x 8 jam`, excess.scheduledHours)}
        ${excess.extraHours ? row('Tambahan lembur', recap.entries.some((entry) => entry.isOff && entry.hours) ? 'Termasuk masuk saat OFF' : '', `+${excess.extraHours}`) : ''}
        ${row('Batas jam kerja', `40 jam/minggu selama ${excess.monthDays} hari`, `-${formatDecimal(excess.limitHours)}`)}
        ${row('Kelebihan jam kerja', '', formatDecimal(excess.hours), true)}
      </section>
      ${excess.hours && rates.hourly ? `<section class="overtime-part is-excess">${renderOvertimeCalcHtml(excess, pay, rates, 'Total')}</section>` : ''}
      ${excess.hours ? '' : `<p class="overtime-note">${iconSvg('info', 15)}<span>Jam kerja bulan ini belum melewati batas.</span></p>`}
      ${excess.hours && !rates.hourly ? DETAIL_WAGE_BUTTON : ''}
    </div>
  `;
}

/** Shift malam yang menyambung lewat tengah malam ditulis sekali, misalnya 23:00 – 07:00. */
function getOvertimeTimes(entry) {
  const spans = [];
  for (const part of entry.parts) {
    const last = spans[spans.length - 1];
    if (last?.end === 24 && part.start === 0 && part.dateKey > last.dateKey) spans[spans.length - 1] = { ...last, end: part.end };
    else spans.push(part);
  }
  return spans.map(formatOvertimePartTime);
}

function getOvertimeNotes(entry) {
  const holidayParts = entry.parts.filter((part) => getOvertimeHolidayLabel(entry, part));
  const [first, last] = [holidayParts[0], holidayParts[holidayParts.length - 1]];
  const isPair = first && first.dateKey !== last.dateKey && first.holidayType === last.holidayType;
  const [from, to] = isPair ? [parseDateKey(first.dateKey), parseDateKey(last.dateKey)] : [];
  const notes = new Set(
    isPair
      ? [`${HOLIDAY_TYPE_LABELS[first.holidayType]} ${from.day}–${to.day} ${MONTH_NAMES_ID[to.monthIndex]}`]
      : holidayParts.map((part) => getOvertimeHolidayLabel(entry, part))
  );
  if (getJointLeaveStatus(entry.dateKey, hubData) === 'pending') notes.add(PENDING_JOINT_LEAVE_LABEL);
  if (entry.isOff) notes.add('Masuk saat OFF');
  return [...notes].map((note, i) => (i ? note[0].toLowerCase() + note.slice(1) : note)).join(', ');
}

function renderOvertimeRowHtml(entry, { amount = '', isScheduled = false } = {}) {
  const times = entry.isUnknown
    ? ['Jam kerjanya tidak tertulis di jadwal']
    : getOvertimeTimes(entry);
  const notes = getOvertimeNotes(entry);
  return `
    <button type="button" class="history-item-btn overtime-row ${isScheduled ? 'is-scheduled' : ''}" data-open-overtime="${entry.dateKey}">
      <span class="history-item-left">
        <span class="history-date-title ${entry.isHoliday ? 'is-holiday' : ''} ${getJointLeaveStatus(entry.dateKey, hubData) ? 'is-joint' : ''}">${formatDateShortUpper(entry.dateKey).slice(0, 6)}</span>
        ${times.map((time) => `<span class="history-timestamp">${time}</span>`).join('')}
        ${notes ? `<span class="history-raw-note">${notes}</span>` : ''}
      </span>
      <span class="overtime-row-right">
        ${entry.hours ? `<span><b>${entry.hours} jam</b>${amount ? `<small>${amount}</small>` : ''}</span>` : ''}
        ${renderShiftPill(entry.code, entry.category, state.goldShiftEnabled && entry.isGold ? 'is-gold' : '')}
      </span>
    </button>
  `;
}

function renderOvertimeTab(person) {
  const recap = getViewedOvertime(person);
  const monthLabel = escapeHtml(formatMonthPickerLabel(state.viewYear, state.viewMonth));
  if (!recap.published) {
    return `
      <div class="surface-card empty-month-state">
        ${iconSvg('overtime', 28)}
        <h2 class="empty-month-title">Jadwal ${monthLabel} Belum Tersedia</h2>
        <p class="empty-month-desc">Rekap lembur muncul setelah jadwal bulan ini terbit.</p>
      </div>
    `;
  }

  const { wage } = getOvertimeProfile();
  const hasWage = getHourlyWage(wage) > 0;
  const showAmount = hasWage && !overtimeStore.hideAmount;
  const sumPay = (list) => list.reduce((sum, entry) => sum + getOvertimePay(entry, wage), 0);
  const now = Date.now();
  const isDone = (entry) => (entry.endsAt ? entry.endsAt <= now : entry.dateKey < getRealTodayKey());

  // Jumlah per bagian hanya berguna bila bagiannya dua; kalau satu, sama dengan ringkasan
  const renderSection = (title, list, isScheduled) => {
    if (!list.length) return '';
    const total = showAmount ? formatRupiah(sumPay(list)) : `${list.reduce((sum, entry) => sum + entry.hours, 0)} jam`;
    return `
      <h2 class="overtime-section-title">${title}${list.length < recap.entries.length ? `<span>${total}</span>` : ''}</h2>
      <div class="history-list overtime-list">
        ${list.map((entry) => renderOvertimeRowHtml(entry, { isScheduled, amount: showAmount && entry.hours ? formatDigits(getOvertimePay(entry, wage)) : '' })).join('')}
      </div>
    `;
  };

  const summaryHtml = hasWage
    ? `
      <div class="overtime-total">
        <div>
          <span class="overtime-label">Estimasi uang lembur <i class="beta-tag">Beta</i></span>
          <strong>${showAmount ? formatRupiah(sumPay(recap.entries) || '0') : 'Rp ***'}</strong>
        </div>
        <button type="button" id="btn-overtime-hide" class="icon-btn-circle" aria-pressed="${!showAmount}" aria-label="Sembunyikan nominal">
          ${iconSvg(showAmount ? 'eye' : 'eye-closed', 19)}
        </button>
      </div>
    `
    : `
      <h2 class="overtime-ask-title">Isi data upah dulu</h2>
      <p class="overtime-ask">Supaya nominal lembur dan KJK bisa dihitung. Hari dan jamnya tetap tampil.</p>
      <button type="button" class="btn-emerald" data-open-wage>Isi Data Upah</button>
    `;

  const infoNotes = [
    recap.workdayHours > WORKDAY_OVERTIME_LIMIT
      ? `Lembur hari kerja bulan ini ${recap.workdayHours} jam, melewati batas ${WORKDAY_OVERTIME_LIMIT} jam sebulan.`
      : '',
    recap.pendingJointLeaves.length
      ? `Cuti bersama tanggal ${recap.pendingJointLeaves.map((dateKey) => parseDateKey(dateKey).day).join(', ').replace(/, (\d+)$/, ' dan $1')} belum resmi, jadi belum dihitung sebagai tanggal merah.`
      : '',
    `Dihitung dari jadwal, belum termasuk crash program dan turn around.${
      recap.missesPreviousNight ? ' Lembur malam 31 Desember 2026 tidak terhitung karena jadwalnya tidak ada.' : ''
    }`,
  ].filter(Boolean);

  return `
    <section class="surface-card overtime-summary" aria-label="Rekap lembur ${monthLabel}">
      ${summaryHtml}
      <div class="overtime-counts">
        <div><span class="overtime-label">Hari lembur</span><b>${recap.days} <small>hari</small></b></div>
        <div><span class="overtime-label">Jam lembur</span><b>${recap.hours} <small>jam</small></b></div>
      </div>
    </section>
    ${recap.excess ? renderExcessCardHtml(recap.excess) : ''}
    ${hasWage ? renderEstimateNote() : ''}
    ${renderSection('Sudah dijalani', recap.entries.filter(isDone).reverse(), false)}
    ${renderSection('Terjadwal', recap.entries.filter((entry) => !isDone(entry)), true)}
    ${infoNotes.map((note) => `<p class="overtime-note">${iconSvg('info', 15)}<span>${note}</span></p>`).join('')}
  `;
}

function createWageDraft() {
  const { grade = '', base = '', allowance = '', rate = '' } = getOvertimeProfile().wage || {};
  return { grade: getGradeGroupKey(grade), base, allowance: allowance || getPresetAllowance(base), rate: rate || getPresetRate(grade) };
}

function openWageSheet() {
  wageDraft = createWageDraft();
  openTopLevelModal({ type: 'wage' });
}

function getWageDraftResult() {
  const hasRate = hasPresetRate(wageDraft.grade);
  const canSave = Boolean(wageDraft.grade && (hasRate ? wageDraft.rate : wageDraft.base));
  return { hasRate, canSave, hourly: formatRupiah(Math.round(getHourlyWage(wageDraft)) || '0') };
}

function renderWageSheetHtml() {
  // Riwayat browser bisa membuka sheet ini lagi tanpa lewat tombolnya
  wageDraft ||= createWageDraft();
  const { hasRate, canSave, hourly } = getWageDraftResult();
  const renderMoney = (key, label, hint = '', placeholder = '', tag = '') => `
    <label class="wage-field">
      <span>${label}</span>
      <span class="wage-money"><i>Rp</i><input type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" data-wage="${key}" value="${formatDigits(wageDraft[key])}" placeholder="${placeholder}" />${tag}</span>
      ${hint ? `<small>${hint}</small>` : ''}
    </label>
  `;
  return `
    <div class="modal-header">
      <h2 class="modal-title">${iconSvg('wallet', 19)}<span>Data Upah</span></h2>
      <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
    </div>
    <form id="wage-form" class="modal-body" novalidate>
      <label class="wage-field">
        <span>Job Grade</span>
        <span class="wage-select">
          <select id="wage-grade">
            <option value="" ${wageDraft.grade ? '' : 'selected'} disabled>Pilih JG</option>
            ${OVERTIME_GRADE_GROUPS.map(({ from, to }) => `<option value="${from}" ${from === wageDraft.grade ? 'selected' : ''}>JG ${from === to ? from : `${from}–${to}`}</option>`).join('')}
          </select>
          ${iconSvg('chevron-down', 16)}
        </span>
      </label>
      <div ${wageDraft.grade && !hasRate ? '' : 'hidden'}>
        ${renderMoney('base', 'Upah Pokok (UP)')}
        ${renderMoney('allowance', 'Tunjangan Tetap (TT)', 'Tunjangan Jabatan dan Kemahalan, masing-masing 0,5 x UP. Bisa diubah.', 'Auto (1 x UP)', `<span id="wage-auto" class="beta-tag" ${isAllowanceAuto() ? '' : 'hidden'}>Auto</span>`)}
        <p class="wage-hourly"><span>Upah per jam<br>1/173 x (UP + TT)</span><b id="wage-hourly">${hourly}</b></p>
      </div>
      <div ${hasRate ? '' : 'hidden'}>
        ${renderMoney('rate', 'Tarif lembur per jam', `Terisi dari PKB 2026-2028${wageDraft.grade >= 17 ? ' (tarif "mengganti")' : ''}, bisa diubah. ${isFlatRateGrade(wageDraft.grade) ? 'Dihitung jam x tarif.' : 'Dihitung progresif dengan pengali Jam I–IV.'}`)}
      </div>
      <button type="submit" id="btn-save-wage" class="btn-emerald" ${canSave ? '' : 'disabled'}>Simpan</button>
      <p class="wage-privacy">${iconSvg('lock', 14)}<span>Hanya tersimpan di HP ini</span></p>
      ${getOvertimeProfile().wage ? '<button type="button" id="btn-delete-wage" class="wage-delete">Hapus data upah</button>' : ''}
    </form>
  `;
}

// Titik ribuan disisipkan saat mengetik; kursor tetap di sebelah angka yang sama
function handleWageInput(input) {
  const digitsAfterCaret = input.value.slice(input.selectionStart ?? input.value.length).replace(/\D/g, '').length;
  const value = Number(input.value.replace(/\D/g, '').slice(0, WAGE_MAX_DIGITS));
  const text = formatDigits(value);
  if (input.value !== text) {
    input.value = text;
    let caret = text.length;
    for (let left = digitsAfterCaret; left > 0 && caret > 0; caret -= 1) if (text[caret - 1] !== '.') left -= 1;
    input.setSelectionRange(caret, caret);
  }
  const key = input.dataset.wage;
  // TT mengikuti UP selama belum diubah sendiri
  const followsBase = !wageDraft.allowance || isAllowanceAuto();
  wageDraft[key] = value || '';
  if (key === 'base' && followsBase) fillPresetAllowance();
  else toggleAutoTag();
  const { canSave, hourly } = getWageDraftResult();
  document.getElementById('wage-hourly').textContent = hourly;
  document.getElementById('btn-save-wage').disabled = !canSave;
}

const isAllowanceAuto = () => Boolean(wageDraft.allowance) && wageDraft.allowance === getPresetAllowance(wageDraft.base);

function toggleAutoTag() {
  document.getElementById('wage-auto').hidden = !isAllowanceAuto();
}

function fillPresetAllowance() {
  wageDraft.allowance = getPresetAllowance(wageDraft.base);
  modalRootEl.querySelector('[data-wage="allowance"]').value = formatDigits(wageDraft.allowance);
  toggleAutoTag();
}

function saveWage(wage) {
  if (!saveOvertimeProfile({ wage })) return;
  document.activeElement?.blur?.();
  navigateBackViaHistoryOrFallback(() => {
    activeModal = null;
    render();
  });
}

function submitWageForm() {
  const { canSave, hasRate } = getWageDraftResult();
  if (!canSave) return;
  const { grade, base, allowance, rate } = wageDraft;
  saveWage(hasRate ? { grade, rate: rate === getPresetRate(grade) ? '' : rate } : { grade, base, allowance: allowance === getPresetAllowance(base) ? '' : allowance });
}

function renderHistoryTab(person) {
  // getChangelogForMonth sudah terurut descending (terbaru di atas) & bebas duplikat/no-op
  const filtered = getChangelogForMonth(person, state.viewYear, state.viewMonth, hubData);

  const editsByDate = {};
  for (const e of filtered) {
    if (!editsByDate[e.dateKey]) editsByDate[e.dateKey] = [];
    editsByDate[e.dateKey].push(e);
  }

  const syncBannerHtml = isModalBackgroundSyncing
    ? `
      <div class="modal-sync-banner" role="status" aria-live="polite">
        <span class="modal-sync-spinner" aria-hidden="true"></span>
        <span>Memperbarui data jadwal...</span>
      </div>
    `
    : '';

  const unreadDateSet = new Set();
  for (const [dateKey, dateEdits] of Object.entries(editsByDate)) {
    if (isDateChangesUnread(state, person.nik, dateKey, dateEdits)) {
      unreadDateSet.add(dateKey);
    }
  }
  const unreadItemsCount = unreadDateSet.size;
  const shownDotForDate = new Set();

  const historyToolbarHtml =
    filtered.length > 0 && unreadItemsCount > 0
      ? `
        <div class="history-toolbar">
          <span class="history-toolbar-info">
            <span class="day-change-dot" style="margin-top:0;"></span>
            <span>${unreadItemsCount} perubahan belum dibaca</span>
          </span>
          <button type="button" id="btn-mark-all-history-read" class="history-mark-all-btn">
            <span>Tandai Semua Dibaca</span>
          </button>
        </div>
      `
      : '';

  return `
    ${syncBannerHtml}
    ${historyToolbarHtml}
    ${
      filtered.length === 0
        ? `
          <div class="surface-card empty-month-state">
            ${iconSvg('tab-history', 28)}
            <h2 class="empty-month-title">Belum Ada Riwayat Perubahan</h2>
            <p class="empty-month-desc">
              Bulan ${escapeHtml(formatMonthPickerLabel(state.viewYear, state.viewMonth))} belum memiliki riwayat perubahan jadwal.
            </p>
          </div>
        `
        : `
          <div class="history-list">
            ${filtered
              .map((item) => {
                const isDateUnread = unreadDateSet.has(item.dateKey);
                const showUnreadDot = isDateUnread && !shownDotForDate.has(item.dateKey);
                if (showUnreadDot) {
                  shownDotForDate.add(item.dateKey);
                }
                const hasRawDiff =
                  (item.oldRaw && item.oldRaw !== item.oldCode) ||
                  (item.newRaw && item.newRaw !== item.newCode);
                return `
                  <button type="button" class="history-item-btn" data-open-day="${escapeHtml(item.dateKey)}">
                    <div class="history-item-left">
                      <div class="history-date-title">
                        <span>${formatDateShortUpper(item.dateKey)}</span>
                        ${showUnreadDot ? '<span class="day-change-dot" style="margin-top:0;" title="Belum dibaca"></span>' : ''}
                      </div>
                      <div class="history-timestamp">
                        ${iconSvg('clock', 13)}
                        <span>Diubah ${escapeHtml(item.editedAt)}</span>
                      </div>
                      ${
                        hasRawDiff
                          ? `<div class="history-raw-note mono">${escapeHtml(item.oldRaw)} → ${escapeHtml(item.newRaw)}</div>`
                          : ''
                      }
                    </div>
                    <div class="history-transition">
                      ${renderShiftPill(item.oldCode, item.oldCategory)}
                      ${iconSvg('arrow-right', 15)}
                      ${renderShiftPill(item.newCode, item.newCategory)}
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        `
    }
  `;
}

/* ==========================================================================
   Tab Shift Bulanan: jadwal sebulan semua jabatan dalam satu tabel
   ========================================================================== */

// Bulan di tab ini sengaja terpisah dari Shift Saya dan tidak disimpan ke HP
const roster = { year: 0, monthIndex: 0, session: '' };

function isRosterAtMinMonth() {
  return roster.year === MIN_YEAR && roster.monthIndex === MIN_MONTH;
}

// Januari 2027 adalah bulan pertama, jadi sebelum itu tetap dibuka di sana
function getRosterHomeMonth() {
  const { year, monthIndex } = parseDateKey(getRealTodayKey());
  return year < MIN_YEAR ? { year: MIN_YEAR, monthIndex: MIN_MONTH } : { year, monthIndex };
}

// Dibuka pertama kali, hari berganti, atau ganti personil: mulai dari bulan berjalan
function openRoster(person) {
  const session = `${getRealTodayKey()}|${person.nik}`;
  if (roster.session !== session) Object.assign(roster, getRosterHomeMonth(), { session });
}

function stepRosterMonth(delta) {
  const next = new Date(Date.UTC(roster.year, roster.monthIndex + delta, 1));
  if (next.getUTCFullYear() < MIN_YEAR) return;
  if (next.getUTCFullYear() > MAX_PICKER_YEAR) {
    showToast('info', `Pratinjau kalender tersedia hingga Desember ${MAX_PICKER_YEAR}.`);
    return;
  }
  Object.assign(roster, { year: next.getUTCFullYear(), monthIndex: next.getUTCMonth() });
  render();
}

// `readOnly`: layar penuh hanya untuk dilihat, tanpa bagian yang bisa diketuk
function renderRosterTable(person, people, { readOnly = false } = {}) {
  const { year, monthIndex } = roster;
  const todayKey = getRealTodayKey();
  const todayClass = (detail) => (detail.dateKey === todayKey ? 'is-today' : '');
  const { days } = people[0];

  const head = days
    .map((detail, i) => {
      const weekday = getDayOfWeekIndex(year, monthIndex, i + 1);
      const label = `<small>${WEEKDAYS_SHORT_ID[weekday]}</small><span class="roster-date">${i + 1}</span>`;
      const jointLeave = getJointLeaveStatus(detail.dateKey, hubData);
      return `<th scope="col" class="${todayClass(detail)} ${detail.isHoliday || jointLeave === 'official' ? 'is-red' : ''} ${jointLeave ? 'is-joint' : ''}">${
        (detail.isHoliday || jointLeave) && !readOnly
          ? `<button type="button" class="roster-holiday" data-roster-holiday="${i}" aria-label="${formatDateShortUpper(detail.dateKey)}, ${jointLeave ? 'cuti bersama' : 'tanggal merah'}, lihat keterangan">${label}</button>`
          : label
      }</th>`;
    })
    .join('');

  // Warna gold tidak dipakai di sini: tanggal merah akan membuat satu kolom penuh menjadi gold
  const renderCell = (p, detail, i) => {
    const cell = readOnly ? '' : ` data-roster-cell="${p.nik}|${i}"`;
    return detail.code
      ? `<td class="${todayClass(detail)}"${cell}>${renderShiftPill(detail.code, detail.category)}</td>`
      : `<td class="${todayClass(detail)}"></td>`;
  };

  const spacer = days.map((detail) => `<td class="${todayClass(detail)}"></td>`).join('');
  const renderRow = (group, name, cells, cls = '') => `
    <tr class="${cls}">
      <th class="roster-group" aria-label="Grup ${escapeHtml(group)}">${escapeHtml(group)}</th>
      <th class="roster-person" scope="row">${name}</th>
      ${cells}
    </tr>
  `;
  const renderPerson = (p) =>
    renderRow(
      p.group,
      `<span class="roster-name">${escapeHtml(formatPersonName(p.name))}</span>`,
      p.days.map((detail, d) => renderCell(p, detail, d)).join(''),
      p.nik === person.nik ? 'is-me' : ''
    );
  // Grup yang posisinya kosong tetap diberi baris. Magang bukan posisi tetap, jadi dikecualikan.
  const renderRole = (members) => {
    const [{ roleKey, roleLabel }] = members;
    const groups = roleKey === 'MAGANG' ? [] : SHIFT_GROUPS;
    const rows = groups.map(
      (group) =>
        members.filter((p) => p.group === group).map(renderPerson).join('') ||
        renderRow(group, '<span class="roster-vacant">Kosong</span>', spacer)
    );
    const others = members.filter((p) => !groups.includes(p.group)).map(renderPerson);
    return `
      <tr class="roster-role"><th colspan="2" scope="rowgroup"><span class="roster-label">${iconSvg(getRoleIconName(roleKey), 15)}${escapeHtml(roleLabel)}</span></th>${spacer}</tr>
      ${rows.join('')}${others.join('')}
    `;
  };
  const body = [...new Set(people.map((p) => p.roleKey))]
    .map((roleKey) => renderRole(people.filter((p) => p.roleKey === roleKey)))
    .join('');

  return `
    <div class="roster-table-wrap" data-month="${makeMonthKey(year, monthIndex)}">
      <table class="roster-table" style="--roster-days:${days.length}">
        <colgroup><col class="roster-group-col"><col class="roster-person-col"><col span="${days.length}"></colgroup>
        <thead><tr><th colspan="2" scope="col"><span class="roster-label">${iconSvg('group-mono', 16)}<span><small>GRUP &amp;</small>PERSONIL</span></span></th>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}

function renderPeopleTab(person) {
  const people = getMonthRoster(roster.year, roster.monthIndex, hubData);
  const home = getRosterHomeMonth();
  const showToday = home.year !== roster.year || home.monthIndex !== roster.monthIndex;
  return `
    ${showToday ? renderTodayButtonHtml('btn-roster-today') : ''}
    <section class="roster ${showToday ? 'has-today-btn' : ''}" aria-label="Jadwal personil">
      ${renderSourceBannerHtml()}
      ${people.length > 0 ? renderRosterTable(person, people) : renderRosterUnavailableHtml()}
    </section>
  `;
}

function renderRosterUnavailableHtml() {
  return `
    <div class="surface-card roster-unavailable">
      ${iconSvg('tab-calendar', 28)}
      <h2 class="empty-month-title">Jadwal ${escapeHtml(formatMonthPickerLabel(roster.year, roster.monthIndex))} Belum Tersedia</h2>
      <p class="empty-month-desc">Jadwal semua personil akan muncul di sini setelah jadwal resmi bulan ini tersedia.</p>
    </div>
  `;
}

// Layar HP yang tegak diputar lewat CSS, karena iPhone tidak bisa dipaksa mendatar
function renderFullViewHtml({ label, content, unit, value, isAtMin, stepAttr, todayId }) {
  return `
    <div class="modal-backdrop full-view" role="dialog" aria-modal="true" aria-label="${label}">
      ${content}
      <div class="full-rail">
        <div>
          <button type="button" data-close-modal aria-label="Keluar dari layar penuh">${iconSvg('collapse', 20)}</button>
        </div>
        <div>
          <button type="button" ${stepAttr}="1" aria-label="${unit} berikutnya">${iconSvg('chevron-up', 18)}</button>
          <span class="full-rail-label" aria-live="polite">${value}</span>
          <button type="button" class="${isAtMin ? 'is-locked' : ''}" ${stepAttr}="-1" aria-label="${unit} sebelumnya" aria-disabled="${isAtMin}">${iconSvg('chevron-down', 18)}</button>
        </div>
        <div>
          <button type="button" id="${todayId}" aria-label="Ke hari ini">${iconSvg('today', 20)}</button>
        </div>
      </div>
    </div>
  `;
}

function renderRosterFullHtml(person) {
  const people = getMonthRoster(roster.year, roster.monthIndex, hubData);
  const isThisYear = roster.year === getRosterHomeMonth().year;
  return renderFullViewHtml({
    label: 'Shift Bulanan layar penuh',
    content: people.length > 0 ? renderRosterTable(person, people, { readOnly: true }) : renderRosterUnavailableHtml(),
    unit: 'Bulan',
    value: `${MONTH_UPPER_SHORT_ID[roster.monthIndex]}${isThisYear ? '' : `<small>${roster.year}</small>`}`,
    isAtMin: isRosterAtMinMonth(),
    stepAttr: 'data-roster-step',
    todayId: 'btn-roster-full-today',
  });
}

// Posisi geser tabel dipertahankan selama bulannya sama; selain itu dibuka di sekitar hari ini
function getRosterTablePosition(root = appEl) {
  const wrap = root.querySelector('.roster-table-wrap');
  return wrap && { month: wrap.dataset.month, left: wrap.scrollLeft, top: wrap.scrollTop };
}

function placeRosterTable(previous, root = appEl) {
  const wrap = root.querySelector('.roster-table-wrap');
  if (!wrap) return;
  if (previous) {
    wrap.scrollTop = previous.top;
  } else {
    // Tab baru dibuka: baris pengguna diletakkan di tengah
    const mine = wrap.querySelector('.is-me');
    if (mine) wrap.scrollTop = mine.offsetTop - (wrap.clientHeight - mine.offsetHeight) / 2;
  }
  if (previous?.month === wrap.dataset.month) {
    wrap.scrollLeft = previous.left;
    return;
  }
  const today = wrap.querySelector('thead .is-today');
  const nameWidth = wrap.querySelector('thead th').offsetWidth;
  // Sisakan satu hari sebelumnya supaya jelas tabelnya bisa digeser ke dua arah
  wrap.scrollLeft = today ? today.offsetLeft - nameWidth - today.offsetWidth : 0;
}

// Status baca hanya milik pengguna, jadi membuka detail rekan tidak mengubahnya
function openRosterDayDetail(nik, dateKey) {
  const person = getPersonnelByNik(nik, hubData);
  if (!person) return;
  if (nik === state.lockedNik) {
    markDateEditsReadAndOpenModal(person, dateKey, { nik });
    return;
  }
  activeModal = { type: 'dayDetail', payload: dateKey, nik };
  pushNavEntry();
  renderModal(person);
}

function getHelpPlatform() {
  return { isIos: isIosDevice(), isApk: isNativeAndroidApp() };
}

// Hanya satu jawaban yang terbuka; pertanyaan yang diketuk tetap di tempatnya saat yang di atasnya menutup
function toggleHelp(button) {
  const { top } = button.getBoundingClientRect();
  openHelpId = openHelpId === button.dataset.help ? '' : button.dataset.help;
  render();
  getPageScroller().scrollTop += button.getBoundingClientRect().top - top;
}

function setHelpQuery(query) {
  helpQuery = query;
  openHelpId = '';
  render();
  getPageScroller().scrollTop = 0;
}

// Dari popup update: popupnya digantikan halaman Bantuan, jadi kembali menuju layar sebelumnya
function openApkHelp() {
  const isModalInNav = nav.state?.modal?.type === 'apkUpdate';
  activeModal = null;
  openHelpId = 'apk';
  helpQuery = null;
  markFeatureSeen('help');
  updateState({ activeTab: 'help' });
  if (isModalInNav) replaceNavEntry(Number(nav.state.depth || 0));
  else pushNavEntry();
  appEl.querySelector('[data-help="apk"]')?.scrollIntoView({ block: 'start' });
}

function openTopLevelModal(modal) {
  activeModal = modal;
  pushNavEntry();
  renderModal(getPersonnelByNik(state.lockedNik, hubData));
}

function handleRosterClick(target) {
  const step = target.closest('[data-roster-step]');
  const cell = target.closest('[data-roster-cell]');
  const holiday = target.closest('[data-roster-holiday]');
  if (step) {
    stepRosterMonth(Number(step.dataset.rosterStep));
  } else if (target.closest('#btn-roster-today')) {
    Object.assign(roster, getRosterHomeMonth());
    render();
  } else if (target.closest('#btn-roster-full')) {
    markFeatureSeen('rosterFull');
    openTopLevelModal({ type: 'rosterFull' });
  } else if (target.closest('#btn-roster-formation')) {
    const { dateKey, shift } = getRunningShift();
    markFeatureSeen('formation');
    openTopLevelModal({ type: 'formation', payload: dateKey, shift, canPickDate: true });
  } else if (holiday) {
    const [p] = getMonthRoster(roster.year, roster.monthIndex, hubData);
    const detail = p?.days[holiday.dataset.rosterHoliday];
    if (detail) {
      const name = detail.holidayName.replace(/\s*\*$/, '') || getJointLeaveName(detail.dateKey, hubData).replace('*', ' (menunggu surat keputusan)');
      showToast('info', `${formatDateShortUpper(detail.dateKey)}: ${name}${detail.holidayIsTentative ? ' (perkiraan)' : ''}`);
    }
  } else if (cell) {
    const [nik, i] = cell.dataset.rosterCell.split('|');
    openRosterDayDetail(nik, makeDateKey(roster.year, roster.monthIndex, Number(i) + 1));
  } else {
    return false;
  }
  return true;
}

function renderYearlyTab(person) {
  const year = state.yearlyViewYear;
  const todayKey = getRealTodayKey();
  const activeGroup = sanitizeGroup(state.yearlySelectedGroup, person.nik, hubData);
  const holidayMap = getHolidayMapForYear(year, hubData);
  const showGoldShift = Boolean(state.goldShiftEnabled);

  const monthsHtml = MONTH_UPPER_FULL_ID.map((monthUpperName, mIdx) => {
    const daysInMonth = getDaysInMonth(year, mIdx);
    const firstWeekday = getDayOfWeekIndex(year, mIdx, 1);
    const monthHolidays = getHolidayListWithJointLeaves(makeMonthKey(year, mIdx), hubData);

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(`<div class="mini-day-cell is-empty" aria-hidden="true"></div>`);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = makeDateKey(year, mIdx, d);
      const isToday = dateKey === todayKey;
      const jointLeave = getJointLeaveStatus(dateKey, hubData);
      const holidayName = holidayMap[dateKey];
      const code = getYearlyDayShiftCode(activeGroup, year, mIdx, d);
      const cls = getShiftCategoryClass(code);
      const isGold = showGoldShift && Boolean(holidayName || jointLeave === 'official') && code !== 'OFF';
      const titleText = holidayName
        ? `${formatDateShortUpper(dateKey)}: ${code} (${holidayName})`
        : jointLeave
        ? `${formatDateShortUpper(dateKey)}: ${code} (${getJointLeaveName(dateKey, hubData)})`
        : `${formatDateShortUpper(dateKey)}: ${code}`;

      cells.push(`
        <div
          class="mini-day-cell ${cls} ${isToday ? 'is-today' : ''} ${holidayName || jointLeave === 'official' ? 'is-holiday' : ''} ${jointLeave ? 'is-joint' : ''} ${isGold ? 'is-gold' : ''}"
          title="${escapeHtml(titleText)}"
        >
          <span class="mini-day-num">${d}</span>
          <span class="mini-day-code">${escapeHtml(code)}</span>
        </div>
      `);
    }

    const hasTentativeMonthHoliday = monthHolidays.some(
      (h) => !h.isJointLeave && Boolean(h?.isTentative || String(h?.name || '').endsWith('*'))
    );
    const holidaysHtml =
      monthHolidays.length === 0
        ? `<div class="mini-holiday-empty">Tidak ada tanggal merah</div>`
        : monthHolidays
            .map(
              (h) => `
                <div class="holiday-item ${isPendingJointLeave(h) ? 'is-pending' : ''}">
                  <span class="holiday-date">${formatDateShortUpper(h.dateKey)}</span>
                  <span class="holiday-name">${escapeHtml(h.name)}</span>
                </div>
              `
            )
            .join('');

    return `
      <article class="mini-month-card">
        <h2 class="mini-month-title">${escapeHtml(monthUpperName)}</h2>
        <div class="mini-weekdays">
          <span>MIN</span><span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span><span>SAB</span>
        </div>
        <div class="mini-days-grid">${cells.join('')}</div>
        <div class="mini-month-holidays">
          <div class="mini-holiday-heading">Tanggal Merah</div>
          ${holidaysHtml}
          ${monthHolidays.some(isPendingJointLeave) ? `<div class="holiday-tentative-note">${JOINT_LEAVE_FOOTNOTE}</div>` : ''}
          ${
            hasTentativeMonthHoliday
              ? `<div class="holiday-tentative-note">${escapeHtml(TENTATIVE_HOLIDAY_FOOTNOTE)}</div>`
              : ''
          }
        </div>
      </article>
    `;
  }).join('');

  return `
    <section class="year-grid" aria-label="Ringkasan rotasi kalender tahunan ${year}">
      ${monthsHtml}
    </section>
  `;
}

// Kolom yang disorot di tampilan setahun; kosong berarti kolom hari ini
let yearFullDateKey = '';

// Kolom untuk 1 Januari. Digeser per minggu, supaya kolom pertama tetap Minggu, sampai tidak ada bulan yang butuh 3 baris
function getYearTableOffset(year) {
  const firstWeekday = getDayOfWeekIndex(year, 0, 1);
  const fits = (offset) => {
    let start = offset;
    return MONTH_UPPER_SHORT_ID.every((_, monthIndex) => {
      const end = start + getDaysInMonth(year, monthIndex);
      start = end % 28;
      return end <= 56;
    });
  };
  return [0, 7, 14, 21].map((shift) => firstWeekday + shift).find(fits) ?? firstWeekday;
}

// Rotasi berulang tiap 28 hari (4 minggu), jadi satu baris kode per grup berlaku untuk semua bulan:
// tanggal di kolom yang sama selalu punya shift yang sama
function renderYearFullHtml(person) {
  const year = state.yearlyViewYear;
  const todayKey = getRealTodayKey();
  const holidayMap = getHolidayMapForYear(year, hubData);
  const holidays = getHolidayListWithJointLeaves(String(year), hubData);
  const today = parseDateKey(todayKey);
  // Hanya grup yang dipilih yang berwarna, dan warnanya diteruskan ke semua tanggal di bawahnya
  const activeGroup = sanitizeGroup(state.yearlySelectedGroup, person.nik, hubData);
  const offset = getYearTableOffset(year);
  const columns = Array.from({ length: 28 }, (_, i) => i);
  const columnOf = (dateKey) => {
    const { year: y, monthIndex, day } = parseDateKey(dateKey);
    return y === year ? (offset + Math.round((Date.UTC(y, monthIndex, day) - Date.UTC(y, 0, 1)) / 86400000)) % 28 : -1;
  };
  const activeKey = yearFullDateKey || todayKey; // selama belum memilih, hari ini yang aktif
  const focus = columnOf(activeKey);
  const focusClass = (col) => (col === focus ? 'is-focus' : '');
  const codeAt = (group, col) => getYearlyDayShiftCode(group, year, 0, 1 + col - offset);
  const activeClasses = columns.map((col) => getShiftCategoryClass(codeAt(activeGroup, col)));

  const groupRows = SHIFT_GROUPS.map(
    (group, i) => `
      <tr class="year-group ${group === activeGroup ? 'is-active' : ''}" style="--row:${i}" data-year-group="${group}">
        <th scope="row"><button type="button" aria-pressed="${group === activeGroup}" aria-label="Warnai menurut Grup ${group}">${group}</button></th>
        ${columns
          .map((col) => {
            const code = codeAt(group, col);
            const color = group === activeGroup ? activeClasses[col] : code === 'OFF' ? 'is-off' : '';
            return `<td class="year-code ${color} ${focusClass(col)}">${code}</td>`;
          })
          .join('')}
      </tr>
    `
  ).join('');

  const monthRows = MONTH_UPPER_SHORT_ID.map((name, monthIndex) => {
    const start = columnOf(makeDateKey(year, monthIndex, 1));
    const length = getDaysInMonth(year, monthIndex);
    const rowCount = Math.ceil((start + length) / 28);
    const isCurrent = year === today.year && monthIndex === today.monthIndex;
    const rows = Array.from({ length: rowCount }, (_, row) => {
      const cells = columns.map((col) => {
        const day = row * 28 + col - start + 1;
        if (day < 1 || day > length) return `<td class="${focusClass(col)}"></td>`;
        const dateKey = makeDateKey(year, monthIndex, day);
        const cls = [
          'year-day',
          activeClasses[col],
          focusClass(col),
          holidayMap[dateKey] || getJointLeaveStatus(dateKey, hubData) === 'official' ? 'is-red' : '',
          getJointLeaveStatus(dateKey, hubData) ? 'is-joint' : '',
          dateKey === todayKey ? 'is-today' : '',
          dateKey === activeKey ? 'is-picked' : '',
        ];
        return `<td class="${cls.join(' ')}" data-year-date="${dateKey}"><span>${day}</span></td>`;
      });
      return `<tr>${row === 0 ? `<th scope="rowgroup" rowspan="${rowCount}">${name}</th>` : ''}${cells.join('')}</tr>`;
    });
    return `<tbody class="${isCurrent ? 'is-current' : ''}">${rows.join('')}</tbody>`;
  }).join('');

  const holidayRows = Math.ceil(holidays.length / 3);
  const hasPendingJointLeave = holidays.some(isPendingJointLeave);
  const isTentative = holidays.some((h) => !h.isJointLeave && (h.isTentative || h.name.endsWith('*')));
  const content = `
    <div class="year-table-wrap" data-year="${year}">
      <div class="year-sheet">
      <table class="year-table">
        <thead>
          ${groupRows}
          <tr class="year-weekdays" style="--row:4">
            <th aria-label="Hari"></th>
            ${columns.map((col) => `<th scope="col" class="${focusClass(col)}">${WEEKDAYS_SHORT_ID[col % 7]}</th>`).join('')}
          </tr>
        </thead>
        ${monthRows}
      </table>
      <div class="year-holidays">
        <div class="year-holiday-list">
          ${[0, 1, 2]
            .map((col) => {
              const items = holidays.slice(col * holidayRows, (col + 1) * holidayRows);
              return `<div>${items
                .map((h) => `<div class="${isPendingJointLeave(h) ? 'is-pending' : ''}"><b>${formatDateShortUpper(h.dateKey).replace(` ${year}`, '')}</b><span>${escapeHtml(h.name)}</span></div>`)
                .join('')}</div>`;
            })
            .join('')}
        </div>
        ${isTentative ? `<p>${escapeHtml(TENTATIVE_HOLIDAY_FOOTNOTE)}</p>` : ''}
        ${hasPendingJointLeave ? `<p>${JOINT_LEAVE_FOOTNOTE}</p>` : ''}
      </div>
      </div>
    </div>
  `;
  return renderFullViewHtml({
    label: `Shift Tahunan ${year} semua grup, layar penuh`,
    content,
    unit: 'Tahun',
    value: String(year),
    isAtMin: year <= MIN_YEAR,
    stepAttr: 'data-year-step',
    todayId: 'btn-year-full-today',
  });
}

// Bulan berjalan diletakkan di bawah baris kode; tahun lain dibuka dari Januari
function placeYearTable() {
  const wrap = modalRootEl.querySelector('.year-table-wrap');
  if (!wrap) return;
  const current = wrap.querySelector('.is-current');
  wrap.scrollTop = current ? current.offsetTop - wrap.querySelector('thead').offsetHeight : 0;
  const focus = wrap.querySelector('.year-weekdays .is-focus');
  wrap.scrollLeft = focus ? focus.offsetLeft - wrap.clientWidth / 2 : 0;
}

function renderSettingsTab(person) {
  const sourceLabel =
    hubData.sourceMode === 'live' && !isUsingCacheFallback
      ? 'Server Pusat'
      : hubData.sourceMode === 'cache' || isUsingCacheFallback
        ? 'Data Tersimpan'
        : 'Data Awal';
  const permStatus = getNotificationPermissionStatus();
  const permLabel = getNotificationStatusLabel(permStatus);

  return `
    <div class="settings-grid">
      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('user', 17)}<span>Personil Aktif</span></h2>
        <div class="profile-summary-box">
          <div>
            <div class="profile-summary-name">${escapeHtml(formatPersonName(person.nama))}</div>
            <div class="profile-summary-meta mono">NIK ${escapeHtml(person.nik)}</div>
          </div>
          <button type="button" id="btn-open-switch-person" class="btn-secondary">Ganti</button>
        </div>
      </section>

      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('theme', 17)}<span>Tema</span></h2>
        <div class="segmented-control" role="group" aria-label="Pilih tema tampilan">
          <button type="button" class="segmented-btn ${state.themeMode === 'auto' ? 'is-active' : ''}" data-set-theme="auto">Otomatis</button>
          <button type="button" class="segmented-btn ${state.themeMode === 'light' ? 'is-active' : ''}" data-set-theme="light">Terang</button>
          <button type="button" class="segmented-btn ${state.themeMode === 'dark' ? 'is-active' : ''}" data-set-theme="dark">Gelap</button>
        </div>
        <div class="toggle-card" style="margin-top:12px;background:var(--bg-surface-elevated);padding:11px 12px;">
          <div class="toggle-card-info">
            <div class="toggle-card-title">Kode Shift Gold</div>
            <div class="toggle-card-desc">Tandai shift masuk saat libur nasional atau OFF masuk</div>
          </div>
          <button
            type="button"
            class="switch-btn ${state.goldShiftEnabled ? 'is-on' : ''}"
            data-toggle-gold-shift
            role="switch"
            aria-checked="${state.goldShiftEnabled ? 'true' : 'false'}"
            aria-label="Tampilkan kode shift gold"
          >
            <span class="switch-knob"></span>
          </button>
        </div>
      </section>

      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('bell', 17)}<span>Notifikasi &amp; Pengingat</span></h2>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="toggle-card" style="background:var(--bg-surface-elevated);padding:11px 12px;">
            <div class="toggle-card-info">
              <div class="toggle-card-title">Info Perubahan Jadwal</div>
              <div class="toggle-card-desc">Kirim kabar ke HP saat jadwal Anda berubah</div>
            </div>
            <button
              type="button"
              class="switch-btn ${state.notifyOnScheduleChange ? 'is-on' : ''}"
              data-toggle-notify="change"
              role="switch"
              aria-checked="${state.notifyOnScheduleChange ? 'true' : 'false'}"
              aria-label="Info perubahan jadwal"
            >
              <span class="switch-knob"></span>
            </button>
          </div>

          <div class="toggle-card" style="background:var(--bg-surface-elevated);padding:11px 12px;">
            <div class="toggle-card-info">
              <div class="toggle-card-title">Pengingat Jadwal Shift</div>
              <div class="toggle-card-desc">${getReminderTimeHint()}</div>
            </div>
            <button
              type="button"
              class="switch-btn ${state.notifyHMinus1 ? 'is-on' : ''}"
              data-toggle-notify="h1"
              role="switch"
              aria-checked="${state.notifyHMinus1 ? 'true' : 'false'}"
              aria-label="Pengingat jadwal shift"
            >
              <span class="switch-knob"></span>
            </button>
          </div>

          <div class="about-version-row" style="font-size:var(--text-sm);padding-top:2px;">
            <span>Izin Notifikasi HP</span>
            <span class="about-source-pill ${permStatus === 'granted' ? 'is-live' : 'is-cache'}">${escapeHtml(permLabel)}</span>
          </div>

          <button
            type="button"
            id="btn-request-notif-permission"
            class="btn-secondary"
            style="width:100%;"
            ${permStatus === 'unsupported' ? 'disabled' : ''}
          >
            ${iconSvg('bell', 16)}
            <span>${permStatus === 'granted' ? 'Kirim Notifikasi Uji Coba' : 'Aktifkan Izin Notifikasi'}</span>
          </button>

          ${
            isNativeAndroidApp()
              ? `
                <div class="notif-troubleshoot-box">
                  <div class="about-version-row" style="font-size:var(--text-sm);">
                    <span>Baterai Latar Belakang</span>
                    <span class="about-source-pill ${androidDiagnostics?.ignoringBatteryOptimizations ? 'is-live' : 'is-cache'}">
                      ${androidDiagnostics?.ignoringBatteryOptimizations ? 'Tanpa Pembatasan' : 'Perlu Dicek'}
                    </span>
                  </div>
                  <div class="notif-troubleshoot-actions">
                    <button type="button" id="btn-open-native-notif-settings" class="btn-secondary" style="width:100%;">
                      <span>Setelan Notifikasi HP</span>
                    </button>
                    <button type="button" id="btn-open-battery-settings" class="btn-secondary" style="width:100%;">
                      <span>Buka Info Aplikasi (Baterai)</span>
                    </button>
                  </div>
                  <div class="notif-troubleshoot-tip">
                    Agar notifikasi masuk tepat waktu saat aplikasi ditutup, buka Info Aplikasi &gt; Baterai &gt; pilih Tanpa Pembatasan.
                  </div>
                </div>
              `
              : ''
          }
        </div>
      </section>

      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('toast-info', 17)}<span>Tentang Aplikasi</span></h2>
        <div class="about-footer-box">
          <div class="about-version-row">
            <span>myShift — Schedule Shift Urea 1B</span>
          </div>
          <div class="about-version-row">
            <span>Versi PWA</span>
            <span id="about-web-version" class="mono about-apk-build">${escapeHtml(WEB_VERSION_LABEL)}</span>
          </div>
          ${
            isNativeAndroidApp()
              ? `
                <div class="about-version-row">
                  <span>Versi APK</span>
                  <span class="mono about-apk-build">${escapeHtml(formatNativeApkVersionLabel(nativeApkInfo))}</span>
                </div>
              `
              : ''
          }
          <div class="about-version-row" style="font-weight:500;color:var(--text-secondary);">
            <span>Sumber Data</span>
            <span class="about-source-pill ${isUsingCacheFallback ? 'is-cache' : 'is-live'}">${escapeHtml(sourceLabel)}</span>
          </div>
          <div class="about-version-row" style="font-weight:500;color:var(--text-secondary);">
            <span>Pembaruan terakhir</span>
            <span>${escapeHtml(hubData.lastSyncFormatted || '-')}</span>
          </div>
          ${
            isNativeAndroidApp()
              ? `
                <div style="margin-top:6px;">
                  <button
                    type="button"
                    id="btn-check-apk-update"
                    class="btn-secondary btn-apk-check ${isCheckingApkUpdate ? 'is-checking' : ''}"
                    style="width:100%;"
                    ${isCheckingApkUpdate ? 'disabled aria-busy="true"' : ''}
                  >
                    <span class="apk-check-icon-wrap" aria-hidden="true">${iconSvg('refresh', 16)}</span>
                    <span id="apk-check-btn-label" class="apk-check-label">${
                      isCheckingApkUpdate
                        ? `<span>Memeriksa update</span><span class="apk-check-dots" aria-hidden="true">${'.'.repeat(apkCheckDotCount)}</span>`
                        : 'Cek Update Aplikasi'
                    }</span>
                  </button>
                </div>
              `
              : ''
          }
          <div style="margin-top:6px;">
            <button type="button" id="btn-reopen-setup" class="btn-secondary" style="width:100%;">
              <span>Buka Ulang Setup Awal</span>
            </button>
          </div>
          <p class="toggle-card-desc">Bila Info Perubahan Jadwal menyala, pengelola aplikasi bisa melihat NIK, jenis HP, versi, dan tanggal terakhir aplikasi dibuka.</p>
          <div class="about-credit">© 2026 — Developed by FIKRI</div>
        </div>
      </section>
    </div>
  `;
}

function renderBottomNav() {
  const tabs = [
    { id: 'monthly', label: 'Shift Saya', icon: 'tab-mine' },
    { id: 'people', label: 'Shift Bulanan', icon: 'tab-monthly' },
    { id: 'yearly', label: 'Shift Tahunan', icon: 'tab-yearly' },
    { id: 'settings', label: 'Pengaturan', icon: 'tab-settings' },
  ];

  return `
    <nav class="bottom-nav" aria-label="Navigasi utama">
      <div class="bottom-nav-inner">
        ${tabs
          .map(
            (t) => `
              <button
                type="button"
                class="nav-tab-btn ${state.activeTab === t.id ? 'is-active' : ''}"
                data-tab="${t.id}"
                aria-current="${state.activeTab === t.id ? 'page' : 'false'}"
              >
                ${iconSvg(t.icon, 21)}${state.activeTab !== t.id && hasNewInTab(t.id) ? '<span class="new-dot" aria-hidden="true"></span>' : ''}
                <span class="nav-tab-label">${escapeHtml(t.label)}</span>
              </button>
            `
          )
          .join('')}
      </div>
    </nav>
  `;
}

/* ==========================================================================
   Modal Portal & Renderers (Mounted Directly Under document.body)
   ========================================================================== */

// Sama dengan durasi .is-closing di styles.css
const MODAL_CLOSE_MS = 160;
let mountedModalType = null;

function mountModalPortal(html) {
  if (!modalRootEl) return;
  if (modalRootEl.parentElement !== document.body) {
    document.body.appendChild(modalRootEl);
  }
  if (!html) {
    closeMountedModal();
    return;
  }
  // Isi modal yang sama cukup diperbarui, supaya animasi munculnya tidak terulang
  if (mountedModalType === activeModal.type) patchHtml(modalRootEl, html);
  else {
    modalRootEl.innerHTML = html;
    revealFullView();
  }
  mountedModalType = activeModal.type;
}

// Layar penuh berganti di balik tirai polos: tirai menutup, isinya ditukar, lalu tirai membuka.
// Yang dipudarkan hanya satu bidang polos. Memudarkan tabelnya langsung tidak terlihat di Android,
// karena isi yang transparan penuh belum digambar dan pudarannya keburu habis.
const FULL_VIEW_COVER_IN_MS = 130;
const FULL_VIEW_COVER_OUT_MS = 260;
let fullViewCoverEl = null;
let fullViewCoverRun = 0;
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

async function swapBehindCover(swap) {
  if (reducedMotion.matches || !modalRootEl.animate) {
    swap();
    return;
  }
  if (!fullViewCoverEl) {
    fullViewCoverEl = document.createElement('div');
    fullViewCoverEl.className = 'full-view-cover';
    document.body.appendChild(fullViewCoverEl);
  }
  const cover = fullViewCoverEl;
  const run = ++fullViewCoverRun;
  const isStale = () => run !== fullViewCoverRun; // dibuka lalu langsung ditutup, atau sebaliknya
  const fadeTo = (opacity, duration, easing) => {
    const from = getComputedStyle(cover).opacity;
    cover.style.opacity = opacity;
    return cover.animate([{ opacity: from }, { opacity }], { duration, easing }).finished;
  };
  cover.classList.add('is-active');
  // Tidak sampai 1: di balik bidang yang pekat penuh, browser menunda menggambar isinya
  await fadeTo(0.995, FULL_VIEW_COVER_IN_MS, 'ease-out');
  swap();
  if (isStale()) return;
  await nextFrame();
  await nextFrame();
  if (isStale()) return;
  await fadeTo(0, FULL_VIEW_COVER_OUT_MS, 'cubic-bezier(0.33, 0, 0.2, 1)');
  if (!isStale()) cover.classList.remove('is-active');
}

function revealFullView() {
  const view = modalRootEl.querySelector('.full-view');
  if (!view) {
    document.body.classList.remove('has-full-view'); // digantikan popup lain
    return;
  }
  view.classList.add('is-waiting');
  swapBehindCover(() => {
    view.classList.remove('is-waiting');
    document.body.classList.toggle('has-full-view', view.isConnected && !view.matches('.is-closing'));
  });
}

function closeMountedModal() {
  if (!mountedModalType) return;
  mountedModalType = null;
  const backdrop = modalRootEl.firstElementChild;
  // Sudah digeser turun sampai hilang oleh jari: tidak perlu animasi lagi
  if (!backdrop || backdrop.style.opacity === '0') {
    modalRootEl.innerHTML = '';
    return;
  }
  backdrop.classList.add('is-closing');
  backdrop.inert = true;
  if (backdrop.matches('.full-view')) {
    swapBehindCover(() => {
      backdrop.remove();
      document.body.classList.toggle('has-full-view', Boolean(modalRootEl.querySelector('.full-view')));
    });
  } else setTimeout(() => backdrop.remove(), MODAL_CLOSE_MS);
}

const FORMATION_SHIFTS = ['P', 'S', 'M'];

function addDaysToDateKey(dateKey, delta) {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, monthIndex, day + delta)).toISOString().slice(0, 10);
}

function hasRosterOn(dateKey) {
  const { year, monthIndex } = parseDateKey(dateKey);
  return year >= MIN_YEAR && getMonthRoster(year, monthIndex, hubData).length > 0;
}

function renderFormationDateHtml(dateKey) {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const weekday = WEEKDAYS_ID[getDayOfWeekIndex(year, monthIndex, day)];
  const todayKey = getRealTodayKey();
  const near = [[-1, 'Kemarin'], [0, 'Hari ini'], [1, 'Besok']].find(([delta]) => addDaysToDateKey(todayKey, delta) === dateKey);
  const renderStep = (delta, icon, label) => {
    const isLocked = !hasRosterOn(addDaysToDateKey(dateKey, delta));
    return `<button type="button" class="month-nav-btn ${isLocked ? 'is-locked' : ''}" data-formation-step="${delta}" aria-label="${label}" aria-disabled="${isLocked}">${iconSvg(icon, 18)}</button>`;
  };
  return `
    <div class="formation-date">
      ${renderStep(-1, 'chevron-left', 'Tanggal sebelumnya')}
      <button type="button" class="formation-date-label" data-formation-now title="Kembali ke shift yang sedang berjalan">
        <span aria-live="polite">${weekday}, ${day} ${MONTH_NAMES_ID[monthIndex]}${near ? ` <small>${near[1]}</small>` : ''}</span>
      </button>
      ${renderStep(1, 'chevron-right', 'Tanggal berikutnya')}
    </div>
  `;
}

// Shift yang dipilih dipertahankan, supaya beberapa hari ke depan bisa dilihat berurutan
function stepFormationDate(delta) {
  const next = addDaysToDateKey(activeModal.payload, delta);
  if (!hasRosterOn(next)) return false;
  activeModal.payload = next;
  renderModal(getPersonnelByNik(state.lockedNik, hubData));
  if (!reducedMotion.matches) {
    modalRootEl.querySelector('.formation-stack')?.animate?.(
      [{ transform: `translateX(${delta * 48}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }],
      { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }
  return true;
}

function renderFormationHtml(person) {
  const { payload: dateKey, canPickDate = false } = activeModal;
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const shift =
    activeModal.shift || getDefaultFormationShift(getDayScheduleDetail(person, year, monthIndex, day, hubData));
  const renderMember = (member) => `
    <tr class="${member.nik === state.lockedNik ? 'is-me' : ''}">
      <th class="formation-group" aria-label="Grup ${escapeHtml(member.group)}">${escapeHtml(member.group)}</th>
      <td class="formation-name" ${member.partial ? '' : 'colspan="2"'}>${escapeHtml(formatPersonName(member.name))}${member.fromRole ? `<small>dari ${escapeHtml(member.fromRole)}</small>` : ''}</td>
      ${member.partial ? `<td class="formation-note">${member.partial}</td>` : ''}
      <td class="formation-code">${renderShiftPill(member.code, member.category, 'is-compact')}</td>
    </tr>
  `;
  const renderTable = (id) => {
    const roles = getShiftFormation(year, monthIndex, day, id, hubData);
    return `
      <table class="formation-table ${id === shift ? 'is-active' : ''}">
        ${roles
          .map(
            (role) => `
              <tbody>
                <tr class="formation-role"><th colspan="4" scope="rowgroup"><span class="roster-label">${iconSvg(getRoleIconName(role.key), 15)}${escapeHtml(role.label)}</span></th></tr>
                ${
                  role.members.map(renderMember).join('') ||
                  `<tr><th class="formation-group"></th><td class="formation-name" colspan="3"><span class="roster-vacant">Kosong</span></td></tr>`
                }
              </tbody>
            `
          )
          .join('')}
      </table>
    `;
  };
  return `
    <div class="modal-header">
      <div>
        <h2 class="modal-title">${iconSvg('group', 18)}<span>Formasi Shift</span></h2>
        ${canPickDate ? '' : `<p class="modal-subtitle">${formatDateFull(dateKey)}</p>`}
      </div>
      <button type="button" class="modal-close-btn" data-close-modal aria-label="${canPickDate ? 'Tutup' : 'Kembali ke rincian tanggal'}">${iconSvg('close', 18)}</button>
    </div>
    ${canPickDate ? renderFormationDateHtml(dateKey) : ''}
    <div class="segmented-control formation-shifts" role="group" aria-label="Pilih shift">
      ${FORMATION_SHIFTS.map(
        (id) => `
          <button type="button" class="segmented-btn ${id === shift ? 'is-active' : ''}" data-formation-shift="${id}" aria-pressed="${id === shift}">
            ${iconSvg(`shift-${id}`, 18)}<span>${SHIFT_META[id].label}</span>
          </button>
        `
      ).join('')}
    </div>
    <div class="modal-body">
      <!-- Ketiganya ditumpuk supaya tingginya sama dan pilihan shift tidak bergeser saat diketuk -->
      ${
        canPickDate && !hasRosterOn(dateKey)
          ? '<p class="empty-month-desc formation-empty">Jadwal tanggal ini belum tersedia.</p>'
          : `<div class="formation-stack ${canPickDate ? 'is-swipeable' : ''}">${FORMATION_SHIFTS.map(renderTable).join('')}</div>`
      }
    </div>
  `;
}

function toggleNotify(kind) {
  if (kind === 'change') {
    const nextEnabled = !state.notifyOnScheduleChange;
    updateState({ notifyOnScheduleChange: nextEnabled });
    if (!state.setupCompleted) return;
    if (nextEnabled && getNotificationPermissionStatus() === 'default') requestNotificationPermissionSafely();
    else syncPushTargetFromState();
  } else if (kind === 'h1') {
    updateState({ notifyHMinus1: !state.notifyHMinus1 });
    if (state.setupCompleted) syncLocalShiftReminders();
  }
}

function switchActivePerson(nik) {
  const chosen = getPersonnelByNik(nik, hubData);
  if (!chosen) return;
  const prevNik = state.lockedNik || '';
  updateState({
    lockedNik: chosen.nik,
    yearlySelectedGroup: sanitizeGroup(chosen.grup, chosen.nik, hubData),
  });
  activateProfileRealtimeAndPush(chosen.nik, prevNik);
  syncLocalShiftReminders();
  showToast('success', `Personil aktif diganti ke ${formatPersonName(chosen.nama)}.`);
}

function reopenSetup() {
  setupStep = 1;
  onboardingSearch = '';
  onboardingSelectedNik = state.lockedNik || hubData.personnel[0]?.nik || '';
  unsubscribeChangelogReadState();
  postActiveNikToServiceWorker('');
  updateState({ setupCompleted: false });
  replaceNavEntry(0);
}

// Tombol yang mengubah seluruh isi app atau mematikan notifikasi wajib lewat sini
const CONFIRMS = {
  switchPerson: {
    title: ({ nik }) => `Ganti ke ${formatPersonName(getPersonnelByNik(nik, hubData)?.nama || '')}?`,
    text: 'Kalender, notifikasi, dan pengingat akan mengikuti jadwal personil ini.',
    action: 'Ganti',
    run: ({ nik }) => switchActivePerson(nik),
    cancelTo: 'switchPerson', // salah pilih nama: kembali ke daftarnya
  },
  setup: {
    title: () => 'Ulangi setup awal?',
    text: 'Personil dan notifikasi perlu dipilih lagi sampai selesai sebelum kalender bisa dibuka. Data jadwal tidak dihapus.',
    action: 'Ulangi',
    run: reopenSetup,
  },
  muteChange: {
    title: () => 'Matikan info perubahan jadwal?',
    text: 'HP ini tidak lagi diberi tahu saat jadwal Anda berubah. Perubahannya tetap bisa dilihat di Riwayat.',
    action: 'Matikan',
    run: () => toggleNotify('change'),
  },
  muteH1: {
    title: () => 'Matikan pengingat shift?',
    text: 'Pengingat sehari sebelum masuk tidak muncul lagi sampai dinyalakan kembali.',
    action: 'Matikan',
    run: () => toggleNotify('h1'),
  },
  deleteWage: {
    title: () => 'Hapus data upah?',
    text: 'JG dan upah yang Anda isi dihapus dari HP ini. Estimasi uang lembur kosong sampai diisi lagi.',
    action: 'Hapus',
    isDelete: true,
    run: () => {
      if (saveOvertimeProfile({ wage: null })) render();
    },
    cancelTo: 'wage',
  },
};

function renderConfirmHtml(payload) {
  const { title, text, action, isDelete } = CONFIRMS[payload.kind];
  return `
    <div class="modal-header">
      <h2 class="modal-title">${iconSvg('toast-warning', 20)}<span>${escapeHtml(title(payload))}</span></h2>
    </div>
    <div class="modal-body">
      <p class="confirm-text">${text}</p>
      <div class="confirm-actions">
        <button type="button" id="btn-confirm-cancel" class="btn-secondary">Batal</button>
        <button type="button" id="btn-confirm-run" class="btn-emerald ${isDelete ? 'is-delete' : ''}">${action}</button>
      </div>
    </div>
  `;
}

// Dijalankan setelah jendelanya tertutup: riwayat browser baru berpindah sesudah popstate
function runConfirmed({ kind, ...payload }) {
  const run = () => CONFIRMS[kind].run(payload);
  const isAsync = !ownsBackGesture && Number(nav.state?.depth || 0) > 0;
  if (isAsync) window.addEventListener('popstate', run, { once: true });
  navigateBackViaHistoryOrFallback(() => {
    activeModal = null;
  });
  if (!isAsync) run();
}

function renderModal(person) {
  if (!activeModal) {
    mountModalPortal('');
    return;
  }
  // Layar dipasang ulang memakai pengguna aktif, padahal detailnya bisa milik rekan
  if (activeModal.nik) person = getPersonnelByNik(activeModal.nik, hubData);
  if (['dayDetail', 'overtimeDetail', 'excessDetail', 'formation', 'switchPerson', 'rosterFull', 'yearFull'].includes(activeModal.type) && !person) {
    mountModalPortal('');
    return;
  }

  if (activeModal.type === 'rosterFull') {
    const previous = mountedModalType === 'rosterFull' ? getRosterTablePosition(modalRootEl) : null;
    mountModalPortal(renderRosterFullHtml(person));
    if (previous?.month !== makeMonthKey(roster.year, roster.monthIndex)) placeRosterTable(previous, modalRootEl);
    return;
  }

  if (activeModal.type === 'yearFull') {
    const shownYear = mountedModalType === 'yearFull' && modalRootEl.querySelector('.year-table-wrap')?.dataset.year;
    mountModalPortal(renderYearFullHtml(person));
    if (shownYear !== String(state.yearlyViewYear)) placeYearTable();
    return;
  }

  let bodyHtml = '';
  let panelExtraClass = '';

  if (activeModal.type === 'monthPicker') {
    const isMinYear = monthPickerYear <= MIN_YEAR;
    const { currentRealYearMonth } = getRealCurrentContext();

    bodyHtml = `
      <div class="modal-header">
        <h2 class="modal-title">${iconSvg('tab-calendar', 18)}<span>Pilih Bulan &amp; Tahun</span></h2>
        <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
      </div>
      <div class="modal-body">
        <div class="mp-year-row">
          <button
            type="button"
            class="month-nav-btn ${isMinYear ? 'is-locked' : ''}"
            data-mp-year-delta="-1"
            aria-label="Tahun sebelumnya"
            aria-disabled="${isMinYear}"
          >
            ${iconSvg('chevron-left', 18)}
          </button>
          <span class="mp-year-label">${monthPickerYear}</span>
          <button
            type="button"
            class="month-nav-btn"
            data-mp-year-delta="1"
            aria-label="Tahun berikutnya"
          >
            ${iconSvg('chevron-right', 18)}
          </button>
        </div>
        <div class="mp-months-grid">
          ${MONTH_UPPER_SHORT_ID.map((label, mIdx) => {
            const isActive = monthPickerYear === state.viewYear && mIdx === state.viewMonth;
            const isRealCurrent = makeMonthKey(monthPickerYear, mIdx) === currentRealYearMonth;
            return `
              <button
                type="button"
                class="mp-month-btn ${isActive ? 'is-active' : ''} ${isRealCurrent ? 'is-real-current' : ''}"
                data-mp-select-month="${mIdx}"
              >
                ${escapeHtml(label)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (activeModal.type === 'dayDetail') {
    const dateKey = activeModal.payload;
    const { year, monthIndex, day } = parseDateKey(dateKey);
    const detail = getDayScheduleDetail(person, year, monthIndex, day, hubData);
    const jointLeave = getJointLeaveStatus(detail.dateKey, hubData);
    const cleanDesc = formatCleanShiftDescription(detail.code, detail.description);

    bodyHtml = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${iconSvg('tab-calendar', 18)}<span>${formatDateFull(dateKey)}</span></h2>
          ${activeModal.nik ? `<p class="modal-subtitle">${escapeHtml(formatPersonName(person.nama))}</p>` : ''}
        </div>
        <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
      </div>
      <div class="modal-body">
        ${
          isModalBackgroundSyncing
            ? `
              <div class="modal-sync-banner" role="status" aria-live="polite">
                <span class="modal-sync-spinner" aria-hidden="true"></span>
                <span>Memperbarui data jadwal...</span>
              </div>
            `
            : ''
        }
        ${
          !detail.published
            ? `<div class="surface-card" style="text-align:center;color:var(--text-secondary);">Jadwal untuk bulan ini belum tersedia.</div>`
            : `
              <div class="detail-kv-list">
                <div class="detail-kv-row">
                  <span class="detail-kv-key">Status Shift</span>
                  <span class="detail-kv-val" style="display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                    ${renderShiftPill(detail.code, detail.category, state.goldShiftEnabled && detail.isGold ? 'is-lg is-gold' : 'is-lg')}
                    ${cleanDesc ? `<span>${escapeHtml(cleanDesc)}</span>` : ''}
                  </span>
                </div>
                ${
                  detail.isHoliday && detail.holidayName
                    ? `
                      <div class="detail-kv-row">
                        <span class="detail-kv-key">Hari Libur</span>
                        <span class="detail-kv-val" style="color:var(--holiday-text);">${escapeHtml(detail.holidayName)}</span>
                      </div>
                      ${
                        detail.holidayIsTentative || String(detail.holidayName).endsWith('*')
                          ? `<div class="detail-kv-note">${escapeHtml(TENTATIVE_HOLIDAY_FOOTNOTE)}</div>`
                          : ''
                      }
                    `
                    : ''
                }
                ${
                  jointLeave
                    ? `
                      <div class="detail-kv-row">
                        <span class="detail-kv-key">Hari Libur</span>
                        <span class="detail-kv-val" style="color:var(--holiday-text);">${escapeHtml(getJointLeaveName(detail.dateKey, hubData))}</span>
                      </div>
                      ${jointLeave === 'pending' ? `<div class="detail-kv-note">${JOINT_LEAVE_FOOTNOTE}</div>` : ''}
                    `
                    : ''
                }
                <div class="detail-kv-row">
                  <span class="detail-kv-key">Jam Kerja</span>
                  <span class="detail-kv-val">${escapeHtml(detail.hours || '-')}</span>
                </div>
                ${
                  detail.baselineCode !== detail.code
                    ? `
                      <div class="detail-kv-row">
                        <span class="detail-kv-key">Jadwal Awal</span>
                        <span class="detail-kv-val">
                          ${renderShiftPill(detail.baselineCode, detail.baselineCategory)}
                        </span>
                      </div>
                    `
                    : ''
                }
                ${
                  detail.rawValue && detail.rawValue !== detail.code
                    ? `
                      <div class="detail-kv-row">
                        <span class="detail-kv-key">Data Asli</span>
                        <span class="detail-kv-val mono">${escapeHtml(detail.rawValue)}</span>
                      </div>
                    `
                    : ''
                }
                <button type="button" id="btn-open-formation" class="formation-btn">
                  ${iconSvg('group', 18)}<span>Formasi Shift</span>${renderNewDot('formation')}${iconSvg('chevron-right', 18)}
                </button>
              </div>

              <div class="changelog-section-title">
                ${iconSvg('tab-history', 15)}
                <span>Riwayat Perubahan (${detail.edits.length})</span>
              </div>

              ${
                detail.edits.length === 0
                  ? `<div class="changelog-entry"><span class="changelog-entry-note">Belum ada perubahan sejak jadwal awal dibuat.</span></div>`
                  : `
                    <div class="changelog-timeline">
                      ${detail.edits
                        .map((e) => {
                          const hasRawDiff =
                            (e.oldRaw && e.oldRaw !== e.oldCode) ||
                            (e.newRaw && e.newRaw !== e.newCode);
                          return `
                            <div class="changelog-entry">
                              <div class="changelog-entry-top">
                                <span class="changelog-entry-time">Diubah ${escapeHtml(e.editedAt)}</span>
                                <span class="history-transition">
                                  ${renderShiftPill(e.oldCode, e.oldCategory, 'is-compact')}
                                  ${iconSvg('arrow-right', 14)}
                                  ${renderShiftPill(e.newCode, e.newCategory, 'is-compact')}
                                </span>
                              </div>
                              ${
                                hasRawDiff
                                  ? `<div class="changelog-entry-note mono">Data asli: ${escapeHtml(e.oldRaw)} → ${escapeHtml(e.newRaw)}</div>`
                                  : ''
                              }
                              ${e.note ? `<div class="changelog-entry-note">${escapeHtml(e.note)}</div>` : ''}
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                  `
              }
            `
        }
      </div>
    `;
  } else if (activeModal.type === 'confirm') {
    bodyHtml = renderConfirmHtml(activeModal.payload);
  } else if (activeModal.type === 'formation') {
    bodyHtml = renderFormationHtml(person);
  } else if (activeModal.type === 'overtimeDetail') {
    bodyHtml = renderOvertimeDetailHtml(person);
  } else if (activeModal.type === 'excessDetail') {
    bodyHtml = renderExcessDetailHtml(person);
  } else if (activeModal.type === 'wage') {
    bodyHtml = renderWageSheetHtml();
  } else if (activeModal.type === 'switchPerson') {
    const existingInput = document.getElementById('modal-person-search');
    const existingList = document.getElementById('modal-personnel-list');
    if (existingInput && existingList) {
      existingList.innerHTML = renderSwitchPersonListHtml(person.nik);
      return;
    }

    panelExtraClass = 'is-fixed-picker';
    bodyHtml = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${iconSvg('user', 18)}<span>Ganti Personil</span></h2>
          <p class="modal-subtitle">Menampilkan daftar personil</p>
        </div>
        <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
      </div>
      <div class="modal-body is-picker-body">
        <div class="search-input-wrap">
          <span class="search-input-icon">${iconSvg('search', 16)}</span>
          <input
            id="modal-person-search"
            type="search"
            class="text-input"
            placeholder="Cari nama atau NIK..."
            value="${escapeHtml(modalSearchQuery)}"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="search"
          />
        </div>
        <div id="modal-personnel-list" class="personnel-picker-list">
          ${renderSwitchPersonListHtml(person.nik)}
        </div>
      </div>
    `;
  } else if (activeModal.type === 'apkUpdate') {
    const remote = activeModal.payload?.remote || apkUpdateInfo || {};
    const local = activeModal.payload?.local || {};
    const notes = Array.isArray(remote.releaseNotes) ? remote.releaseNotes : [];
    const dlState = apkUpdateDownloadState || { status: 'idle', percent: 0, error: '' };
    const isDownloading = dlState.status === 'downloading';
    const pct = dlState.percent >= 0 ? Math.min(100, Math.max(0, dlState.percent)) : 0;
    const releasesUrl =
      String(remote.releasesUrl || '').trim() ||
      'https://github.com/crocolatozz/myshift/releases';
    const mandatory = Boolean(remote.mandatory);

    bodyHtml = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${iconSvg('toast-info', 18)}<span>Update Aplikasi Tersedia</span></h2>
          <p class="modal-subtitle">Versi baru myShift Android siap dipasang</p>
        </div>
        ${
          mandatory || isDownloading
            ? ''
            : `<button type="button" class="modal-close-btn" id="btn-apk-update-later" aria-label="Tutup">${iconSvg('close', 18)}</button>`
        }
      </div>
      <div class="modal-body">
        <div class="apk-update-meta-card">
          <div class="about-version-row" style="font-size:var(--text-sm);">
            <span>Versi Terpasang</span>
            <span class="mono">v${escapeHtml(local.versionName || APP_VERSION.replace(/^v/i, ''))}</span>
          </div>
          <div class="about-version-row" style="font-size:var(--text-sm);">
            <span>Versi Terbaru</span>
            <span class="about-source-pill is-live mono">v${escapeHtml(remote.versionName || '-')}</span>
          </div>
          ${
            notes.length > 0
              ? `
                <ul class="apk-notes-list">
                  ${notes.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
                </ul>
              `
              : `<p class="apk-notes-fallback">Pembaruan stabilitas, performa, dan sinkronisasi jadwal terbaru.</p>`
          }
        </div>

        ${
          isDownloading
            ? `
              <div class="apk-progress-box">
                <div class="apk-progress-row">
                  <span>Mengunduh paket pembaruan...</span>
                  <span id="apk-progress-label" class="mono">${dlState.percent >= 0 ? `${pct}%` : '...'}</span>
                </div>
                <div class="apk-progress-track">
                  <div id="apk-progress-fill" class="apk-progress-fill" style="width:${dlState.percent >= 0 ? pct : 35}%;"></div>
                </div>
              </div>
            `
            : ''
        }

        ${
          dlState.status === 'needs_permission'
            ? `
              <div class="apk-update-error">
                Izinkan pemasangan aplikasi dari sumber ini pada setelan Android agar myShift dapat memasang pembaruan langsung.
              </div>
            `
            : ''
        }

        ${
          dlState.status === 'error' && dlState.error
            ? `<div class="apk-update-error">${escapeHtml(dlState.error)}</div>`
            : ''
        }

        <div class="apk-modal-actions">
          ${
            dlState.status === 'needs_permission'
              ? `
                <button type="button" id="btn-apk-open-unknown-sources" class="btn-emerald" style="width:100%;">
                  <span>Buka Setelan Izin</span>
                </button>
                <button type="button" id="btn-apk-update-now" class="btn-secondary" style="width:100%;">
                  <span>Coba Unduh Lagi</span>
                </button>
              `
              : `
                <button type="button" id="btn-apk-update-now" class="btn-emerald" style="width:100%;" ${isDownloading ? 'disabled' : ''}>
                  <span>${isDownloading ? 'Mengunduh APK...' : dlState.status === 'error' ? 'Coba Unduh Lagi' : 'Update Sekarang'}</span>
                </button>
              `
          }
          ${
            dlState.status === 'error'
              ? `
                <a href="${escapeHtml(releasesUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="width:100%;text-decoration:none;">
                  <span>Buka Halaman Rilis GitHub</span>
                </a>
              `
              : ''
          }
          ${
            isDownloading || !state.setupCompleted
              ? ''
              : `
                <button type="button" id="btn-apk-help" class="text-link-btn">Update diblokir atau gagal?</button>
              `
          }
          ${
            mandatory || isDownloading
              ? ''
              : `
                <button type="button" id="btn-apk-update-later" class="btn-secondary" style="width:100%;">
                  <span>Nanti Saja</span>
                </button>
              `
          }
        </div>
      </div>
    `;
  }

  mountModalPortal(`
    <div class="modal-backdrop" id="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-panel ${panelExtraClass}">
        <div class="modal-drag-handle" aria-hidden="true">
          <span class="modal-drag-bar"></span>
        </div>
        ${bodyHtml}
      </div>
    </div>
  `);
}

/* ==========================================================================
   Main Render Cycle & Splash Reveal
   ========================================================================== */

function buildSleepSplashSvgMarkup() {
  return `
    <svg class="app-splash-icon" viewBox="0 0 512 512" width="88" height="88" fill="none" aria-hidden="true">
      <path
        d="M 228 440 H 100 A 62 62 0 0 1 38 378 V 146 A 62 62 0 0 1 100 84 H 362 A 62 62 0 0 1 424 146 V 210"
        stroke="var(--splash-frame, #e2e8f0)"
        stroke-width="34"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M 132 36 V 118" stroke="var(--splash-tabs, #f8fafc)" stroke-width="34" stroke-linecap="round" />
      <path d="M 231 36 V 118" stroke="var(--splash-tabs, #f8fafc)" stroke-width="34" stroke-linecap="round" />
      <path d="M 330 36 V 118" stroke="var(--splash-tabs, #f8fafc)" stroke-width="34" stroke-linecap="round" />
      <rect x="102" y="174" width="148" height="42" rx="21" fill="#10b981" />
      <rect x="270" y="174" width="96" height="42" rx="21" fill="#f59e0b" />
      <rect x="102" y="244" width="126" height="42" rx="21" fill="#8b5cf6" />
      <rect x="102" y="314" width="102" height="42" rx="21" fill="#f43f5e" />
      <circle cx="366" cy="368" r="104" stroke="var(--splash-clock-ring, #cbd5e1)" stroke-width="34" />
      <path d="M 366 314 V 368" stroke="var(--splash-clock-hour, #f8fafc)" stroke-width="30" stroke-linecap="round" />
      <path d="M 366 368 L 410 392" stroke="var(--splash-clock-min, #94a3b8)" stroke-width="30" stroke-linecap="round" />
    </svg>
  `;
}

function resolveBestPwaSplashAssetUrl() {
  const effectiveTheme = resolveEffectiveTheme(state.themeMode) === 'light' ? 'light' : 'dark';
  const dpr = Math.max(1, Number(window.devicePixelRatio || 1));
  const rawW = Math.round((window.screen?.width || window.innerWidth || 393) * dpr);
  const rawH = Math.round((window.screen?.height || window.innerHeight || 852) * dpr);
  const targetW = Math.min(rawW, rawH);
  const targetH = Math.max(rawW, rawH);

  let best = PWA_SPLASH_VARIANTS[1];
  let bestDist = Infinity;
  for (const variant of PWA_SPLASH_VARIANTS) {
    const dist = Math.abs(variant.width - targetW) + Math.abs(variant.height - targetH);
    if (dist < bestDist) {
      bestDist = dist;
      best = variant;
    }
  }
  return `./assets/splash/splash-${effectiveTheme}-${best.suffix}.png?v=1.2.5`;
}

function ensurePwaSleepSplashElement() {
  if (isNativeAndroidApp() || typeof document === 'undefined' || !document.body) return null;
  if (!pwaSleepSplashEl) {
    const existing = document.getElementById('app-sleep-splash');
    if (existing) {
      pwaSleepSplashEl = existing;
    } else {
      const overlay = document.createElement('div');
      overlay.id = 'app-sleep-splash';
      overlay.className = 'app-sleep-splash';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = buildSleepSplashSvgMarkup();
      document.body.appendChild(overlay);
      pwaSleepSplashEl = overlay;
    }
  }
  return pwaSleepSplashEl;
}

function preloadPwaSleepSplash() {
  if (isNativeAndroidApp()) return null;
  const overlay = ensurePwaSleepSplashElement();
  resolveBestPwaSplashAssetUrl();
  return overlay;
}

function isFocusedInteractiveControlForBlur() {
  try {
    const active = document.activeElement;
    if (!active) return false;
    const tag = String(active.tagName || '').toUpperCase();
    return tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || active.isContentEditable;
  } catch {
    return false;
  }
}

function bindSleepSplashWakeRecovery() {
  if (pwaSleepWakePointerBound || typeof document === 'undefined') return;
  pwaSleepWakePointerBound = true;
  const recoverIfVisible = () => {
    if (document.visibilityState === 'visible' && pwaSleepSplashEl?.classList.contains('is-active')) {
      hidePwaSleepSplash();
    }
  };
  document.addEventListener('pointerdown', recoverIfVisible, { passive: true, capture: true });
  document.addEventListener('touchstart', recoverIfVisible, { passive: true, capture: true });
  document.addEventListener('keydown', recoverIfVisible, { passive: true, capture: true });
}

function showPwaSleepSplash() {
  if (isNativeAndroidApp()) return;
  const overlay = preloadPwaSleepSplash();
  bindSleepSplashWakeRecovery();
  if (pwaSleepSplashGuardTimer !== null) {
    clearTimeout(pwaSleepSplashGuardTimer);
    pwaSleepSplashGuardTimer = null;
  }
  if (overlay) {
    overlay.classList.add('is-active');
    pwaSleepSplashGuardTimer = setTimeout(() => {
      pwaSleepSplashGuardTimer = null;
      if (
        document.visibilityState === 'visible' &&
        (typeof document.hasFocus !== 'function' || document.hasFocus())
      ) {
        hidePwaSleepSplash();
      }
    }, 350);
  }
}

function hidePwaSleepSplash() {
  if (isNativeAndroidApp()) return;
  if (pwaSleepSplashGuardTimer !== null) {
    clearTimeout(pwaSleepSplashGuardTimer);
    pwaSleepSplashGuardTimer = null;
  }
  if (pwaSleepSplashEl) {
    pwaSleepSplashEl.classList.remove('is-active');
  }
}

function revealAppFromSplash() {
  if (splashDismissed) return;
  splashDismissed = true;
  const splashEl = document.getElementById('app-splash');
  if (!splashEl) return;
  requestAnimationFrame(() => {
    splashEl.classList.add('is-hidden');
    const removeSplash = () => {
      splashEl.remove();
    };
    splashEl.addEventListener('transitionend', removeSplash, { once: true });
    setTimeout(removeSplash, 260);
  });
}

// HTML terakhir yang terpasang. Bagian yang tidak berubah dibiarkan, supaya sync di latar
// belakang tidak membangun ulang kalender (dan memutus geseran yang sedang berjalan).
let renderedHtml = null;

function renderWizardPage() {
  renderedHtml = null;
  tabScroll.clear();
  appEl.innerHTML = renderSetupWizard();
  if (bottomNavRootEl) bottomNavRootEl.innerHTML = '';
  renderModal(null);
}

// Semua tab memakai penggulir yang sama, jadi posisinya dicatat per tab.
// Riwayat dan Rekap Lembur tidak dicatat: isinya tergantung bulan, jadi selalu dibuka dari atas.
const tabScroll = new Map();
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

function rememberTabScroll(tab) {
  if (tab === 'history' || tab === 'overtime' || tab === 'help') return;
  // Bulan di luar layar memakai tinggi perkiraan; dicatat supaya posisinya tepat saat kembali
  const cards = [...appEl.querySelectorAll('.mini-month-card')];
  tabScroll.set(tab, {
    top: getPageScrollTop(),
    heights: cards.map((card) => card.getBoundingClientRect().height),
  });
}

// Shift Tahunan pertama kali dibuka di bulan berjalan, bukan selalu di Januari
function getCurrentYearlyCard(cards) {
  const { year, monthIndex } = parseDateKey(getRealTodayKey());
  return state.yearlyViewYear === year && monthIndex > 0 ? cards[monthIndex] : null;
}

function restoreTabScroll(tab) {
  const saved = tabScroll.get(tab);
  const cards = [...appEl.querySelectorAll('.mini-month-card')];
  if (saved && cards.length && cards.length === saved.heights.length) {
    const style = getComputedStyle(cards[0]);
    const frame = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
      .reduce((sum, key) => sum + (parseFloat(style[key]) || 0), 0);
    cards.forEach((card, i) => {
      card.style.containIntrinsicHeight = `auto ${saved.heights[i] - frame}px`;
    });
  }
  const currentMonth = !saved && tab === 'yearly' && getCurrentYearlyCard(cards);
  getPageScroller().scrollTop = saved?.top || 0;
  if (currentMonth) {
    // Bulan di luar layar memakai tinggi perkiraan; dihitung penuh dulu supaya posisinya tepat
    for (const card of cards.slice(0, cards.indexOf(currentMonth) + 1)) card.style.contentVisibility = 'visible';
    currentMonth.scrollIntoView();
  }
}

// Cocokkan DOM dengan HTML baru tanpa mengganti elemen yang susunannya sama, supaya efek tekan
// dan animasi perubahan (saklar, tab aktif) tetap berjalan
function patchHtml(host, html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  patchChildren(host, template.content);
}

function patchChildren(current, next) {
  const olds = [...current.childNodes];
  const news = [...next.childNodes];
  const isSameShape =
    olds.length === news.length &&
    olds.every((node, i) => node.nodeName === news[i].nodeName && node.id === news[i].id);
  if (!isSameShape) {
    current.textContent = '';
    current.append(...news);
    return;
  }
  olds.forEach((node, i) => {
    const target = news[i];
    if (node.nodeType !== Node.ELEMENT_NODE) {
      if (node.nodeValue !== target.nodeValue) node.nodeValue = target.nodeValue;
      return;
    }
    for (const { name } of [...node.attributes]) {
      if (!target.hasAttribute(name)) node.removeAttribute(name);
    }
    for (const { name, value } of [...target.attributes]) {
      if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    }
    patchChildren(node, target);
  });
}

// Menandai cara pakai terakhir (sentuh/mouse atau keyboard) untuk garis fokus <select>
document.addEventListener('pointerdown', () => document.documentElement.classList.add('is-pointer-input'), { capture: true, passive: true });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') document.documentElement.classList.remove('is-pointer-input');
}, true);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Hanya opacity: transform di sini akan menggeser tombol "Hari ini" yang posisinya fixed
function fadeInTab(mainEl) {
  if (reducedMotion.matches) return;
  mainEl.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
}

function mountPage(next) {
  const prev = renderedHtml;
  const tabChanged = Boolean(prev && prev.tab !== next.tab);
  if (tabChanged) rememberTabScroll(prev.tab);
  const headerEl = prev && appEl.querySelector(':scope > .page-header');
  const mainEl = prev && appEl.querySelector(':scope > .main-content');
  const rosterPosition = tabChanged ? null : getRosterTablePosition();
  let mainReplaced = true;
  if (!headerEl || !mainEl) {
    appEl.innerHTML = `<div class="page-header">${next.header}</div><main class="main-content">${next.main}</main>`;
  } else {
    if (next.header !== prev.header) patchHtml(headerEl, next.header);
    // Pengaturan dan Riwayat punya bagian yang diubah langsung di DOM, jadi selalu dicocokkan ulang
    const canKeepMain = next.tab === prev.tab && ['monthly', 'people', 'yearly'].includes(next.tab);
    mainReplaced = !canKeepMain || next.main !== prev.main;
    if (mainReplaced && ['settings', 'help'].includes(next.tab) && !tabChanged) patchHtml(mainEl, next.main);
    else if (mainReplaced) mainEl.innerHTML = next.main;
    if (tabChanged) fadeInTab(mainEl);
  }
  if (bottomNavRootEl && (!prev || next.nav !== prev.nav)) patchHtml(bottomNavRootEl, next.nav);
  renderedHtml = next;
  if (tabChanged) restoreTabScroll(next.tab);
  if (mainReplaced) placeRosterTable(rosterPosition);
  syncPtrAfterRender(mainReplaced);
}

function render() {
  applyThemeAttributes(state);

  document.documentElement.classList.remove('is-landing-page');
  document.body.classList.remove('is-landing-page');

  // 1. Setup Wizard 4 Langkah Full-Screen jika setupCompleted belum tersimpan
  if (!state.setupCompleted || !state.lockedNik) {
    activeModal = null;
    document.documentElement.classList.remove('is-app-page');
    document.body.classList.remove('is-app-page');
    document.documentElement.classList.add('is-wizard-page');
    document.body.classList.add('no-top-header', 'is-wizard-page');
    document.body.classList.remove('is-history-page');
    renderWizardPage();
    return;
  }

  const person = getPersonnelByNik(state.lockedNik, hubData);
  if (!person) {
    activeModal = null;
    document.documentElement.classList.remove('is-app-page');
    document.body.classList.remove('is-app-page');
    document.documentElement.classList.add('is-wizard-page');
    document.body.classList.add('no-top-header', 'is-wizard-page');
    document.body.classList.remove('is-history-page');
    renderWizardPage();
    return;
  }

  if (state.activeTab === 'people') openRoster(person);
  const isHistoryView = state.activeTab === 'history';
  const isOvertimeView = state.activeTab === 'overtime';
  const isSubPage = isHistoryView || isOvertimeView || state.activeTab === 'help';
  markSeen(...getTabFeatures(state.activeTab).map((id) => `${id}@tab`));
  document.documentElement.classList.remove('is-wizard-page');
  document.documentElement.classList.add('is-app-page');
  document.body.classList.add('is-app-page');
  document.body.classList.remove('no-top-header', 'is-wizard-page');
  document.body.classList.toggle('is-history-page', isSubPage);

  let tabContent = '';
  if (state.activeTab === 'monthly') tabContent = renderMonthlyTab(person);
  else if (isHistoryView) tabContent = renderHistoryTab(person);
  else if (isOvertimeView) tabContent = renderOvertimeTab(person);
  else if (state.activeTab === 'people') tabContent = renderPeopleTab(person);
  else if (state.activeTab === 'yearly') tabContent = renderYearlyTab(person);
  else if (state.activeTab === 'help') tabContent = renderHelpHtml(getHelpGroups(getHelpPlatform()), openHelpId, helpQuery || '');
  else tabContent = renderSettingsTab(person);

  mountPage({
    tab: state.activeTab,
    header: renderHeader(person),
    main: tabContent,
    nav: isSubPage ? '' : renderBottomNav(),
  });

  renderModal(person);
}

/* ==========================================================================
   Delegated Event Listeners (Zero Dead Clicks)
   ========================================================================== */

// iPhone baru memakai gaya :active bila ada pendengar sentuhan di halaman
document.addEventListener('touchstart', () => {}, { passive: true });

if (appEl) {
appEl.addEventListener('change', (e) => {
  const target = e.target;
  if (target instanceof HTMLSelectElement && target.id === 'select-yearly-group') {
    const validGroup = sanitizeGroup(target.value, state.lockedNik, hubData);
    updateState({ yearlySelectedGroup: validGroup });
  }
});

appEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'help-search') e.target.blur(); // menutup papan ketik
});

appEl.addEventListener('input', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;

  if (target.id === 'help-search') {
    setHelpQuery(target.value);
    return;
  }

  if (target.id === 'onboarding-search') {
    onboardingSearch = target.value;
    const listEl = document.getElementById('wizard-personnel-list');
    if (listEl) {
      listEl.innerHTML = renderWizardPersonnelListHtml();
      listEl.scrollTop = 0;
    }
  }
});

appEl.addEventListener('click', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  // Setup Wizard navigation & controls
  const nextStepBtn = target.closest('[data-wizard-next]');
  if (nextStepBtn) {
    const targetStep = Number(nextStepBtn.getAttribute('data-wizard-next'));
    if (targetStep === 3 && !onboardingSelectedNik) {
      showToast('warning', 'Silakan pilih 1 personil terlebih dahulu.');
      return;
    }
    if (targetStep >= 1 && targetStep <= 4) {
      setupStep = targetStep;
      pushNavEntry();
      render();
    }
    return;
  }

  const prevStepBtn = target.closest('[data-wizard-prev]');
  if (prevStepBtn) {
    const targetStep = Number(prevStepBtn.getAttribute('data-wizard-prev'));
    navigateBackViaHistoryOrFallback(() => {
      setupStep = Math.max(1, Math.min(4, targetStep || setupStep - 1));
      render();
    });
    return;
  }

  if (target.closest('#btn-wizard-reload-data')) {
    syncWithGas({ silent: false });
    return;
  }

  // Onboarding / Setup personnel selection (update DOM list without remounting search input)
  const onboardBtn = target.closest('[data-select-onboarding-nik]');
  if (onboardBtn) {
    onboardingSelectedNik = onboardBtn.getAttribute('data-select-onboarding-nik') || '';
    const listEl = document.getElementById('wizard-personnel-list');
    if (listEl) {
      const prevScroll = listEl.scrollTop;
      listEl.innerHTML = renderWizardPersonnelListHtml();
      listEl.scrollTop = prevScroll;
    }
    const nextBtn = appEl.querySelector('[data-wizard-next="3"]');
    if (nextBtn instanceof HTMLButtonElement) {
      nextBtn.disabled = !onboardingSelectedNik;
    }
    return;
  }

  // Finish Setup Wizard
  if (target.closest('#btn-onboarding-save')) {
    if (!onboardingSelectedNik) {
      showToast('warning', 'Silakan pilih 1 personil terlebih dahulu.');
      return;
    }
    const chosen = getPersonnelByNik(onboardingSelectedNik, hubData);
    if (!chosen) return;
    const prevNik = state.lockedNik || '';
    updateState({
      setupCompleted: true,
      lockedNik: chosen.nik,
      activeTab: 'monthly',
      yearlySelectedGroup: sanitizeGroup(chosen.grup, chosen.nik, hubData),
    });
    replaceNavEntry(0);
    activateProfileRealtimeAndPush(chosen.nik, prevNik);
    syncLocalShiftReminders();
    showToast('success', `Profil ${formatPersonName(chosen.nama)} (NIK ${chosen.nik}) siap digunakan.`);
    checkHMinus1Reminder();
    if (pendingNotificationTarget) {
      const target = pendingNotificationTarget;
      pendingNotificationTarget = null;
      handleNotificationTargetInvocation(target);
    } else if (isNativeAndroidApp()) {
      setTimeout(() => {
        checkForApkUpdate({ manual: false }).catch(() => {});
      }, 600);
    }
    return;
  }

  // Theme toggles (Setup Wizard & Settings) — explicit value binding
  const themeBtn = target.closest('[data-set-theme]');
  if (themeBtn) {
    const mode = themeBtn.getAttribute('data-set-theme');
    if (mode === 'auto' || mode === 'light' || mode === 'dark') {
      updateState({ themeMode: mode });
    }
    return;
  }

  // Gold shift indicator toggle (Settings -> Tema)
  if (target.closest('[data-toggle-gold-shift]')) {
    updateState({ goldShiftEnabled: !state.goldShiftEnabled });
    return;
  }

  // Notification toggle switches (Setup Wizard & Settings)
  const notifToggleBtn = target.closest('[data-toggle-notify]');
  if (notifToggleBtn) {
    const kind = notifToggleBtn.getAttribute('data-toggle-notify');
    const isOn = kind === 'change' ? state.notifyOnScheduleChange : state.notifyHMinus1;
    if (state.setupCompleted && isOn) openTopLevelModal({ type: 'confirm', payload: { kind: kind === 'change' ? 'muteChange' : 'muteH1' } });
    else toggleNotify(kind);
    return;
  }

  // Request Notification permission safely
  if (target.closest('#btn-request-notif-permission')) {
    requestNotificationPermissionSafely();
    return;
  }

  // Android Native Notification & Battery Shortcuts + APK Check
  if (target.closest('#btn-open-native-notif-settings')) {
    getMyShiftNativePlugin()?.openAppNotificationSettings?.().catch(() => {});
    return;
  }
  if (target.closest('#btn-open-battery-settings')) {
    getMyShiftNativePlugin()?.openBatteryOptimizationSettings?.().catch(() => {});
    return;
  }
  if (target.closest('#btn-check-apk-update')) {
    checkForApkUpdate({ manual: true });
    return;
  }

  // Reopen Setup Wizard from Settings
  if (target.closest('#btn-reopen-setup')) {
    openTopLevelModal({ type: 'confirm', payload: { kind: 'setup' } });
    return;
  }

  // Top Header controls
  if (target.closest('#btn-open-history')) {
    const wasMonthly = state.activeTab === 'monthly';
    updateState({ activeTab: 'history' });
    if (wasMonthly) {
      pushNavEntry(1);
    } else {
      replaceNavEntry(1);
    }
    return;
  }
  if (target.closest('#btn-open-overtime')) {
    markFeatureSeen('overtime');
    updateState({ activeTab: 'overtime' });
    pushNavEntry(1);
    return;
  }
  if (target.closest('[data-open-wage]')) {
    openWageSheet();
    return;
  }
  if (target.closest('#btn-overtime-hide')) {
    if (updateOvertimeStore({ hideAmount: !overtimeStore.hideAmount })) render();
    return;
  }
  if (target.closest('#btn-back-home')) {
    navigateBackToHome();
    return;
  }
  if (target.closest('#btn-legend')) {
    isLegendOpen = !isLegendOpen;
    render();
    return;
  }
  if (target.closest('#btn-sync')) {
    syncWithGas({ silent: false, manual: true });
    return;
  }
  if (target.closest('#btn-prev-month')) {
    slideToMonth(-1);
    return;
  }
  if (target.closest('#btn-today')) {
    const { realYear, realMonthIndex } = getRealCurrentContext();
    updateState({ viewYear: realYear, viewMonth: realMonthIndex });
    return;
  }
  if (target.closest('#btn-next-month')) {
    slideToMonth(1);
    return;
  }
  if (target.closest('#btn-open-month-picker')) {
    monthPickerYear = state.viewYear;
    activeModal = { type: 'monthPicker' };
    pushNavEntry();
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  if (target.closest('#btn-mark-all-history-read')) {
    const person = getPersonnelByNik(state.lockedNik, hubData);
    if (person) {
      markAllMonthlyChangesRead(person);
    }
    return;
  }

  if (target.closest('#btn-open-excess')) {
    openTopLevelModal({ type: 'excessDetail' });
    return;
  }

  const overtimeBtn = target.closest('[data-open-overtime]');
  if (overtimeBtn) {
    openTopLevelModal({ type: 'overtimeDetail', payload: overtimeBtn.dataset.openOvertime });
    return;
  }

  // Open Day Detail Modal & immediately mark edits on that date as read
  const dayBtn = target.closest('[data-open-day]');
  if (dayBtn) {
    const dateKey = dayBtn.getAttribute('data-open-day');
    if (dateKey && state.lockedNik) {
      markDateEditsReadAndOpenModal(getPersonnelByNik(state.lockedNik, hubData), dateKey);
    }
    return;
  }

  if (state.activeTab === 'people' && handleRosterClick(target)) return;

  // Tab Shift Tahunan controls
  if (target.closest('#btn-year-full')) {
    yearFullDateKey = '';
    markFeatureSeen('yearFull');
    openTopLevelModal({ type: 'yearFull' });
    return;
  }
  if (target.closest('#btn-prev-year')) {
    navigateYearlyYear(-1);
    return;
  }
  if (target.closest('#btn-next-year')) {
    navigateYearlyYear(1);
    return;
  }

  // Halaman Bantuan
  if (target.closest('#btn-help')) {
    markFeatureSeen('help');
    openHelpId = '';
    helpQuery = null;
    updateState({ activeTab: 'help' });
    pushNavEntry();
    return;
  }
  if (target.closest('#btn-help-search')) {
    setHelpQuery(helpQuery === null ? '' : null);
    // Harus langsung di dalam ketukan, kalau tidak iPhone tidak membuka papan ketik
    document.getElementById('help-search')?.focus({ preventScroll: true });
    return;
  }

  const helpBtn = target.closest('[data-help]');
  if (helpBtn) {
    toggleHelp(helpBtn);
    return;
  }

  // Tab Pengaturan controls
  if (target.closest('#btn-open-switch-person')) {
    modalSearchQuery = '';
    activeModal = { type: 'switchPerson' };
    pushNavEntry();
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
  }
});
}

if (bottomNavRootEl) {
  bottomNavRootEl.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    const tabBtn = target.closest('[data-tab]');
    if (tabBtn) {
      const tabId = tabBtn.getAttribute('data-tab');
      if (tabId && tabId !== state.activeTab) {
        const prevTab = state.activeTab;
        updateState({ activeTab: tabId });
        if (tabId === 'monthly') {
          if (nav.state?.__myshift && Number(nav.state.depth || 0) > 0) {
            nav.back();
          } else {
            replaceNavEntry(0);
          }
        } else if (prevTab === 'monthly') {
          pushNavEntry(1);
        } else {
          replaceNavEntry(1);
        }
      }
    }
  });
}

/* Modal Events */
if (modalRootEl) {
modalRootEl.addEventListener('input', (e) => {
  const target = e.target;
  if (target instanceof HTMLInputElement && target.dataset.wage) {
    handleWageInput(target);
    return;
  }
  if (target instanceof HTMLInputElement && target.id === 'modal-person-search') {
    modalSearchQuery = target.value;
    const person = getPersonnelByNik(state.lockedNik, hubData);
    const listEl = document.getElementById('modal-personnel-list');
    if (listEl) {
      listEl.innerHTML = renderSwitchPersonListHtml(person?.nik);
      listEl.scrollTop = 0;
    }
  }
});

// TT yang dikosongkan terisi lagi setelah kolomnya ditinggalkan
modalRootEl.addEventListener('focusout', (e) => {
  if (e.target.dataset?.wage === 'allowance' && wageDraft && !wageDraft.allowance) fillPresetAllowance();
});

modalRootEl.addEventListener('change', (e) => {
  if (e.target.id !== 'wage-grade') return;
  wageDraft.grade = Number(e.target.value);
  wageDraft.rate = getPresetRate(wageDraft.grade);
  // Kolom yang sudah pernah diketik tidak ikut berubah lewat atribut `value`
  modalRootEl.querySelector('[data-wage="rate"]').value = formatDigits(wageDraft.rate);
  renderModal(getPersonnelByNik(state.lockedNik, hubData));
});

modalRootEl.addEventListener('submit', (e) => {
  e.preventDefault();
  submitWageForm();
});

modalRootEl.addEventListener('click', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  if (target.closest('#btn-delete-wage')) {
    activeModal = { type: 'confirm', payload: { kind: 'deleteWage' } };
    replaceNavEntry(Number(nav.state?.depth || 0));
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  if (target.id === 'modal-backdrop' || target.closest('[data-close-modal]')) {
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
    });
    return;
  }

  if (target.closest('#btn-overtime-day')) {
    const person = getPersonnelByNik(state.lockedNik, hubData);
    const entry = getViewedOvertime(person).entries.find((item) => item.dateKey === activeModal.payload);
    if (entry) markDateEditsReadAndOpenModal(person, getOvertimeShiftDateKey(entry));
    return;
  }

  if (target.closest('#btn-detail-wage')) {
    wageDraft = createWageDraft();
    activeModal = { type: 'wage' };
    replaceNavEntry(Number(nav.state?.depth || 0));
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  if (target.closest('#btn-open-formation')) {
    markFeatureSeen('formation');
    activeModal = { type: 'formation', payload: activeModal.payload, nik: activeModal.nik };
    pushNavEntry();
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  const formationStep = target.closest('[data-formation-step]');
  if (formationStep) {
    stepFormationDate(Number(formationStep.dataset.formationStep));
    return;
  }

  if (target.closest('[data-formation-now]')) {
    const { dateKey, shift } = getRunningShift();
    Object.assign(activeModal, { payload: dateKey, shift });
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  const rosterStep = target.closest('[data-roster-step]');
  if (rosterStep) {
    stepRosterMonth(Number(rosterStep.dataset.rosterStep));
    return;
  }

  const yearStep = target.closest('[data-year-step]');
  if (yearStep) {
    yearFullDateKey = '';
    navigateYearlyYear(Number(yearStep.dataset.yearStep));
    return;
  }

  // Ketuk tanggal menyorot kolomnya sampai ke baris kode; ketuk lagi untuk kembali ke hari ini
  const yearDate = target.closest('[data-year-date]');
  if (yearDate) {
    const { yearDate: dateKey } = yearDate.dataset;
    yearFullDateKey = dateKey === yearFullDateKey ? '' : dateKey;
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  const yearGroup = target.closest('[data-year-group]');
  if (yearGroup) {
    updateState({ yearlySelectedGroup: yearGroup.dataset.yearGroup });
    return;
  }

  if (target.closest('#btn-year-full-today')) {
    yearFullDateKey = '';
    updateState({ yearlyViewYear: Math.max(MIN_YEAR, parseDateKey(getRealTodayKey()).year) });
    placeYearTable();
    return;
  }

  if (target.closest('#btn-roster-full-today')) {
    Object.assign(roster, getRosterHomeMonth());
    render();
    placeRosterTable(null, modalRootEl);
    return;
  }

  const formationShiftBtn = target.closest('[data-formation-shift]');
  if (formationShiftBtn) {
    activeModal.shift = formationShiftBtn.dataset.formationShift;
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  const mpDeltaBtn = target.closest('[data-mp-year-delta]');
  if (mpDeltaBtn) {
    const delta = Number(mpDeltaBtn.getAttribute('data-mp-year-delta'));
    const nextYear = monthPickerYear + delta;
    if (nextYear < MIN_YEAR) return;
    if (nextYear > MAX_PICKER_YEAR) {
      showToast('info', `Tahun maksimal pemilih adalah ${MAX_PICKER_YEAR}.`);
      return;
    }
    monthPickerYear = nextYear;
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  const mpSelectBtn = target.closest('[data-mp-select-month]');
  if (mpSelectBtn) {
    const mIdx = Number(mpSelectBtn.getAttribute('data-mp-select-month'));
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
    });
    updateState({ viewYear: monthPickerYear, viewMonth: mIdx });
    return;
  }

  const confirmBtn = target.closest('#btn-confirm-run');
  if (confirmBtn) {
    confirmBtn.disabled = true; // ketukan ganda tidak menjalankannya dua kali
    runConfirmed(activeModal.payload);
    return;
  }
  if (target.closest('#btn-confirm-cancel')) {
    const { cancelTo } = CONFIRMS[activeModal.payload.kind];
    if (cancelTo) {
      activeModal = { type: cancelTo };
      replaceNavEntry(Number(nav.state?.depth || 0));
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
      return;
    }
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
      renderModal(null);
    });
    return;
  }

  const switchBtn = target.closest('[data-switch-nik]');
  if (switchBtn) {
    const nik = switchBtn.getAttribute('data-switch-nik');
    const chosen = getPersonnelByNik(nik, hubData);
    if (!chosen) return;
    if (chosen.nik === state.lockedNik) {
      navigateBackViaHistoryOrFallback(() => {
        activeModal = null;
        renderModal(chosen);
      });
      return;
    }
    // Menggantikan daftar personil di riwayat, jadi sekali kembali langsung ke Pengaturan
    activeModal = { type: 'confirm', payload: { kind: 'switchPerson', nik: chosen.nik } };
    replaceNavEntry(Number(nav.state?.depth || 0));
    renderModal(chosen);
    return;
  }

  if (target.closest('#btn-apk-update-now')) {
    startNativeApkUpdateDownload();
    return;
  }

  if (target.closest('#btn-apk-help')) {
    openApkHelp();
    return;
  }
  if (target.closest('#btn-apk-open-unknown-sources')) {
    getMyShiftNativePlugin()?.openUnknownAppSourcesSettings?.().catch(() => {});
    apkUpdateDownloadState = { status: 'idle', percent: 0, error: '' };
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  if (target.closest('#btn-apk-update-later')) {
    const remote = activeModal?.payload?.remote || apkUpdateInfo || {};
    const code = Number(remote.versionCode || 0);
    const dismissKey =
      activeModal?.payload?.dismissKey ||
      (code > 0 ? `code:${code}` : remote.versionName ? `name:${remote.versionName}` : '');
    if (dismissKey) {
      apkUpdateDismissedVersionCode = dismissKey;
      try {
        window.sessionStorage.setItem(APK_DISMISS_KEY, dismissKey);
      } catch {
        // Cukup diingat selama layar ini
      }
    }
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
    });
  }
});
}

if (toastRootEl) {
  toastRootEl.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest('[data-toast-close]')) {
      dismissToast();
      return;
    }
    if (target?.closest('[data-toast-reload]')) {
      window.location.reload();
      return;
    }
    if (!target?.closest('[data-toast-open-target]')) return;
    const capturedTarget = pendingToastTarget;
    dismissToast();
    if (capturedTarget) {
      handleNotificationTargetInvocation(capturedTarget);
    }
  });
  initToastSwipe();
}

// Geser toast ke kiri, kanan, atau atas untuk menutupnya
function initToastSwipe() {
  let drag = null;
  toastRootEl.addEventListener('touchstart', (e) => {
    const card = e.target.closest?.('.toast-card');
    e.stopPropagation(); // jangan sampai dianggap gestur kembali dari tepi layar
    if (!card || e.touches.length !== 1) return;
    drag = { card, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, dy: 0, axis: '' };
  }, { passive: true });

  toastRootEl.addEventListener('touchmove', (e) => {
    if (!drag?.card.isConnected) return;
    const dx = e.touches[0].clientX - drag.x;
    const dy = e.touches[0].clientY - drag.y;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      clearTimeout(toastTimer);
      drag.card.style.animation = 'none';
      drag.card.style.transition = 'none';
    }
    if (e.cancelable) e.preventDefault();
    drag.dx = drag.axis === 'x' ? dx : 0;
    drag.dy = drag.axis === 'y' ? Math.min(0, dy) : 0;
    drag.card.style.transform = `translate(${drag.dx}px, ${drag.dy}px)`;
    drag.card.style.opacity = String(Math.max(0.2, 1 - Math.abs(drag.dx) / 260 + drag.dy / 90));
  }, { passive: false });

  const finish = () => {
    const done = drag;
    drag = null;
    if (!done?.axis || !done.card.isConnected) return;
    const { card, dx, dy } = done;
    card.style.transition = 'transform 0.16s ease-out, opacity 0.16s ease-out';
    if (Math.abs(dx) < 60 && dy > -24) {
      card.style.transform = '';
      card.style.opacity = '';
      startToastTimer();
      return;
    }
    card.style.transform = dx ? `translateX(${Math.sign(dx) * 110}%)` : 'translateY(-140%)';
    card.style.opacity = '0';
    // Toast baru bisa muncul selagi yang ini keluar
    setTimeout(() => card.isConnected && dismissToast(), 160);
  };
  toastRootEl.addEventListener('touchend', finish, { passive: true });
  toastRootEl.addEventListener('touchcancel', finish, { passive: true });
}

/* Bottom Sheet Swipe-Down Gesture (Strict Control for Pop-Up Modals Only) */
let sheetDragState = null;

function areScrollAncestorsAtTop(startEl, stopEl) {
  let node = startEl instanceof Element ? startEl : null;
  while (node && node !== stopEl) {
    const style = window.getComputedStyle(node);
    const overflowY = style ? style.overflowY : '';
    const isScrollable =
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 1;
    if (isScrollable && node.scrollTop > 0) {
      return false;
    }
    node = node.parentElement;
  }
  return true;
}

if (modalRootEl) {
  modalRootEl.addEventListener(
    'touchstart',
    (e) => {
      if (!activeModal || e.touches.length !== 1) {
        sheetDragState = null;
        return;
      }
      const target = e.target instanceof Element ? e.target : null;
      const panel = target ? target.closest('.modal-panel') : null;
      if (!panel) {
        sheetDragState = null;
        return;
      }
      // Jangan ganggu klik tombol tutup atau ketikan langsung di kolom pencarian
      if (target.closest('.modal-close-btn') || target.closest('input, textarea, select')) {
        sheetDragState = null;
        return;
      }
      const fromHeaderOrHandle = Boolean(
        target.closest('.modal-drag-handle') ||
          (target.closest('.modal-header') && !target.closest('button, a'))
      );
      if (!fromHeaderOrHandle && !areScrollAncestorsAtTop(target, panel)) {
        sheetDragState = null;
        return;
      }

      const touch = e.touches[0];
      sheetDragState = {
        panel,
        backdrop: modalRootEl.querySelector('.modal-backdrop'),
        startTarget: target,
        fromHeaderOrHandle,
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: Date.now(),
        lockedDrag: false,
        lastDy: 0,
      };
    },
    { passive: true }
  );

  modalRootEl.addEventListener(
    'touchmove',
    (e) => {
      if (!sheetDragState || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - sheetDragState.startX;
      const dy = touch.clientY - sheetDragState.startY;

      if (!sheetDragState.lockedDrag) {
        if (dy < -6) {
          // Tarik ke atas untuk scroll daftar: lepas kontrol segera
          sheetDragState = null;
          return;
        }
        if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 10) {
          sheetDragState = null;
          return;
        }
        if (dy > 8 && dy > Math.abs(dx) * 1.2) {
          if (
            !sheetDragState.fromHeaderOrHandle &&
            !areScrollAncestorsAtTop(sheetDragState.startTarget, sheetDragState.panel)
          ) {
            sheetDragState = null;
            return;
          }
          sheetDragState.lockedDrag = true;
          sheetDragState.panel.style.transition = 'none';
          sheetDragState.panel.style.animation = 'none';
        } else {
          return;
        }
      }

      if (e.cancelable) e.preventDefault();
      const clampedDy = Math.max(0, dy);
      sheetDragState.lastDy = clampedDy;
      sheetDragState.panel.style.transform = `translateY(${clampedDy}px)`;
      if (sheetDragState.backdrop) {
        const fade = Math.max(0.15, 1 - clampedDy / 360);
        sheetDragState.backdrop.style.opacity = String(fade);
      }
    },
    { passive: false }
  );

  const finishSheetSwipe = () => {
    if (!sheetDragState) return;
    const drag = sheetDragState;
    sheetDragState = null;
    if (!drag.lockedDrag) return;

    const elapsed = Math.max(1, Date.now() - drag.startTime);
    const velocity = drag.lastDy / elapsed;
    const shouldDismiss = drag.lastDy >= 96 || (drag.lastDy >= 44 && velocity >= 0.55);

    if (shouldDismiss && activeModal) {
      drag.panel.style.transition = 'transform 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)';
      drag.panel.style.transform = 'translateY(100%)';
      if (drag.backdrop) {
        drag.backdrop.style.transition = 'opacity 0.16s ease';
        drag.backdrop.style.opacity = '0';
      }
      setTimeout(() => {
        if (!activeModal) return;
        navigateBackViaHistoryOrFallback(() => {
          activeModal = null;
          renderModal(getPersonnelByNik(state.lockedNik, hubData));
        });
      }, 145);
    } else {
      drag.panel.style.transition = 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
      drag.panel.style.transform = 'translateY(0)';
      if (drag.backdrop) {
        drag.backdrop.style.transition = 'opacity 0.2s ease';
        drag.backdrop.style.opacity = '1';
      }
      setTimeout(() => {
        if (drag.panel && drag.panel.isConnected) {
          drag.panel.style.transition = '';
          drag.panel.style.transform = '';
        }
        if (drag.backdrop && drag.backdrop.isConnected) {
          drag.backdrop.style.transition = '';
          drag.backdrop.style.opacity = '';
        }
      }, 210);
    }
  };

  modalRootEl.addEventListener('touchend', finishSheetSwipe, { passive: true });
  modalRootEl.addEventListener('touchcancel', finishSheetSwipe, { passive: true });
  initFormationSwipe();
}

// Geser daftar Formasi Shift ke kiri atau kanan untuk ganti tanggal. Tepi layar milik gestur "kembali".
function initFormationSwipe() {
  let drag = null;
  modalRootEl.addEventListener('touchstart', (e) => {
    const stack = e.touches.length === 1 && e.target.closest?.('.formation-stack.is-swipeable');
    const { clientX: x, clientY: y } = e.touches[0];
    const isAtEdge = x < SWIPE_EDGE_GUARD_PX || x > window.innerWidth - SWIPE_EDGE_GUARD_PX;
    if (drag?.locked) drag.stack.style.transform = '';
    drag = stack && !isAtEdge ? { stack, x, y, dx: 0, startTime: Date.now(), locked: false } : null;
  }, { passive: true });

  modalRootEl.addEventListener('touchmove', (e) => {
    if (!drag) return;
    const dx = e.touches[0].clientX - drag.x;
    const dy = e.touches[0].clientY - drag.y;
    if (!drag.locked) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
        drag = null; // scroll daftar atau menutup sheet
        return;
      }
      if (Math.abs(dx) <= 10 || Math.abs(dx) <= Math.abs(dy) * 1.3) return;
      drag.locked = true;
    }
    if (e.cancelable) e.preventDefault();
    drag.dx = dx;
    const canStep = hasRosterOn(addDaysToDateKey(activeModal.payload, dx < 0 ? 1 : -1));
    drag.stack.style.transform = `translateX(${Math.round(dx * (canStep ? 0.6 : 0.2))}px)`;
  }, { passive: false });

  const finish = (canCommit) => {
    const done = drag;
    drag = null;
    if (!done?.locked) return;
    const { stack, dx } = done;
    const from = stack.style.transform;
    stack.style.transform = '';
    const velocity = Math.abs(dx) / Math.max(1, Date.now() - done.startTime);
    const isFar = Math.abs(dx) >= SWIPE_COMMIT_PX || (Math.abs(dx) >= SWIPE_FLICK_MIN_PX && velocity >= SWIPE_FLICK_VELOCITY);
    if (canCommit && isFar && activeModal?.canPickDate && stepFormationDate(dx < 0 ? 1 : -1)) return;
    stack.animate?.([{ transform: from }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
  };
  modalRootEl.addEventListener('touchend', () => finish(true), { passive: true });
  modalRootEl.addEventListener('touchcancel', () => finish(false), { passive: true });
}

// Escape key closes active modal cleanly via history stack
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModal) {
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
    });
  }
});

/* Pull-to-Refresh Strictly on Tab Shift Saya (GPU-composited, zero layout reflow) */
let ptrTouchState = null;
let ptrMode = 'idle'; // 'idle' | 'pulling' | 'ready' | 'syncing'
const PTR_SLOP_PX = 12;
const PTR_THRESHOLD_PX = 60; // turunnya kalender, kira-kira 140px gerakan jari
const PTR_MAX_PULL_PX = 140;
const PTR_FOLLOW_RATIO = 0.6; // kalender mengikuti 60% gerakan jari, makin jauh makin berat
const PTR_HOLD_PX = 46; // celah untuk pil selama memperbarui
const PTR_PILL_OFFSET_PX = 30; // menengahkan pil di celah antara header dan kalender
const PTR_LABELS = { pulling: 'Tarik untuk perbarui', ready: 'Lepas untuk perbarui', syncing: 'Memperbarui...' };

// Yang digulir adalah isi halaman, bukan dokumennya: header dan tab bawah harus tetap diam
function getPageScroller() {
  return appEl.querySelector(':scope > .main-content');
}

function getPageScrollTop() {
  return Math.max(0, getPageScroller()?.scrollTop || 0);
}

function canStartMonthlyPullToRefresh(target) {
  if (!state.setupCompleted || state.activeTab !== 'monthly' || activeModal || isPtrSyncing) {
    return false;
  }
  if (getPageScrollTop() > 2) return false;
  if (
    target &&
    (target.closest('.top-header') ||
      target.closest('.bottom-nav') ||
      target.closest('.modal-root') ||
      target.closest('.toast-root'))
  ) {
    return false;
  }
  return true;
}

// Kalender turun `pullPx` dan pil ditaruh di tengah celah yang terbuka
function placePtr(indicator, stage, pullPx) {
  const shown = pullPx > 0;
  const scale = 0.85 + 0.15 * Math.min(1, pullPx / PTR_HOLD_PX);
  if (stage) stage.style.transform = shown ? `translate3d(0, ${pullPx}px, 0)` : '';
  indicator.style.transform = shown
    ? `translate3d(-50%, ${Math.round((pullPx - PTR_PILL_OFFSET_PX) / 2)}px, 0) scale(${scale.toFixed(3)})`
    : '';
  indicator.style.opacity = shown ? Math.min(1, Math.max(0, (pullPx - 12) / 28)).toFixed(2) : '';
}

function updatePtrVisual(pullPx, isPulling) {
  const indicator = document.getElementById('ptr-indicator');
  const stage = document.getElementById('monthly-ptr-stage');
  const label = document.getElementById('ptr-label');
  if (!indicator) {
    ptrMode = 'idle';
    return;
  }

  const syncing = isPtrSyncing && isSyncing;
  const ready = pullPx >= PTR_THRESHOLD_PX;
  const mode = syncing ? 'syncing' : !isPulling || pullPx <= 0 ? 'idle' : ready ? 'ready' : 'pulling';
  if (mode !== ptrMode) {
    ptrMode = mode;
    const dragging = mode === 'pulling' || mode === 'ready';
    indicator.classList.toggle('is-pulling', dragging);
    stage?.classList.toggle('is-pulling', dragging);
    indicator.classList.toggle('is-visible', mode !== 'idle');
    indicator.classList.toggle('is-ready', mode === 'ready');
    indicator.classList.toggle('is-syncing', syncing);
    indicator.classList.toggle('is-spinning', syncing);
    if (label && mode !== 'idle') label.textContent = PTR_LABELS[mode];
  }
  // Selama memperbarui, celahnya ditahan terbuka lalu menutup setelah selesai
  placePtr(indicator, stage, syncing ? PTR_HOLD_PX : mode === 'idle' ? 0 : pullPx);
}

// Dipanggil setelah render. Bila kalender baru saja diganti saat celah masih terbuka,
// posisinya dipasang dulu tanpa animasi supaya menutupnya tetap halus.
function syncPtrAfterRender(mainReplaced) {
  if (mainReplaced) {
    const wasSyncing = ptrMode === 'syncing';
    ptrMode = 'idle';
    const indicator = document.getElementById('ptr-indicator');
    const stage = document.getElementById('monthly-ptr-stage');
    if (wasSyncing && indicator && stage) {
      indicator.classList.add('is-pulling');
      stage.classList.add('is-pulling');
      placePtr(indicator, stage, PTR_HOLD_PX);
      stage.getBoundingClientRect();
      indicator.classList.remove('is-pulling');
      stage.classList.remove('is-pulling');
    }
  }
  if (mainReplaced || ptrMode === 'syncing' || isPtrSyncing) updatePtrVisual(0, false);
}

if (appEl) {
  appEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) {
        ptrTouchState = null;
        return;
      }
      const target = e.target instanceof Element ? e.target : null;
      if (!canStartMonthlyPullToRefresh(target)) {
        ptrTouchState = null;
        return;
      }
      const t = e.touches[0];
      ptrTouchState = {
        startX: t.clientX,
        startY: t.clientY,
        activePull: false,
        pullPx: 0,
      };
    },
    { passive: true }
  );

  appEl.addEventListener(
    'touchmove',
    (e) => {
      if (!ptrTouchState || e.touches.length !== 1) return;
      if (state.activeTab !== 'monthly' || activeModal || isPtrSyncing) {
        updatePtrVisual(0, false);
        ptrTouchState = null;
        return;
      }
      const t = e.touches[0];
      const dx = t.clientX - ptrTouchState.startX;
      const dy = t.clientY - ptrTouchState.startY;
      const scrollTop = getPageScrollTop();

      if (!ptrTouchState.activePull) {
        if (dy < -4 || scrollTop > 2 || Math.abs(dx) > Math.abs(dy) * 1.1) {
          ptrTouchState = null;
          return;
        }
        if (dy > PTR_SLOP_PX && dy > Math.abs(dx) * 1.35) {
          ptrTouchState.activePull = true;
        } else {
          return;
        }
      }

      if (e.cancelable) e.preventDefault();
      const rawDelta = Math.max(0, dy - PTR_SLOP_PX);
      const damped = Math.min(
        PTR_MAX_PULL_PX,
        Math.round(PTR_MAX_PULL_PX * (1 - Math.exp((-rawDelta * PTR_FOLLOW_RATIO) / PTR_MAX_PULL_PX)))
      );
      if (damped === ptrTouchState.pullPx) return;
      ptrTouchState.pullPx = damped;
      updatePtrVisual(damped, true);
    },
    { passive: false }
  );

  const finishMonthlyPull = () => {
    if (!ptrTouchState) return;
    const shouldRefresh = ptrTouchState.activePull && ptrTouchState.pullPx >= PTR_THRESHOLD_PX;
    ptrTouchState = null;
    if (shouldRefresh && state.activeTab === 'monthly' && !activeModal) {
      // Bila sync latar belakang sedang berjalan, tarikan ini ikut menunggu hasilnya
      isPtrSyncing = true;
      syncWithGas({ silent: false, manual: true });
    }
    updatePtrVisual(0, false);
  };

  appEl.addEventListener('touchend', finishMonthlyPull, { passive: true });
  appEl.addEventListener('touchcancel', finishMonthlyPull, { passive: true });
}

/* Pindah bulan di Tab Shift Saya: swipe kiri/kanan dan animasi tombol panah */
const SWIPE_EDGE_GUARD_PX = 24; // tepi layar dipakai gestur "kembali" iOS/Android
const SWIPE_COMMIT_PX = 56;
const SWIPE_FLICK_MIN_PX = 28;
const SWIPE_FLICK_VELOCITY = 0.45;
const SWIPE_LIMIT_RATIO = 0.25; // tahanan saat tidak ada bulan lagi
const SWIPE_SLIDE_MS = 300; // sama dengan durasi monthSlide di styles.css
let monthSwipeState = null;
let monthSlideTimer = null;

// Hanya isi kalender (tanggal & kode shift) yang bergeser; garis dan bingkainya diam.
// Dua bagian yang ikut bergeser: isi kalender dan nama bulan di header.
// Tiap bagian punya lapisan bulan aktif dan, selama swipe, satu lapisan bulan sebelah.
function getMonthSwipeParts() {
  const body = appEl.querySelector('.calendar-body');
  const label = document.getElementById('btn-open-month-picker');
  return [
    { host: body, layer: body?.querySelector('.calendar-grid, .empty-month-state') },
    { host: label, layer: label?.querySelector('.month-label-text') },
  ].filter((part) => part.host && part.layer);
}

function addMonthSwipeLayer(host, layer) {
  layer.classList.remove('is-sliding');
  layer.classList.add('is-swipe-extra', 'is-swiping');
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.querySelectorAll('[data-open-day]').forEach((el) => el.removeAttribute('data-open-day'));
  host.append(layer);
  return layer;
}

function clearMonthSwipe() {
  clearTimeout(monthSlideTimer);
  monthSlideTimer = null;
  document.querySelectorAll('.is-swipe-extra').forEach((el) => el.remove());
  document.querySelectorAll('.is-swiping').forEach((el) => {
    el.classList.remove('is-swiping', 'is-sliding');
    el.style.transform = '';
    el.style.removeProperty('--swipe-from');
    el.style.removeProperty('--swipe-to');
  });
}

// Tampilkan bulan sebelah di samping bulan aktif; dibuat ulang bila arah berubah
function ensureNeighborMonth(side) {
  if (monthSwipeState.side === side && document.querySelector('.is-swipe-extra')) return;
  clearMonthSwipe();
  monthSwipeState.side = side;
  const { year, monthIndex, belowMin, aboveMax } = getMonthAtOffset(side);
  monthSwipeState.atLimit = belowMin || aboveMax;
  if (monthSwipeState.atLimit) return;
  const [calendar, label] = getMonthSwipeParts();
  if (!calendar || !label) return;
  const template = document.createElement('template');
  template.innerHTML = renderMonthBodyHtml(getPersonnelByNik(state.lockedNik, hubData), year, monthIndex);
  addMonthSwipeLayer(calendar.host, template.content.querySelector('.calendar-grid, .empty-month-state'));
  const name = label.layer.cloneNode();
  name.textContent = formatMonthPickerLabel(year, monthIndex);
  addMonthSwipeLayer(label.host, name);
}

// progress: -1 = satu lebar penuh ke kiri, 1 = satu lebar penuh ke kanan
function setMonthSwipeProgress(progress, side) {
  // Ukur semua dulu baru tulis, supaya browser tidak menghitung layout berulang kali
  const parts = getMonthSwipeParts().map((part) => ({ ...part, width: part.host.clientWidth }));
  for (const { host, layer, width } of parts) {
    layer.classList.add('is-swiping');
    layer.style.transform = `translate3d(${Math.round(progress * width)}px, 0, 0)`;
    const extra = host.querySelector('.is-swipe-extra');
    if (extra) extra.style.transform = `translate3d(${Math.round((progress + side) * width)}px, 0, 0)`;
  }
}

// Lanjutkan dari posisi `from` sampai bulan aktif tepat di tempatnya
function slideMonthHome(from, side) {
  const parts = getMonthSwipeParts().map((part) => ({ ...part, width: part.host.clientWidth }));
  const slide = (layer, start, end) => {
    layer.style.setProperty('--swipe-from', `${Math.round(start)}px`);
    layer.style.setProperty('--swipe-to', `${Math.round(end)}px`);
    layer.classList.add('is-swiping', 'is-sliding');
  };
  for (const { host, layer, width } of parts) {
    const extra = host.querySelector('.is-swipe-extra');
    slide(layer, from * width, 0);
    if (extra) slide(extra, (from + side) * width, side * width);
  }
  clearTimeout(monthSlideTimer);
  monthSlideTimer = setTimeout(clearMonthSwipe, SWIPE_SLIDE_MS);
}

// Pindah bulan dengan animasi, dari tombol panah (progress 0) atau dari posisi jari saat dilepas
function slideToMonth(side, progress = 0) {
  const previousMonthKey = makeMonthKey(state.viewYear, state.viewMonth);
  const outgoing = getMonthSwipeParts().map((part) => part.layer.cloneNode(true));
  navigateMonth(side);
  if (makeMonthKey(state.viewYear, state.viewMonth) === previousMonthKey) return false;
  // Bulan baru sudah menjadi lapisan aktif, bulan lama jadi lapisan yang keluar
  clearMonthSwipe();
  getMonthSwipeParts().forEach(({ host }, i) => outgoing[i] && addMonthSwipeLayer(host, outgoing[i]));
  slideMonthHome(progress + side, -side);
  return true;
}

function finishMonthSwipe(canCommit) {
  const swipe = monthSwipeState;
  monthSwipeState = null;
  if (!swipe?.locked) return;

  const distance = Math.abs(swipe.dx);
  const velocity = distance / Math.max(1, Date.now() - swipe.startTime);
  const isFarEnough =
    distance >= SWIPE_COMMIT_PX ||
    (distance >= SWIPE_FLICK_MIN_PX && velocity >= SWIPE_FLICK_VELOCITY);

  if (canCommit && isFarEnough && state.activeTab === 'monthly' && !activeModal) {
    if (slideToMonth(swipe.side, swipe.progress)) return;
  }
  slideMonthHome(swipe.progress, swipe.side);
}

if (appEl) {
  appEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) {
        finishMonthSwipe(false);
        return;
      }
      const touch = e.touches[0];
      const inStage = e.target instanceof Element && e.target.closest('#monthly-ptr-stage');
      const nearEdge =
        touch.clientX < SWIPE_EDGE_GUARD_PX ||
        touch.clientX > window.innerWidth - SWIPE_EDGE_GUARD_PX;
      monthSwipeState =
        inStage && !nearEdge && !activeModal
          ? { startX: touch.clientX, startY: touch.clientY, startTime: Date.now(), dx: 0, side: 0, progress: 0, locked: false }
          : null;
    },
    { passive: true }
  );

  appEl.addEventListener(
    'touchmove',
    (e) => {
      if (!monthSwipeState || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - monthSwipeState.startX;
      const dy = e.touches[0].clientY - monthSwipeState.startY;
      if (!monthSwipeState.locked) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          monthSwipeState = null; // scroll atau tarik-untuk-perbarui
          return;
        }
        if (Math.abs(dx) <= 10 || Math.abs(dx) <= Math.abs(dy) * 1.3) return;
        monthSwipeState.locked = true;
      }
      if (e.cancelable) e.preventDefault();
      const side = dx < 0 ? 1 : -1;
      ensureNeighborMonth(side);
      monthSwipeState.width ||= appEl.querySelector('.calendar-body')?.clientWidth || window.innerWidth;
      const { width } = monthSwipeState;
      const ratio = Math.max(-1, Math.min(1, dx / width));
      monthSwipeState.dx = dx;
      monthSwipeState.progress = monthSwipeState.atLimit ? ratio * SWIPE_LIMIT_RATIO : ratio;
      setMonthSwipeProgress(monthSwipeState.progress, side);
    },
    { passive: false }
  );

  appEl.addEventListener('touchend', () => finishMonthSwipe(true), { passive: true });
  appEl.addEventListener('touchcancel', () => finishMonthSwipe(false), { passive: true });
}

/* Geser dari tepi kiri untuk kembali di app iPhone, pengganti gestur bawaan iOS */
const EDGE_BACK_COMMIT_PX = 70;
const EDGE_BACK_ABOVE_FINGER_PX = 56; // seperti Android: sedikit di atas jempol agar tidak tertutup
const EDGE_BACK_MIN_Y_PX = 80;

function canGoBack() {
  if (Number(nav.state?.depth || 0) > 0 || activeModal) return true;
  return state.setupCompleted ? state.activeTab !== 'monthly' : setupStep > 1;
}

function initEdgeBackGesture() {
  const indicator = document.createElement('div');
  indicator.className = 'edge-back-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  indicator.innerHTML = iconSvg('chevron-left', 20);
  document.body.append(indicator);
  let drag = null;

  const finish = (canCommit) => {
    const done = drag;
    drag = null;
    if (!done?.locked) return;
    indicator.classList.remove('is-dragging', 'is-ready');
    indicator.style.transform = '';
    indicator.style.opacity = '';
    const velocity = done.dx / Math.max(1, Date.now() - done.startTime);
    const isFlick = done.dx >= SWIPE_FLICK_MIN_PX && velocity >= SWIPE_FLICK_VELOCITY;
    if (canCommit && (done.dx >= EDGE_BACK_COMMIT_PX || isFlick) && canGoBack()) nav.back();
  };

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) {
      finish(false);
      return;
    }
    const { clientX, clientY } = e.touches[0];
    drag =
      // Di layar penuh tepi ini adalah sisi bawah tabel yang diputar, jadi dipakai untuk menggulir
      clientX < SWIPE_EDGE_GUARD_PX && !['rosterFull', 'yearFull'].includes(activeModal?.type) && canGoBack()
        ? { startX: clientX, startY: clientY, startTime: Date.now(), dx: 0, locked: false }
        : null;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!drag || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - drag.startX;
    const dy = e.touches[0].clientY - drag.startY;
    if (!drag.locked) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
        drag = null; // scroll biasa
        return;
      }
      if (dx <= 10 || dx <= Math.abs(dy) * 1.3) return;
      drag.locked = true;
      indicator.style.top = `${Math.max(EDGE_BACK_MIN_Y_PX, drag.startY - EDGE_BACK_ABOVE_FINGER_PX)}px`;
      indicator.classList.add('is-dragging');
    }
    if (e.cancelable) e.preventDefault();
    drag.dx = Math.max(0, dx);
    const progress = Math.min(1, drag.dx / EDGE_BACK_COMMIT_PX);
    indicator.style.transform = `translate3d(${Math.round(-44 + progress * 56)}px, -50%, 0)`;
    indicator.style.opacity = progress.toFixed(2);
    indicator.classList.toggle('is-ready', progress === 1);
  }, { passive: false });

  document.addEventListener('touchend', () => finish(true), { passive: true });
  document.addEventListener('touchcancel', () => finish(false), { passive: true });
}

if (ownsBackGesture) initEdgeBackGesture();

// Block iOS Safari pinch-zoom gestures without blocking vertical scroll or rapid button taps
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });

if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (state.themeMode === 'auto') {
      applyThemeAttributes(state);
      syncNativeThemeModeToWidget('auto');
      if (!isNativeAndroidApp()) {
        preloadPwaSleepSplash();
      }
    }
  });
}

// Service Worker registration & incoming push / notification click bridge (v0.8.0)
const isViteDevServer =
  typeof document !== 'undefined' &&
  (Boolean(document.querySelector('script[src*="/@vite/client"]')) ||
    /^ais-dev-/i.test(window.location.hostname || ''));

if (isViteDevServer && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      if (!regs || !regs.length) return;
      return Promise.all(regs.map((r) => r.unregister())).then(() => {
        if (typeof caches !== 'undefined' && caches.keys) {
          return caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
        }
      });
    })
    .catch(() => {});
}

if (
  'serviceWorker' in navigator &&
  !isViteDevServer &&
  window.location.protocol === 'https:' &&
  window.location.hostname !== 'localhost'
) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    const msg = event?.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'MYSHIFT_PUSH_RECEIVED' && msg.detail) {
      handleIncomingPushMessage(msg.detail);
    } else if (msg.type === 'MYSHIFT_OPEN_NOTIFICATION' && msg.detail) {
      handleNotificationTargetInvocation(msg.detail);
    } else if (msg.type === 'MYSHIFT_OPEN_DATE' && msg.dateKey) {
      handleNotificationTargetInvocation({ dateKey: msg.dateKey, nik: msg.nik || '' });
    }
  });

  watchForNewVersion();

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        reg?.update?.().catch(() => {});
        pushWaitingVersion(reg);
        reg?.addEventListener?.('updatefound', () => pushWaitingVersion(reg));
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg?.update?.().catch(() => {});
        });
        navigator.serviceWorker.ready.then((ready) => ready.active?.postMessage({ type: 'MYSHIFT_FILL_CACHE' }));
        if (!isNativeAndroidApp() && isStandalonePwa() && state.setupCompleted && state.lockedNik) {
          syncPushTargetFromState();
        }
      })
      .catch(() => {});
  });
}

// Browser kadang menahan versi yang sudah terpasang selama versi lama dianggap sibuk.
// Diminta ulang tiap detik sampai aktif, paling lama semenit.
let waitingVersionTimer = null;
function pushWaitingVersion(reg) {
  clearInterval(waitingVersionTimer);
  let tries = 0;
  waitingVersionTimer = setInterval(() => {
    tries += 1;
    reg?.waiting?.postMessage({ type: 'MYSHIFT_SKIP_WAITING' });
    if (tries >= 60 || (!reg?.installing && !reg?.waiting)) clearInterval(waitingVersionTimer);
  }, 1000);
}

// App dibuka dari simpanan HP, jadi versi baru menyusul. Layar dimuat ulang sendiri hanya bila
// tidak ada yang terganggu: belum disentuh dan masih di Shift Saya, atau saat app dibuka kembali.
function watchForNewVersion() {
  const RELOAD_AT_KEY = 'myshift_reload_at';
  const hadController = Boolean(navigator.serviceWorker.controller);
  // Tanpa simpanan bertanda, halaman ini dimuat dari jaringan dan sudah versi terbaru
  const openedFromSaved = caches
    .keys()
    .then((keys) => hadController && keys.some((key) => /^myshift-urea1b-.*-[0-9a-f]{12}$/.test(key)))
    .catch(() => false);
  let touched = false;
  let isReady = false;

  const isUpdatingApk = () => activeModal?.type === 'apkUpdate' || apkUpdateDownloadState.status === 'downloading';
  const reload = () => {
    // Paling sering semenit sekali, supaya server yang berganti-ganti versi tidak membuatnya berulang
    try {
      if (Date.now() - Number(window.sessionStorage.getItem(RELOAD_AT_KEY) || 0) < 60000) return false;
      window.sessionStorage.setItem(RELOAD_AT_KEY, String(Date.now()));
    } catch {
      return false;
    }
    window.location.reload();
    return true;
  };

  for (const type of ['pointerdown', 'keydown']) {
    window.addEventListener(type, () => { touched = true; }, { capture: true, passive: true });
  }
  navigator.serviceWorker.addEventListener('controllerchange', async () => {
    if (!(await openedFromSaved) || !state.setupCompleted) return;
    isReady = true;
    useNewVersion();
  });
  function useNewVersion() {
    // Update APK didahulukan: memuat ulang layar akan memutus unduhannya
    if (isUpdatingApk()) {
      setTimeout(useNewVersion, 2000);
      return;
    }
    if (!touched && !activeModal && state.activeTab === 'monthly' && reload()) return;
    if (!pendingToastTarget) showToast('info', 'Versi baru siap dipakai.', { reload: true, actionLabel: 'Muat ulang' });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    touched = false;
    if (isReady && !activeModal && !isUpdatingApk()) reload();
  });
}

function bindNativePluginEvents() {
  if (nativePluginListenersBound) return;
  const nativePlugin = getMyShiftNativePlugin();
  if (!nativePlugin || typeof nativePlugin.addListener !== 'function') return;
  nativePluginListenersBound = true;

  try {
    nativePlugin.addListener('nativeNotificationTap', (payload) => {
      handleNotificationTargetInvocation(payload);
    });
    nativePlugin.addListener('systemInsetsChanged', (payload) => {
      applyNativeSystemInsets(payload);
    });
    nativePlugin.addListener('apkDownloadProgress', (evt) => {
      if (!evt || typeof evt !== 'object') return;
      const pct = Number(evt.percent);
      apkUpdateDownloadState = {
        ...apkUpdateDownloadState,
        status: 'downloading',
        percent: Number.isFinite(pct) ? pct : -1,
      };
      const labelEl = document.getElementById('apk-progress-label');
      const fillEl = document.getElementById('apk-progress-fill');
      if (labelEl) {
        labelEl.textContent = pct >= 0 ? `${Math.min(100, Math.max(0, pct))}%` : '...';
      }
      if (fillEl && pct >= 0) {
        fillEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      }
    });
  } catch {
    nativePluginListenersBound = false;
  }
}

async function consumePendingNativeLaunchPayload() {
  const nativePlugin = getMyShiftNativePlugin();
  if (!nativePlugin || typeof nativePlugin.consumePendingNotificationLaunch !== 'function') {
    return;
  }
  try {
    const res = await nativePlugin.consumePendingNotificationLaunch();
    if (res && res.hasPayload && res.payload) {
      handleNotificationTargetInvocation(res.payload);
    }
  } catch {
    // Abaikan error bridge cold-start
  }
}

// Initial boot, history stack initialization, FCM service, local shift reminders & background GAS sync
const initialSearchParams = new URLSearchParams(window.location.search || '');
const initialNotificationParams = {
  openDate: initialSearchParams.get('openDate') || '',
  date: initialSearchParams.get('date') || '',
  dates: initialSearchParams.get('dates') || '',
  openHistory: initialSearchParams.get('openHistory') || '',
  period: initialSearchParams.get('period') || '',
  count: initialSearchParams.get('count') || '',
  nik: initialSearchParams.get('nik') || '',
  notificationId: initialSearchParams.get('nid') || '',
};
const initialBootTarget = normalizeNotificationTarget(initialNotificationParams);
if (
  initialNotificationParams.openDate ||
  initialNotificationParams.date ||
  initialNotificationParams.dates ||
  initialNotificationParams.openHistory ||
  initialNotificationParams.period ||
  initialNotificationParams.nid
) {
  try {
    const cleanUrl = new URL(window.location.href);
    ['openDate', 'date', 'dates', 'openHistory', 'period', 'count', 'nik', 'nid'].forEach((k) =>
      cleanUrl.searchParams.delete(k)
    );
    window.history.replaceState(window.history.state, '', cleanUrl.toString());
  } catch {
    // Abaikan jika URL cleanup dibatasi
  }
}

applyThemeAttributes(state);
initHistoryStack();
render();
requestAnimationFrame(revealAppFromSplash);

initFcmService({
  onForegroundMessage: handleIncomingPushMessage,
  onNotificationAction: handleNotificationTargetInvocation,
  onReadStateResync: () => {
    if (state.setupCompleted && state.lockedNik) {
      hydrateReadStateFromFirestore(state.lockedNik);
    }
  },
  appVersion: APP_VERSION,
  isStandalone: isStandalonePwa(),
});
initLocalShiftNotificationTapHandler(handleNotificationTargetInvocation);

if (isNativeAndroidApp()) {
  if (!initAndroidBackButtonHandler()) {
    window.addEventListener(
      'load',
      () => {
        initAndroidBackButtonHandler();
      },
      { once: true }
    );
  }
  bindNativePluginEvents();
  const triggerNativeInsetResync = () => {
    syncNativeNavigationInsets().catch(() => {});
  };
  triggerNativeInsetResync();
  setTimeout(triggerNativeInsetResync, 160);
  setTimeout(triggerNativeInsetResync, 600);
  window.addEventListener('resize', triggerNativeInsetResync, { passive: true });
  window.addEventListener('orientationchange', () => {
    triggerNativeInsetResync();
    setTimeout(triggerNativeInsetResync, 160);
  }, { passive: true });
  window.addEventListener('focus', () => {
    triggerNativeInsetResync();
    setTimeout(triggerNativeInsetResync, 150);
  });
  if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
    window.visualViewport.addEventListener('resize', triggerNativeInsetResync, { passive: true });
  }
  refreshNativePermissionCache().catch(() => {});
  refreshAndroidDiagnostics().catch(() => {});
  refreshNativeApkVersionInfo().catch(() => {});
  consumePendingNativeLaunchPayload().catch(() => {});
  setTimeout(() => {
    checkForApkUpdate({ manual: false }).catch(() => {});
  }, 1800);

  window.addEventListener('pagehide', () => {
    stopApkUpdateCheckUi(false);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      triggerNativeInsetResync();
      setTimeout(triggerNativeInsetResync, 150);
      setTimeout(triggerNativeInsetResync, 360);
      refreshNativePermissionCache().catch(() => {});
      refreshAndroidDiagnostics().catch(() => {});
      refreshNativeApkVersionInfo().catch(() => {});
      consumePendingNativeLaunchPayload().catch(() => {});
      followRealMonthChange();
      if (state.setupCompleted && state.lockedNik) {
        syncNativeWidgetSnapshot();
        scheduleNativeWidgetRefresh('resume', { immediate: true });
        checkForApkUpdate({ manual: false }).catch(() => {});
        const now = Date.now();
        if (now - lastResumeSyncAttemptAt >= RESUME_GAS_REFRESH_MIN_MS) {
          lastResumeSyncAttemptAt = now;
          syncWithGas({ silent: true, skipDiffToast: true }).catch(() => {});
        }
      }
    }
  });
} else {
  const triggerWebSafeAreaSync = () => {
    syncWebAndroidThreeButtonSafeArea();
  };
  triggerWebSafeAreaSync();
  window.addEventListener('resize', triggerWebSafeAreaSync, { passive: true });
  window.addEventListener('orientationchange', () => {
    triggerWebSafeAreaSync();
    setTimeout(triggerWebSafeAreaSync, 150);
  }, { passive: true });
  if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
    window.visualViewport.addEventListener('resize', triggerWebSafeAreaSync, { passive: true });
  }
  preloadPwaSleepSplash();
  window.addEventListener('pagehide', () => {
    showPwaSleepSplash();
  });
  window.addEventListener('pageshow', () => {
    hidePwaSleepSplash();
    triggerWebSafeAreaSync();
    setTimeout(triggerWebSafeAreaSync, 150);
  });
  window.addEventListener('blur', () => {
    if (!isFocusedInteractiveControlForBlur()) {
      showPwaSleepSplash();
    }
  });
  window.addEventListener('focus', () => {
    if (document.visibilityState !== 'hidden') {
      hidePwaSleepSplash();
      triggerWebSafeAreaSync();
      setTimeout(triggerWebSafeAreaSync, 150);
    }
  });
  document.addEventListener('freeze', () => {
    showPwaSleepSplash();
  });
  document.addEventListener('resume', () => {
    hidePwaSleepSplash();
    triggerWebSafeAreaSync();
    setTimeout(triggerWebSafeAreaSync, 150);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      showPwaSleepSplash();
      return;
    }
    hidePwaSleepSplash();
    triggerWebSafeAreaSync();
    setTimeout(triggerWebSafeAreaSync, 150);
    followRealMonthChange();
    if (document.visibilityState === 'visible' && state.setupCompleted && state.lockedNik) {
      checkHMinus1Reminder();
      const now = Date.now();
      if (now - lastResumeSyncAttemptAt >= RESUME_GAS_REFRESH_MIN_MS) {
        lastResumeSyncAttemptAt = now;
        syncWithGas({ silent: true, skipDiffToast: true }).catch(() => {});
      }
    }
  });
}

if (state.setupCompleted && state.lockedNik) {
  activateProfileRealtimeAndPush(state.lockedNik, '');
  syncLocalShiftReminders();
  syncNativeWidgetSnapshot();
  scheduleNativeWidgetRefresh('boot', { immediate: true });
  if (initialBootTarget) {
    handleNotificationTargetInvocation(initialBootTarget);
  }
} else if (initialBootTarget) {
  pendingNotificationTarget = initialBootTarget;
}
syncWithGas({ silent: true });
