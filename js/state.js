/**
 * State & LocalStorage Persistence Manager (v0.2.0)
 * Mengelola profil terkunci, preferensi tema, status baca riwayat perubahan,
 * grup rotasi tahunan, simulasi tanggal, serta cache JSON Google Apps Script.
 */

import {
  DEFAULT_RAW_HUB_PAYLOAD,
  MIN_MONTH,
  MIN_YEAR,
  SHIFT_GROUPS,
  getPersonnelByNik,
  normalizeHubData,
} from './data.js';

const STATE_STORAGE_KEY = 'myshift_urea1b_state_v0_2_0';
const LEGACY_STATE_KEY = 'myshift_urea1b_state_v0_1_1';
const GAS_CACHE_STORAGE_KEY = 'myshift_urea1b_gas_cache_v0_2_0';

export const DEFAULT_SIMULATED_TODAY = null; // null = ikuti tanggal WIB sistem nyata

export function createDefaultState() {
  return {
    lockedNik: null, // null memicu Onboarding wajib pada buka pertama
    themeMode: 'auto', // 'auto' | 'dark' | 'light'
    activeTab: 'monthly', // 'monthly' | 'history' | 'yearly' | 'settings'
    previousView: 'monthly', // 'monthly' | 'yearly' | 'settings'
    viewYear: MIN_YEAR,
    viewMonth: MIN_MONTH,
    yearlyViewYear: MIN_YEAR,
    yearlySelectedGroup: 'A',
    simulatedTodayKey: DEFAULT_SIMULATED_TODAY,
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
    const raw = window.localStorage.getItem(GAS_CACHE_STORAGE_KEY);
    if (!raw) return normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD);
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.roles) && Array.isArray(parsed.schedules)) {
      return normalizeHubData(parsed);
    }
  } catch {
    // Abaikan cache rusak dan pakai fallback aman
  }
  return normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD);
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
    };
    window.localStorage.setItem(GAS_CACHE_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function clearGasCache() {
  try {
    window.localStorage.removeItem(GAS_CACHE_STORAGE_KEY);
  } catch {
    // Abaikan
  }
}

export function loadAppState(hubData = null) {
  const defaults = createDefaultState();
  const resolvedHub = hubData || loadGasCache();
  try {
    const raw =
      window.localStorage.getItem(STATE_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STATE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);

    const validNik = resolvedHub.personnel.some((p) => p.nik === parsed.lockedNik)
      ? parsed.lockedNik
      : null;

    const viewYear = Math.max(MIN_YEAR, Number(parsed.viewYear) || MIN_YEAR);
    const viewMonth =
      viewYear === MIN_YEAR
        ? Math.max(MIN_MONTH, Math.min(11, Number(parsed.viewMonth) || 0))
        : Math.max(0, Math.min(11, Number(parsed.viewMonth) || 0));

    const validTabs = ['monthly', 'history', 'yearly', 'settings'];
    const activeTab = validTabs.includes(parsed.activeTab) ? parsed.activeTab : 'monthly';
    const validPrevTabs = ['monthly', 'yearly', 'settings'];
    const previousView = validPrevTabs.includes(parsed.previousView) ? parsed.previousView : 'monthly';

    const validThemes = ['auto', 'dark', 'light'];
    const themeMode = validThemes.includes(parsed.themeMode) ? parsed.themeMode : 'auto';

    const readEditsByDate =
      parsed.readEditsByDate &&
      typeof parsed.readEditsByDate === 'object' &&
      !Array.isArray(parsed.readEditsByDate)
        ? parsed.readEditsByDate
        : {};

    const simulatedTodayKey =
      typeof parsed.simulatedTodayKey === 'string' && parsed.simulatedTodayKey >= '2027-01-01'
        ? parsed.simulatedTodayKey
        : null;

    return {
      ...defaults,
      lockedNik: validNik,
      themeMode,
      activeTab,
      previousView,
      viewYear,
      viewMonth,
      yearlyViewYear: Math.max(MIN_YEAR, Number(parsed.yearlyViewYear) || MIN_YEAR),
      yearlySelectedGroup: sanitizeGroup(parsed.yearlySelectedGroup, validNik, resolvedHub),
      simulatedTodayKey,
      readEditsByDate,
    };
  } catch {
    return defaults;
  }
}

export function saveAppState(state) {
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika storage penuh
  }
}

export function clearAppState() {
  try {
    window.localStorage.removeItem(STATE_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STATE_KEY);
  } catch {
    // Abaikan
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
