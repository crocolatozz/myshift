/**
 * myShift — Schedule Shift Urea 1B
 * Main Application Controller (Pure Vanilla ES Module, v0.3.0)
 */

import {
  APP_VERSION,
  GAS_ENDPOINT_URL,
  MAX_PICKER_YEAR,
  MIN_MONTH,
  MIN_YEAR,
  MONTH_UPPER_FULL_ID,
  MONTH_UPPER_SHORT_ID,
  SHIFT_GROUPS,
  WEEKDAYS_SHORT_ID,
  formatDateDDMMYYYY,
  formatDateShortUpper,
  formatMonthPickerLabel,
  getActiveAssignmentForMonth,
  getChangelogForMonth,
  getDayOfWeekIndex,
  getDayScheduleDetail,
  getDaysInMonth,
  getHolidayMapForYear,
  getHolidaysForMonth,
  getMonthScheduleMap,
  getPersonnelByNik,
  getRealCurrentContext,
  getRealWibNow,
  getShiftCategoryClass,
  getYearlyDayShiftCode,
  isMonthPublished,
  makeDateKey,
  makeMonthKey,
  normalizeHubData,
  parseDateKey,
} from './data.js';
import { getRoleIconName, iconSvg } from './icons.js';
import {
  applyThemeAttributes,
  isDateUnread,
  loadAppState,
  loadGasCache,
  makeReadKey,
  sanitizeGroup,
  saveAppState,
  saveGasCache,
} from './state.js';

const SYNC_TIMEOUT_MS = 15000;
const SYNC_COOLDOWN_MS = 5000;

let hubData = loadGasCache();
let state = loadAppState(hubData);
let isSyncing = false;
let isUsingCacheFallback = hubData.sourceMode !== 'live';
let lastSyncCompletedAt = 0;
let activeModal = null; // { type: 'monthPicker' | 'dayDetail' | 'switchPerson', payload?: any }
let onboardingSearch = '';
let onboardingSelectedNik = hubData.personnel[0]?.nik || '';
let modalSearchQuery = '';
let monthPickerYear = state.viewYear;
let toastTimer = null;
let splashDismissed = false;

const appEl = document.getElementById('app');
const modalRootEl = document.getElementById('modal-root');
const toastRootEl = document.getElementById('toast-root');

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

function renderShiftPill(badge, category, extraClass = '') {
  if (!badge) {
    return `<span class="shift-pill shift-cat-NONE ${extraClass}">—</span>`;
  }
  const catCls = getShiftCategoryClass(category || badge);
  const isLong = badge.length > 4 && !extraClass.includes('is-compact') ? 'is-long' : '';
  return `<span class="shift-pill ${catCls} ${extraClass} ${isLong}">${escapeHtml(badge)}</span>`;
}

function updateState(patch, shouldRender = true) {
  state = { ...state, ...patch };
  saveAppState(state);
  applyThemeAttributes(state);
  if (shouldRender) render();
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
  const countByDate = {};
  for (const e of allEdits) {
    countByDate[e.dateKey] = (countByDate[e.dateKey] || 0) + 1;
  }
  return Object.entries(countByDate).some(([dateKey, total]) =>
    isDateUnread(state, person.nik, dateKey, total)
  );
}

/* ==========================================================================
   History Stack Manager (history.replaceState / pushState / popstate)
   ========================================================================== */

function buildNavSnapshot(depthOverride = null) {
  const currentDepth =
    typeof depthOverride === 'number'
      ? depthOverride
      : Number(window.history.state?.depth || 0);
  return {
    __myshift: true,
    activeTab: state.activeTab,
    previousView: state.previousView,
    modal: activeModal
      ? { type: activeModal.type, payload: activeModal.payload ?? null }
      : null,
    depth: currentDepth,
  };
}

function isSameNavSnapshot(a, b) {
  if (!a || !b) return false;
  return (
    a.activeTab === b.activeTab &&
    JSON.stringify(a.modal || null) === JSON.stringify(b.modal || null)
  );
}

function initHistoryStack() {
  try {
    const snap = buildNavSnapshot(0);
    window.history.replaceState(snap, '', window.location.href);
  } catch {
    // Abaikan jika history API dibatasi sandbox
  }
}

function pushNavEntry() {
  try {
    const current = window.history.state;
    const nextDepth = current && current.__myshift ? Number(current.depth || 0) + 1 : 1;
    const nextSnap = buildNavSnapshot(nextDepth);
    if (isSameNavSnapshot(current, nextSnap)) return;
    window.history.pushState(nextSnap, '', window.location.href);
  } catch {
    // Abaikan jika history API dibatasi sandbox
  }
}

function replaceNavEntry(depthOverride = 0) {
  try {
    window.history.replaceState(buildNavSnapshot(depthOverride), '', window.location.href);
  } catch {
    // Abaikan jika history API dibatasi sandbox
  }
}

function navigateBackViaHistoryOrFallback(fallbackFn) {
  const current = window.history.state;
  if (current && current.__myshift && Number(current.depth || 0) > 0) {
    window.history.back();
    return;
  }
  fallbackFn();
  replaceNavEntry(0);
}

