/**
 * myShift — Local Shift Reminder Scheduler (v1.2.2)
 * Menjadwalkan pengingat shift lokal di perangkat Android (dan jembatan PWA):
 * - Aturan umum (P, I, M, II, dan shift non-sore lainnya): H-12 jam sebelum jam masuk
 * - Aturan khusus Shift Sore (S): H-8 jam sebelum jam masuk
 * - Tidak menjadwalkan hari libur (OFF / ND), sakit (SAKIT / OPNAM), kelompok cyan (TRAINING/SERTIFIKASI/SPPD/SINERGI/WORKSHOP/DISPEN/SPKG/PUK/PATIGENI), atau status cuti/izin
 * - Deduplikasi persisten per-device + per-NIK + per-tanggal + per-shift agar tidak dobel
 */

import {
  MIN_YEAR,
  SHIFT_META,
  formatDateDDMMYYYY,
  getDayScheduleDetail,
  getDaysInMonth,
  getRealWibNow,
  isMonthPublished,
  makeDateKey,
  parseDateKey,
} from './data.js';
import { getOrCreateDeviceKey } from './fcm-service.js';

export const SHIFT_REMINDER_CHANNEL_ID = 'myshift-shift-reminders';
export const SCHEDULE_UPDATE_CHANNEL_ID = 'myshift_schedule_alerts';
const LOCAL_REMINDER_STORAGE_KEY = 'myshift_urea1b_local_reminders_v1_2_2';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V121 = 'myshift_urea1b_local_reminders_v1_2_1';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V120 = 'myshift_urea1b_local_reminders_v1_2_0';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V110 = 'myshift_urea1b_local_reminders_v1_1_0';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V102 = 'myshift_urea1b_local_reminders_v1_0_2';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V101 = 'myshift_urea1b_local_reminders_v1_0_1';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V100 = 'myshift_urea1b_local_reminders_v1_0_0';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V88 = 'myshift_urea1b_local_reminders_v0_8_8';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V87 = 'myshift_urea1b_local_reminders_v0_8_7';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V86 = 'myshift_urea1b_local_reminders_v0_8_6';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V85 = 'myshift_urea1b_local_reminders_v0_8_5';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V84 = 'myshift_urea1b_local_reminders_v0_8_4';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V83 = 'myshift_urea1b_local_reminders_v0_8_3';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V82 = 'myshift_urea1b_local_reminders_v0_8_2';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V81 = 'myshift_urea1b_local_reminders_v0_8_1';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V80 = 'myshift_urea1b_local_reminders_v0_8_0';
const LEGACY_LOCAL_REMINDER_STORAGE_KEY_V710 = 'myshift_urea1b_local_reminders_v0_7_10';
const H1_DEDUP_STORAGE_KEY = 'myshift_urea1b_h1_dedup_v1_2_2';
const LEGACY_H1_DEDUP_STORAGE_KEY_V121 = 'myshift_urea1b_h1_dedup_v1_2_1';
const LEGACY_H1_DEDUP_STORAGE_KEY_V120 = 'myshift_urea1b_h1_dedup_v1_2_0';
const LEGACY_H1_DEDUP_STORAGE_KEY_V110 = 'myshift_urea1b_h1_dedup_v1_1_0';
const LEGACY_H1_DEDUP_STORAGE_KEY_V102 = 'myshift_urea1b_h1_dedup_v1_0_2';
const LEGACY_H1_DEDUP_STORAGE_KEY_V101 = 'myshift_urea1b_h1_dedup_v1_0_1';
const LEGACY_H1_DEDUP_STORAGE_KEY_V100 = 'myshift_urea1b_h1_dedup_v1_0_0';
const LEGACY_H1_DEDUP_STORAGE_KEY_V88 = 'myshift_urea1b_h1_dedup_v0_8_8';
const LEGACY_H1_DEDUP_STORAGE_KEY_V87 = 'myshift_urea1b_h1_dedup_v0_8_7';
const LEGACY_H1_DEDUP_STORAGE_KEY_V86 = 'myshift_urea1b_h1_dedup_v0_8_6';
const LEGACY_H1_DEDUP_STORAGE_KEY_V85 = 'myshift_urea1b_h1_dedup_v0_8_5';
const LEGACY_H1_DEDUP_STORAGE_KEY_V84 = 'myshift_urea1b_h1_dedup_v0_8_4';
const H1_DEDUP_TTL_MS = 14 * 24 * 3600 * 1000;
const H1_DEDUP_MAX_ENTRIES = 200;
const REMINDER_ID_MIN = 600000;
const REMINDER_ID_MAX = 699999;
const INSTANT_NOTIF_BASE_ID = 699900;

