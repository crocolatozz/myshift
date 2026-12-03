/**
 * myShift — Schedule Shift Urea 1B
 * WIB Date Engine, Role Catalog (termasuk MAGANG), GAS Hub Normalizer & Baseline Snapshot (v0.2.0)
 */

export const APP_VERSION = 'v0.2.0';
export const GAS_ENDPOINT_URL =
  'https://script.google.com/macros/s/AKfycbxOybgIwSwBz40npJBGMeWf3Ykv1LRjkWgTg85h52OXj_xYW5kp3L-FeiEDvmqgA3F9XQ/exec';

export const MIN_YEAR = 2027;
export const MIN_MONTH = 0; // Januari 2027 (0-indexed)
export const MAX_PICKER_YEAR = 2030;
export const SHIFT_GROUPS = ['A', 'B', 'C', 'D'];

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const MONTH_UPPER_SHORT_ID = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MEI',
  'JUN',
  'JUL',
  'AGU',
  'SEP',
  'OKT',
  'NOV',
  'DES',
];

export const MONTH_UPPER_FULL_ID = [
  'JANUARI',
  'FEBRUARI',
  'MARET',
  'APRIL',
  'MEI',
  'JUNI',
  'JULI',
  'AGUSTUS',
  'SEPTEMBER',
  'OKTOBER',
  'NOVEMBER',
  'DESEMBER',
];

export const WEEKDAYS_SHORT_ID = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

export const SHIFT_META = {
  P: { label: 'Pagi', hours: '07:00 – 15:00' },
  I: { label: 'Lembur Pagi', hours: '07:00 – 19:00' },
  S: { label: 'Sore', hours: '15:00 – 23:00' },
  M: { label: 'Malam', hours: '23:00 – 07:00' },
  II: { label: 'Lembur Malam', hours: '19:00 – 07:00' },
  OFF: { label: 'Libur', hours: 'Tidak bertugas' },
  CUTI: { label: 'Cuti', hours: 'Izin cuti resmi' },
  SAKIT: { label: 'Sakit', hours: 'Izin sakit' },
  TRAINING: { label: 'Training', hours: '08:00 – 16:00' },
};

export const ROLE_FULL_NAME = {
  SPV: 'Supervisor Shift',
  'ASS. SPV': 'Assistant Supervisor',
  'DCS 1': 'DCS 1',
  'DCS 2': 'DCS 2',
  'MGG DCS': 'Magang',
  KORLAP: 'Koordinator Lapangan',
  'LAP 1': 'Lapangan 1',
  'LAP 2': 'Lapangan 2',
  'LAP 3': 'Lapangan 3',
  'MGG LAP': 'Magang',
  MAGANG: 'Magang',
};

export function normalizeRoleCode(code) {
  return String(code ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
}

export function resolveRoleLabel(roleCode, rawRoleLabel = '') {
  const normCode = normalizeRoleCode(roleCode);
  const rawLabel = String(rawRoleLabel ?? '').trim();
  if (normCode === 'MAGANG' || normCode.startsWith('MGG') || rawLabel.toUpperCase() === 'MAGANG') {
    return 'Magang';
  }
  if (rawLabel) return rawLabel;
  return ROLE_FULL_NAME[normCode] || normCode || 'Posisi belum tersedia';
}

/* ==========================================================================
   WIB (Asia/Jakarta, UTC+7) Date & Time Parsers
   ========================================================================== */

export function pad2(num) {
  return String(num).padStart(2, '0');
}

export function makeDateKey(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function makeMonthKey(year, monthIndex) {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export function formatDateDDMMYYYY(dateKey) {
  if (!dateKey) return '-';
  const [y, m, d] = dateKey.split('-');
  return `${d}/${m}/${y}`;
}

export function formatDateShortUpper(dateKey) {
  if (!dateKey) return '-';
  const [y, m, d] = dateKey.split('-');
  const monthIdx = Number(m) - 1;
  const monLabel = MONTH_UPPER_SHORT_ID[monthIdx] || m;
  return `${d} ${monLabel} ${y}`;
}

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return { year: y, monthIndex: m - 1, day: d };
}

export function getDayOfWeekIndex(year, monthIndex, day) {
  return new Date(Date.UTC(year, monthIndex, day, 12, 0, 0)).getUTCDay();
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function extractWibPartsFromDate(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return null;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = {};
  for (const part of fmt.formatToParts(dateObj)) {
    if (part.type !== 'literal') parts[part.type] = part.value;
  }
  const hour = parts.hour === '24' ? '00' : parts.hour;
  return {
    year: Number(parts.year),
    monthIndex: Number(parts.month) - 1,
    day: Number(parts.day),
    monthKey: `${parts.year}-${parts.month}`,
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    formattedDate: `${parts.day}/${parts.month}/${parts.year}`,
    formattedTimestamp: `${parts.day}/${parts.month}/${parts.year} ${hour}:${parts.minute}`,
  };
}

export function normalizePeriodKey(input) {
  if (!input) return null;
  const str = String(input).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    if (year >= MIN_YEAR && month >= 1 && month <= 12) {
      return `${isoMatch[1]}-${isoMatch[2]}`;
    }
    return null;
  }

  const parsed = new Date(str);
  const wib = extractWibPartsFromDate(parsed);
  if (!wib || wib.year < MIN_YEAR) return null;
  return wib.monthKey;
}

export function normalizeDateKeyWib(input) {
  if (!input) return null;
  const str = String(input).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    if (year < MIN_YEAR) return null;
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }
  const dmyMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmyMatch) {
    const year = Number(dmyMatch[3]);
    if (year < MIN_YEAR) return null;
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }
  const parsed = new Date(str);
  const wib = extractWibPartsFromDate(parsed);
  if (!wib || wib.year < MIN_YEAR) return null;
  return wib.dateKey;
}

