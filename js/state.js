/**
 * State & LocalStorage Persistence Manager (v0.1.1)
 * Mengunci profil personil aktif, preferensi tema, status baca perubahan sel,
 * grup rotasi tahunan, simulasi tanggal hari ini, dan edit dinamis sync dummy.
 */

import { MIN_MONTH, MIN_YEAR, SHIFT_GROUPS, TKO_PERSONNEL, getPersonnelByNik } from './data.js';

const STORAGE_KEY = 'myshift_urea1b_state_v0_1_1';

export const DEFAULT_SIMULATED_TODAY = '2027-01-15';

export function createDefaultState() {
  return {
    lockedNik: null, // null memicu layar Onboarding wajib pada buka pertama
    themeMode: 'auto', // 'auto' | 'dark' | 'light'
    activeTab: 'monthly', // 'monthly' | 'history' | 'yearly' | 'settings'
    previousView: 'monthly', // 'monthly' | 'yearly' | 'settings'
    viewYear: MIN_YEAR,
    viewMonth: MIN_MONTH,
    yearlyViewYear: MIN_YEAR,
    yearlySelectedGroup: 'A',
    simulatedTodayKey: DEFAULT_SIMULATED_TODAY, // null = pakai WIB sistem nyata
    dynamicEdits: [],
    readEditsByDate: {}, // { [`${nik}|${dateKey}`]: numberOfReadEdits }
    syncClickCount: 0,
  };
}

export function sanitizeGroup(grup, fallbackNik = null) {
  if (SHIFT_GROUPS.includes(grup)) return grup;
  if (fallbackNik) {
    const person = getPersonnelByNik(fallbackNik);
    if (person && SHIFT_GROUPS.includes(person.grup)) return person.grup;
  }
  return 'A';
}

export function loadAppState() {
  const defaults = createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);

    const validNik = TKO_PERSONNEL.some((p) => p.nik === parsed.lockedNik)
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

    const readEditsByDate =
      parsed.readEditsByDate && typeof parsed.readEditsByDate === 'object' && !Array.isArray(parsed.readEditsByDate)
        ? parsed.readEditsByDate
        : {};

    return {
      ...defaults,
      ...parsed,
      lockedNik: validNik,
      activeTab,
      previousView,
      viewYear,
      viewMonth,
      yearlyViewYear: Math.max(MIN_YEAR, Number(parsed.yearlyViewYear) || MIN_YEAR),
      yearlySelectedGroup: sanitizeGroup(parsed.yearlySelectedGroup, validNik),
      dynamicEdits: Array.isArray(parsed.dynamicEdits) ? parsed.dynamicEdits : [],
      readEditsByDate,
    };
  } catch {
    return defaults;
  }
}

export function saveAppState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika storage penuh atau private browsing terbatas
  }
}

export function clearAppState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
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
    metaTheme.setAttribute('content', effectiveTheme === 'dark' ? '#090a0b' : '#f8fafc');
  }
}
