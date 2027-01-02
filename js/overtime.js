/**
 * Rekap Lembur: jam lembur dari jadwal dan estimasi uangnya. Tanpa DOM, supaya bisa dites sendiri.
 * UP dan TT hanya diisi pengguna; yang ditulis di sini cuma tarif tetap dari PKB.
 */

import {
  SHIFT_GROUPS,
  getActiveAssignmentForMonth,
  getDaysInMonth,
  getGroupRotationShiftCode,
  getJointLeaveStatus,
  getMonthScheduleMap,
  isHolidayDateKey,
  isMonthPublished,
  makeDateKey,
  makeMonthKey,
  parseDateKey,
  parseShiftCell,
} from './data.js';

export const WORKDAY_OVERTIME_LIMIT = 72;
const WEEKLY_HOURS_LIMIT = 40;
const REGULAR_SHIFT_HOURS = 8;
const PRESET_RATE_MIN_GRADE = 12;
const FLAT_RATE_MIN_GRADE = 13;
// Tarif per jam PKB 2026-2028, berlaku 1 Januari 2027. JG 17-19 hanya punya tarif "mengganti".
// Tanpa `rate` berarti dihitung dari UP dan TT.
export const OVERTIME_GRADE_GROUPS = [
  { from: 8, to: 11 },
  { from: 12, to: 12, rate: 30000 },
  { from: 13, to: 14, rate: 35000 },
  { from: 15, to: 16, rate: 40000 },
  { from: 17, to: 19, rate: 45000 },
];
const HOUR_MS = 3600000;
// Kompensasi masuk shift di cuti bersama, per shift. Dianggap tambahan di luar tarif lembur (asumsi pemilik).
export const JOINT_LEAVE_BONUS = 25000;

// Jam dihitung dari pukul 00:00 tanggal shift, jadi lewat 24 berarti sudah tanggal berikutnya.
// `extra`: jam lembur pada hari kerja biasa.
const SHIFT_HOURS = {
  P: { start: 7, end: 15 },
  S: { start: 15, end: 23 },
  M: { start: 23, end: 31 },
  I: { start: 7, end: 19, extra: [15, 19] },
  II: { start: 19, end: 31, extra: [19, 23] },
};

/** Tarif per jamnya dari tabel PKB, bukan dari UP dan TT. */
export const hasPresetRate = (grade) => Number(grade) >= PRESET_RATE_MIN_GRADE;

/** Jam mati: jam x tarif. JG 12 memakai tarif tabel juga, tetapi jam hidup (progresif) seperti JG 8-11. */
export const isFlatRateGrade = (grade) => Number(grade) >= FLAT_RATE_MIN_GRADE;

const findGradeGroup = (grade) => OVERTIME_GRADE_GROUPS.find(({ from, to }) => grade >= from && grade <= to);

/** Golongan disimpan sebagai JG terendahnya. Data lama menyimpan JG satuan, misalnya 10. */
export const getGradeGroupKey = (grade) => findGradeGroup(grade)?.from || '';

export const getPresetRate = (grade) => findGradeGroup(grade)?.rate || '';

/** Tunjangan Tetap bawaan: Tunjangan Jabatan dan Kemahalan, masing-masing 0,5 x Upah Pokok. */
export const getPresetAllowance = (base) => Number(base) || '';

/** `rate` dan `allowance` hanya terisi bila pengguna mengubah angka bawaannya. */
export function getHourlyWage(wage) {
  if (!wage?.grade) return 0;
  return hasPresetRate(wage.grade) ? Number(wage.rate || getPresetRate(wage.grade)) || 0 : ((Number(wage.base) || 0) + (Number(wage.allowance || getPresetAllowance(wage.base)) || 0)) / 173;
}

// Pengali JG 8-12 (PP 35/2021, 5 hari kerja) untuk Jam I-IV, sama dengan "Uraian Jam Lembur" di slip
export const OVERTIME_MULTIPLIERS = [1.5, 2, 3, 4];

/** Golongan jam ke-n: 0 = Jam I sampai 3 = Jam IV. */
function getHourTier(isRestDay, nth) {
  if (!isRestDay) return nth === 1 ? 0 : 1;
  if (nth <= 8) return 1;
  return nth === 9 ? 2 : 3;
}

