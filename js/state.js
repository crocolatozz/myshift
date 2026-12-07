/**
 * State & LocalStorage Persistence Manager (v0.7.8)
 * Mengelola status setup wizard, profil terkunci, preferensi tema & notifikasi,
 * status baca riwayat perubahan, grup rotasi tahunan, serta cache JSON GAS Hub.
 */

import {
  DEFAULT_RAW_HUB_PAYLOAD,
  MIN_MONTH,
  MIN_YEAR,
  SHIFT_GROUPS,
  getPersonnelByNik,
  normalizeHubData,
} from './data.js';

const STATE_STORAGE_KEY = 'myshift_urea1b_state_v0_7_8';
const LEGACY_STATE_KEYS = [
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
const GAS_CACHE_STORAGE_KEY = 'myshift_urea1b_gas_cache_v0_7_8';
const LEGACY_GAS_CACHE_KEYS = [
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

export function createDefaultState() {
  return {
    setupCompleted: false,
    lockedNik: null,
    themeMode: 'auto', // 'auto' | 'dark' | 'light'
    notifyOnScheduleChange: true,
    notifyHMinus1: true,
    lastHMinus1NotifiedDateKey: null,
    activeTab: 'monthly', // 'monthly' | 'history' | 'yearly' | 'settings'
    viewYear: MIN_YEAR,
    viewMonth: MIN_MONTH,
    yearlyViewYear: MIN_YEAR,
    yearlySelectedGroup: 'A',
    readEditsByDate: {}, // { [`${nik}|${dateKey}`]: numberOfReadEdits }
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
    if (parsed && Array.isArray(parsed.roles) && Array.isArray(parsed.schedules)) {
      return normalizeHubData(parsed, 'cache');
    }
  } catch {
    // Abaikan cache rusak dan pakai baseline snapshot aman
  }
  return normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD, 'baseline');
}

export function saveGasCache(rawPayload) {
  try {
    if (!rawPayload || !Array.isArray(rawPayload.roles) || !Array.isArray(rawPayload.schedules)) {
      return;
    }
    const envelope = {
      ok: true,
      app: rawPayload.app || 'myShift',
      lastSync: rawPayload.lastSync || new Date().toISOString(),
      roles: rawPayload.roles,
      schedules: rawPayload.schedules,
      logs: Array.isArray(rawPayload.logs) ? rawPayload.logs : [],
      holidays: Array.isArray(rawPayload.holidays) ? rawPayload.holidays : [],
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

    const validNik = resolvedHub.personnel.some((p) => p.nik === parsed.lockedNik)
      ? parsed.lockedNik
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

    const viewYear = Math.max(MIN_YEAR, Number(parsed.viewYear) || MIN_YEAR);
    const viewMonth =
      viewYear === MIN_YEAR
        ? Math.max(MIN_MONTH, Math.min(11, Number(parsed.viewMonth) || 0))
        : Math.max(0, Math.min(11, Number(parsed.viewMonth) || 0));

    // Aturan cold start: setelah setup selesai, setiap cold start wajib langsung masuk ke Shift Bulanan
    const activeTab = 'monthly';

    const validThemes = ['auto', 'dark', 'light'];
    const themeMode = validThemes.includes(parsed.themeMode) ? parsed.themeMode : 'auto';

    const readEditsByDate =
      parsed.readEditsByDate &&
      typeof parsed.readEditsByDate === 'object' &&
      !Array.isArray(parsed.readEditsByDate)
        ? parsed.readEditsByDate
        : {};

    return {
      ...defaults,
      setupCompleted,
      lockedNik: validNik,
      themeMode,
      notifyOnScheduleChange:
        typeof parsed.notifyOnScheduleChange === 'boolean' ? parsed.notifyOnScheduleChange : true,
      notifyHMinus1: typeof parsed.notifyHMinus1 === 'boolean' ? parsed.notifyHMinus1 : true,
      lastHMinus1NotifiedDateKey:
        typeof parsed.lastHMinus1NotifiedDateKey === 'string'
          ? parsed.lastHMinus1NotifiedDateKey
          : null,
      activeTab,
      viewYear,
      viewMonth,
      yearlyViewYear: Math.max(MIN_YEAR, Number(parsed.yearlyViewYear) || MIN_YEAR),
      yearlySelectedGroup: sanitizeGroup(parsed.yearlySelectedGroup, validNik, resolvedHub),
      readEditsByDate,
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

export function resolveEffectiveTheme(themeMode) {
  if (themeMode === 'dark' || themeMode === 'light') return themeMode;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyThemeAttributes(state) {
  const effectiveTheme = resolveEffectiveTheme(state.themeMode);
  document.documentElement.setAttribute('data-theme', effectiveTheme);

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', effectiveTheme === 'dark' ? '#090a0b' : '#eef2f6');
  }
}