export function formatTimestampNoWib(input) {
  if (!input) return '-';
  const str = String(input)
    .trim()
    .replace(/\s+WIB$/i, '')
    .replace(/^Diubah\s+/i, '');
  const dmyTime = str.match(/^(\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2})/);
  if (dmyTime) return dmyTime[1];
  const parsed = new Date(str);
  const wib = extractWibPartsFromDate(parsed);
  if (wib) return wib.formattedTimestamp;
  return str || '-';
}

export function getRealCurrentContext() {
  const wib = getRealWibNow();
  const [rawY, rawM] = wib.dateKey.split('-').map(Number);
  const realYear = Math.max(MIN_YEAR, rawY);
  const realMonthIndex = rawY < MIN_YEAR ? MIN_MONTH : rawM - 1;
  return {
    realYear,
    realMonthIndex,
    currentRealYearMonth: makeMonthKey(realYear, realMonthIndex),
  };
}

export function formatMonthPickerLabel(year, monthIndex) {
  const { realYear } = getRealCurrentContext();
  if (year === realYear) {
    return MONTH_UPPER_FULL_ID[monthIndex] || MONTH_UPPER_SHORT_ID[monthIndex];
  }
  return `${MONTH_UPPER_SHORT_ID[monthIndex]} ${year}`;
}

export function getRealWibNow() {
  return (
    extractWibPartsFromDate(new Date()) || {
      dateKey: '2027-01-01',
      formattedDate: '01/01/2027',
      formattedTimestamp: '01/01/2027 00:00',
    }
  );
}

/* ==========================================================================
   Baseline Fallback Snapshot (Data Nyata Januari 2027 dari GAS Hub)
   Digunakan saat cold-start sebelum fetch pertama selesai atau saat offline.
   ========================================================================== */

const BASE_GROUP_DAYS_JAN_2027 = {
  A: ['M','M','M','OFF','P','P','S','S','OFF','OFF','M','M','OFF','P','P','S','S','S','OFF','M','M','OFF','P','P','P','S','S','OFF','M','M','M'],
  B: ['OFF','I','I','P','I','I','OFF','II','M','M','OFF','I','P','I','I','OFF','OFF','II','M','OFF','I','P','I','I','I','OFF','II','M','OFF','I','I'],
  C: ['II','OFF','OFF','M','II','OFF','I','I','S','S','II','OFF','M','II','OFF','I','I','I','S','II','OFF','M','II','II','OFF','I','I','S','II','OFF','OFF'],
  D: ['P','S','S','S','OFF','M','M','OFF','P','P','P','S','S','OFF','M','M','M','OFF','P','P','S','S','OFF','OFF','M','M','OFF','P','P','S','S'],
};

