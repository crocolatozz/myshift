/**
 * State & LocalStorage Persistence Manager (v1.2.5)
 * Mengelola status setup wizard, profil terkunci, preferensi tema, kode shift gold & notifikasi,
 * status baca riwayat perubahan, dedup notifikasi, grup rotasi tahunan, serta cache JSON GAS Hub.
 */

import {
  DEFAULT_RAW_HUB_PAYLOAD,
  SHIFT_GROUPS,
  buildChangelogEntryDedupKey,
  getPersonnelByNik,
  getRealCurrentContext,
  mergeHolidaysByYear,
  normalizeHubData,
} from './data.js';

const STATE_STORAGE_KEY = 'myshift_urea1b_state_v1_2_2';
const LEGACY_STATE_KEYS = [
  'myshift_urea1b_state_v1_2_1',
  'myshift_urea1b_state_v1_2_0',
  'myshift_urea1b_state_v1_1_0',
  'myshift_urea1b_state_v1_0_2',
  'myshift_urea1b_state_v1_0_1',
  'myshift_urea1b_state_v1_0_0',
  'myshift_urea1b_state_v0_8_8',
  'myshift_urea1b_state_v0_8_7',
  'myshift_urea1b_state_v0_8_6',
  'myshift_urea1b_state_v0_8_5',
  'myshift_urea1b_state_v0_8_4',
  'myshift_urea1b_state_v0_8_3',
  'myshift_urea1b_state_v0_8_2',
  'myshift_urea1b_state_v0_8_1',
  'myshift_urea1b_state_v0_8_0',
  'myshift_urea1b_state_v0_7_10',
  'myshift_urea1b_state_v0_7_9',
  'myshift_urea1b_state_v0_7_8',
  'myshift_urea1b_state_v0_7_7',
  'myshift_urea1b_state_v0_7_6',
  'myshift_urea1b_state_v0_7_5',
  'myshift_urea1b_state_v0_7_4',
  'myshift_urea1b_state_v0_7_3',
  'myshift_urea1b_state_v0_7_2',
  'myshift_urea1b_state_v0_7_1',
  'myshift_urea1b_state_v0_7_0',
  'myshift_urea1b_state_v0_6_0',
  'myshift_urea1b_state_v0_5_0',
  'myshift_urea1b_state_v0_4_8',
  'myshift_urea1b_state_v0_4_7',
  'myshift_urea1b_state_v0_4_6',
  'myshift_urea1b_state_v0_4_5',
  'myshift_urea1b_state_v0_4_4',
  'myshift_urea1b_state_v0_4_3',
  'myshift_urea1b_state_v0_4_2',
  'myshift_urea1b_state_v0_4_1',
  'myshift_urea1b_state_v0_4_0',
  'myshift_urea1b_state_v0_3_0',
  'myshift_urea1b_state_v0_2_0',
  'myshift_urea1b_state_v0_1_1',
];
const GAS_CACHE_STORAGE_KEY = 'myshift_urea1b_gas_cache_v1_2_2';
const LEGACY_GAS_CACHE_KEYS = [
  'myshift_urea1b_gas_cache_v1_2_1',
  'myshift_urea1b_gas_cache_v1_2_0',
  'myshift_urea1b_gas_cache_v1_1_0',
  'myshift_urea1b_gas_cache_v1_0_2',
  'myshift_urea1b_gas_cache_v1_0_1',
  'myshift_urea1b_gas_cache_v1_0_0',
  'myshift_urea1b_gas_cache_v0_8_8',
  'myshift_urea1b_gas_cache_v0_8_7',
  'myshift_urea1b_gas_cache_v0_8_6',
  'myshift_urea1b_gas_cache_v0_8_5',
  'myshift_urea1b_gas_cache_v0_8_4',
  'myshift_urea1b_gas_cache_v0_8_3',
  'myshift_urea1b_gas_cache_v0_8_2',
  'myshift_urea1b_gas_cache_v0_8_1',
  'myshift_urea1b_gas_cache_v0_8_0',
  'myshift_urea1b_gas_cache_v0_7_10',
  'myshift_urea1b_gas_cache_v0_7_9',
  'myshift_urea1b_gas_cache_v0_7_8',
  'myshift_urea1b_gas_cache_v0_7_7',
  'myshift_urea1b_gas_cache_v0_7_6',
  'myshift_urea1b_gas_cache_v0_7_5',
  'myshift_urea1b_gas_cache_v0_7_4',
  'myshift_urea1b_gas_cache_v0_7_3',
  'myshift_urea1b_gas_cache_v0_7_2',
  'myshift_urea1b_gas_cache_v0_7_1',
  'myshift_urea1b_gas_cache_v0_7_0',
  'myshift_urea1b_gas_cache_v0_6_0',
  'myshift_urea1b_gas_cache_v0_5_0',
  'myshift_urea1b_gas_cache_v0_4_8',
  'myshift_urea1b_gas_cache_v0_4_7',
  'myshift_urea1b_gas_cache_v0_4_6',
  'myshift_urea1b_gas_cache_v0_4_5',
  'myshift_urea1b_gas_cache_v0_4_4',
  'myshift_urea1b_gas_cache_v0_4_3',
  'myshift_urea1b_gas_cache_v0_4_2',
  'myshift_urea1b_gas_cache_v0_4_1',
  'myshift_urea1b_gas_cache_v0_4_0',
  'myshift_urea1b_gas_cache_v0_3_0',
  'myshift_urea1b_gas_cache_v0_2_0',
];
const NOTIF_DEDUP_STORAGE_KEY = 'myshift_urea1b_notif_dedup_v1_2_2';
const LEGACY_NOTIF_DEDUP_STORAGE_KEYS = [
  'myshift_urea1b_notif_dedup_v1_2_1',
  'myshift_urea1b_notif_dedup_v1_2_0',
  'myshift_urea1b_notif_dedup_v1_1_0',
  'myshift_urea1b_notif_dedup_v1_0_2',
  'myshift_urea1b_notif_dedup_v1_0_1',
  'myshift_urea1b_notif_dedup_v1_0_0',
  'myshift_urea1b_notif_dedup_v0_8_8',
  'myshift_urea1b_notif_dedup_v0_8_7',
  'myshift_urea1b_notif_dedup_v0_8_6',
  'myshift_urea1b_notif_dedup_v0_8_5',
  'myshift_urea1b_notif_dedup_v0_8_4',
  'myshift_urea1b_notif_dedup_v0_8_3',
  'myshift_urea1b_notif_dedup_v0_8_2',
  'myshift_urea1b_notif_dedup_v0_8_1',
  'myshift_urea1b_notif_dedup_v0_8_0',
  'myshift_urea1b_notif_dedup_v0_7_10',
  'myshift_urea1b_notif_dedup_v0_7_9',
];
const NOTIF_DEDUP_TTL_MS = 7 * 24 * 3600 * 1000;
const TAP_DATE_SUPPRESS_TTL_MS = 5 * 60 * 1000;
const NOTIF_DEDUP_MAX_ENTRIES = 120;