window.addEventListener('popstate', (event) => {
  const snap = event.state;
  if (snap && snap.__myshift) {
    activeModal = snap.modal ? { type: snap.modal.type, payload: snap.modal.payload } : null;
    if (activeModal?.type === 'monthPicker') {
      monthPickerYear = state.viewYear;
    }
    state = {
      ...state,
      activeTab: snap.activeTab || 'monthly',
      previousView: snap.previousView || 'monthly',
    };
    saveAppState(state);
    applyThemeAttributes(state);
    render();
    return;
  }

  // Jaga agar tombol back tidak menutup aplikasi secara tidak sengaja dan tanpa loop
  if (activeModal !== null || state.activeTab !== 'monthly') {
    activeModal = null;
    state = { ...state, activeTab: 'monthly', previousView: 'monthly' };
    saveAppState(state);
    applyThemeAttributes(state);
    render();
  }
  replaceNavEntry(0);
});

function markDateEditsReadAndOpenModal(person, dateKey) {
  if (!person || !dateKey) return;
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const detail = getDayScheduleDetail(person, year, monthIndex, day, hubData);
  let nextReadMap = state.readEditsByDate;

  if (detail.published && detail.edits.length > 0) {
    const rKey = makeReadKey(person.nik, dateKey);
    const prevRead = Number(state.readEditsByDate?.[rKey] || 0);
    if (detail.edits.length > prevRead) {
      nextReadMap = {
        ...state.readEditsByDate,
        [rKey]: detail.edits.length,
      };
    }
  }

  activeModal = { type: 'dayDetail', payload: dateKey };
  pushNavEntry();
  if (nextReadMap !== state.readEditsByDate) {
    updateState({ readEditsByDate: nextReadMap });
  } else {
    renderModal(person);
  }
}

/* ==========================================================================
   Toast Notification System (Single Active Slot Below Header)
   ========================================================================== */

function showToast(type, message) {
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
  toastRootEl.innerHTML = `
    <div class="toast-card toast-${escapeHtml(type)}" role="status">
      ${iconSvg(iconName, 19)}
      <span class="toast-msg">${escapeHtml(message)}</span>
    </div>
  `;

  toastTimer = setTimeout(() => {
    if (toastRootEl) toastRootEl.innerHTML = '';
    toastTimer = null;
  }, 3000);
}

/* ==========================================================================
   Navigation & Google Apps Script Hub Sync (With Anti-Spam & Timeout Guard)
   ========================================================================== */

function navigateMonth(delta) {
  let targetYear = state.viewYear;
  let targetMonth = state.viewMonth + delta;

  if (targetMonth < 0) {
    targetYear -= 1;
    targetMonth = 11;
  } else if (targetMonth > 11) {
    targetYear += 1;
    targetMonth = 0;
  }

  if (targetYear < MIN_YEAR || (targetYear === MIN_YEAR && targetMonth < MIN_MONTH)) {
    showToast('warning', 'Jadwal hanya tersedia mulai Januari 2027.');
    return;
  }

  if (targetYear > MAX_PICKER_YEAR) {
    showToast('info', `Pratinjau kalender tersedia hingga Desember ${MAX_PICKER_YEAR}.`);
    return;
  }

  updateState({ viewYear: targetYear, viewMonth: targetMonth });
}

function navigateYearlyYear(delta) {
  const nextYear = state.yearlyViewYear + delta;
  if (nextYear < MIN_YEAR) {
    showToast('warning', 'Jadwal tahunan hanya tersedia mulai tahun 2027.');
    return;
  }
  if (nextYear > MAX_PICKER_YEAR) {
    showToast('info', `Pratinjau tahunan tersedia hingga ${MAX_PICKER_YEAR}.`);
    return;
  }
  updateState({ yearlyViewYear: nextYear });
}

async function syncWithGas({ silent = false } = {}) {
  if (isSyncing) return;

  if (!silent && lastSyncCompletedAt > 0) {
    const elapsed = Date.now() - lastSyncCompletedAt;
    if (elapsed < SYNC_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((SYNC_COOLDOWN_MS - elapsed) / 1000));
      showToast('warning', `Tunggu ${waitSec} detik sebelum sinkronisasi ulang.`);
      return;
    }
  }

  isSyncing = true;
  if (!silent) {
    showToast('info', 'Menyinkronkan data jadwal...');
  }
  render();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);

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
    if (
      !payload ||
      typeof payload !== 'object' ||
      payload.ok === false ||
      !Array.isArray(payload.roles) ||
      !Array.isArray(payload.schedules)
    ) {
      throw new Error('Respons server jadwal tidak valid');
    }

    const prevSig = getHubDataSignature(hubData);
    const nextHub = normalizeHubData(payload, 'live');
    const nextSig = getHubDataSignature(nextHub);

    saveGasCache(payload);
    hubData = nextHub;
    isUsingCacheFallback = false;

    if (
      !state.lockedNik &&
      !hubData.personnel.some((p) => p.nik === onboardingSelectedNik)
    ) {
      onboardingSelectedNik = hubData.personnel[0]?.nik || '';
    }

    if (!silent) {
      if (nextSig !== prevSig) {
        showToast('success', 'Data jadwal terbaru berhasil dimuat.');
      } else {
        showToast('info', 'Jadwal sudah paling baru (belum ada perubahan).');
      }
    }
  } catch (err) {
    isUsingCacheFallback = true;
    if (!silent) {
      const msg =
        err && err.name === 'AbortError'
          ? 'Koneksi timeout. Menggunakan data cache lokal.'
          : 'Gagal terhubung ke server. Menggunakan data cache lokal.';
      showToast('warning', msg);
    }
  } finally {
    clearTimeout(timeoutId);
    isSyncing = false;
    if (!silent) {
      lastSyncCompletedAt = Date.now();
    }
    render();
  }
}