const BASE_ROLES_JAN_2027 = [
  { group: 'A', roleCode: 'LAP 2', roleLabel: 'Lapangan 2', nik: '2170071', name: 'Achmad Ubaidillah' },
  { group: 'A', roleCode: 'LAP 3', roleLabel: 'Lapangan 3', nik: '2250019', name: 'Alit Ardhy Wijaya' },
  { group: 'A', roleCode: 'DCS 1', roleLabel: 'DCS 1', nik: '2180233', name: 'Frandika Oktavia N' },
  { group: 'A', roleCode: 'LAP 1', roleLabel: 'Lapangan 1', nik: '2170073', name: 'M. Naufal Ilham Trijaya' },
  { group: 'A', roleCode: 'DCS 2', roleLabel: 'DCS 2', nik: '2170080', name: 'M.Rizal Dwi S.' },
  { group: 'A', roleCode: 'SPV', roleLabel: 'Supervisor Shift', nik: '2074847', name: 'Samsul Arfi' },
  { group: 'A', roleCode: 'ASS. SPV', roleLabel: 'Assistant Supervisor', nik: '2170079', name: 'Yusriel Isza Abdillah Achmad' },
  { group: 'B', roleCode: 'KORLAP', roleLabel: 'Koordinator Lapangan', nik: '2170076', name: 'Ahmad Oky Adiyaksa' },
  { group: 'B', roleCode: 'SPV', roleLabel: 'Supervisor Shift', nik: '2074854', name: 'Erwin Indra Himawan' },
  { group: 'B', roleCode: 'ASS. SPV', roleLabel: 'Assistant Supervisor', nik: '2146072', name: 'Humada Alfian Ardiansyah' },
  { group: 'B', roleCode: 'LAP 1', roleLabel: 'Lapangan 1', nik: '2180241', name: 'Moch. Faisal Tsani' },
  { group: 'B', roleCode: 'DCS 1', roleLabel: 'DCS 1', nik: '2170085', name: 'Muhammad Ardhi Wildan' },
  { group: 'B', roleCode: 'LAP 2', roleLabel: 'Lapangan 2', nik: '2180306', name: 'Nanang Dwi Kurniawan' },
  { group: 'B', roleCode: 'LAP 3', roleLabel: 'Lapangan 3', nik: '2250035', name: 'Zahid Muhammad Bilal' },
  { group: 'C', roleCode: 'KORLAP', roleLabel: 'Koordinator Lapangan', nik: '2170074', name: 'Aris Zulfikri' },
  { group: 'C', roleCode: 'DCS 1', roleLabel: 'DCS 1', nik: '2180174', name: 'Doddy Bagus Bimantoro' },
  { group: 'C', roleCode: 'ASS. SPV', roleLabel: 'Assistant Supervisor', nik: '2125478', name: 'Dwi Ari Kurniawan' },
  { group: 'C', roleCode: 'LAP 2', roleLabel: 'Lapangan 2', nik: '2180198', name: 'Fahmy Aziz' },
  { group: 'C', roleCode: 'SPV', roleLabel: 'Supervisor Shift', nik: '2085011', name: "Jainul Ma'arif" },
  { group: 'C', roleCode: 'LAP 1', roleLabel: 'Lapangan 1', nik: '2170057', name: 'M. Aulia Fikri' },
  { group: 'C', roleCode: 'DCS 2', roleLabel: 'DCS 2', nik: '2170062', name: 'Nauval Isyraghi' },
  { group: 'C', roleCode: 'LAP 3', roleLabel: 'Lapangan 3', nik: '2250032', name: 'Wahyu Amar Hafid' },
  { group: 'D', roleCode: 'DCS 1', roleLabel: 'DCS 1', nik: '2170075', name: 'Andi Ahmad Fadli' },
  { group: 'D', roleCode: 'SPV', roleLabel: 'Supervisor Shift', nik: '2125486', name: 'Edwin Arif Kristanto' },
  { group: 'D', roleCode: 'LAP 1', roleLabel: 'Lapangan 1', nik: '2180208', name: 'Khoirul Anam' },
  { group: 'D', roleCode: 'DCS 2', roleLabel: 'DCS 2', nik: '2170038', name: 'M. Iqbal Harriz Purnomo' },
  { group: 'D', roleCode: 'LAP 3', roleLabel: 'Lapangan 3', nik: '2250026', name: 'M. Taufik Ramadhan' },
  { group: 'D', roleCode: 'LAP 2', roleLabel: 'Lapangan 2', nik: '2180204', name: 'Moh. Agung Dwy Prasetiyo' },
  { group: 'D', roleCode: 'ASS. SPV', roleLabel: 'Assistant Supervisor', nik: '2156347', name: 'Oksi Guntur Wicara' },
  { group: 'D', roleCode: 'KORLAP', roleLabel: 'Koordinator Lapangan', nik: '2170054', name: 'Ryan Ramadhan Jaka Pratama' },
];