/** Lembur 4 jam hanya ada di P dan M. S tidak punya, jadi selalu 8 jam. */
function getShiftHours(detail) {
  if (detail.overtimeType === '4J') {
    if (detail.category === 'P') return SHIFT_HOURS.I;
    if (detail.category === 'M') return SHIFT_HOURS.II;
  }
  return SHIFT_HOURS[detail.category] || null;
}

/** Masuk padahal jadwal aslinya OFF. Selalu lembur, karena OFF tidak bisa ditukar. */
function isWorkingOnOff(detail) {
  return detail.isOffByRotation || parseShiftCell(detail.rawValue, { baselineRaw: detail.baselineRaw }).isGold;
}

function getHolidayType(dateKey, hubData) {
  if (isHolidayDateKey(dateKey, hubData)) return 'holiday';
  return getJointLeaveStatus(dateKey, hubData) === 'official' ? 'jointLeave' : '';
}

function addDays(dateKey, delta) {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, monthIndex, day + delta)).toISOString().slice(0, 10);
}

/** Potongan lembur dari satu kali masuk. Satu jam hanya dihitung sekali; pengalinya mulai lagi tiap ganti tanggal. */
function getShiftParts(detail, isOff, hubData) {
  const hours = getShiftHours(detail);
  if (!hours) return [];
  const parts = [];
  const counts = {};
  const addHour = (dateKey, start, isRest) => {
    const kind = isRest ? 'rest' : 'work';
    const countKey = `${dateKey} ${kind}`;
    counts[countKey] = (counts[countKey] || 0) + 1;
    let part = parts[parts.length - 1];
    if (!part || part.dateKey !== dateKey || part.kind !== kind || part.end !== start) {
      part = { dateKey, shiftDateKey: detail.dateKey, code: detail.code, category: detail.category, isGold: detail.isGold, holidayType: getHolidayType(dateKey, hubData), kind, isOff, start, end: start, hours: 0, weight: 0, tiers: [0, 0, 0, 0] };
      parts.push(part);
    }
    part.end += 1;
    part.hours += 1;
    const tier = getHourTier(isRest, counts[countKey]);
    part.tiers[tier] += 1;
    part.weight += OVERTIME_MULTIPLIERS[tier];
  };
  const nextDateKey = addDays(detail.dateKey, 1);
  const holidays = [detail.dateKey, nextDateKey].map((key) => Boolean(getHolidayType(key, hubData)));
  for (let hour = hours.start; hour < hours.end; hour += 1) {
    const isNextDay = hour >= 24;
    // Masuk saat OFF dihitung utuh di tanggal masuknya
    if (isOff) addHour(detail.dateKey, hour, true);
    else if (holidays[isNextDay ? 1 : 0]) addHour(isNextDay ? nextDateKey : detail.dateKey, isNextDay ? hour - 24 : hour, true);
    else if (hours.extra && hour >= hours.extra[0] && hour < hours.extra[1]) addHour(detail.dateKey, hour, false);
  }
  return parts;
}

/**
 * Kelebihan jam kerja shift (KJK): semua jam kerja sebulan di atas 40 jam/minggu, termasuk jam lembur.
 * Jam shift memakai pola asli grupnya: tanggal merah ikut dan cuti tidak mengurangi.
 * PKB menulis "berdasarkan jadwal kerja Shift"; lembur diikutkan mengikuti praktik sebelumnya (keputusan pemilik), dicek ke slip 2027.
 * Jumlah minggu = hari : 7 (asumsi, tidak tertulis di PKB).
 */
function getExcessShiftHours(group, year, monthIndex, extraHours) {
  if (!SHIFT_GROUPS.includes(group)) return null;
  const round = (value) => Math.round(value * 10) / 10;
  const monthDays = getDaysInMonth(year, monthIndex);
  let workDays = 0;
  for (let day = 1; day <= monthDays; day += 1) if (getGroupRotationShiftCode(group, year, monthIndex, day) !== 'OFF') workDays += 1;
  const scheduledHours = workDays * REGULAR_SHIFT_HOURS;
  const limitHours = round((monthDays / 7) * WEEKLY_HOURS_LIMIT);
  const hours = round(Math.max(0, scheduledHours + extraHours - limitHours));
  const firstHour = Math.min(1, hours);
  const tiers = [firstHour, round(hours - firstHour)];
  return { monthDays, workDays, scheduledHours, extraHours, limitHours, hours, tiers, weight: round(tiers[0] * OVERTIME_MULTIPLIERS[0] + tiers[1] * OVERTIME_MULTIPLIERS[1]) };
}