export function createDefaultState() {
  const { realYear, realMonthIndex } = getRealCurrentContext();
  return {
    setupCompleted: false,
    lockedNik: null,
    lockedProfile: null, // Profil terakhir yang dikenal, dipakai bila NIK tidak ada di data Hub
    themeMode: 'auto', // 'auto' | 'dark' | 'light'
    goldShiftEnabled: false,
    notifyOnScheduleChange: true,
    notifyHMinus1: true,
    lastHMinus1NotifiedDateKey: null,
    activeTab: 'monthly', // 'monthly' | 'history' | 'overtime' | 'people' | 'yearly' | 'settings' | 'help'
    viewYear: realYear,
    viewMonth: realMonthIndex,
    yearlyViewYear: realYear,
    yearlySelectedGroup: 'A',
    readEditsByDate: {}, // { [`${nik}|${dateKey}`]: numberOfReadEdits }
    readChangeKeys: {}, // { [dedupKey]: true }
  };
}

export function sanitizeGroup(grup, fallbackNik = null, hubData = null) {
  if (SHIFT_GROUPS.includes(grup)) return grup;
  if (fallbackNik) {
    const person = getPersonnelByNik(fallbackNik, hubData);
    if (person && SHIFT_GROUPS.includes(person.grup)) return person.grup;
  }
  return 'A';
}