export const DEFAULT_RAW_HUB_PAYLOAD = {
  ok: true,
  app: 'myShift',
  lastSync: '2026-03-12T14:06:00.000Z',
  roles: BASE_ROLES_JAN_2027.map((r) => ({ period: '2027-01', ...r })),
  schedules: BASE_ROLES_JAN_2027.map((r) => ({
    period: '2027-01',
    ...r,
    days: BASE_GROUP_DAYS_JAN_2027[r.group],
  })),
  logs: [],
};

/* ==========================================================================
   GAS Hub Normalizer & Strict TKO Shift Filtering
   ========================================================================== */

export function isEligibleTkoRoleEntry(entry) {
  if (!entry) return false;
  const nik = String(entry.nik ?? '').trim();
  if (!/^\d+$/.test(nik)) return false; // kecualikan TKNO berawalan huruf K
  const group = String(entry.group ?? entry.grup ?? '')
    .trim()
    .toUpperCase();
  if (!SHIFT_GROUPS.includes(group)) return false;
  const roleCode = normalizeRoleCode(entry.roleCode || entry.jabatan);
  if (roleCode === 'AVP' || roleCode === 'JAVP') return false;
  return true;
}

export function normalizeHubData(rawPayload) {
  const source =
    rawPayload && Array.isArray(rawPayload.roles) && Array.isArray(rawPayload.schedules)
      ? rawPayload
      : DEFAULT_RAW_HUB_PAYLOAD;

  const roles = [];
  for (const r of source.roles || []) {
    if (!isEligibleTkoRoleEntry(r)) continue;
    const period = normalizePeriodKey(r.period);
    if (!period) continue;
    const group = String(r.group ?? r.grup).trim().toUpperCase();
    const roleCode = normalizeRoleCode(r.roleCode || r.jabatan);
    const roleLabel = resolveRoleLabel(roleCode, r.roleLabel);
    const nik = String(r.nik).trim();
    const name = String(r.name ?? r.nama ?? '').trim() || `NIK ${nik}`;
    roles.push({ period, group, roleCode, roleLabel, nik, name });
  }

  const schedules = [];
  for (const s of source.schedules || []) {
    if (!isEligibleTkoRoleEntry(s)) continue;
    const period = normalizePeriodKey(s.period);
    if (!period) continue;
    const group = String(s.group ?? s.grup).trim().toUpperCase();
    const roleCode = normalizeRoleCode(s.roleCode || s.jabatan);
    const roleLabel = resolveRoleLabel(roleCode, s.roleLabel);
    const nik = String(s.nik).trim();
    const name = String(s.name ?? s.nama ?? '').trim() || `NIK ${nik}`;
    const days = Array.isArray(s.days)
      ? s.days.map((d) => String(d ?? '').trim().toUpperCase())
      : [];
    schedules.push({ period, group, roleCode, roleLabel, nik, name, days });
  }

  const logs = [];
  for (const l of source.logs || []) {
    if (!l) continue;
    const dateKey = normalizeDateKeyWib(l.dateKey || l.date || l.tanggal);
    const period = normalizePeriodKey(l.period) || (dateKey ? dateKey.slice(0, 7) : null);
    if (!period || !dateKey) continue;
    const group = String(l.group ?? l.grup ?? '').trim().toUpperCase();
    const roleCode = normalizeRoleCode(l.roleCode || l.jabatan);
    const nik = String(l.nik ?? '').trim();
    const oldCode = String(l.oldCode ?? l.oldValue ?? l.from ?? l.before ?? '').trim().toUpperCase();
    const newCode = String(l.newCode ?? l.newValue ?? l.to ?? l.after ?? '').trim().toUpperCase();
    if (!oldCode && !newCode) continue;
    const editedAt = formatTimestampNoWib(l.editedAt || l.timestamp || l.updatedAt || l.createdAt);
    const note = String(l.note ?? l.reason ?? l.keterangan ?? '').trim();
    logs.push({
      period,
      dateKey,
      group: SHIFT_GROUPS.includes(group) ? group : '',
      roleCode,
      nik,
      oldCode: oldCode || '-',
      newCode: newCode || '-',
      editedAt,
      note,
    });
  }

  // Bangun daftar personil unik dari roles (prioritas periode terbaru, fallback schedules)
  const personMap = new Map();
  const sortedRoles = [...roles].sort((a, b) => a.period.localeCompare(b.period));
  for (const r of sortedRoles) {
    personMap.set(r.nik, {
      nik: r.nik,
      nama: r.name,
      grup: r.group,
      roleCode: r.roleCode,
      roleLabel: r.roleLabel,
    });
  }
  for (const s of schedules) {
    if (!personMap.has(s.nik)) {
      personMap.set(s.nik, {
        nik: s.nik,
        nama: s.name,
        grup: s.group,
        roleCode: s.roleCode,
        roleLabel: s.roleLabel,
      });
    }
  }

  const personnel = Array.from(personMap.values()).sort((a, b) =>
    a.nama.localeCompare(b.nama, 'id')
  );

  // Indeks jadwal grup per periode untuk Shift Tahunan
  const groupScheduleByPeriod = new Map();
  for (const s of schedules) {
    const key = `${s.period}|${s.group}`;
    if (!groupScheduleByPeriod.has(key) && s.days.length > 0) {
      groupScheduleByPeriod.set(key, s.days);
    }
  }

  const lastSyncFormatted = source.lastSync ? formatTimestampNoWib(source.lastSync) : '-';

  return {
    lastSync: source.lastSync || null,
    lastSyncFormatted,
    roles,
    schedules,
    logs,
    personnel,
    publishedPeriods: new Set(schedules.map((s) => s.period)),
    groupScheduleByPeriod,
  };
}