/* ==========================================================================
   Onboarding Renderer
   ========================================================================== */

function renderOnboarding() {
  const query = onboardingSearch.trim().toLowerCase();
  const filtered = hubData.personnel.filter(
    (p) => p.nama.toLowerCase().includes(query) || p.nik.includes(query)
  );

  return `
    <div class="onboarding-wrap">
      <section class="onboarding-card" aria-label="Pengaturan Awal Profil">
        <div class="onboarding-header">
          <div class="onboarding-brand-icon">
            <img src="./assets/icons/icon.svg" alt="Ikon myShift" width="28" height="28" class="onboarding-brand-img" />
          </div>
          <div>
            <h1 class="onboarding-title">myShift</h1>
            <p class="onboarding-desc">
              Schedule Shift Urea 1B — Pilih 1 personil TKO Shift untuk memantau jadwal.
            </p>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="onboarding-search">
            ${iconSvg('user', 16)}
            <span>Personil TKO Shift</span>
          </label>
          <div class="search-input-wrap">
            <span class="search-input-icon">${iconSvg('search', 16)}</span>
            <input
              id="onboarding-search"
              type="search"
              class="text-input"
              placeholder="Cari nama atau NIK..."
              value="${escapeHtml(onboardingSearch)}"
              autocomplete="off"
            />
          </div>
          <div class="personnel-picker-list" role="listbox" aria-label="Daftar personil TKO Shift">
            ${
              filtered.length === 0
                ? `<div style="padding:14px;font-size:13.5px;color:var(--text-secondary);text-align:center;">Personil tidak ditemukan.</div>`
                : filtered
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
                            <div class="personnel-option-name">${escapeHtml(p.nama)}</div>
                            <div class="personnel-option-meta mono">NIK ${escapeHtml(p.nik)}</div>
                          </div>
                          ${isSel ? iconSvg('check', 18) : ''}
                        </button>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>

        <div class="form-field">
          <div class="form-label">
            ${iconSvg('theme', 16)}
            <span>Tema Tampilan</span>
          </div>
          <div class="segmented-control" role="group" aria-label="Pilihan tema">
            <button type="button" class="segmented-btn ${state.themeMode === 'auto' ? 'is-active' : ''}" data-set-theme="auto">Otomatis</button>
            <button type="button" class="segmented-btn ${state.themeMode === 'dark' ? 'is-active' : ''}" data-set-theme="dark">Gelap</button>
            <button type="button" class="segmented-btn ${state.themeMode === 'light' ? 'is-active' : ''}" data-set-theme="light">Terang</button>
          </div>
        </div>

        <button
          type="button"
          id="btn-onboarding-save"
          class="btn-primary"
          style="width:100%;"
          ${onboardingSelectedNik ? '' : 'disabled'}
        >
          <span>Simpan Profil</span>
        </button>
      </section>
    </div>
  `;
}

/* ==========================================================================
   Header & Tab Renderers
   ========================================================================== */

