/**
 * myShift — Schedule Shift Urea 1B
 * WIB Date Engine, Role Catalog, 28-Day Continuous Rotation & Dummy Dataset (v0.1.1)
 * Siap disambungkan ke Google Apps Script (GAS) Web App API pada tahap berikutnya.
 */

export const APP_VERSION = 'v0.1.1 (Data Contoh)';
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
export const WEEKDAYS_FULL_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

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
  'ASS. SPV': 'Assistant Supervisor Shift',
  'DCS 1': 'Operator DCS 1',
  'DCS 2': 'Operator DCS 2',
  'MGG DCS': 'Magang DCS',
  KORLAP: 'Koordinator Lapangan',
  'LAP 1': 'Operator Lapangan 1',
  'LAP 2': 'Operator Lapangan 2',
  'LAP 3': 'Operator Lapangan 3',
  'MGG LAP': 'Magang Lapangan',
};

/**
 * Daftar mentah personil.
 * Filter ketat diterapkan: hanya personil TKO Shift dengan NIK numerik murni
 * serta mengecualikan jabatan normal day (AVP, JAVP) dan TKNO berawalan NIK "K".
 */
const RAW_ROSTER = [
  {
    nik: '2170057',
    nama: 'M. Aulia Fikri',
    grup: 'C',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'LAP 1',
      '2027-02': 'LAP 1',
      '2027-03': 'KORLAP',
    },
  },
  {
    nik: '2074847',
    nama: 'Samsul Arfi',
    grup: 'A',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'SPV',
      '2027-02': 'SPV',
      '2027-03': 'SPV',
    },
  },
  {
    nik: '2180233',
    nama: 'Frandika Oktavia N',
    grup: 'A',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'DCS 1',
      '2027-02': 'DCS 2',
      '2027-03': 'DCS 1',
    },
  },
  {
    nik: '2170080',
    nama: 'M. Rizal Dwi S.',
    grup: 'A',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'DCS 2',
      '2027-02': 'MGG DCS',
      '2027-03': 'DCS 2',
    },
  },
  {
    nik: '2170074',
    nama: 'Aris Zulfikri',
    grup: 'C',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'KORLAP',
      '2027-02': 'ASS. SPV',
      '2027-03': 'SPV',
    },
  },
  {
    nik: '2180145',
    nama: 'Hendra Wijaya',
    grup: 'B',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'LAP 2',
      '2027-02': 'LAP 2',
      '2027-03': 'LAP 3',
    },
  },
  {
    nik: '2190312',
    nama: 'Bagus Santoso',
    grup: 'D',
    status: 'TKO_SHIFT',
    monthlyRoles: {
      '2027-01': 'LAP 3',
      '2027-02': 'MGG LAP',
      '2027-03': 'LAP 1',
    },
  },
  // Contoh data non-TKO Shift yang otomatis dikecualikan oleh sistem
  {
    nik: '1980112',
    nama: 'Ir. Budi Hartono',
    grup: 'ND',
    status: 'NORMAL_DAY',
    monthlyRoles: { '2027-01': 'AVP', '2027-02': 'AVP', '2027-03': 'AVP' },
  },
  {
    nik: '2050411',
    nama: 'Siti Rahmawati',
    grup: 'ND',
    status: 'NORMAL_DAY',
    monthlyRoles: { '2027-01': 'JAVP', '2027-02': 'JAVP', '2027-03': 'JAVP' },
  },
  {
    nik: 'K240118',
    nama: 'Roni Saputra',
    grup: 'C',
    status: 'TKNO',
    monthlyRoles: { '2027-01': 'LAP 3', '2027-02': 'LAP 3', '2027-03': 'LAP 3' },
  },
];

export function isEligibleTkoShift(person) {
  if (!person || typeof person.nik !== 'string') return false;
  const isNumericNik = /^\d+$/.test(person.nik.trim());
  if (!isNumericNik) return false; // kecualikan TKNO berawalan K
  if (person.status !== 'TKO_SHIFT') return false;
  const roles = Object.values(person.monthlyRoles || {});
  if (roles.some((r) => r === 'AVP' || r === 'JAVP')) return false;
  return true;
}