/* ==========================================================================
   28-Day Continuous Rotation (Acuan Minggu 27/12/2026) & Holiday Calendar
   ========================================================================== */

// Pola 28 hari kontinu pabrik Urea 1B (diturunkan dari rotasi nyata Grup A/D Jan 2027)
const CYCLE_28_DAYS = [
  'M', 'M', 'M', 'OFF', 'P', 'P', 'S', 'S',
  'OFF', 'OFF', 'M', 'M', 'OFF', 'P', 'P', 'S',
  'S', 'S', 'OFF', 'M', 'M', 'OFF', 'P', 'P',
  'P', 'S', 'S', 'OFF',
];

const GROUP_OFFSETS = {
  A: 23,
  B: 2,
  C: 9,
  D: 16,
};

const ROTATION_ANCHOR_UTC = Date.UTC(2026, 11, 27);

export function getGroupRotationShiftCode(grup, year, monthIndex, day) {
  const targetUtc = Date.UTC(year, monthIndex, day);
  const diffDays = Math.floor((targetUtc - ROTATION_ANCHOR_UTC) / 86400000);
  const groupOffset = GROUP_OFFSETS[grup] ?? 0;
  const idx = (((diffDays + groupOffset) % 28) + 28) % 28;
  return CYCLE_28_DAYS[idx];
}

export function getYearlyDayShiftCode(grup, year, monthIndex, day, hubData = null) {
  if (hubData?.groupScheduleByPeriod) {
    const key = `${makeMonthKey(year, monthIndex)}|${grup}`;
    const days = hubData.groupScheduleByPeriod.get(key);
    if (days && days[day - 1]) {
      return days[day - 1];
    }
  }
  return getGroupRotationShiftCode(grup, year, monthIndex, day);
}