// Payload kosong berarti Hub sedang bermasalah, bukan "tidak ada jadwal"
export function isUsableHubPayload(payload) {
  return Boolean(
    payload &&
      typeof payload === 'object' &&
      payload.ok !== false &&
      Array.isArray(payload.roles) &&
      payload.roles.length > 0 &&
      Array.isArray(payload.schedules) &&
      payload.schedules.length > 0
  );
}

export function loadGasCache() {
  try {
    let raw = window.localStorage.getItem(GAS_CACHE_STORAGE_KEY);
    if (!raw) {
      for (const oldKey of LEGACY_GAS_CACHE_KEYS) {
        const legacyRaw = window.localStorage.getItem(oldKey);
        if (legacyRaw) {
          raw = legacyRaw;
          break;
        }
      }
    }
    if (!raw) return normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD, 'baseline');
    const parsed = JSON.parse(raw);
    if (isUsableHubPayload(parsed)) {
      return normalizeHubData(parsed, 'cache');
    }
  } catch {
    // Abaikan cache rusak dan pakai baseline snapshot aman
  }
  return normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD, 'baseline');
}

function readRawCachedHolidays() {
  try {
    let raw = window.localStorage.getItem(GAS_CACHE_STORAGE_KEY);
    if (!raw) {
      for (const oldKey of LEGACY_GAS_CACHE_KEYS) {
        const legacyRaw = window.localStorage.getItem(oldKey);
        if (legacyRaw) {
          raw = legacyRaw;
          break;
        }
      }
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.holidays) ? parsed.holidays : [];
  } catch {
    return [];
  }
}

export function saveGasCache(rawPayload, existingHolidays = null) {
  try {
    if (!isUsableHubPayload(rawPayload)) {
      return;
    }
    const prevHolidays = Array.isArray(existingHolidays) ? existingHolidays : readRawCachedHolidays();
    const mergedHolidays = mergeHolidaysByYear(
      prevHolidays,
      Array.isArray(rawPayload.holidays) ? rawPayload.holidays : []
    );
    const envelope = {
      ok: true,
      app: rawPayload.app || 'myShift',
      lastSync: rawPayload.lastSync || new Date().toISOString(),
      roles: rawPayload.roles,
      schedules: rawPayload.schedules,
      logs: Array.isArray(rawPayload.logs) ? rawPayload.logs : [],
      holidays: mergedHolidays,
    };
    window.localStorage.setItem(GAS_CACHE_STORAGE_KEY, JSON.stringify(envelope));
    for (const oldKey of LEGACY_GAS_CACHE_KEYS) {
      window.localStorage.removeItem(oldKey);
    }
  } catch {
    // Abaikan jika storage penuh
  }
}