export const TKO_PERSONNEL = RAW_ROSTER.filter(isEligibleTkoShift);

// Pola rotasi shift 28 hari kontinu per grup (A, B, C, D)
const CYCLE_28_DAYS = [
  'P', 'P', 'S', 'S', 'M', 'M', 'OFF', 'OFF',
  'P', 'P', 'S', 'S', 'M', 'M', 'OFF', 'OFF',
  'P', 'P', 'P', 'S', 'S', 'M', 'M', 'OFF',
  'OFF', 'P', 'S', 'OFF',
];

const GROUP_OFFSETS = {
  A: 0,
  B: 7,
  C: 14,
  D: 21,
};

/**
 * Changelog dummy terstruktur per NIK (Januari 2027 & Februari 2027).
 * Maret 2027 sengaja dikosongkan (INITIAL baseline tanpa edit).
 */
const DUMMY_CHANGELOGS_BY_NIK = {
  '2170057': [
    {
      dateKey: '2027-01-05',
      oldCode: 'P',
      newCode: 'I',
      editedAt: '03/01/2027 14:25',
      note: 'Tukar jaga & lembur pagi unit',
    },
    {
      dateKey: '2027-01-18',
      oldCode: 'S',
      newCode: 'I',
      editedAt: '12/01/2027 16:10',
      note: 'Penyesuaian kebutuhan personel pagi',
    },
    {
      dateKey: '2027-01-18',
      oldCode: 'I',
      newCode: 'CUTI',
      editedAt: '15/01/2027 09:40',
      note: 'Pengajuan cuti disetujui atasan',
    },
    {
      dateKey: '2027-01-24',
      oldCode: 'P',
      newCode: 'TRAINING',
      editedAt: '20/01/2027 11:05',
      note: 'Sertifikasi keselamatan kerja (HSE)',
    },
    {
      dateKey: '2027-02-06',
      oldCode: 'S',
      newCode: 'II',
      editedAt: '04/02/2027 19:15',
      note: 'Lembur malam startup peralatan',
    },
    {
      dateKey: '2027-02-19',
      oldCode: 'P',
      newCode: 'SAKIT',
      editedAt: '19/02/2027 06:45',
      note: 'Surat keterangan istirahat dokter',
    },
  ],
  '2074847': [
    {
      dateKey: '2027-01-09',
      oldCode: 'S',
      newCode: 'I',
      editedAt: '07/01/2027 10:15',
      note: 'Pendampingan inspeksi pagi',
    },
    {
      dateKey: '2027-01-21',
      oldCode: 'M',
      newCode: 'TRAINING',
      editedAt: '18/01/2027 13:30',
      note: 'Workshop kepemimpinan operasional',
    },
    {
      dateKey: '2027-02-11',
      oldCode: 'OFF',
      newCode: 'II',
      editedAt: '09/02/2027 20:05',
      note: 'Backup supervisi malam',
    },
  ],
  '2180233': [
    {
      dateKey: '2027-01-07',
      oldCode: 'P',
      newCode: 'I',
      editedAt: '05/01/2027 15:50',
      note: 'Lembur pagi kalibrasi panel',
    },
    {
      dateKey: '2027-01-16',
      oldCode: 'OFF',
      newCode: 'P',
      editedAt: '13/01/2027 08:20',
      note: 'Pengganti operator berhalangan',
    },
    {
      dateKey: '2027-01-16',
      oldCode: 'P',
      newCode: 'CUTI',
      editedAt: '14/01/2027 17:00',
      note: 'Penjadwalan ulang izin keluarga',
    },
    {
      dateKey: '2027-02-14',
      oldCode: 'M',
      newCode: 'II',
      editedAt: '12/02/2027 14:40',
      note: 'Lembur malam monitoring DCS',
    },
  ],
  '2170080': [
    {
      dateKey: '2027-01-11',
      oldCode: 'S',
      newCode: 'SAKIT',
      editedAt: '11/01/2027 12:10',
      note: 'Izin sakit mendadak',
    },
    {
      dateKey: '2027-01-27',
      oldCode: 'P',
      newCode: 'I',
      editedAt: '25/01/2027 16:45',
      note: 'Lembur pagi persiapan turnaround',
    },
    {
      dateKey: '2027-02-22',
      oldCode: 'S',
      newCode: 'TRAINING',
      editedAt: '18/02/2027 09:00',
      note: 'Simulasi panel kendali lanjutan',
    },
  ],
  '2170074': [
    {
      dateKey: '2027-01-04',
      oldCode: 'P',
      newCode: 'I',
      editedAt: '02/01/2027 17:30',
      note: 'Koordinasi serah terima shift pagi',
    },
    {
      dateKey: '2027-01-22',
      oldCode: 'S',
      newCode: 'CUTI',
      editedAt: '19/01/2027 10:00',
      note: 'Cuti tahunan terjadwal',
    },
    {
      dateKey: '2027-02-08',
      oldCode: 'M',
      newCode: 'II',
      editedAt: '06/02/2027 18:10',
      note: 'Lembur malam pengawasan lapangan',
    },
  ],
  '2180145': [
    {
      dateKey: '2027-01-13',
      oldCode: 'P',
      newCode: 'TRAINING',
      editedAt: '10/01/2027 13:15',
      note: 'Training tanggap darurat',
    },
    {
      dateKey: '2027-02-03',
      oldCode: 'OFF',
      newCode: 'I',
      editedAt: '01/02/2027 15:20',
      note: 'Lembur pagi pemeliharaan area',
    },
  ],
  '2190312': [
    {
      dateKey: '2027-01-19',
      oldCode: 'M',
      newCode: 'II',
      editedAt: '17/01/2027 21:05',
      note: 'Lembur malam pengecekan rutin',
    },
    {
      dateKey: '2027-02-17',
      oldCode: 'P',
      newCode: 'CUTI',
      editedAt: '14/02/2027 11:40',
      note: 'Cuti tahunan disetujui',
    },
  ],
};