let localActionListenerBound = false;
let channelInitialized = false;
let latestScheduleSeq = 0;

const DEFAULT_START_HOURS = {
  P: 7,
  I: 7,
  S: 15,
  M: 23,
  II: 19,
};

const SHIFT_READABLE_NAMES = {
  P: 'Pagi',
  I: 'Lembur Pagi',
  S: 'Sore',
  M: 'Malam',
  II: 'Lembur Malam',
};

const NON_WORKING_CODES = new Set([
  'OFF',
  'OM',
  'ND',
  'NONE',
  'CUTI',
  'CUBES',
  'SAKIT',
  'OPNAM',
  'OPNAME',
  'IZIN',
  'DISPEN',
  'DISPENT',
  'DISPENSASI',
  'SPPD',
  'TRAINING',
  'SERTIFIKASI',
  'SINERGI',
  'WORKSHOP',
  'SPKG',
  'PUK',
  'PATIGENI',
  'PELATIHAN',
]);

export function isNativeAndroidApp() {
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

export function getLocalNotificationsPlugin() {
  try {
    if (!isNativeAndroidApp()) return null;
    const plugin = window.Capacitor?.Plugins?.LocalNotifications;
    if (
      plugin &&
      typeof plugin.schedule === 'function' &&
      typeof plugin.cancel === 'function' &&
      typeof plugin.getPending === 'function'
    ) {
      return plugin;
    }
    return null;
  } catch {
    return null;
  }
}

function parseStartTimeFromHours(hoursStr, category) {
  const match = String(hoursStr || '').match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return { startHour: h, startMinute: m };
    }
  }
  return {
    startHour: DEFAULT_START_HOURS[category] ?? 7,
    startMinute: 0,
  };
}

export function resolveShiftReminderRule(detail) {
  if (!detail || !detail.published) return null;

  const rawUpper = String(detail.rawValue || detail.code || '')
    .trim()
    .toUpperCase();
  const codeUpper = String(detail.code || '')
    .trim()
    .toUpperCase();
  const category = String(detail.category || '')
    .trim()
    .toUpperCase();

  if (
    !codeUpper ||
    NON_WORKING_CODES.has(codeUpper) ||
    NON_WORKING_CODES.has(rawUpper) ||
    category === 'OFF' ||
    category === 'SAKIT' ||
    category === 'CYAN' ||
    category === 'ND' ||
    category === 'NONE'
  ) {
    return null;
  }

  if (!['P', 'I', 'S', 'M', 'II'].includes(category)) {
    return null;
  }

  const leadHours = category === 'S' ? 8 : 12;
  const { startHour, startMinute } = parseStartTimeFromHours(detail.hours, category);

  return {
    category,
    leadHours,
    startHour,
    startMinute,
  };
}