export function loadAppState(hubData = null) {
  const defaults = createDefaultState();
  const resolvedHub = hubData || loadGasCache();
  try {
    let raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) {
      for (const oldKey of LEGACY_STATE_KEYS) {
        const legacyRaw = window.localStorage.getItem(oldKey);
        if (legacyRaw) {
          raw = legacyRaw;
          break;
        }
      }
    }
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    // NIK yang hilang sementara dari Hub tidak boleh menghapus profil & pengaturan
    const storedNik = String(parsed.lockedNik || '').trim();
    const validNik = /^\d+$/.test(storedNik) ? storedNik : null;
    const lockedProfile =
      validNik && parsed.lockedProfile && parsed.lockedProfile.nik === validNik
        ? parsed.lockedProfile
        : null;

    // Setup wizard wajib berjalan pada buka pertama hingga setupCompleted tersimpan true.
    // Aturan cold start: jika belum selesai, bersihkan/abaikan draft isian parsial sebelum force close.
    const setupCompleted = Boolean(parsed.setupCompleted === true && validNik);
    if (!setupCompleted) {
      try {
        window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(defaults));
      } catch {
        // Abaikan jika storage terbatas
      }
      return defaults;
    }

    // Aturan cold start: setelah setup selesai, setiap cold start wajib langsung masuk ke Shift Saya
    // pada bulan berjalan (viewYear/viewMonth/yearlyViewYear dari defaults)
    const activeTab = 'monthly';

    const validThemes = ['auto', 'dark', 'light'];
    const themeMode = validThemes.includes(parsed.themeMode) ? parsed.themeMode : 'auto';

    const readEditsByDate =
      parsed.readEditsByDate &&
      typeof parsed.readEditsByDate === 'object' &&
      !Array.isArray(parsed.readEditsByDate)
        ? parsed.readEditsByDate
        : {};

    const readChangeKeys = {};
    if (
      parsed.readChangeKeys &&
      typeof parsed.readChangeKeys === 'object' &&
      !Array.isArray(parsed.readChangeKeys)
    ) {
      for (const [k, v] of Object.entries(parsed.readChangeKeys)) {
        if (k && v) readChangeKeys[k] = true;
      }
    }

    return {
      ...defaults,
      setupCompleted,
      lockedNik: validNik,
      lockedProfile,
      themeMode,
      goldShiftEnabled: Boolean(parsed.goldShiftEnabled === true),
      notifyOnScheduleChange:
        typeof parsed.notifyOnScheduleChange === 'boolean' ? parsed.notifyOnScheduleChange : true,
      notifyHMinus1: typeof parsed.notifyHMinus1 === 'boolean' ? parsed.notifyHMinus1 : true,
      lastHMinus1NotifiedDateKey:
        typeof parsed.lastHMinus1NotifiedDateKey === 'string'
          ? parsed.lastHMinus1NotifiedDateKey
          : null,
      activeTab,
      yearlySelectedGroup: sanitizeGroup(parsed.yearlySelectedGroup, validNik, resolvedHub),
      readEditsByDate,
      readChangeKeys,
    };
  } catch {
    return defaults;
  }
}