// Tanggal terbit jadwal dummy (Januari, Februari, Maret 2027)
export const PUBLISHED_MONTHS = new Set(['2027-01', '2027-02', '2027-03']);

/* ==========================================================================
   WIB (Asia/Jakarta, UTC+7) Date & Time Helpers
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
  // Menggunakan UTC noon agar bebas pergeseran DST/browser timezone lokal
  return new Date(Date.UTC(year, monthIndex, day, 12, 0, 0)).getUTCDay();
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

export function getRealCurrentContext() {
  const now = new Date();
  const rawYear = now.getFullYear();
  const realYear = Math.max(MIN_YEAR, rawYear);
  const realMonthIndex = rawYear < MIN_YEAR ? MIN_MONTH : now.getMonth();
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
  const now = new Date();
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
  for (const part of fmt.formatToParts(now)) {
    if (part.type !== 'literal') parts[part.type] = part.value;
  }
  const hour = parts.hour === '24' ? '00' : parts.hour;
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    formattedDate: `${parts.day}/${parts.month}/${parts.year}`,
    formattedTimestamp: `${parts.day}/${parts.month}/${parts.year} ${hour}:${parts.minute}`,
  };
}

/**
 * Tanggal acuan rotasi 28 hari: Minggu 27/12/2026 sebagai indeks 0.
 * Menggunakan perhitungan UTC murni + modulo aman ((diff % 28) + 28) % 28
 * agar konsisten lintas tahun termasuk tahun kabisat.
 */
const ROTATION_ANCHOR_UTC = Date.UTC(2026, 11, 27);

export function getGroupRotationShiftCode(grup, year, monthIndex, day) {
  const targetUtc = Date.UTC(year, monthIndex, day);
  const diffDays = Math.floor((targetUtc - ROTATION_ANCHOR_UTC) / 86400000);
  const groupOffset = GROUP_OFFSETS[grup] ?? 0;
  const idx = (((diffDays + groupOffset) % 28) + 28) % 28;
  return CYCLE_28_DAYS[idx];
}