const NATIONAL_HOLIDAYS_BY_YEAR = {
  2027: [
    { dateKey: '2027-01-01', name: 'Tahun Baru 2027 Masehi' },
    { dateKey: '2027-01-05', name: 'Isra Mikraj Nabi Muhammad SAW' },
    { dateKey: '2027-02-06', name: 'Tahun Baru Imlek 2578 Kongzili' },
    { dateKey: '2027-03-09', name: 'Hari Suci Nyepi Tahun Baru Saka 1949' },
    { dateKey: '2027-03-10', name: 'Hari Raya Idulfitri 1448 Hijriah (Hari 1)' },
    { dateKey: '2027-03-11', name: 'Hari Raya Idulfitri 1448 Hijriah (Hari 2)' },
    { dateKey: '2027-03-26', name: 'Wafat Yesus Kristus' },
    { dateKey: '2027-05-01', name: 'Hari Buruh Internasional' },
    { dateKey: '2027-05-06', name: 'Kenaikan Yesus Kristus' },
    { dateKey: '2027-05-17', name: 'Hari Raya Iduladha 1448 Hijriah' },
    { dateKey: '2027-05-20', name: 'Hari Raya Waisak 2571 BE' },
    { dateKey: '2027-06-01', name: 'Hari Lahir Pancasila' },
    { dateKey: '2027-06-06', name: 'Tahun Baru Islam 1449 Hijriah' },
    { dateKey: '2027-08-15', name: 'Maulid Nabi Muhammad SAW' },
    { dateKey: '2027-08-17', name: 'Hari Proklamasi Kemerdekaan RI' },
    { dateKey: '2027-12-25', name: 'Kelahiran Yesus Kristus (Natal)' },
  ],
  2028: [
    { dateKey: '2028-01-01', name: 'Tahun Baru 2028 Masehi' },
    { dateKey: '2028-01-26', name: 'Tahun Baru Imlek 2579 Kongzili' },
    { dateKey: '2028-02-27', name: 'Hari Raya Idulfitri 1449 Hijriah (Hari 1)' },
    { dateKey: '2028-02-28', name: 'Hari Raya Idulfitri 1449 Hijriah (Hari 2)' },
    { dateKey: '2028-03-27', name: 'Hari Suci Nyepi Tahun Baru Saka 1950' },
    { dateKey: '2028-04-14', name: 'Wafat Yesus Kristus' },
    { dateKey: '2028-05-01', name: 'Hari Buruh Internasional' },
    { dateKey: '2028-05-05', name: 'Hari Raya Iduladha 1449 Hijriah' },
    { dateKey: '2028-05-25', name: 'Tahun Baru Islam 1450 Hijriah' },
    { dateKey: '2028-06-01', name: 'Hari Lahir Pancasila' },
    { dateKey: '2028-08-17', name: 'Hari Proklamasi Kemerdekaan RI' },
    { dateKey: '2028-12-25', name: 'Kelahiran Yesus Kristus (Natal)' },
  ],
  2029: [
    { dateKey: '2029-01-01', name: 'Tahun Baru 2029 Masehi' },
    { dateKey: '2029-02-13', name: 'Tahun Baru Imlek 2580 Kongzili' },
    { dateKey: '2029-02-15', name: 'Hari Raya Idulfitri 1450 Hijriah (Hari 1)' },
    { dateKey: '2029-02-16', name: 'Hari Raya Idulfitri 1450 Hijriah (Hari 2)' },
    { dateKey: '2029-05-01', name: 'Hari Buruh Internasional' },
    { dateKey: '2029-06-01', name: 'Hari Lahir Pancasila' },
    { dateKey: '2029-08-17', name: 'Hari Proklamasi Kemerdekaan RI' },
    { dateKey: '2029-12-25', name: 'Kelahiran Yesus Kristus (Natal)' },
  ],
  2030: [
    { dateKey: '2030-01-01', name: 'Tahun Baru 2030 Masehi' },
    { dateKey: '2030-02-03', name: 'Tahun Baru Imlek 2581 Kongzili' },
    { dateKey: '2030-02-05', name: 'Hari Raya Idulfitri 1451 Hijriah (Hari 1)' },
    { dateKey: '2030-05-01', name: 'Hari Buruh Internasional' },
    { dateKey: '2030-06-01', name: 'Hari Lahir Pancasila' },
    { dateKey: '2030-08-17', name: 'Hari Proklamasi Kemerdekaan RI' },
    { dateKey: '2030-12-25', name: 'Kelahiran Yesus Kristus (Natal)' },
  ],
};

export function getHolidaysForYear(year) {
  return (
    NATIONAL_HOLIDAYS_BY_YEAR[year] || [
      { dateKey: `${year}-01-01`, name: `Tahun Baru ${year} Masehi` },
      { dateKey: `${year}-05-01`, name: 'Hari Buruh Internasional' },
      { dateKey: `${year}-06-01`, name: 'Hari Lahir Pancasila' },
      { dateKey: `${year}-08-17`, name: 'Hari Proklamasi Kemerdekaan RI' },
      { dateKey: `${year}-12-25`, name: 'Kelahiran Yesus Kristus (Natal)' },
    ]
  );
}