/**
 * Lembur satu bulan, satu baris per tanggal masuk seperti di slip. Jam sesudah tengah malam di tanggal 1
 * milik bulan baru, jadi ditaruh di tanggal 1.
 */
export function getMonthOvertime(person, year, monthIndex, hubData) {
  const result = { published: false, entries: [], days: 0, hours: 0, workdayHours: 0, pendingJointLeaves: [], missesPreviousNight: false, excess: null };
  if (!person || !isMonthPublished(year, monthIndex, hubData)) return result;
  result.published = true;
  const monthKey = makeMonthKey(year, monthIndex);
  const entries = new Map();
  const getEntry = (dateKey) => {
    if (!entries.has(dateKey)) {
      entries.set(dateKey, { dateKey, parts: [], hours: 0, weight: 0, bonus: 0, isOff: false, isUnknown: false, isHoliday: Boolean(getHolidayType(dateKey, hubData)), endsAt: 0 });
    }
    return entries.get(dateKey);
  };

  const firstDateKey = makeDateKey(year, monthIndex, 1);
  const previous = parseDateKey(addDays(firstDateKey, -1));
  const dates = Array.from({ length: getDaysInMonth(year, monthIndex) }, (_, i) => ({ year, monthIndex, day: i + 1 }));
  if (isMonthPublished(previous.year, previous.monthIndex, hubData)) dates.unshift(previous);
  else result.missesPreviousNight = Boolean(getHolidayType(firstDateKey, hubData));

  let extraHours = 0; // jam lembur di luar 8 jam shift, untuk KJK
  for (const date of dates) {
    const detail = getMonthScheduleMap(person, date.year, date.monthIndex, hubData)[date.day];
    if (!detail?.published) continue;
    const isInMonth = detail.dateKey.startsWith(monthKey);
    if (detail.code === 'OM') {
      if (isInMonth) Object.assign(getEntry(detail.dateKey), { isOff: true, isUnknown: true, code: 'OM', category: detail.category });
      continue;
    }
    const shiftHours = getShiftHours(detail);
    if (!shiftHours) continue;
    // Shift malam juga mengenai tanggal berikutnya (00:00-07:00)
    for (const dateKey of shiftHours.end > 24 ? [detail.dateKey, addDays(detail.dateKey, 1)] : [detail.dateKey]) {
      if (dateKey.startsWith(monthKey) && !result.pendingJointLeaves.includes(dateKey) && getJointLeaveStatus(dateKey, hubData) === 'pending') result.pendingJointLeaves.push(dateKey);
    }
    const isOff = isWorkingOnOff(detail);
    if (isInMonth && isOff) getEntry(detail.dateKey).isOff = true;
    if (isInMonth) extraHours += shiftHours.end - shiftHours.start - (isOff ? 0 : REGULAR_SHIFT_HOURS);
    for (const part of getShiftParts(detail, isOff, hubData)) {
      if (!part.dateKey.startsWith(monthKey)) continue;
      const entry = getEntry(isInMonth ? detail.dateKey : part.dateKey);
      entry.parts.push(part);
      entry.hours += part.hours;
      entry.weight += part.weight;
      if (part.dateKey === detail.dateKey && part.holidayType === 'jointLeave') entry.bonus = JOINT_LEAVE_BONUS;
      entry.endsAt = Math.max(entry.endsAt, Date.parse(`${part.dateKey}T00:00:00+07:00`) + part.end * HOUR_MS);
      Object.assign(entry, { code: part.code, category: part.category, isGold: part.isGold });
      if (part.kind === 'work') result.workdayHours += part.hours;
    }
  }

  result.entries = [...entries.values()].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  result.hours = result.entries.reduce((sum, entry) => sum + entry.hours, 0);
  result.days = result.entries.filter((entry) => entry.hours > 0).length;
  result.excess = getExcessShiftHours(getActiveAssignmentForMonth(person, year, monthIndex, hubData)?.group, year, monthIndex, extraHours);
  return result;
}

/** Estimasi satu baris dalam rupiah, sebelum pajak. Dibulatkan per baris supaya jumlahnya pas dengan totalnya. */
export function getOvertimePay(entry, wage) {
  const hourly = getHourlyWage(wage);
  if (!hourly) return 0;
  return Math.round((isFlatRateGrade(wage.grade) ? entry.hours : entry.weight) * hourly) + (entry.bonus || 0);
}