/* ==========================================================================
   Preview Tanggal Merah (Hari Libur Nasional) per Tahun
   ========================================================================== */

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
  return NATIONAL_HOLIDAYS_BY_YEAR[year] || [
    { dateKey: `${year}-01-01`, name: `Tahun Baru ${year} Masehi` },
    { dateKey: `${year}-05-01`, name: 'Hari Buruh Internasional' },
    { dateKey: `${year}-06-01`, name: 'Hari Lahir Pancasila' },
    { dateKey: `${year}-08-17`, name: 'Hari Proklamasi Kemerdekaan RI' },
    { dateKey: `${year}-12-25`, name: 'Kelahiran Yesus Kristus (Natal)' },
  ];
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
   Schedule & Changelog Resolvers (Dummy Mode + GAS-Ready Contract)
   ========================================================================== */

export function getPersonnelByNik(nik) {
  return TKO_PERSONNEL.find((p) => p.nik === nik) || TKO_PERSONNEL[0];
}

export function getRoleForMonth(person, year, monthIndex) {
  if (!person) return '-';
  const key = makeMonthKey(year, monthIndex);
  return person.monthlyRoles[key] || null;
}

export function isMonthPublished(year, monthIndex) {
  return PUBLISHED_MONTHS.has(makeMonthKey(year, monthIndex));
}

export function getBaselineShiftCode(person, year, monthIndex, day) {
  if (!person || !isMonthPublished(year, monthIndex)) return null;
  if (year < MIN_YEAR) return null;
  return getGroupRotationShiftCode(person.grup, year, monthIndex, day);
}

export function getChangelogForPersonnel(nik, dynamicEdits = []) {
  const person = getPersonnelByNik(nik);
  const raw = [...(DUMMY_CHANGELOGS_BY_NIK[nik] || []), ...dynamicEdits.filter((e) => e.nik === nik)];
  const prevCodeByDate = {};

  return raw.map((entry) => {
    const { year, monthIndex, day } = parseDateKey(entry.dateKey);
    const baseline = getBaselineShiftCode(person, year, monthIndex, day) || entry.oldCode;
    const expectedOld = prevCodeByDate[entry.dateKey] || baseline;
    const safeNew = entry.newCode === expectedOld ? (expectedOld === 'P' ? 'I' : 'P') : entry.newCode;
    prevCodeByDate[entry.dateKey] = safeNew;
    return {
      ...entry,
      oldCode: expectedOld,
      newCode: safeNew,
    };
  });
}

/**
 * Mengembalikan kode shift final dan daftar changelog kronologis untuk 1 tanggal spesifik.
 */
export function getDayScheduleDetail(person, year, monthIndex, day, dynamicEdits = []) {
  if (!person || !isMonthPublished(year, monthIndex)) {
    return { published: false, code: null, baselineCode: null, edits: [] };
  }
  const dateKey = makeDateKey(year, monthIndex, day);
  const baselineCode = getBaselineShiftCode(person, year, monthIndex, day);
  const edits = getChangelogForPersonnel(person.nik, dynamicEdits).filter(
    (entry) => entry.dateKey === dateKey
  );

  const finalCode = edits.length > 0 ? edits[edits.length - 1].newCode : baselineCode;

  return {
    published: true,
    dateKey,
    code: finalCode,
    baselineCode,
    edits,
  };
}

/**
 * Membangun array semua tanggal untuk bulan aktif (untuk kalkulasi statistik & grid).
 */
export function getMonthScheduleMap(person, year, monthIndex, dynamicEdits = []) {
  const published = isMonthPublished(year, monthIndex);
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const result = {};

  if (!published || !person) return result;

  for (let d = 1; d <= daysInMonth; d++) {
    const detail = getDayScheduleDetail(person, year, monthIndex, d, dynamicEdits);
    result[d] = detail;
  }
  return result;
}