export function saveAppState(state) {
  try {
    const persisted = {
      ...state,
      // Pastikan sesi cold start berikutnya tidak pernah memulihkan tab sekunder atau draft parsial
      activeTab: 'monthly',
      lockedNik: state.setupCompleted ? state.lockedNik : null,
    };
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function makeReadKey(nik, dateKey) {
  return `${nik}|${dateKey}`;
}

export function isDateUnread(state, nik, dateKey, totalEditsOnDate) {
  if (!totalEditsOnDate || totalEditsOnDate <= 0) return false;
  const readCount = Number(state.readEditsByDate?.[makeReadKey(nik, dateKey)] || 0);
  return totalEditsOnDate > readCount;
}

export function isDateChangesUnread(state, nik, dateKey, editsForDate = []) {
  if (!Array.isArray(editsForDate) || editsForDate.length === 0) return false;
  const readChangeKeys =
    state?.readChangeKeys && typeof state.readChangeKeys === 'object' ? state.readChangeKeys : {};
  let unreadByKey = 0;
  let hasAnyKeyRecordedForDate = false;
  for (const edit of editsForDate) {
    const dedupKey = edit?.dedupKey || buildChangelogEntryDedupKey(edit);
    if (dedupKey && readChangeKeys[dedupKey]) {
      hasAnyKeyRecordedForDate = true;
    } else {
      unreadByKey += 1;
    }
  }
  if (unreadByKey === 0) return false;
  if (hasAnyKeyRecordedForDate) return true;
  const legacyReadCount = Number(state?.readEditsByDate?.[makeReadKey(nik, dateKey)] || 0);
  return editsForDate.length > legacyReadCount;
}

function loadNotificationDedupMap() {
  const now = Date.now();
  try {
    let raw = window.localStorage.getItem(NOTIF_DEDUP_STORAGE_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_NOTIF_DEDUP_STORAGE_KEYS) {
        const legacyRaw = window.localStorage.getItem(legacyKey);
        if (legacyRaw) {
          raw = legacyRaw;
          break;
        }
      }
    }
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned = {};
    for (const [key, ts] of Object.entries(parsed)) {
      const tsNum = Number(ts || 0);
      const ttl = key.startsWith('tapdate:') ? TAP_DATE_SUPPRESS_TTL_MS : NOTIF_DEDUP_TTL_MS;
      if (key && tsNum > 0 && now - tsNum < ttl) {
        cleaned[key] = tsNum;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function hasNotificationDedupKey(dedupKey) {
  const cleanKey = String(dedupKey || '').trim();
  if (!cleanKey) return false;
  const map = loadNotificationDedupMap();
  return Boolean(map[cleanKey]);
}

export function recordNotificationDedupKey(dedupKey) {
  const cleanKey = String(dedupKey || '').trim();
  if (!cleanKey) return;
  try {
    const map = loadNotificationDedupMap();
    map[cleanKey] = Date.now();
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, NOTIF_DEDUP_MAX_ENTRIES);
    window.localStorage.setItem(NOTIF_DEDUP_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function recordTappedNotificationDates(nik, dateKeys = []) {
  const cleanNik = String(nik || '').trim();
  if (!cleanNik || !Array.isArray(dateKeys) || dateKeys.length === 0) return;
  try {
    const map = loadNotificationDedupMap();
    const now = Date.now();
    for (const rawDate of dateKeys) {
      const dk = String(rawDate || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(dk)) {
        map[`tapdate:${cleanNik}:${dk}`] = now;
      }
    }
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, NOTIF_DEDUP_MAX_ENTRIES);
    window.localStorage.setItem(NOTIF_DEDUP_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function areDatesRecentlySuppressedFromTap(nik, dateKeys = []) {
  const cleanNik = String(nik || '').trim();
  if (!cleanNik || !Array.isArray(dateKeys) || dateKeys.length === 0) return false;
  const validDates = dateKeys.map((d) => String(d || '').trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  if (validDates.length === 0) return false;
  const map = loadNotificationDedupMap();
  return validDates.every((dk) => Boolean(map[`tapdate:${cleanNik}:${dk}`]));
}

export function resolveEffectiveTheme(themeMode) {
  if (themeMode === 'dark' || themeMode === 'light') return themeMode;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyThemeAttributes(state) {
  const effectiveTheme = resolveEffectiveTheme(state.themeMode);
  if (document.documentElement.getAttribute('data-theme') !== effectiveTheme) {
    document.documentElement.setAttribute('data-theme', effectiveTheme);
  }

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', effectiveTheme === 'dark' ? '#090a0b' : '#eef2f6');
  }
}

/* ==========================================================================
   Rekap Lembur: data upah per personil. Hanya di HP; jangan dikirim ke mana pun.
   ========================================================================== */

const OVERTIME_STORAGE_KEY = 'myshift_urea1b_overtime_v1';

export function loadOvertimeStore() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(OVERTIME_STORAGE_KEY));
    if (parsed && typeof parsed.people === 'object' && parsed.people) {
      return { hideAmount: parsed.hideAmount === true, people: parsed.people };
    }
  } catch {
    // Data rusak: mulai dari kosong
  }
  return { hideAmount: false, people: {} };
}

export function saveOvertimeStore(store) {
  try {
    window.localStorage.setItem(OVERTIME_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}