function renderHeader(person) {
  const isHistoryView = state.activeTab === 'history';
  const isAtMinMonth = state.viewYear === MIN_YEAR && state.viewMonth === MIN_MONTH;
  const monthTitle = formatMonthPickerLabel(state.viewYear, state.viewMonth);
  const hasUnread = hasUnreadChangesInMonth(person, state.viewYear, state.viewMonth);

  const leftButtonHtml = isHistoryView
    ? `
        <button
          type="button"
          id="btn-history-back"
          class="icon-btn-circle"
          aria-label="Kembali ke tampilan sebelumnya"
          title="Kembali"
        >
          ${iconSvg('arrow-left', 18)}
        </button>
      `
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
              ${escapeHtml(monthTitle)}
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

        <div class="header-right">
          <button
            type="button"
            id="btn-sync"
            class="icon-btn-circle ${isSyncing ? 'is-spinning' : ''}"
            aria-label="Sinkronkan jadwal"
            title="Sinkronkan jadwal"
            ${isSyncing ? 'disabled aria-busy="true"' : ''}
          >
            ${iconSvg('refresh', 18)}
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderMonthlyTab(person) {
  const year = state.viewYear;
  const monthIndex = state.viewMonth;
  const published = isMonthPublished(year, monthIndex, hubData);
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

  // Leading cells
  for (let i = 0; i < firstWeekday; i++) {
    if (!canShowPrevAdjacent) {
      cellsHtml.push(`<div class="day-cell is-empty" aria-hidden="true"></div>`);
    } else {
      const prevDay = prevDaysInMonth - firstWeekday + 1 + i;
      const prevDetail = prevMap[prevDay];
      const shiftHtml = prevDetail?.code
        ? renderShiftPill(prevDetail.code, prevDetail.category, 'is-compact')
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

    const hasUnread = Boolean(
      published && detail && isDateUnread(state, person.nik, dateKey, detail.edits.length)
    );
    const shiftPill = published
      ? renderShiftPill(detail?.code, detail?.category)
      : renderShiftPill(null, 'NONE');

    cellsHtml.push(`
      <button
        type="button"
        class="day-cell is-interactive ${isToday ? 'is-today' : ''}"
        data-open-day="${dateKey}"
        aria-label="Tanggal ${formatDateDDMMYYYY(dateKey)}, shift ${published && detail?.code ? detail.code : 'belum tersedia'}"
      >
        <div class="day-cell-top">
          <span class="day-num">${d}</span>
          ${hasUnread ? '<span class="day-change-dot" title="Perubahan jadwal belum dibaca"></span>' : ''}
        </div>
        <div class="day-cell-shift">${shiftPill}</div>
      </button>
    `);
  }

  // Trailing cells to complete final week row
  const totalSoFar = firstWeekday + daysInMonth;
  const trailingCount = (7 - (totalSoFar % 7)) % 7;
  for (let i = 1; i <= trailingCount; i++) {
    const nextDetail = nextMap[i];
    const shiftHtml = nextDetail?.code
      ? renderShiftPill(nextDetail.code, nextDetail.category, 'is-compact')
      : '';
    cellsHtml.push(`
      <div class="day-cell is-adjacent" aria-hidden="true">
        <div class="day-cell-top"><span class="day-num">${i}</span></div>
        <div class="day-cell-shift">${shiftHtml}</div>
      </div>
    `);
  }

  const weekdayHeaders = WEEKDAYS_SHORT_ID.map(
    (day, idx) => `<div class="weekday-cell ${idx === 0 || idx === 6 ? 'is-weekend' : ''}">${day}</div>`
  ).join('');

  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);
  const activeGroup = assignment?.group || person?.grup || '-';
  const activeRoleCode = assignment?.roleCode || '';
  const activeRoleFull = assignment?.roleLabel || 'Posisi belum tersedia';

  const sourceBannerHtml = isUsingCacheFallback
    ? `
      <div class="cache-status-strip" role="status">
        <span class="cache-status-dot" aria-hidden="true"></span>
        <span>Menampilkan cache lokal${hubData.lastSyncFormatted && hubData.lastSyncFormatted !== '-' ? ` • Sync ${escapeHtml(hubData.lastSyncFormatted)}` : ''}</span>
      </div>
    `
    : '';

  return `
    <section class="calendar-shell" aria-label="Kalender jadwal bulanan">
      <div class="calendar-weekdays">${weekdayHeaders}</div>
      ${
        published
          ? `<div class="calendar-grid">${cellsHtml.join('')}</div>`
          : `
            <div class="empty-month-state">
              ${iconSvg('tab-calendar', 28)}
              <h2 class="empty-month-title">Jadwal ${escapeHtml(formatMonthPickerLabel(year, monthIndex))} Belum Tersedia</h2>
              <p class="empty-month-desc">
                Jadwal resmi untuk bulan ini belum dipublikasikan di server. Ketuk tombol refresh di kanan atas untuk memeriksa pembaruan terbaru.
              </p>
            </div>
          `
      }
      <div class="calendar-footer-meta" aria-label="Informasi grup dan posisi bulan aktif">
        <span class="calendar-footer-group">
          ${iconSvg('group', 16)}
          <span>Grup ${escapeHtml(activeGroup)}</span>
        </span>
        <span class="calendar-footer-role">
          ${iconSvg(getRoleIconName(activeRoleCode), 16)}
          <span class="calendar-footer-role-text">${escapeHtml(activeRoleFull)}</span>
        </span>
      </div>
    </section>

    ${sourceBannerHtml}

    <section class="surface-card" style="margin-top:12px;">
      <div class="card-title-row" style="margin-bottom:10px;">
        <h2 class="card-title">${iconSvg('palette', 17)}<span>Keterangan Kode Shift</span></h2>
      </div>
      <div class="legend-grid">
        <span class="legend-item"><span class="shift-pill is-compact shift-cat-P">P</span> Pagi</span>
        <span class="legend-item"><span class="shift-pill is-compact shift-cat-S">S</span> Sore</span>
        <span class="legend-item"><span class="shift-pill is-compact shift-cat-M">M</span> Malam</span>
        <span class="legend-item"><span class="shift-pill is-compact shift-cat-I">I</span> Lembur Pagi</span>
        <span class="legend-item"><span class="shift-pill is-compact shift-cat-II">II</span> Lembur Malam</span>
        <span class="legend-item"><span class="shift-pill is-compact shift-cat-OFF">OFF</span> Libur, Cuti, CUBES, Sakit, Izin, Dispen, SPPD</span>
        <span class="legend-item"><span class="day-change-dot" style="margin-top:0;"></span> Perubahan belum dibaca</span>
      </div>
    </section>
  `;
}

function renderHistoryTab(person) {
  const allEdits = getChangelogForMonth(person, state.viewYear, state.viewMonth, hubData);

  const editCountByDate = {};
  for (const e of allEdits) {
    editCountByDate[e.dateKey] = (editCountByDate[e.dateKey] || 0) + 1;
  }

  const filtered = allEdits.slice().reverse();

  return `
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
                const totalOnDate = editCountByDate[item.dateKey] || 1;
                const unread = isDateUnread(state, person.nik, item.dateKey, totalOnDate);
                const hasRawDiff =
                  (item.oldRaw && item.oldRaw !== item.oldCode) ||
                  (item.newRaw && item.newRaw !== item.newCode);
                return `
                  <button type="button" class="history-item-btn" data-open-day="${escapeHtml(item.dateKey)}">
                    <div class="history-item-left">
                      <div class="history-date-title">
                        <span class="mono">${formatDateShortUpper(item.dateKey)}</span>
                        ${unread ? '<span class="day-change-dot" style="margin-top:0;" title="Belum dibaca"></span>' : ''}
                      </div>
                      <div class="history-timestamp">
                        ${iconSvg('clock', 13)}
                        <span class="mono">Diubah ${escapeHtml(item.editedAt)}</span>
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

function renderYearlyTab(person) {
  const year = state.yearlyViewYear;
  const isMinYear = year <= MIN_YEAR;
  const todayKey = getRealTodayKey();
  const activeGroup = sanitizeGroup(state.yearlySelectedGroup, person.nik, hubData);
  const holidayMap = getHolidayMapForYear(year, hubData);

  const monthsHtml = MONTH_UPPER_FULL_ID.map((monthUpperName, mIdx) => {
    const daysInMonth = getDaysInMonth(year, mIdx);
    const firstWeekday = getDayOfWeekIndex(year, mIdx, 1);
    const monthHolidays = getHolidaysForMonth(year, mIdx, hubData);

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(`<div class="mini-day-cell is-empty" aria-hidden="true"></div>`);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = makeDateKey(year, mIdx, d);
      const isToday = dateKey === todayKey;
      const holidayName = holidayMap[dateKey];
      const code = getYearlyDayShiftCode(activeGroup, year, mIdx, d);
      const cls = getShiftCategoryClass(code);
      const titleText = holidayName
        ? `${formatDateShortUpper(dateKey)}: ${code} (${holidayName})`
        : `${formatDateShortUpper(dateKey)}: ${code}`;

      cells.push(`
        <div
          class="mini-day-cell ${cls} ${isToday ? 'is-today' : ''} ${holidayName ? 'is-holiday' : ''}"
          title="${escapeHtml(titleText)}"
        >
          <span class="mini-day-num">${d}</span>
          <span class="mini-day-code">${escapeHtml(code)}</span>
        </div>
      `);
    }

    const holidaysHtml =
      monthHolidays.length === 0
        ? `<div class="mini-holiday-empty">Tidak ada tanggal merah</div>`
        : monthHolidays
            .map(
              (h) => `
                <div class="holiday-item">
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
        </div>
      </article>
    `;
  }).join('');

  return `
    <div class="yearly-top-bar">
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
        <span class="mp-year-label" style="padding:0 10px;">${year}</span>
        <button type="button" id="btn-next-year" class="month-nav-btn" aria-label="Tahun berikutnya">
          ${iconSvg('chevron-right', 17)}
        </button>
      </div>

      <div class="select-wrap">
        <select id="select-yearly-group" class="group-select" aria-label="Pilih grup shift tahunan">
          ${SHIFT_GROUPS.map(
            (g) => `<option value="${g}" ${g === activeGroup ? 'selected' : ''}>Grup ${g}</option>`
          ).join('')}
        </select>
        <span class="select-chevron">${iconSvg('chevron-down', 15)}</span>
      </div>
    </div>

    <section class="year-grid" aria-label="Ringkasan rotasi kalender tahunan ${year}">
      ${monthsHtml}
    </section>
  `;
}

function renderSettingsTab(person) {
  const sourceLabel =
    hubData.sourceMode === 'live' && !isUsingCacheFallback
      ? 'Server GAS (Live)'
      : hubData.sourceMode === 'cache' || isUsingCacheFallback
        ? 'Cache Lokal'
        : 'Snapshot Awal';

  return `
    <div class="page-header-row">
      <div>
        <h1 class="page-title">Pengaturan</h1>
        <p class="page-subtitle">myShift — Schedule Shift Urea 1B</p>
      </div>
    </div>

    <div class="settings-grid">
      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('user', 17)}<span>Personil TKO Shift Aktif</span></h2>
        <div class="profile-summary-box">
          <div>
            <div class="profile-summary-name">${escapeHtml(person.nama)}</div>
            <div class="profile-summary-meta mono">NIK ${escapeHtml(person.nik)}</div>
          </div>
          <button type="button" id="btn-open-switch-person" class="btn-secondary">Ganti</button>
        </div>
      </section>

      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('theme', 17)}<span>Tema Tampilan</span></h2>
        <div class="segmented-control" role="group" aria-label="Pilih tema tampilan">
          <button type="button" class="segmented-btn ${state.themeMode === 'auto' ? 'is-active' : ''}" data-set-theme="auto">Otomatis</button>
          <button type="button" class="segmented-btn ${state.themeMode === 'dark' ? 'is-active' : ''}" data-set-theme="dark">Gelap</button>
          <button type="button" class="segmented-btn ${state.themeMode === 'light' ? 'is-active' : ''}" data-set-theme="light">Terang</button>
        </div>
      </section>

      <section class="surface-card">
        <h2 class="settings-group-title">${iconSvg('toast-info', 17)}<span>Tentang Aplikasi</span></h2>
        <div class="about-footer-box">
          <div class="about-version-row">
            <span>myShift — Schedule Shift Urea 1B</span>
            <span class="mono">${escapeHtml(APP_VERSION)}</span>
          </div>
          <div class="about-version-row" style="font-weight:500;color:var(--text-secondary);">
            <span>Sumber Data</span>
            <span class="about-source-pill ${isUsingCacheFallback ? 'is-cache' : 'is-live'}">${escapeHtml(sourceLabel)}</span>
          </div>
          <div class="about-version-row" style="font-weight:500;color:var(--text-secondary);">
            <span>Sinkronisasi terakhir</span>
            <span class="mono">${escapeHtml(hubData.lastSyncFormatted || '-')}</span>
          </div>
          <div>Jadwal aktif dimulai Januari 2027.</div>
          <div class="about-credit">© 2026 — Developed by FIKRI</div>
        </div>
      </section>
    </div>
  `;
}

function renderBottomNav() {
  const tabs = [
    { id: 'monthly', label: 'Shift Bulanan', icon: 'tab-calendar' },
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
                ${iconSvg(t.icon, 21)}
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
   Modal Renderers
   ========================================================================== */

function renderModal(person) {
  if (!activeModal) {
    modalRootEl.innerHTML = '';
    return;
  }

  let bodyHtml = '';

  if (activeModal.type === 'monthPicker') {
    const isMinYear = monthPickerYear <= MIN_YEAR;
    const { currentRealYearMonth } = getRealCurrentContext();

    bodyHtml = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${iconSvg('tab-calendar', 18)}<span>Pilih Bulan &amp; Tahun</span></h2>
          <p class="modal-subtitle">Jadwal tersedia mulai ${escapeHtml(formatMonthPickerLabel(MIN_YEAR, MIN_MONTH))}</p>
        </div>
        <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
      </div>
      <div class="mp-year-row">
        <button
          type="button"
          class="month-nav-btn ${isMinYear ? 'is-locked' : ''}"
          data-mp-year-delta="-1"
          aria-label="Tahun sebelumnya"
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
    `;
  } else if (activeModal.type === 'dayDetail') {
    const dateKey = activeModal.payload;
    const { year, monthIndex, day } = parseDateKey(dateKey);
    const detail = getDayScheduleDetail(person, year, monthIndex, day, hubData);

    bodyHtml = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${iconSvg('tab-calendar', 18)}<span class="mono">${formatDateDDMMYYYY(dateKey)}</span></h2>
        </div>
        <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
      </div>

      ${
        !detail.published
          ? `<div class="surface-card" style="text-align:center;color:var(--text-secondary);">Jadwal untuk bulan ini belum tersedia.</div>`
          : `
            <div class="detail-kv-list">
              <div class="detail-kv-row">
                <span class="detail-kv-key">Status Shift</span>
                <span class="detail-kv-val" style="display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                  ${renderShiftPill(detail.code, detail.category, 'is-lg')}
                  <span>${escapeHtml(detail.description || detail.code)}</span>
                </span>
              </div>
              <div class="detail-kv-row">
                <span class="detail-kv-key">Jam Kerja</span>
                <span class="detail-kv-val mono">${escapeHtml(detail.hours || '-')}</span>
              </div>
              <div class="detail-kv-row">
                <span class="detail-kv-key">Jadwal Awal</span>
                <span class="detail-kv-val">
                  ${renderShiftPill(detail.baselineCode, detail.baselineCategory)}
                </span>
              </div>
              ${
                detail.rawValue
                  ? `
                    <div class="detail-kv-row">
                      <span class="detail-kv-key">Data Asli</span>
                      <span class="detail-kv-val mono">${escapeHtml(detail.rawValue)}</span>
                    </div>
                  `
                  : ''
              }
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
                              <span class="changelog-entry-time mono">Diubah ${escapeHtml(e.editedAt)}</span>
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
    `;
  } else if (activeModal.type === 'switchPerson') {
    const q = modalSearchQuery.trim().toLowerCase();
    const list = hubData.personnel.filter(
      (p) => p.nama.toLowerCase().includes(q) || p.nik.includes(q)
    );

    bodyHtml = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${iconSvg('user', 18)}<span>Ganti Personil TKO Shift</span></h2>
          <p class="modal-subtitle">Menampilkan daftar personil TKO Shift</p>
        </div>
        <button type="button" class="modal-close-btn" data-close-modal aria-label="Tutup">${iconSvg('close', 18)}</button>
      </div>
      <div class="search-input-wrap">
        <span class="search-input-icon">${iconSvg('search', 16)}</span>
        <input
          id="modal-person-search"
          type="search"
          class="text-input"
          placeholder="Cari nama atau NIK..."
          value="${escapeHtml(modalSearchQuery)}"
          autocomplete="off"
        />
      </div>
      <div class="personnel-picker-list" style="margin-top:10px;max-height:280px;">
        ${
          list.length === 0
            ? `<div style="padding:14px;text-align:center;color:var(--text-secondary);font-size:13.5px;">Tidak ada hasil cocok.</div>`
            : list
                .map((p) => {
                  const isCurrent = p.nik === person.nik;
                  return `
                    <button type="button" class="personnel-option-btn ${isCurrent ? 'is-selected' : ''}" data-switch-nik="${escapeHtml(p.nik)}">
                      <div>
                        <div class="personnel-option-name">${escapeHtml(p.nama)}</div>
                        <div class="personnel-option-meta mono">NIK ${escapeHtml(p.nik)}</div>
                      </div>
                      ${isCurrent ? iconSvg('check', 18) : ''}
                    </button>
                  `;
                })
                .join('')
        }
      </div>
    `;
  }

  modalRootEl.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-panel">${bodyHtml}</div>
    </div>
  `;
}

/* ==========================================================================
   Main Render Cycle & Splash Reveal
   ========================================================================== */

function revealAppFromSplash() {
  if (splashDismissed) return;
  splashDismissed = true;
  const splashEl = document.getElementById('app-splash');
  requestAnimationFrame(() => {
    appEl.classList.add('is-ready');
    if (splashEl) {
      splashEl.classList.add('is-hidden');
      setTimeout(() => {
        splashEl.remove();
      }, 320);
    }
  });
}

function render() {
  applyThemeAttributes(state);

  if (!state.lockedNik) {
    document.body.classList.add('no-top-header');
    document.body.classList.remove('is-history-page');
    appEl.innerHTML = renderOnboarding();
    modalRootEl.innerHTML = '';
    return;
  }

  const person = getPersonnelByNik(state.lockedNik, hubData);
  if (!person) {
    document.body.classList.add('no-top-header');
    document.body.classList.remove('is-history-page');
    appEl.innerHTML = renderOnboarding();
    modalRootEl.innerHTML = '';
    return;
  }

  const isHistoryView = state.activeTab === 'history';
  const showTopHeader = state.activeTab === 'monthly' || isHistoryView;
  document.body.classList.toggle('no-top-header', !showTopHeader);
  document.body.classList.toggle('is-history-page', isHistoryView);

  let tabContent = '';
  if (state.activeTab === 'monthly') tabContent = renderMonthlyTab(person);
  else if (isHistoryView) tabContent = renderHistoryTab(person);
  else if (state.activeTab === 'yearly') tabContent = renderYearlyTab(person);
  else tabContent = renderSettingsTab(person);

  appEl.innerHTML = `
    ${showTopHeader ? renderHeader(person) : ''}
    <main class="main-content">${tabContent}</main>
    ${isHistoryView ? '' : renderBottomNav()}
  `;

  renderModal(person);
}

/* ==========================================================================
   Delegated Event Listeners (Zero Dead Clicks)
   ========================================================================== */

appEl.addEventListener('change', (e) => {
  const target = e.target;
  if (target instanceof HTMLSelectElement && target.id === 'select-yearly-group') {
    const validGroup = sanitizeGroup(target.value, state.lockedNik, hubData);
    updateState({ yearlySelectedGroup: validGroup });
  }
});

appEl.addEventListener('input', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;

  if (target.id === 'onboarding-search') {
    onboardingSearch = target.value;
    const caret = target.selectionStart;
    render();
    const reInput = document.getElementById('onboarding-search');
    if (reInput instanceof HTMLInputElement) {
      reInput.focus();
      if (caret !== null) reInput.setSelectionRange(caret, caret);
    }
  }
});

appEl.addEventListener('click', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  // Onboarding personnel selection
  const onboardBtn = target.closest('[data-select-onboarding-nik]');
  if (onboardBtn) {
    onboardingSelectedNik = onboardBtn.getAttribute('data-select-onboarding-nik') || '';
    render();
    return;
  }

  // Save onboarding
  if (target.closest('#btn-onboarding-save')) {
    if (!onboardingSelectedNik) {
      showToast('warning', 'Silakan pilih 1 personil TKO Shift terlebih dahulu.');
      return;
    }
    const chosen = getPersonnelByNik(onboardingSelectedNik, hubData);
    if (!chosen) return;
    updateState({
      lockedNik: chosen.nik,
      activeTab: 'monthly',
      previousView: 'monthly',
      yearlySelectedGroup: sanitizeGroup(chosen.grup, chosen.nik, hubData),
    });
    replaceNavEntry(0);
    showToast('success', `Profil ${chosen.nama} (NIK ${chosen.nik}) berhasil dikunci.`);
    return;
  }

  // Theme toggles (Onboarding & Settings)
  const themeBtn = target.closest('[data-set-theme]');
  if (themeBtn) {
    const mode = themeBtn.getAttribute('data-set-theme');
    updateState({ themeMode: mode });
    return;
  }

  // Top Header controls
  if (target.closest('#btn-open-history')) {
    const prev = ['monthly', 'yearly', 'settings'].includes(state.activeTab)
      ? state.activeTab
      : 'monthly';
    updateState({ previousView: prev, activeTab: 'history' });
    pushNavEntry();
    return;
  }
  if (target.closest('#btn-history-back')) {
    navigateBackViaHistoryOrFallback(() => {
      const restoreView = ['monthly', 'yearly', 'settings'].includes(state.previousView)
        ? state.previousView
        : 'monthly';
      updateState({ activeTab: restoreView });
    });
    return;
  }
  if (target.closest('#btn-sync')) {
    syncWithGas({ silent: false });
    return;
  }
  if (target.closest('#btn-prev-month')) {
    navigateMonth(-1);
    return;
  }
  if (target.closest('#btn-next-month')) {
    navigateMonth(1);
    return;
  }
  if (target.closest('#btn-open-month-picker')) {
    monthPickerYear = state.viewYear;
    activeModal = { type: 'monthPicker' };
    pushNavEntry();
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    return;
  }

  // Bottom Navigation Tabs (3 tabs)
  const tabBtn = target.closest('[data-tab]');
  if (tabBtn) {
    const tabId = tabBtn.getAttribute('data-tab');
    if (tabId && tabId !== state.activeTab) {
      updateState({ activeTab: tabId });
      pushNavEntry();
    }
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

  // Tab Shift Tahunan controls
  if (target.closest('#btn-prev-year')) {
    navigateYearlyYear(-1);
    return;
  }
  if (target.closest('#btn-next-year')) {
    navigateYearlyYear(1);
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

/* Modal Events */
modalRootEl.addEventListener('input', (e) => {
  const target = e.target;
  if (target instanceof HTMLInputElement && target.id === 'modal-person-search') {
    modalSearchQuery = target.value;
    const caret = target.selectionStart;
    renderModal(getPersonnelByNik(state.lockedNik, hubData));
    const reInput = document.getElementById('modal-person-search');
    if (reInput instanceof HTMLInputElement) {
      reInput.focus();
      if (caret !== null) reInput.setSelectionRange(caret, caret);
    }
  }
});

modalRootEl.addEventListener('click', (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  if (target.id === 'modal-backdrop' || target.closest('[data-close-modal]')) {
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
    });
    return;
  }

  const mpDeltaBtn = target.closest('[data-mp-year-delta]');
  if (mpDeltaBtn) {
    const delta = Number(mpDeltaBtn.getAttribute('data-mp-year-delta'));
    const nextYear = monthPickerYear + delta;
    if (nextYear < MIN_YEAR) {
      showToast('warning', 'Jadwal hanya tersedia mulai Januari 2027.');
      return;
    }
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

  const switchBtn = target.closest('[data-switch-nik]');
  if (switchBtn) {
    const nik = switchBtn.getAttribute('data-switch-nik');
    const chosen = getPersonnelByNik(nik, hubData);
    if (!chosen) return;
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
    });
    updateState({
      lockedNik: chosen.nik,
      yearlySelectedGroup: sanitizeGroup(chosen.grup, chosen.nik, hubData),
    });
    showToast('success', `Personil aktif diganti ke ${chosen.nama}.`);
  }
});

// Escape key closes active modal cleanly via history stack
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModal) {
    navigateBackViaHistoryOrFallback(() => {
      activeModal = null;
      renderModal(getPersonnelByNik(state.lockedNik, hubData));
    });
  }
});

// Block iOS Safari pinch-zoom gestures without blocking vertical scroll or rapid button taps
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });

// Live listener for Auto theme (prefers-color-scheme)
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (state.themeMode === 'auto') {
      applyThemeAttributes(state);
    }
  });
}

// Service Worker registration for offline asset caching & cache busting (v0.3.0)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Initial boot, history stack initialization & background GAS sync
applyThemeAttributes(state);
initHistoryStack();
render();
setTimeout(revealAppFromSplash, 160);
syncWithGas({ silent: true });