function addDaysToDateKey(dateKey, offsetDays) {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const dt = new Date(Date.UTC(year, monthIndex, day + offsetDays, 12, 0, 0));
  return makeDateKey(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function buildStableNotificationId(nik, dateKey, category, usedIds = null) {
  const input = `${String(nik || '').trim()}|${String(dateKey || '').trim()}|${String(category || '').trim()}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const range = REMINDER_ID_MAX - REMINDER_ID_MIN + 1;
  let id = REMINDER_ID_MIN + ((hash >>> 0) % range);
  while (usedIds && usedIds.has(id)) {
    id = id >= REMINDER_ID_MAX ? REMINDER_ID_MIN : id + 1;
  }
  if (usedIds) usedIds.add(id);
  return id;
}

export function buildH1ReminderKey(nik, dateKey, code = '', leadHours = 24) {
  const cleanNik = String(nik || '').trim();
  const cleanDate = String(dateKey || '').trim();
  if (!cleanNik || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) return '';
  const deviceKey = getOrCreateDeviceKey();
  const cleanCode = String(code || 'SHIFT')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_');
  const cleanLead = Number(leadHours) || 24;
  return `${deviceKey}|${cleanNik}|${cleanDate}|${cleanCode}|H-${cleanLead}`;
}

function loadH1DedupMap() {
  const now = Date.now();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw =
      window.localStorage.getItem(H1_DEDUP_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V121) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V120) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V110) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V102) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V101) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V100) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V88) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V87) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V86) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V85) ||
      window.localStorage.getItem(LEGACY_H1_DEDUP_STORAGE_KEY_V84);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned = {};
    for (const [k, ts] of Object.entries(parsed)) {
      const tsNum = Number(ts || 0);
      if (k && tsNum > 0 && now - tsNum < H1_DEDUP_TTL_MS) {
        cleaned[k] = tsNum;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function hasH1ReminderFired(nik, dateKey, code = '', leadHours = 24) {
  const key = buildH1ReminderKey(nik, dateKey, code, leadHours);
  if (!key) return false;
  const map = loadH1DedupMap();
  return Boolean(map[key]);
}

export function markH1ReminderFired(nik, dateKey, code = '', leadHours = 24) {
  const key = buildH1ReminderKey(nik, dateKey, code, leadHours);
  if (!key) return;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const map = loadH1DedupMap();
    map[key] = Date.now();
    const entries = Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, H1_DEDUP_MAX_ENTRIES);
    window.localStorage.setItem(H1_DEDUP_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Abaikan jika penyimpanan dibatasi
  }
}

function formatReminderMessage(dateKey, detail, rule, triggerAtMs) {
  const dateDisplay = formatDateDDMMYYYY(dateKey);
  const shiftTitle =
    SHIFT_READABLE_NAMES[rule.category] || SHIFT_META[rule.category]?.shiftName || 'Shift Kerja';
  const cleanHours = String(detail.hours || '').trim();
  const hoursNote = cleanHours && cleanHours !== '-' ? ` (${cleanHours})` : '';

  const triggerWibDate = new Date(triggerAtMs + 7 * 3600000);
  const triggerDateKey = makeDateKey(
    triggerWibDate.getUTCFullYear(),
    triggerWibDate.getUTCMonth(),
    triggerWibDate.getUTCDate()
  );
  const dayRelation = triggerDateKey === dateKey ? 'Hari ini' : 'Besok';

  return {
    title: `Pengingat Shift ${shiftTitle}`,
    body: `${dayRelation} ${dateDisplay} Anda jadwal ${shiftTitle}${hoursNote}. Masuk dalam ${rule.leadHours} jam lagi.`,
  };
}

export function buildUpcomingShiftReminders({
  person,
  hubData,
  nowMs = Date.now(),
  lookaheadDays = 14,
} = {}) {
  if (!person || !hubData) return [];

  const wibNow = getRealWibNow(new Date(nowMs));
  const items = [];
  const usedIds = new Set();

  for (let offset = 0; offset <= lookaheadDays; offset += 1) {
    const dateKey = addDaysToDateKey(wibNow.dateKey, offset);
    const { year, monthIndex, day } = parseDateKey(dateKey);
    if (year < MIN_YEAR) continue;
    const daysInMonth = getDaysInMonth(year, monthIndex);
    if (day < 1 || day > daysInMonth) continue;
    if (!isMonthPublished(year, monthIndex, hubData)) continue;

    const detail = getDayScheduleDetail(person, year, monthIndex, day, hubData);
    const rule = resolveShiftReminderRule(detail);
    if (!rule) continue;

    if (hasH1ReminderFired(person.nik, dateKey, detail.code, rule.leadHours)) {
      continue;
    }

    const shiftStartUtcMs = Date.UTC(
      year,
      monthIndex,
      day,
      rule.startHour - 7,
      rule.startMinute,
      0
    );
    const triggerAtMs = shiftStartUtcMs - rule.leadHours * 3600000;

    if (triggerAtMs <= nowMs + 15000) continue;

    const msg = formatReminderMessage(dateKey, detail, rule, triggerAtMs);
    items.push({
      id: buildStableNotificationId(person.nik, dateKey, rule.category, usedIds),
      nik: String(person.nik),
      dateKey,
      code: detail.code,
      category: rule.category,
      leadHours: rule.leadHours,
      shiftStartUtcMs,
      triggerAtMs,
      title: msg.title,
      body: msg.body,
    });
  }

  return items;
}

function loadReminderSnapshot() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw =
      window.localStorage.getItem(LOCAL_REMINDER_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V121) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V120) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V110) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V102) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V101) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V100) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V88) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V87) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V86) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V85) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V84) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V83) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V82) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V81) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V80) ||
      window.localStorage.getItem(LEGACY_LOCAL_REMINDER_STORAGE_KEY_V710);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function loadReminderSnapshotIds() {
  const parsed = loadReminderSnapshot();
  if (!parsed || !Array.isArray(parsed.items)) return [];
  return parsed.items
    .map((it) => Number(it?.id))
    .filter((id) => Number.isInteger(id) && id >= REMINDER_ID_MIN && id <= REMINDER_ID_MAX);
}

function saveReminderSnapshot(snapshot) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LOCAL_REMINDER_STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // Abaikan jika penyimpanan dibatasi
  }
}

async function ensureAndroidChannels(plugin) {
  if (channelInitialized || typeof plugin.createChannel !== 'function') return;
  try {
    await plugin.createChannel({
      id: SHIFT_REMINDER_CHANNEL_ID,
      name: 'Pengingat Jadwal Shift',
      description: 'Pengingat masuk shift 12 jam dan 8 jam sebelumnya.',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    await plugin.createChannel({
      id: SCHEDULE_UPDATE_CHANNEL_ID,
      name: 'Info Perubahan Jadwal',
      description: 'Kabar langsung saat jadwal shift Anda berubah.',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    channelInitialized = true;
  } catch {
    // Abaikan bila Android versi lama tidak butuh channel
  }
}

export async function getNativeLocalNotificationPermissionStatus() {
  const plugin = getLocalNotificationsPlugin();
  if (!plugin) return null;
  try {
    if (typeof plugin.checkPermissions === 'function') {
      const current = await plugin.checkPermissions();
      const raw = String(current?.display || 'default').toLowerCase();
      if (raw === 'granted' || raw === 'denied') return raw;
      return 'default';
    }
  } catch {
    return 'default';
  }
  return 'default';
}

export async function requestLocalNotificationPermissionIfNative() {
  const plugin = getLocalNotificationsPlugin();
  if (!plugin) return null;
  try {
    if (typeof plugin.checkPermissions === 'function') {
      const current = await plugin.checkPermissions();
      if (current?.display === 'granted') return 'granted';
    }
    if (typeof plugin.requestPermissions === 'function') {
      const res = await plugin.requestPermissions();
      const val = String(res?.display || 'default').toLowerCase();
      if (val === 'granted' || val === 'denied') return val;
      return 'default';
    }
  } catch {
    return null;
  }
  return null;
}

export async function showNativeImmediateNotification({
  title = 'Perubahan Jadwal',
  body = '',
  dateKey = '',
  dates = [],
  period = '',
  count = 1,
  dedupKey = '',
  nik = '',
} = {}) {
  const plugin = getLocalNotificationsPlugin();
  if (!plugin) return false;
  try {
    await ensureAndroidChannels(plugin);
    if (typeof plugin.checkPermissions === 'function') {
      const perm = await plugin.checkPermissions();
      if (perm?.display && perm.display !== 'granted') return false;
    }
    const cleanDates = Array.isArray(dates) ? dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d))) : [];
    const primaryDate = String(dateKey || cleanDates[0] || '').trim();
    const resolvedPeriod = String(period || (primaryDate ? primaryDate.slice(0, 7) : '')).trim();
    await plugin.schedule({
      notifications: [
        {
          id: INSTANT_NOTIF_BASE_ID + (Math.floor(Date.now() / 1000) % 90),
          title: String(title || 'Perubahan Jadwal'),
          body: String(body || ''),
          channelId: SCHEDULE_UPDATE_CHANNEL_ID,
          schedule: {
            at: new Date(Date.now() + 250),
            allowWhileIdle: true,
          },
          extra: {
            dateKey: primaryDate,
            date: primaryDate,
            dates: JSON.stringify(cleanDates),
            period: resolvedPeriod,
            count: String(Math.max(1, Number(count) || cleanDates.length || 1)),
            dedupKey: String(dedupKey || ''),
            notificationId: String(dedupKey || ''),
            nik: String(nik || ''),
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function rescheduleLocalShiftNotifications({
  person = null,
  hubData = null,
  enabled = true,
  nowMs = Date.now(),
} = {}) {
  const mySeq = ++latestScheduleSeq;
  const prevSnapshot = loadReminderSnapshot();
  const previouslyStoredIds = loadReminderSnapshotIds();

  const items =
    enabled && person && hubData
      ? buildUpcomingShiftReminders({ person, hubData, nowMs, lookaheadDays: 14 })
      : [];

  const scheduleSignature =
    enabled && person && items.length > 0
      ? items
          .map((it) => `${it.id}:${it.nik}:${it.dateKey}:${it.code}:${it.triggerAtMs}`)
          .join('|')
      : enabled
        ? 'empty'
        : 'disabled';

  const plugin = getLocalNotificationsPlugin();
  if (!plugin) {
    saveReminderSnapshot({
      nik: person?.nik || '',
      enabled: Boolean(enabled),
      signature: scheduleSignature,
      updatedAt: nowMs,
      items,
    });
    return { native: false, scheduledCount: items.length, items };
  }

  try {
    await ensureAndroidChannels(plugin);
    if (mySeq !== latestScheduleSeq) {
      return { native: true, superseded: true, scheduledCount: 0, items: [] };
    }

    const pendingRes = await plugin.getPending().catch(() => ({ notifications: [] }));
    const pendingList = Array.isArray(pendingRes?.notifications) ? pendingRes.notifications : [];
    const pendingReminderIds = new Set();
    const cancelIdSet = new Set(previouslyStoredIds);

    for (const n of pendingList) {
      const idNum = Number(n?.id);
      if (Number.isInteger(idNum) && idNum >= REMINDER_ID_MIN && idNum <= REMINDER_ID_MAX) {
        cancelIdSet.add(idNum);
        pendingReminderIds.add(idNum);
      }
    }

    const expectedIds = items.map((it) => it.id);
    const pendingMatchesItems =
      Boolean(prevSnapshot?.signature) &&
      prevSnapshot.signature === scheduleSignature &&
      pendingReminderIds.size === expectedIds.length &&
      expectedIds.every((id) => pendingReminderIds.has(id));

    if (pendingMatchesItems) {
      return { native: true, unchanged: true, scheduledCount: items.length, items };
    }

    saveReminderSnapshot({
      nik: person?.nik || '',
      enabled: Boolean(enabled),
      signature: scheduleSignature,
      updatedAt: nowMs,
      items,
    });

    if (cancelIdSet.size > 0) {
      await plugin.cancel({
        notifications: Array.from(cancelIdSet).map((id) => ({ id })),
      });
    }

    if (mySeq !== latestScheduleSeq) {
      return { native: true, superseded: true, scheduledCount: 0, items: [] };
    }

    if (!enabled || !person || items.length === 0) {
      return { native: true, scheduledCount: 0, items: [] };
    }

    if (typeof plugin.checkPermissions === 'function') {
      const perm = await plugin.checkPermissions();
      if (perm?.display && perm.display !== 'granted') {
        return { native: true, scheduledCount: 0, items };
      }
    }

    await plugin.schedule({
      notifications: items.map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        channelId: SHIFT_REMINDER_CHANNEL_ID,
        schedule: {
          at: new Date(item.triggerAtMs),
          allowWhileIdle: true,
        },
        extra: {
          dateKey: item.dateKey,
          nik: item.nik,
          code: item.code,
          leadHours: String(item.leadHours),
        },
      })),
    });

    return { native: true, scheduledCount: items.length, items };
  } catch (err) {
    console.warn('[myShift Reminder] Gagal memperbarui jadwal pengingat lokal:', err);
    return { native: true, scheduledCount: 0, items };
  }
}

export function initLocalShiftNotificationTapHandler(onOpenNotification) {
  if (localActionListenerBound || typeof onOpenNotification !== 'function') return;
  const plugin = getLocalNotificationsPlugin();
  if (!plugin || typeof plugin.addListener !== 'function') return;

  try {
    plugin.addListener('localNotificationReceived', (notification) => {
      const extra = notification?.extra || {};
      const dateKey = String(extra.dateKey || extra.date || '').trim();
      const nik = String(extra.nik || '').trim();
      const code = String(extra.code || '').trim();
      const leadHours = Number(extra.leadHours || 0) || 12;
      if (nik && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) && code) {
        markH1ReminderFired(nik, dateKey, code, leadHours);
      }
    });

    plugin.addListener('localNotificationActionPerformed', (event) => {
      const extra = event?.notification?.extra || {};
      const dateKey = String(extra.dateKey || extra.date || '').trim();
      const nik = String(extra.nik || '').trim();
      const code = String(extra.code || '').trim();
      const leadHours = Number(extra.leadHours || 0) || 12;
      if (nik && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) && code) {
        markH1ReminderFired(nik, dateKey, code, leadHours);
      }
      let dates = [];
      if (Array.isArray(extra.dates)) {
        dates = extra.dates;
      } else if (typeof extra.dates === 'string' && extra.dates.trim()) {
        try {
          const parsed = JSON.parse(extra.dates);
          if (Array.isArray(parsed)) dates = parsed;
        } catch {
          dates = extra.dates.split(',').map((s) => s.trim()).filter(Boolean);
        }
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || dates.length > 0) {
        onOpenNotification({
          dateKey,
          date: dateKey,
          dates,
          period: String(extra.period || (dateKey ? dateKey.slice(0, 7) : '')).trim(),
          count: Math.max(1, Number(extra.count || dates.length || 1) || 1),
          dedupKey: String(extra.dedupKey || extra.notificationId || '').trim(),
          notificationId: String(extra.notificationId || extra.dedupKey || '').trim(),
          nik,
        });
      }
    });
    localActionListenerBound = true;
  } catch (err) {
    console.warn('[myShift Reminder] Gagal mendaftarkan aksi ketuk notifikasi:', err);
  }
}