export function getHolidayMapForYear(year) {
  const map = {};
  for (const h of getHolidaysForYear(year)) {
    map[h.dateKey] = h.name;
  }
  return map;
}

export function getHolidaysForMonth(year, monthIndex) {
  const prefix = makeMonthKey(year, monthIndex);
  return getHolidaysForYear(year).filter((h) => h.dateKey.startsWith(prefix));
}

/* ==========================================================================
   Schedule, Role & Changelog Resolvers (Period + Group + RoleCode Matching)
   ========================================================================== */

export function getPersonnelByNik(nik, hubData = null) {
  const list = hubData?.personnel || normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD).personnel;
  return list.find((p) => p.nik === nik) || list[0] || null;
}

export function getActiveAssignmentForMonth(person, year, monthIndex, hubData) {
  if (!person || !hubData) return null;
  const period = makeMonthKey(year, monthIndex);
  const roleHit = hubData.roles.find((r) => r.period === period && r.nik === person.nik);
  if (roleHit) {
    return {
      period,
      group: roleHit.group,
      roleCode: roleHit.roleCode,
      roleLabel: roleHit.roleLabel,
    };
  }
  const schedHit = hubData.schedules.find((s) => s.period === period && s.nik === person.nik);
  if (schedHit) {
    return {
      period,
      group: schedHit.group,
      roleCode: schedHit.roleCode,
      roleLabel: schedHit.roleLabel,
    };
  }
  return null;
}

export function getScheduleRecordForMonth(person, year, monthIndex, hubData) {
  if (!person || !hubData) return null;
  const period = makeMonthKey(year, monthIndex);
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);

  if (assignment) {
    // Pencocokan konsisten pada kombinasi period + group + roleCode
    const exact = hubData.schedules.find(
      (s) =>
        s.period === assignment.period &&
        s.group === assignment.group &&
        s.roleCode === assignment.roleCode &&
        s.nik === person.nik
    );
    if (exact) return exact;

    const byPosition = hubData.schedules.find(
      (s) =>
        s.period === assignment.period &&
        s.group === assignment.group &&
        s.roleCode === assignment.roleCode
    );
    if (byPosition) return byPosition;
  }

  return hubData.schedules.find((s) => s.period === period && s.nik === person.nik) || null;
}

export function isMonthPublished(year, monthIndex, hubData) {
  if (year < MIN_YEAR || !hubData) return false;
  return hubData.publishedPeriods.has(makeMonthKey(year, monthIndex));
}

export function getChangelogForMonth(person, year, monthIndex, hubData) {
  if (!person || !hubData || !Array.isArray(hubData.logs)) return [];
  const period = makeMonthKey(year, monthIndex);
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);

  return hubData.logs.filter((log) => {
    if (log.period !== period) return false;
    if (log.nik && log.nik !== person.nik) return false;
    if (assignment && log.group && log.roleCode) {
      return log.group === assignment.group && log.roleCode === assignment.roleCode;
    }
    if (log.nik) return log.nik === person.nik;
    return false;
  });
}

export function getDayScheduleDetail(person, year, monthIndex, day, hubData) {
  const sched = getScheduleRecordForMonth(person, year, monthIndex, hubData);
  if (!person || !sched) {
    return { published: false, code: null, baselineCode: null, edits: [] };
  }

  const dateKey = makeDateKey(year, monthIndex, day);
  const sheetCode = sched.days[day - 1] || null;
  const monthEdits = getChangelogForMonth(person, year, monthIndex, hubData).filter(
    (entry) => entry.dateKey === dateKey
  );

  const finalCode =
    sheetCode || (monthEdits.length > 0 ? monthEdits[monthEdits.length - 1].newCode : null);
  const baselineCode = monthEdits.length > 0 ? monthEdits[0].oldCode : finalCode;

  return {
    published: Boolean(finalCode),
    dateKey,
    code: finalCode,
    baselineCode,
    edits: monthEdits,
  };
}

export function getMonthScheduleMap(person, year, monthIndex, hubData) {
  const sched = getScheduleRecordForMonth(person, year, monthIndex, hubData);
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const result = {};

  if (!sched || !person) return result;

  for (let d = 1; d <= daysInMonth; d++) {
    result[d] = getDayScheduleDetail(person, year, monthIndex, d, hubData);
  }
  return result;
}
