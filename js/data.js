/**
 * myShift — Schedule Shift Urea 1B
 * WIB Date Engine, Fixed 28-Day Yearly Rotation, Centralized Shift Parser,
 * GAS Hub Normalizer (NIK + Normalized Name Fallback), Change Detector & Holidays (v1.2.5)
 */

export const APP_VERSION = 'v1.2.5';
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

export const WEEKDAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const WEEKDAYS_SHORT_ID = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

export const SHIFT_META = {
  P: { label: 'Pagi', shiftName: 'Pagi', shortName: 'Pagi (P)', hours: '07:00 – 15:00' },
  I: { label: 'Lembur Pagi', shiftName: 'Lembur Pagi', shortName: 'Lembur Pagi (I)', hours: '07:00 – 19:00' },
  S: { label: 'Sore', shiftName: 'Sore', shortName: 'Sore (S)', hours: '15:00 – 23:00' },
  M: { label: 'Malam', shiftName: 'Malam', shortName: 'Malam (M)', hours: '23:00 – 07:00' },
  II: { label: 'Lembur Malam', shiftName: 'Lembur Malam', shortName: 'Lembur Malam (II)', hours: '19:00 – 07:00' },
  OFF: { label: 'Libur', shiftName: 'Libur', shortName: 'Libur', hours: 'Tidak bertugas' },
  ND: { label: 'Normal Day', shiftName: 'Normal Day', shortName: 'Normal Day (ND)', hours: '07:00 – 16:00' },
  CUTI: { label: 'Cuti', shiftName: 'Cuti', shortName: 'Cuti', hours: 'Izin cuti resmi' },
  CUBES: { label: 'Cuti Besar', shiftName: 'Cuti Besar', shortName: 'Cuti Besar', hours: 'Cuti besar resmi' },
  SAKIT: { label: 'Sakit', shiftName: 'Sakit', shortName: 'Sakit', hours: 'Izin sakit' },
  OPNAME: { label: 'Opname', shiftName: 'Opname', shortName: 'Opname', hours: 'Rawat inap / sakit' },
  IZIN: { label: 'Izin', shiftName: 'Izin', shortName: 'Izin', hours: 'Izin resmi' },
  DISPEN: { label: 'Dispensasi', shiftName: 'Dispensasi', shortName: 'Dispensasi', hours: 'Tidak bertugas' },
  DISPENSASI: { label: 'Dispensasi', shiftName: 'Dispensasi', shortName: 'Dispensasi', hours: 'Tidak bertugas' },
  SPPD: { label: 'SPPD', shiftName: 'SPPD', shortName: 'SPPD', hours: 'Tidak bertugas' },
  TRAINING: { label: 'Training', shiftName: 'Training', shortName: 'Training', hours: 'Tidak bertugas' },
  SERTIFIKASI: { label: 'Sertifikasi', shiftName: 'Sertifikasi', shortName: 'Sertifikasi', hours: 'Tidak bertugas' },
  SINERGI: { label: 'Sinergi', shiftName: 'Sinergi', shortName: 'Sinergi', hours: 'Tidak bertugas' },
  WORKSHOP: { label: 'Workshop', shiftName: 'Workshop', shortName: 'Workshop', hours: 'Tidak bertugas' },
  SPKG: { label: 'SPKG', shiftName: 'SPKG', shortName: 'SPKG', hours: 'Tidak bertugas' },
  PUK: { label: 'PUK', shiftName: 'PUK', shortName: 'PUK', hours: 'Tidak bertugas' },
  PATIGENI: { label: 'Patigeni', shiftName: 'Patigeni', shortName: 'Patigeni', hours: 'Tidak bertugas' },
};

export const CANONICAL_ROLE_KEYS = [
  'SPV',
  'AST. SPV',
  'DCS 1',
  'DCS 2',
  'KORLAP',
  'OP LAP1',
  'OP LAP2',
  'OP LAP3',
];

const CANONICAL_ROLE_LABELS = {
  SPV: 'Supervisor',
  'AST. SPV': 'Ast. Supervisor',
  'DCS 1': 'Op. DCS 1',
  'DCS 2': 'Op. DCS 2',
  KORLAP: 'KORLAP',
  'OP LAP1': 'Op. Lap. 1',
  'OP LAP2': 'Op. Lap. 2',
  'OP LAP3': 'Op. Lap. 3',
};

// Urutan terpanjang/paling spesifik lebih dulu dengan batas token ketat (tanpa lookbehind agar aman di iOS 13+)
const CANONICAL_ROLE_RULES = [
  ['KOORDINATOR\\s+LAPANGAN', 'KORLAP'],
  ['ASSISTANT\\s+SUPERVISOR', 'AST. SPV'],
  ['AST\\.?\\s*SUPERVISOR', 'AST. SPV'],
  ['ASS\\.?\\s*SUPERVISOR', 'AST. SPV'],
  ['KOOR\\.?\\s*LAPANGAN', 'KORLAP'],
  ['OPERATOR\\s*1', 'OP LAP1'],
  ['OPERATOR\\s*2', 'OP LAP2'],
  ['OPERATOR\\s*3', 'OP LAP3'],
  ['OP\\.?\\s*LAP\\.?\\s*1', 'OP LAP1'],
  ['OP\\.?\\s*LAP\\.?\\s*2', 'OP LAP2'],
  ['OP\\.?\\s*LAP\\.?\\s*3', 'OP LAP3'],
  ['SUPERVISOR', 'SPV'],
  ['OP\\.?\\s*DCS\\s*II', 'DCS 2'],
  ['OP\\.?\\s*DCS\\s*I', 'DCS 1'],
  ['OP\\.?\\s*DCS\\.?\\s*1', 'DCS 1'],
  ['OP\\.?\\s*DCS\\.?\\s*2', 'DCS 2'],
  ['AST\\.?\\s*SPV', 'AST. SPV'],
  ['ASS\\.?\\s*SPV', 'AST. SPV'],
  ['FM\\.?\\s*DCS', 'AST. SPV'],
  ['F\\.?\\s*DCS', 'AST. SPV'],
  ['FM\\.?\\s*LAP', 'KORLAP'],
  ['OP(?:\\.\\s*|\\s+)III', 'OP LAP3'],
  ['OP(?:\\.\\s*|\\s+)II', 'OP LAP2'],
  ['OP(?:\\.\\s*|\\s+)I', 'OP LAP1'],
  ['DCS\\s*II', 'DCS 2'],
  ['DCS\\s*I', 'DCS 1'],
  ['FMDCS', 'AST. SPV'],
  ['KARLAP', 'KORLAP'],
  ['KORLAP', 'KORLAP'],
  ['LAP\\.?\\s*1', 'OP LAP1'],
  ['LAP\\.?\\s*2', 'OP LAP2'],
  ['LAP\\.?\\s*3', 'OP LAP3'],
  ['DCS\\.?\\s*1', 'DCS 1'],
  ['DCS\\.?\\s*2', 'DCS 2'],
  ['OP\\.?\\s*1', 'OP LAP1'],
  ['OP\\.?\\s*2', 'OP LAP2'],
  ['OP\\.?\\s*3', 'OP LAP3'],
  ['ASPV', 'AST. SPV'],
  ['ASVP', 'AST. SPV'],
  ['DSC2', 'DCS 2'],
  ['DC2', 'DCS 2'],
  ['ASS', 'AST. SPV'],
  ['SPV', 'SPV'],
  ['SVP', 'SPV'],
  ['FML', 'KORLAP'],
  ['K\\.L', 'KORLAP'],
  ['KL', 'KORLAP'],
  ['FL', 'KORLAP'],
  ['AS', 'AST. SPV'],
].map(([pat, key]) => ({
  regex: new RegExp(`(?:^|[^A-Z0-9])${pat}(?=$|[^A-Z0-9])`),
  key,
}));

export const ROLE_FULL_NAME = {
  SPV: 'Supervisor',
  SUPERVISOR: 'Supervisor',
  'AST. SPV': 'Ast. Supervisor',
  'ASS. SPV': 'Ast. Supervisor',
  'AST SPV': 'Ast. Supervisor',
  'ASS SPV': 'Ast. Supervisor',
  ASS: 'Ast. Supervisor',
  AS: 'Ast. Supervisor',
  ASPV: 'Ast. Supervisor',
  ASVP: 'Ast. Supervisor',
  'FM DCS': 'Ast. Supervisor',
  'FM. DCS': 'Ast. Supervisor',
  FMDCS: 'Ast. Supervisor',
  'F DCS': 'Ast. Supervisor',
  'F. DCS': 'Ast. Supervisor',
  'AST. SUPERVISOR': 'Ast. Supervisor',
  'AST SUPERVISOR': 'Ast. Supervisor',
  'ASSISTANT SUPERVISOR': 'Ast. Supervisor',
  'DCS 1': 'Op. DCS 1',
  DCS1: 'Op. DCS 1',
  'DCS I': 'Op. DCS 1',
  'DCS 2': 'Op. DCS 2',
  DCS2: 'Op. DCS 2',
  DSC2: 'Op. DCS 2',
  DC2: 'Op. DCS 2',
  'DCS II': 'Op. DCS 2',
  'MGG DCS': 'Magang',
  KL: 'KORLAP',
  'K.L': 'KORLAP',
  FL: 'KORLAP',
  FML: 'KORLAP',
  'FM LAP': 'KORLAP',
  'FM. LAP': 'KORLAP',
  KARLAP: 'KORLAP',
  KORLAP: 'KORLAP',
  'KOORDINATOR LAPANGAN': 'KORLAP',
  'KOOR. LAPANGAN': 'KORLAP',
  'KOOR LAPANGAN': 'KORLAP',
  'OP LAP1': 'Op. Lap. 1',
  'OP LAP 1': 'Op. Lap. 1',
  'OP. LAP 1': 'Op. Lap. 1',
  'OP. LAP1': 'Op. Lap. 1',
  'LAP 1': 'Op. Lap. 1',
  LAP1: 'Op. Lap. 1',
  'OP 1': 'Op. Lap. 1',
  OP1: 'Op. Lap. 1',
  'OP I': 'Op. Lap. 1',
  'OPERATOR 1': 'Op. Lap. 1',
  'OP LAP2': 'Op. Lap. 2',
  'OP LAP 2': 'Op. Lap. 2',
  'OP. LAP 2': 'Op. Lap. 2',
  'OP. LAP2': 'Op. Lap. 2',
  'LAP 2': 'Op. Lap. 2',
  LAP2: 'Op. Lap. 2',
  'OP 2': 'Op. Lap. 2',
  OP2: 'Op. Lap. 2',
  'OP II': 'Op. Lap. 2',
  'OPERATOR 2': 'Op. Lap. 2',
  'OP LAP3': 'Op. Lap. 3',
  'OP LAP 3': 'Op. Lap. 3',
  'OP. LAP 3': 'Op. Lap. 3',
  'OP. LAP3': 'Op. Lap. 3',
  'LAP 3': 'Op. Lap. 3',
  LAP3: 'Op. Lap. 3',
  'OP 3': 'Op. Lap. 3',
  OP3: 'Op. Lap. 3',
  'OP III': 'Op. Lap. 3',
  'OPERATOR 3': 'Op. Lap. 3',
  'MGG LAP': 'Magang',
  MAGANG: 'Magang',
};

export function normalizeRoleCode(code) {
  return String(code ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
}

export function canonicalizeRoleKey(raw) {
  const upper = String(raw ?? '')
    .toUpperCase()
    .replace(/[()\[\]*]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!upper) return null;
  if (upper === 'MAGANG' || upper.startsWith('MGG')) return null;
  for (const rule of CANONICAL_ROLE_RULES) {
    if (rule.regex.test(upper)) {
      return rule.key;
    }
  }
  return null;
}

export function normalizePersonName(name) {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveRoleLabel(roleCode, rawRoleLabel = '') {
  const normCode = normalizeRoleCode(roleCode);
  const rawLabel = String(rawRoleLabel ?? '').trim();
  if (normCode === 'MAGANG' || normCode.startsWith('MGG') || rawLabel.toUpperCase() === 'MAGANG') {
    return 'Magang';
  }
  if (rawLabel) return rawLabel;
  if (ROLE_FULL_NAME[normCode]) return ROLE_FULL_NAME[normCode];
  const canonicalKey = canonicalizeRoleKey(normCode);
  if (canonicalKey && CANONICAL_ROLE_LABELS[canonicalKey]) {
    return CANONICAL_ROLE_LABELS[canonicalKey];
  }
  return normCode || 'Posisi belum tersedia';
}

export function resolvePersonCanonicalRoleForPeriod(person, period, hubData) {
  if (!person || !period || !hubData) return null;
  const normPeriod = normalizePeriodKey(period);
  if (!normPeriod) return null;
  const personNik = String(person.nik ?? '').trim();
  const personNormName = person.normName || normalizePersonName(person.nama || person.name);

  const rolesList = Array.isArray(hubData.roles) ? hubData.roles : [];
  const schedList = Array.isArray(hubData.schedules) ? hubData.schedules : [];

  const matchedEntry =
    (personNik && rolesList.find((r) => r.period === normPeriod && String(r.nik ?? '').trim() === personNik)) ||
    (personNormName && rolesList.find((r) => r.period === normPeriod && (r.normName || normalizePersonName(r.name)) === personNormName)) ||
    (personNik && schedList.find((s) => s.period === normPeriod && String(s.nik ?? '').trim() === personNik)) ||
    (personNormName && schedList.find((s) => s.period === normPeriod && (s.normName || normalizePersonName(s.name)) === personNormName)) ||
    null;

  if (!matchedEntry) return null;
  const rawCode = normalizeRoleCode(matchedEntry.roleCode || matchedEntry.jabatan);
  const label = resolveRoleLabel(rawCode, matchedEntry.roleLabel);
  const canonicalKey = canonicalizeRoleKey(rawCode) || canonicalizeRoleKey(matchedEntry.roleLabel);
  if (!canonicalKey) return null;
  return {
    canonicalKey,
    rawCode,
    label,
  };
}

/* ==========================================================================
   Parser & Standar Badge Cell Shift Non-Template
   ========================================================================== */

const CYAN_CODES = new Set([
  'TRAINING',
  'SERTIFIKASI',
  'SPPD',
  'SINERGI',
  'WORKSHOP',
  'DISPEN',
  'SPKG',
  'PUK',
  'PATIGENI',
]);
const CYAN_REGEX =
  /\b(TRAINING|SERTIFIKASI|SPPD|SINERGI|WORKSHOP|DISPEN|SPKG|PUK|PATIGENI)\b(.*)$/;
const SAKIT_CODES = new Set(['SAKIT', 'OPNAME']);
const NON_SHIFT_TAIL_REGEX =
  /^(CUBES|CUTI BESAR|CUTI|IZIN SAKIT|SAKIT|OPNAME|IZIN|DISPEN|SPPD|TRAINING|SERTIFIKASI|SINERGI|WORKSHOP|SPKG|PUK|PATIGENI|ND|OFF)\b(.*)$/;
const SHIFT_CODES = ['II', 'I', 'P', 'S', 'M'];
const WORKING_SHIFT_CATEGORIES = new Set(SHIFT_CODES);

export function isWorkingShiftCategory(category) {
  return WORKING_SHIFT_CATEGORIES.has(String(category ?? '').trim().toUpperCase());
}

function resolveNonShiftCategory(code) {
  if (code === 'ND') return 'ND';
  if (SAKIT_CODES.has(code)) return 'SAKIT';
  if (CYAN_CODES.has(code)) return 'CYAN';
  return 'OFF';
}

export function getShiftCategoryClass(category) {
  switch (category) {
    case 'P':
      return 'shift-cat-P';
    case 'I':
      return 'shift-cat-I';
    case 'S':
      return 'shift-cat-S';
    case 'M':
      return 'shift-cat-M';
    case 'II':
      return 'shift-cat-II';
    case 'OFF':
      return 'shift-cat-OFF';
    case 'SAKIT':
      return 'shift-cat-SAKIT';
    case 'ND':
      return 'shift-cat-ND';
    case 'CYAN':
      return 'shift-cat-CYAN';
    default:
      return 'shift-cat-NONE';
  }
}

function cleanPositionLabel(rawPos) {
  return String(rawPos ?? '')
    .trim()
    .replace(/^posisi\s+/i, '')
    .replace(/^[:\-•()\[\]*]+\s*/, '')
    .replace(/[()\[\]*]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSubstituteRole(rawRoleInput) {
  const cleaned = cleanPositionLabel(rawRoleInput);
  if (!cleaned) {
    return { code: '', canonicalKey: null, label: '' };
  }
  const canonicalKey = canonicalizeRoleKey(cleaned);
  if (canonicalKey) {
    return {
      code: canonicalKey,
      canonicalKey,
      label: CANONICAL_ROLE_LABELS[canonicalKey] || canonicalKey,
    };
  }
  const upper = cleaned.toUpperCase();
  const normalized = upper
    .replace(/\bKOOR(?:DINATOR)?\.?\s*LAPANGAN\b/g, 'KORLAP')
    .replace(/\bKL\b/g, 'KORLAP')
    .replace(/\b(?:ASSISTANT|AST\.?|ASS\.?)\s+SUPERVISOR\b/g, 'Ast. Supervisor')
    .replace(/\b(?:AST|ASS)\.?\s*SPV\b/g, 'Ast. Supervisor')
    .replace(/\s+/g, ' ')
    .trim();

  return { code: upper, canonicalKey: null, label: normalized || cleaned };
}

function shouldShowOverrideStar(roleInfo, personCanonicalKey, hasExplicitStar) {
  if (hasExplicitStar) {
    if (roleInfo?.canonicalKey && personCanonicalKey) {
      return roleInfo.canonicalKey !== personCanonicalKey;
    }
    return true;
  }
  if (!roleInfo?.canonicalKey) return false;
  if (!personCanonicalKey) return true;
  return roleInfo.canonicalKey !== personCanonicalKey;
}

// "M/DCS II": sesudah kode shift dan jabatan, angka romawi adalah nomor posisi, bukan lembur I/II.
// "OFF DCS I" tidak cocok karena di sana I memang kode shift-nya.
const ROMAN_POSITION_REGEX =
  /(^|[^A-Z0-9])((?:II|I|P|S|M)\*?[\s/(]+(?:(?:OP\.?\s*)?(?:LAP|DCS)|OP))(?:\.\s*|\s+)(III|II|I)(?=$|[^A-Z0-9])/g;

// "P / 4 ASS" sama artinya dengan "P / 4 JAM ASS"; bentuk "(4ASS)" sudah dibaca di P3
const FOUR_HOUR_ROLE_REGEX =
  /(?<sep>[\s/\-])4\s*(?=(?:ASS|AST|ASPV|ASVP|AS|SPV|SVP|DCS|DSC|DC|KORLAP|KARLAP|KL|K\.L|FMDCS|FML|FM|FL|OP|LAP)(?![A-Z]))/g;
// "OFF/M 4 JAM ASS" dibaca seperti "OFF M 4 JAM ASS"
const OFF_SLASH_FOUR_HOUR_REGEX = /^OFF\s*\/\s*(?=.*(?:[\s/\-]4\s*J|\(\s*4))/;

function normalizeCellSynonyms(upperRaw) {
  return upperRaw
    .replace(/\bPELATIHAN\b/g, 'TRAINING')
    .replace(/\bDISPENSASI\b/g, 'DISPEN')
    .replace(/\bDISPENT\b/g, 'DISPEN')
    .replace(/\bOPNAM\b/g, 'OPNAME')
    .replace(ROMAN_POSITION_REGEX, (_, before, role, roman) => `${before}${role} ${roman.length}`)
    .replace(FOUR_HOUR_ROLE_REGEX, '$<sep>4 JAM ')
    .replace(OFF_SLASH_FOUR_HOUR_REGEX, 'OFF ');
}

function splitAttachedShiftToken(token) {
  const clean = String(token ?? '').trim();
  if (!clean) return null;
  if (
    clean === 'OFF' ||
    clean === 'OM' ||
    clean === 'ND' ||
    clean === 'CUTI' ||
    clean === 'CUBES' ||
    clean === 'SAKIT' ||
    clean === 'OPNAME' ||
    clean === 'IZIN' ||
    CYAN_CODES.has(clean) ||
    SHIFT_META[clean]
  ) {
    return null;
  }
  const m = clean.match(/^(II|I|P|S|M)([A-Z0-9][A-Z0-9.]*)$/);
  if (!m) return null;
  const rest = m[2];
  if (canonicalizeRoleKey(rest) !== null) {
    return { shift: m[1], rest };
  }
  return null;
}

function buildReadableShiftLabel(code, roleInfo = { code: '', label: '' }) {
  const meta = SHIFT_META[code];
  const roleLabel = roleInfo?.label || '';
  if (code === 'I' || code === 'II') {
    const base = `${meta.shiftName} (${code})`;
    return roleLabel ? `${base} ${roleLabel}` : base;
  }
  if (code === 'P' || code === 'S' || code === 'M') {
    return roleLabel ? `${code} (${roleLabel})` : code;
  }
  if (meta) {
    return roleLabel ? `${meta.label} (${roleLabel})` : meta.label;
  }
  return code || '-';
}

function makeParsedShiftResult({
  rawValue = '',
  badge = null,
  description = '',
  hours = '-',
  category = 'NONE',
  isCustom = false,
  baseCode = '',
  activeCode = '',
  overtimeType = null,
  isOvertime = false,
  isOffMasuk = false,
  isGold = false,
  substituteRoleCode = '',
  substituteRoleLabel = '',
  isFourHourSubstitute = false, // posisi pengganti hanya 4 jam, sisanya di posisi sendiri
  readableLabel = '-',
} = {}) {
  return {
    rawValue,
    badge,
    description,
    hours,
    category,
    isCustom,
    baseCode,
    activeCode,
    overtimeType,
    isOvertime,
    isOffMasuk,
    isGold,
    substituteRoleCode,
    substituteRoleLabel,
    isFourHourSubstitute,
    readableLabel,
  };
}

export function evaluateIsGoldShift({
  parsed = null,
  parsedBaseline = null,
  baselineRaw = '',
  isHoliday = false,
} = {}) {
  if (!parsed || !isWorkingShiftCategory(parsed.category)) {
    return false;
  }
  if (isHoliday) {
    return true;
  }
  if (parsed.isOffMasuk || parsed.baseCode === 'OFF') {
    return true;
  }
  if (parsedBaseline && (parsedBaseline.badge === 'OFF' || parsedBaseline.baseCode === 'OFF')) {
    return true;
  }
  const baseToken = normalizeShiftCompareToken(baselineRaw);
  return baseToken === 'OFF' || baseToken === 'OM';
}

function extractLeadingShiftFromFourHourText(text) {
  const leadMatch = text.match(/^(II|I|P|S|M)(?:\s*\/\s*(II|I|P|S|M))?(?:[\s\-()]+(.*))?$/);
  if (leadMatch) {
    return {
      baseCode: leadMatch[1],
      rightCode: leadMatch[2] || '',
      tail: leadMatch[3] || '',
    };
  }
  // Cek sisi kiri atau kanan saat ada '/' (mis. "4 JAM FL / M" atau "IOP2 / 4jam FL")
  if (text.includes('/')) {
    const parts = text.split('/').map((p) => p.trim()).filter(Boolean);
    for (let i = 0; i < parts.length; i += 1) {
      const partClean = parts[i].replace(/[*()\[\]\-–—_]+/g, ' ').replace(/\s+/g, ' ').trim();
      const pureShift = partClean.match(/^(II|I|P|S|M)$/);
      if (pureShift) {
        const otherParts = parts.filter((_, idx) => idx !== i).join(' ');
        return { baseCode: pureShift[1], rightCode: '', tail: otherParts };
      }
      const attached = splitAttachedShiftToken(partClean);
      if (attached) {
        const otherParts = parts.filter((_, idx) => idx !== i).join(' ');
        return {
          baseCode: attached.shift,
          rightCode: '',
          tail: `${attached.rest} ${otherParts}`.trim(),
        };
      }
    }
  }
  // Cek token shift berdiri sendiri di awal/akhir kalimat
  const endShift = text.match(/(?:^|\s)(II|I|P|S|M)$/);
  if (endShift) {
    return {
      baseCode: endShift[1],
      rightCode: '',
      tail: text.slice(0, text.length - endShift[0].length).trim(),
    };
  }
  return { baseCode: 'P', rightCode: '', tail: text };
}

function extractRoleAndShiftUnordered(text) {
  const scan = String(text ?? '')
    .replace(/[*()\[\]\-–—_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!scan) return null;

  // Cek bentuk menempel seperti "IOP2"
  const attached = splitAttachedShiftToken(scan);
  if (attached) {
    return { shift: attached.shift, roleRaw: attached.rest };
  }

  // Cek shift di awal: "I KORLAP", "II DCS 2"
  const lead = scan.match(/^(II|I|P|S|M)\s+(.+)$/);
  if (lead) {
    return { shift: lead[1], roleRaw: lead[2].trim() };
  }

  // Cek shift di akhir: "KORLAP I", "DCS 2 II"
  const trail = scan.match(/^(.+?)\s+(II|I|P|S|M)$/);
  if (trail) {
    return { shift: trail[2], roleRaw: trail[1].trim() };
  }

  // Cek shift berdiri sendiri
  if (/^(II|I|P|S|M)$/.test(scan)) {
    return { shift: scan, roleRaw: '' };
  }

  return null;
}

function finalizeParsedShiftResult(result, context = null) {
  if (!result || !context) {
    return result;
  }
  const baselineRaw = context.baselineRaw ? String(context.baselineRaw).trim() : '';
  const parsedBaseline = baselineRaw
    ? parseShiftCellCore(baselineRaw, {
        personRoleCode: context.personRoleCode,
        personRoleLabel: context.personRoleLabel,
      })
    : null;
  const isGold = evaluateIsGoldShift({
    parsed: result,
    parsedBaseline,
    baselineRaw,
    isHoliday: Boolean(context.isHoliday),
  });
  return {
    ...result,
    isGold,
  };
}

function parseOffMasukInner(innerRaw, fullRawValue, context, personCanonicalKey) {
  const cleanInner = String(innerRaw ?? '').trim();
  if (!cleanInner) return null;

  const fourShiftMatch = cleanInner.match(/^4\s*(II|I|P|S|M)(?:[\s\-()*]+(.*))?$/);
  if (fourShiftMatch) {
    const tail = (fourShiftMatch[2] || '').trim();
    const rewritten = tail ? `${fourShiftMatch[1]} 4J ${tail}` : `${fourShiftMatch[1]} 4J`;
    const parsedFour = parseShiftCellCore(rewritten, context);
    return {
      ...parsedFour,
      rawValue: fullRawValue,
      baseCode: 'OFF',
      isCustom: true,
      isOffMasuk: true,
    };
  }

  const fourRoleMatch = cleanInner.match(/^4\s*([A-Z][A-Z0-9.\s]*)$/);
  if (fourRoleMatch && canonicalizeRoleKey(fourRoleMatch[1]) !== null) {
    const parsedFourRole = parseShiftCellCore(`4J ${fourRoleMatch[1]}`, context);
    return {
      ...parsedFourRole,
      rawValue: fullRawValue,
      baseCode: 'OFF',
      isCustom: true,
      isOffMasuk: true,
    };
  }

  const innerResult = parseShiftCellCore(cleanInner, context);
  if (innerResult.category === 'NONE' && innerResult.badge && innerResult.badge !== 'OM') {
    const roleInfo = extractSubstituteRole(cleanInner);
    if (roleInfo.canonicalKey) {
      const hasStar = shouldShowOverrideStar(roleInfo, personCanonicalKey, fullRawValue.includes('*'));
      const activeCode = 'P';
      const meta = SHIFT_META[activeCode];
      return makeParsedShiftResult({
        rawValue: fullRawValue,
        badge: hasStar ? `${activeCode}*` : activeCode,
        description: `${meta?.shiftName || activeCode} ${roleInfo.label}`.trim(),
        hours: meta?.hours || '-',
        category: activeCode,
        isCustom: true,
        baseCode: 'OFF',
        activeCode,
        overtimeType: null,
        isOvertime: false,
        isOffMasuk: true,
        substituteRoleCode: roleInfo.code,
        substituteRoleLabel: roleInfo.label,
        readableLabel: buildReadableShiftLabel(activeCode, roleInfo),
      });
    }
  }

  return {
    ...innerResult,
    rawValue: fullRawValue,
    baseCode: 'OFF',
    isCustom: true,
    isOffMasuk: true,
  };
}

export function parseShiftCell(rawInput, context = null) {
  const res = parseShiftCellCore(rawInput, context);
  if (context) {
    return finalizeParsedShiftResult(res, context);
  }
  return evaluateIsGoldShift({ parsed: res })
    ? { ...res, isGold: true }
    : res;
}

function parseShiftCellCore(rawInput, context = null) {
  const rawValue = String(rawInput ?? '').trim();
  if (!rawValue || rawValue === '-' || rawValue === '—') {
    return makeParsedShiftResult({
      rawValue: '',
      badge: null,
      description: 'Belum tersedia',
      hours: '-',
      category: 'NONE',
      isCustom: false,
      readableLabel: '-',
    });
  }

  const personCanonicalKey = context
    ? canonicalizeRoleKey(context.personRoleCode || context.personRoleLabel || '')
    : null;

  const upperRaw = rawValue.toUpperCase().replace(/\s+/g, ' ').trim();
  const upper = normalizeCellSynonyms(upperRaw);

  // P0. Kode + eksplisit. Lembur 4 jam hanya ada di P dan M; di kode lain + diabaikan
  const plusMatch = upper.match(/^(II|I|P|S|M)\+$/);
  if (plusMatch) {
    const baseCode = plusMatch[1];
    if (baseCode !== 'P' && baseCode !== 'M') return { ...parseShiftCellCore(baseCode, context), rawValue };
    const baseMeta = SHIFT_META[baseCode];
    const hours = baseCode === 'P' ? '07:00 – 19:00 (+4 Jam)' : '19:00 – 07:00 (+4 Jam)';
    return makeParsedShiftResult({
      rawValue,
      badge: `${baseCode}+`,
      description: `${baseMeta?.shiftName || baseCode} (+4 Jam)`,
      hours,
      category: baseCode,
      isCustom: true,
      baseCode,
      activeCode: baseCode,
      overtimeType: '4J',
      isOvertime: true,
      readableLabel: `${baseMeta?.shiftName || baseCode} (+4 Jam)`,
    });
  }

  // P1a. CUTI / CUBES diprioritaskan SEBELUM pecah "/" (agar "cuti/anak sakit" -> CUTI/OFF)
  const cubesMatch = upper.match(/\b(CUTI\s+BESAR|CUBES)\b/);
  if (cubesMatch) {
    const slashIdx = upper.indexOf('/');
    const leftCode =
      slashIdx > 0 && /^(II|I|P|S|M|OFF)$/.test(upper.slice(0, slashIdx).trim())
        ? upper.slice(0, slashIdx).trim()
        : '';
    return makeParsedShiftResult({
      rawValue,
      badge: 'CUBES',
      description: 'Cuti Besar',
      hours: SHIFT_META.CUBES.hours,
      category: 'OFF',
      isCustom: upperRaw !== 'CUBES',
      baseCode: leftCode,
      activeCode: 'CUBES',
      readableLabel: 'Cuti Besar',
    });
  }

  const cutiMatch = upper.match(/\bCUTI\b(.*)$/);
  if (cutiMatch) {
    const slashIdx = upper.indexOf('/');
    const leftCode =
      slashIdx > 0 && /^(II|I|P|S|M|OFF)$/.test(upper.slice(0, slashIdx).trim())
        ? upper.slice(0, slashIdx).trim()
        : '';
    const cutiTail = String(cutiMatch[1] || '')
      .replace(/^[\s/\\\-–—:()\[\]]+|[\s()\[\]]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const rawDesc = cutiTail ? `Cuti ${cutiTail}` : 'Cuti';
    return makeParsedShiftResult({
      rawValue,
      badge: 'CUTI',
      description: formatCleanShiftDescription('CUTI', rawDesc),
      hours: SHIFT_META.CUTI.hours,
      category: 'OFF',
      isCustom: true,
      baseCode: leftCode,
      activeCode: 'CUTI',
      readableLabel: cutiTail ? `Cuti (${cutiTail})` : 'Cuti',
    });
  }

  // P1b. SAKIT / IZIN SAKIT / OPNAME diprioritaskan SEBELUM pecah "/" -> kategori SAKIT (merah)
  const sakitMatch = upper.match(/\b(IZIN\s+SAKIT|SAKIT|OPNAME)\b(.*)$/);
  if (sakitMatch) {
    const slashIdx = upper.indexOf('/');
    const leftCode =
      slashIdx > 0 && /^(II|I|P|S|M|OFF)$/.test(upper.slice(0, slashIdx).trim())
        ? upper.slice(0, slashIdx).trim()
        : '';
    const badge = sakitMatch[1] === 'OPNAME' ? 'OPNAME' : 'SAKIT';
    const meta = SHIFT_META[badge];
    const sakitTail = String(sakitMatch[2] || '')
      .replace(/^[\s/\\\-–—:()\[\]]+|[\s()\[\]]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const rawDesc = sakitTail ? `${meta.label} ${sakitTail}` : meta.label;
    return makeParsedShiftResult({
      rawValue,
      badge,
      description: formatCleanShiftDescription(badge, rawDesc),
      hours: meta.hours,
      category: 'SAKIT',
      isCustom: upperRaw !== badge,
      baseCode: leftCode,
      activeCode: badge,
      readableLabel: sakitTail ? `${meta.label} (${sakitTail})` : meta.label,
    });
  }

  // P2a. OM (OFF Masuk) mandiri -> badge 'OM', category 'NONE', description 'OFF Masuk'
  if (upper === 'OM') {
    return makeParsedShiftResult({
      rawValue,
      badge: 'OM',
      description: 'OFF Masuk',
      hours: 'OFF Masuk',
      category: 'NONE',
      isCustom: true,
      baseCode: 'OFF',
      activeCode: 'OM',
      isOffMasuk: true,
      readableLabel: 'OFF Masuk',
    });
  }

  // P2b. OM dikombinasikan dengan shift/kode lain -> perlakukan OM sebagai OFF (bukan posisi/role)
  if (/\bOM\b/.test(upper)) {
    const withoutOm = upper
      .replace(/\bOM\b/g, ' ')
      .replace(/^\s*\/\s*|\s*\/\s*$/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (withoutOm) {
      return parseOffMasukInner(withoutOm, rawValue, context, personCanonicalKey);
    }
  }

  // P2c. Prefiks OFF Masuk: O/<Shift>, O <Shift>, O(<Shift/Role>), serta bentuk menempel OP/OS/OI/OII dengan batas token ketat
  const oParenMatch = upper.match(/^O\s*\(([^)]+)\)(.*)$/);
  if (oParenMatch) {
    const innerJoined = `${oParenMatch[1].trim()} ${(oParenMatch[2] || '').trim()}`.trim();
    const res = parseOffMasukInner(innerJoined, rawValue, context, personCanonicalKey);
    if (res) return res;
  }

  const oPrefixMatch = upper.match(/^O(?:\s+|\/)(.+)$/);
  if (oPrefixMatch) {
    const res = parseOffMasukInner(oPrefixMatch[1].trim(), rawValue, context, personCanonicalKey);
    if (res) return res;
  }

  const oAttachedMatch = upper.match(/^O(II|I|P|S)(?=$|[\s+/*()\-])(.*)$/);
  if (oAttachedMatch) {
    const combinedInner = `${oAttachedMatch[1]}${oAttachedMatch[2] || ''}`.trim();
    const res = parseOffMasukInner(combinedInner, rawValue, context, personCanonicalKey);
    if (res) return res;
  }

  // P2d. OFF + shift/keterangan (tanpa '/'), mis. "OFF KORLAP I", "OFF I", "OFF TRAINING"
  const offSpaceMatch = upper.match(/^OFF\s+(.+)$/);
  if (offSpaceMatch) {
    const tailStr = offSpaceMatch[1].trim();
    if (CYAN_REGEX.test(tailStr) || /\(\s*4(?:\s*J(?:AM)?)?/i.test(tailStr) || /(?:^|[\s/(\-])4\s*J(?:AM)?(?:\s|[)\-]|$)/i.test(tailStr)) {
      const innerResult = parseShiftCellCore(tailStr, context);
      return {
        ...innerResult,
        rawValue,
        baseCode: 'OFF',
        isCustom: true,
        isOffMasuk: true,
      };
    }
    const unordered = extractRoleAndShiftUnordered(tailStr);
    if (unordered) {
      const roleInfo = extractSubstituteRole(unordered.roleRaw);
      const hasStar = shouldShowOverrideStar(roleInfo, personCanonicalKey, upper.includes('*'));
      const activeCode = unordered.shift;
      const meta = SHIFT_META[activeCode];
      const isOt = activeCode === 'I' || activeCode === 'II';
      return makeParsedShiftResult({
        rawValue,
        badge: hasStar ? `${activeCode}*` : activeCode,
        description: roleInfo.label
          ? `${meta?.shiftName || activeCode} ${roleInfo.label}`
          : meta?.shiftName || activeCode,
        hours: meta?.hours || '-',
        category: activeCode,
        isCustom: true,
        baseCode: 'OFF',
        activeCode,
        overtimeType: isOt ? activeCode : null,
        isOvertime: isOt,
        isOffMasuk: true,
        substituteRoleCode: roleInfo.code,
        substituteRoleLabel: roleInfo.label,
        readableLabel: buildReadableShiftLabel(activeCode, roleInfo),
      });
    }
  }

  // P3. Lembur 4 jam: "4 JAM", "4jam", "4J", atau "(4...)" di dalam tanda kurung (mis. "I(4DCS2)", "I(4jamDcs1)", "II(4dcs2)", "II(4dsc2)", "II(4ass)", "S(4ASS)", "4 JAM FL / M", "IOP2 / 4jam FL")
  const fourHourWordPattern = /(?:^|[\s/(\-])4\s*J(?:AM)?(?=\s|[)\-A-Z0-9]|$)/i;
  const fourInParenPattern = /\(\s*4(?:\s*J(?:AM)?)?\s*([A-Z0-9.\s]+)\)/i;
  if (fourHourWordPattern.test(upper) || fourInParenPattern.test(upper)) {
    const { baseCode: leftCode, rightCode, tail } = extractLeadingShiftFromFourHourText(upper);
    // Tukar shift: yang dijalani yang kanan. I + 4 jam = P lalu lembur 4 jam (P+), II + 4 jam = M+,
    // apa pun jadwal asalnya
    const workedCode = rightCode || leftCode;
    const baseCode = { I: 'P', II: 'M' }[workedCode] || workedCode;
    const strippedTail = tail
      .replace(/(?:^|[\s/(\-])4\s*J(?:AM)?/gi, ' ')
      .replace(/\(\s*4(?:\s*J(?:AM)?)?\s*([^)]*)\)/gi, ' $1 ')
      .replace(/(?:^|\s)4(?=\s*[A-Z])/gi, ' ')
      .replace(/[()\[\]\-–—/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const roleInfo = extractSubstituteRole(strippedTail);

    // S tidak punya lembur 4 jam: 4 jamnya mengisi posisi lain, bukan tambahan jam.
    // Tanda * membedakannya dari S biasa; jam berapa pindahnya tidak diketahui
    if (baseCode === 'S') {
      const meta = SHIFT_META[baseCode];
      const description = roleInfo.label ? `${meta.shiftName}, 4 jam di ${roleInfo.label}` : meta.shiftName;
      return makeParsedShiftResult({
        rawValue,
        badge: shouldShowOverrideStar(roleInfo, personCanonicalKey, upper.includes('*')) ? `${baseCode}*` : baseCode,
        description,
        hours: meta.hours,
        category: baseCode,
        isCustom: true,
        baseCode,
        activeCode: baseCode,
        overtimeType: null,
        isOvertime: false,
        substituteRoleCode: roleInfo.code,
        substituteRoleLabel: roleInfo.label,
        isFourHourSubstitute: true,
        readableLabel: description,
      });
    }

    const baseDesc = baseCode === 'P' ? 'Lembur 4 Jam (15:00–19:00)' : 'Lembur 4 Jam (19:00–23:00)';
    const hours = baseCode === 'P' ? '07:00 – 19:00 (+4 Jam)' : '19:00 – 07:00 (+4 Jam)';

    const description = roleInfo.label ? `${baseDesc} ${roleInfo.label}` : baseDesc;

    return makeParsedShiftResult({
      rawValue,
      badge: `${baseCode}+`,
      description,
      hours,
      category: baseCode,
      isCustom: true,
      baseCode,
      activeCode: baseCode,
      overtimeType: '4J',
      isOvertime: true,
      substituteRoleCode: roleInfo.code,
      substituteRoleLabel: roleInfo.label,
      isFourHourSubstitute: true,
      readableLabel: description,
    });
  }

  // P4. Kelompok Cyan di mana saja (TRAINING, SERTIFIKASI, SPPD, SINERGI, WORKSHOP, DISPEN, SPKG, PUK, PATIGENI)
  const cyanAnywhereMatch = upper.match(CYAN_REGEX);
  if (cyanAnywhereMatch) {
    const cyanBadge = cyanAnywhereMatch[1];
    const cyanMeta = SHIFT_META[cyanBadge];
    const slashIdx = upper.indexOf('/');
    const leftCode =
      slashIdx > 0 && /^(II|I|P|S|M|OFF)$/.test(upper.slice(0, slashIdx).trim())
        ? upper.slice(0, slashIdx).trim()
        : '';
    const cyanTail = cleanPositionLabel(cyanAnywhereMatch[2]);
    const rawDesc = cyanMeta
      ? cyanTail
        ? `${cyanMeta.label} ${cyanTail}`
        : cyanMeta.label
      : cyanTail;
    return makeParsedShiftResult({
      rawValue,
      badge: cyanBadge,
      description: formatCleanShiftDescription(cyanBadge, rawDesc),
      hours: cyanMeta?.hours || 'Tidak bertugas',
      category: 'CYAN',
      isCustom: upperRaw !== cyanBadge,
      baseCode: leftCode,
      activeCode: cyanBadge,
      overtimeType: null,
      isOvertime: false,
      readableLabel: cyanTail
        ? `${cyanMeta?.label || cyanBadge} (${cyanTail})`
        : cyanMeta?.label || cyanBadge,
    });
  }

  // P5. Kode bersegmen "/" (mis. "M / II DCS 2", "OFF/I DCS 2", "P/S KL", "P/S", "I/II", "M/II", "IOP2 / ...")
  if (upper.includes('/')) {
    const slashIdx = upper.indexOf('/');
    const leftRaw = upper.slice(0, slashIdx).trim();
    const rightRaw = upper.slice(slashIdx + 1).trim();
    const leftMatch = leftRaw.match(/^(II|I|P|S|M|OFF)$/);
    let leftCode = leftMatch ? leftMatch[1] : '';
    let leftAttachedRole = '';
    if (!leftCode) {
      const attachedLeft = splitAttachedShiftToken(leftRaw);
      if (attachedLeft) {
        leftCode = attachedLeft.shift;
        leftAttachedRole = attachedLeft.rest;
      }
    }

    const rightHasStar = rightRaw.includes('*');
    const rightScan = rightRaw
      .replace(/[*()\[\]\-–—_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (
      leftCode ||
      NON_SHIFT_TAIL_REGEX.test(rightScan) ||
      /^(II|I|P|S|M)\b/.test(rightScan)
    ) {
      let activeCode = leftCode || 'P';
      let overtimeType = null;
      let restRoleRaw = rightScan;

      if (/\bII\b/.test(rightScan)) {
        activeCode = 'II';
        overtimeType = 'II';
        restRoleRaw = rightScan.replace(/\bII\b/, ' ').replace(/\s+/g, ' ').trim();
      } else if (/\bI\b/.test(rightScan)) {
        activeCode = 'I';
        overtimeType = 'I';
        restRoleRaw = rightScan.replace(/\bI\b/, ' ').replace(/\s+/g, ' ').trim();
      } else {
        const leaveMatch = rightScan.match(NON_SHIFT_TAIL_REGEX);
        if (leaveMatch) {
          const leaveBadge = leaveMatch[1] === 'CUTI BESAR' ? 'CUBES' : leaveMatch[1];
          const leaveMeta = SHIFT_META[leaveBadge];
          const roleInfo = extractSubstituteRole(leaveMatch[2]);
          const desc = formatCleanShiftDescription(leaveBadge, leaveMeta?.label || '');
          return makeParsedShiftResult({
            rawValue,
            badge: leaveBadge,
            description: roleInfo.label ? `${desc ? `${desc} ` : ''}${roleInfo.label}` : desc,
            hours: leaveMeta?.hours || 'Tidak bertugas',
            category: resolveNonShiftCategory(leaveBadge),
            isCustom: true,
            baseCode: leftCode,
            activeCode: leaveBadge,
            overtimeType: null,
            isOvertime: false,
            substituteRoleCode: roleInfo.code,
            substituteRoleLabel: roleInfo.label,
            readableLabel: buildReadableShiftLabel(leaveBadge, roleInfo),
          });
        }

        const regMatch = rightScan.match(/\b(P|S|M)\b/);
        if (regMatch) {
          activeCode = regMatch[1];
          restRoleRaw = rightScan.replace(/\b(P|S|M)\b/, ' ').replace(/\s+/g, ' ').trim();
        }
      }

      const roleSource = restRoleRaw || leftAttachedRole;
      const roleInfo = extractSubstituteRole(roleSource);
      const targetMeta = SHIFT_META[activeCode];
      const isOvertime = overtimeType === 'I' || overtimeType === 'II';
      const isDifferentSwap = Boolean(leftCode && leftCode !== activeCode && leftCode !== 'OFF');
      const hasStar = shouldShowOverrideStar(roleInfo, personCanonicalKey, rightHasStar);

      if (hasStar) {
        const badge = isDifferentSwap && !isOvertime ? `${leftCode}/${activeCode}*` : `${activeCode}*`;
        const baseDesc = isDifferentSwap && !isOvertime && targetMeta
          ? `Tukar ke ${targetMeta.shortName}`
          : targetMeta?.shiftName || activeCode;
        return makeParsedShiftResult({
          rawValue,
          badge,
          description: roleInfo.label ? `${baseDesc} ${roleInfo.label}`.trim() : baseDesc,
          hours: targetMeta?.hours || SHIFT_META[leftCode]?.hours || '-',
          category: activeCode,
          isCustom: true,
          baseCode: leftCode || activeCode,
          activeCode,
          overtimeType,
          isOvertime,
          substituteRoleCode: roleInfo.code,
          substituteRoleLabel: roleInfo.label,
          readableLabel: buildReadableShiftLabel(activeCode, roleInfo),
        });
      }

      // Tukar shift murni tanpa perbedaan posisi (mis. "I / II", "P/S", "M/II")
      if (isDifferentSwap) {
        const badge = `${leftCode}/${activeCode}`;
        const description = targetMeta
          ? `Tukar ke ${targetMeta.shortName}`
          : `Tukar ${leftCode} ke ${activeCode}`;
        return makeParsedShiftResult({
          rawValue,
          badge,
          description,
          hours: targetMeta?.hours || SHIFT_META[leftCode]?.hours || '-',
          category: activeCode,
          isCustom: true,
          baseCode: leftCode,
          activeCode,
          overtimeType,
          isOvertime,
          substituteRoleCode: roleInfo.code,
          substituteRoleLabel: roleInfo.label,
          readableLabel: buildReadableShiftLabel(activeCode, roleInfo),
        });
      }

      // Kode kanan identik dengan kiri atau berasal dari OFF/I dengan role sama
      return makeParsedShiftResult({
        rawValue,
        badge: activeCode,
        description: roleInfo.label
          ? `${targetMeta?.shiftName || activeCode} ${roleInfo.label}`
          : formatCleanShiftDescription(activeCode, targetMeta?.label || ''),
        hours: targetMeta?.hours || '-',
        category: activeCode,
        isCustom: rawValue !== activeCode,
        baseCode: leftCode || activeCode,
        activeCode,
        overtimeType,
        isOvertime,
        isOffMasuk: leftCode === 'OFF',
        substituteRoleCode: roleInfo.code,
        substituteRoleLabel: roleInfo.label,
        readableLabel: buildReadableShiftLabel(activeCode, roleInfo),
      });
    }
  }

  // P6. Cek kode standar shift & kategori cuti/ND/OFF
  if (upper === 'CUTI BESAR' || upper === 'CUBES') {
    return makeParsedShiftResult({
      rawValue,
      badge: 'CUBES',
      description: 'Cuti Besar',
      hours: SHIFT_META.CUBES.hours,
      category: 'OFF',
      isCustom: upperRaw !== 'CUBES',
      activeCode: 'CUBES',
      readableLabel: 'Cuti Besar',
    });
  }

  if (SHIFT_META[upper]) {
    const meta = SHIFT_META[upper];
    const isShift = SHIFT_CODES.includes(upper);
    const isOt = upper === 'I' || upper === 'II';
    return makeParsedShiftResult({
      rawValue,
      badge: upper,
      description: formatCleanShiftDescription(upper, meta.label),
      hours: meta.hours,
      category: isShift ? upper : resolveNonShiftCategory(upper),
      isCustom: upperRaw !== upper,
      baseCode: upper,
      activeCode: upper,
      overtimeType: isOt ? upper : null,
      isOvertime: isOt,
      readableLabel: buildReadableShiftLabel(upper),
    });
  }

  // P7. Alih tugas / lembur posisi tanpa garis miring: "II DCS 2", "II DC2", "II OP I", "P AS", "I(KORLAP)", "II*KORLAP", "P*", "IOP2"
  const attachedNoSlash = splitAttachedShiftToken(upper);
  if (attachedNoSlash) {
    const baseCode = attachedNoSlash.shift;
    const roleInfo = extractSubstituteRole(attachedNoSlash.rest);
    const hasStar = shouldShowOverrideStar(roleInfo, personCanonicalKey, upper.includes('*'));
    const baseMeta = SHIFT_META[baseCode];
    const isOt = baseCode === 'I' || baseCode === 'II';
    return makeParsedShiftResult({
      rawValue,
      badge: hasStar ? `${baseCode}*` : baseCode,
      description: roleInfo.label
        ? `${baseMeta?.shiftName || baseCode} ${roleInfo.label}`
        : baseMeta?.shiftName || baseCode,
      hours: baseMeta?.hours || '-',
      category: baseCode,
      isCustom: true,
      baseCode,
      activeCode: baseCode,
      overtimeType: isOt ? baseCode : null,
      isOvertime: isOt,
      substituteRoleCode: roleInfo.code,
      substituteRoleLabel: roleInfo.label,
      readableLabel: buildReadableShiftLabel(baseCode, roleInfo),
    });
  }

  const roleOverrideMatch = upper.match(/^(II|I|P|S|M)(?:[\s\-()*]+)(.*)$/);
  if (roleOverrideMatch) {
    const baseCode = roleOverrideMatch[1];
    const cleanTail = (roleOverrideMatch[2] || '')
      .replace(/[*()\[\]\-–—_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const roleInfo = extractSubstituteRole(cleanTail);
    const hasStar = shouldShowOverrideStar(roleInfo, personCanonicalKey, upper.includes('*'));
    const baseMeta = SHIFT_META[baseCode];
    const isOt = baseCode === 'I' || baseCode === 'II';
    return makeParsedShiftResult({
      rawValue,
      badge: hasStar ? `${baseCode}*` : baseCode,
      description: roleInfo.label
        ? `${baseMeta?.shiftName || baseCode} ${roleInfo.label}`
        : baseMeta?.shiftName || baseCode,
      hours: baseMeta?.hours || '-',
      category: baseCode,
      isCustom: true,
      baseCode,
      activeCode: baseCode,
      overtimeType: isOt ? baseCode : null,
      isOvertime: isOt,
      substituteRoleCode: roleInfo.code,
      substituteRoleLabel: roleInfo.label,
      readableLabel: buildReadableShiftLabel(baseCode, roleInfo),
    });
  }

  // P8. Kategori cuti/izin/ND/OFF dengan keterangan tambahan
  const tailMatch = upper.match(NON_SHIFT_TAIL_REGEX);
  if (tailMatch) {
    const rawKw = tailMatch[1];
    const badge = rawKw === 'CUTI BESAR' ? 'CUBES' : rawKw === 'IZIN SAKIT' ? 'SAKIT' : rawKw;
    const meta = SHIFT_META[badge];
    const tailText = String(tailMatch[2] || '')
      .replace(/^[\s\-–—:()\[\]]+|[\s()\[\]]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const rawDesc = meta ? (tailText ? `${meta.label} ${tailText}` : meta.label) : tailText;
    return makeParsedShiftResult({
      rawValue,
      badge,
      description: formatCleanShiftDescription(badge, rawDesc),
      hours: meta?.hours || 'Tidak bertugas',
      category: resolveNonShiftCategory(badge),
      isCustom: true,
      activeCode: badge,
      readableLabel: tailText
        ? `${meta?.label || badge} (${tailText})`
        : meta?.label || badge,
    });
  }

  // P9. Fallback aman untuk teks bebas / custom (misal LIBURAN, FORKLIFT, ARSIP) tanpa keterangan tambahan
  return makeParsedShiftResult({
    rawValue,
    badge: upper,
    description: '',
    hours: '-',
    category: 'NONE',
    isCustom: true,
    activeCode: upper,
    readableLabel: upper,
  });
}

export function formatCleanShiftDescription(badge, rawDescription) {
  const clean = String(rawDescription ?? '')
    .replace(/\s*•\s*/g, ' ')
    .replace(/\bposisi\s+/gi, '')
    .replace(/\bshift\s+/gi, '')
    .replace(/\bkoordinator\s+lapangan\b/gi, 'KORLAP')
    .replace(/\bassistant\s+supervisor\b/gi, 'Ast. Supervisor')
    .replace(/\bASS\b/gi, 'Ast. SPV')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  const badgeNorm = String(badge ?? '').trim().toLowerCase();
  if (badgeNorm && clean.toLowerCase() === badgeNorm) {
    return '';
  }
  return clean;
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
  if (!dateKey || typeof dateKey !== 'string') return '-';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return '-';
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function formatDateShortUpper(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') return '-';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return '-';
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  const monLabel = MONTH_UPPER_SHORT_ID[monthIdx] || m;
  return `${d} ${monLabel} ${y}`;
}

// '2027-01-01' menjadi 'Jumat, 01 Januari 2027'
export function formatDateFull(dateKey) {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const weekday = WEEKDAYS_ID[getDayOfWeekIndex(year, monthIndex, day)];
  return `${weekday}, ${String(day).padStart(2, '0')} ${MONTH_NAMES_ID[monthIndex]} ${year}`;
}

export function parseDateKey(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') {
    return { year: MIN_YEAR, monthIndex: MIN_MONTH, day: 1 };
  }
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { year: MIN_YEAR, monthIndex: MIN_MONTH, day: 1 };
  }
  return { year: parts[0], monthIndex: parts[1] - 1, day: parts[2] };
}

export function getDayOfWeekIndex(year, monthIndex, day) {
  return new Date(Date.UTC(year, monthIndex, day, 12, 0, 0)).getUTCDay();
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

// Membuat formatter tanggal itu mahal di HP, jadi cukup sekali
let wibFormatter = null;

function extractWibPartsFromDate(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return null;
  try {
    wibFormatter ||= new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = {};
    for (const part of wibFormatter.formatToParts(dateObj)) {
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
  } catch {
    return null;
  }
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

function normalizeShiftCompareToken(val) {
  const s = String(val ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
  if (!s || s === '-' || s === '—') return '';
  return s;
}

export function isNoOpShiftChange(oldRaw, newRaw, parsedOld = null, parsedNew = null) {
  const normOld = normalizeShiftCompareToken(oldRaw);
  const normNew = normalizeShiftCompareToken(newRaw);
  if (!normOld && !normNew) return true;
  if (normOld === normNew) return true;
  if (normOld.replace(/\s*\/\s*/g, '/') === normNew.replace(/\s*\/\s*/g, '/')) {
    return true;
  }
  const pOld = parsedOld || (normOld ? parseShiftCell(oldRaw) : null);
  const pNew = parsedNew || (normNew ? parseShiftCell(newRaw) : null);
  if (
    pOld &&
    pNew &&
    pOld.badge &&
    pNew.badge &&
    pOld.badge === pNew.badge &&
    pOld.category === pNew.category &&
    pOld.description === pNew.description &&
    pOld.hours === pNew.hours
  ) {
    return true;
  }
  return false;
}

export function parseChangelogTimestampMs(input) {
  if (!input) return 0;
  if (input instanceof Date) {
    const t = input.getTime();
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof input === 'number' && Number.isFinite(input)) {
    return input;
  }
  const str = String(input)
    .trim()
    .replace(/\s+WIB$/i, '')
    .replace(/^Diubah\s+/i, '');
  if (!str || str === '-') return 0;

  const dmy = str.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (dmy) {
    return Date.UTC(
      Number(dmy[3]),
      Number(dmy[2]) - 1,
      Number(dmy[1]),
      Number(dmy[4] || 0) - 7,
      Number(dmy[5] || 0),
      Number(dmy[6] || 0)
    );
  }

  const ymdLocal = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (ymdLocal) {
    return Date.UTC(
      Number(ymdLocal[1]),
      Number(ymdLocal[2]) - 1,
      Number(ymdLocal[3]),
      Number(ymdLocal[4] || 0) - 7,
      Number(ymdLocal[5] || 0),
      Number(ymdLocal[6] || 0)
    );
  }

  const parsedMs = Date.parse(str);
  return Number.isNaN(parsedMs) ? 0 : parsedMs;
}

export function cleanAndSortChangelogEntries(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return [];

  const prepared = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object') continue;
    if (isNoOpShiftChange(entry.oldRaw, entry.newRaw)) continue;

    const editedAtMs =
      typeof entry.editedAtMs === 'number' && Number.isFinite(entry.editedAtMs) && entry.editedAtMs > 0
        ? entry.editedAtMs
        : parseChangelogTimestampMs(entry.editedAt);
    const seq = typeof entry._seq === 'number' && Number.isFinite(entry._seq) ? entry._seq : i;

    prepared.push({
      ...entry,
      editedAtMs,
      _seq: seq,
    });
  }

  // Urutkan descending berdasarkan waktu perubahan (terbaru selalu di atas)
  prepared.sort((a, b) => {
    const diffMs = (b.editedAtMs || 0) - (a.editedAtMs || 0);
    if (diffMs !== 0) return diffMs;
    return (b._seq ?? 0) - (a._seq ?? 0);
  });

  const result = [];
  const seenMinuteKeys = new Set();
  const lastKeptByPersonDate = new Map();

  for (const item of prepared) {
    const personKey = item.nik || item.normName || `${item.group || ''}|${item.roleCode || ''}`;
    const normOld = normalizeShiftCompareToken(item.oldRaw);
    const normNew = normalizeShiftCompareToken(item.newRaw);
    const minuteKey =
      item.editedAt && item.editedAt !== '-'
        ? item.editedAt
        : String(Math.floor((item.editedAtMs || 0) / 60000));
    const exactKey = `${personKey}|${item.dateKey}|${normOld}|${normNew}|${minuteKey}`;
    if (seenMinuteKeys.has(exactKey)) continue;

    const personDateKey = `${personKey}|${item.dateKey}`;
    const prevKept = lastKeptByPersonDate.get(personDateKey);
    if (
      prevKept &&
      prevKept.normOld === normOld &&
      prevKept.normNew === normNew &&
      prevKept.editedAtMs > 0 &&
      item.editedAtMs > 0 &&
      Math.abs(prevKept.editedAtMs - item.editedAtMs) <= 90000
    ) {
      continue;
    }

    seenMinuteKeys.add(exactKey);
    lastKeptByPersonDate.set(personDateKey, {
      normOld,
      normNew,
      editedAtMs: item.editedAtMs,
    });
    result.push(item);
  }

  return result;
}

export function getRealCurrentContext() {
  const wib = getRealWibNow();
  const [rawY, rawM] = wib.dateKey.split('-').map(Number);
  const realYear = Math.max(MIN_YEAR, rawY || MIN_YEAR);
  const realMonthIndex = rawY < MIN_YEAR ? MIN_MONTH : Math.max(0, Math.min(11, (rawM || 1) - 1));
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

export function getRealWibNow(referenceDate = new Date()) {
  const targetDate = referenceDate instanceof Date ? referenceDate : new Date(referenceDate || Date.now());
  return (
    extractWibPartsFromDate(targetDate) || {
      dateKey: '2027-01-01',
      formattedDate: '01/01/2027',
      formattedTimestamp: '01/01/2027 00:00',
    }
  );
}

// Payload kosong sebelum sync pertama. Daftar personil & jadwal hanya berasal dari Hub;
// jangan menaruh nama, NIK, atau jadwal asli di repo publik.
export const DEFAULT_RAW_HUB_PAYLOAD = {
  ok: true,
  app: 'myShift',
  lastSync: null,
  roles: [],
  schedules: [],
  logs: [],
  holidays: [],
};

/* ==========================================================================
   GAS Hub Normalizer & Strict TKO Shift Filtering
   ========================================================================== */

export function isExcludedNormalDayRole(roleCodeInput) {
  const roleCode = normalizeRoleCode(roleCodeInput);
  return (
    roleCode === 'AVP' ||
    roleCode === 'JAVP' ||
    roleCode === 'ND' ||
    roleCode === 'NORMAL DAY' ||
    roleCode.startsWith('ND ') ||
    roleCode.startsWith('ND/') ||
    roleCode.startsWith('ND-')
  );
}

export function isEligibleTkoRoleEntry(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const nik = String(entry.nik ?? '').trim();
  if (!/^\d+$/.test(nik)) return false; // kecualikan TKNO berawalan huruf K
  const group = String(entry.group ?? entry.grup ?? '')
    .trim()
    .toUpperCase();
  if (!SHIFT_GROUPS.includes(group)) return false;
  if (isExcludedNormalDayRole(entry.roleCode || entry.jabatan)) return false;
  return true;
}

const FIXED_GREGORIAN_MONTH_DAYS = new Set(['01-01', '05-01', '06-01', '08-17', '12-25']);

export function isFixedGregorianHolidayDateKey(dateKey) {
  if (!dateKey || typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return false;
  }
  return FIXED_GREGORIAN_MONTH_DAYS.has(dateKey.slice(5));
}

export function isCutiBersamaName(rawName) {
  return /\bcuti\s+bersama\b/i.test(String(rawName ?? ''));
}

export function cleanHolidayName(rawName, isTentative = false) {
  if (isCutiBersamaName(rawName)) return '';
  let text = String(rawName ?? '')
    .replace(/\*/g, '')
    .replace(/\s*•\s*/g, ' ')
    .replace(/^(?:Hari\s+Libur\s+Nasional|Libur\s+Nasional)\s+/i, '')
    .replace(/\bHari\s+Raya\s+(Idul\s*fitri|Idul\s*adha)\b/gi, '$1')
    .replace(/\bIdul\s+Fitri\b/gi, 'Idulfitri')
    .replace(/\bIdul\s+Adha\b/gi, 'Iduladha')
    .replace(/\bIsra['’]?\s*Mi'?raj\b/gi, 'Isra Mikraj')
    .replace(/\bTahun\s+Baru\s+Saka\b/gi, 'Saka')
    .replace(/\bHijriah\b/gi, 'H')
    .replace(/\s*\(Paskah\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';
  const maxBaseLen = isTentative ? 30 : 31;
  if (text.length > maxBaseLen) {
    const sliced = text.slice(0, maxBaseLen);
    const lastSpace = sliced.lastIndexOf(' ');
    text = (lastSpace >= Math.floor(maxBaseLen * 0.6) ? sliced.slice(0, lastSpace) : sliced).trim();
  }
  return isTentative ? `${text}*` : text;
}

export function normalizeHolidaysList(rawHolidays) {
  const result = [];
  const seen = new Set();

  if (Array.isArray(rawHolidays)) {
    for (const item of rawHolidays) {
      if (!item || typeof item !== 'object') continue;
      const dateKey = normalizeDateKeyWib(item.dateKey || item.date || item.tanggal);
      const rawName = String(item.name || item.title || item.label || item.keterangan || '').trim();
      if (!dateKey || !rawName || isCutiBersamaName(rawName) || seen.has(dateKey)) continue;
      const name = cleanHolidayName(rawName, false);
      if (!name) continue;
      seen.add(dateKey);
      result.push({ dateKey, name, isTentative: false });
    }
  } else if (rawHolidays && typeof rawHolidays === 'object') {
    for (const [k, v] of Object.entries(rawHolidays)) {
      const dateKey = normalizeDateKeyWib(k);
      const rawName = String(v ?? '').trim();
      if (!dateKey || !rawName || isCutiBersamaName(rawName) || seen.has(dateKey)) continue;
      const name = cleanHolidayName(rawName, false);
      if (!name) continue;
      seen.add(dateKey);
      result.push({ dateKey, name, isTentative: false });
    }
  }

  return result.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

export function mergeHolidaysByYear(existingHolidays, incomingHolidays) {
  const existingNorm = normalizeHolidaysList(existingHolidays);
  const incomingNorm = normalizeHolidaysList(incomingHolidays);

  const byYear = new Map();
  for (const item of existingNorm) {
    const yr = item.dateKey.slice(0, 4);
    if (!byYear.has(yr)) byYear.set(yr, []);
    byYear.get(yr).push(item);
  }

  const incomingByYear = new Map();
  for (const item of incomingNorm) {
    const yr = item.dateKey.slice(0, 4);
    if (!incomingByYear.has(yr)) incomingByYear.set(yr, []);
    incomingByYear.get(yr).push(item);
  }

  for (const [yr, list] of incomingByYear.entries()) {
    if (list.length > 0) {
      byYear.set(yr, list);
    }
  }

  const merged = [];
  for (const list of byYear.values()) {
    merged.push(...list);
  }
  return merged.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

export function normalizeHubData(rawPayload, sourceMode = 'baseline', prevHub = null) {
  const hasValidShape =
    rawPayload &&
    typeof rawPayload === 'object' &&
    Array.isArray(rawPayload.roles) &&
    Array.isArray(rawPayload.schedules);

  const source = hasValidShape ? rawPayload : DEFAULT_RAW_HUB_PAYLOAD;
  const effectiveSource = hasValidShape ? sourceMode : 'baseline';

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
    roles.push({
      period,
      group,
      roleCode,
      roleLabel,
      nik,
      name,
      normName: normalizePersonName(name),
    });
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
      ? s.days.map((d) => String(d ?? '').trim())
      : [];
    schedules.push({
      period,
      group,
      roleCode,
      roleLabel,
      nik,
      name,
      normName: normalizePersonName(name),
      days,
    });
  }

  const rawLogs = [];
  const rawLogSource = Array.isArray(source.logs) ? source.logs : [];
  const tempHubForRole = { roles, schedules };
  for (let idx = 0; idx < rawLogSource.length; idx += 1) {
    const l = rawLogSource[idx];
    if (!l || typeof l !== 'object') continue;
    const dateKey = normalizeDateKeyWib(l.dateKey || l.date || l.tanggal);
    const period = normalizePeriodKey(l.period) || (dateKey ? dateKey.slice(0, 7) : null);
    if (!period || !dateKey) continue;
    const group = String(l.group ?? l.grup ?? '').trim().toUpperCase();
    const roleCode = normalizeRoleCode(l.roleCode || l.jabatan);
    const nik = String(l.nik ?? '').trim();
    const name = String(l.name ?? l.nama ?? '').trim();
    const normName = normalizePersonName(name);
    const resolvedPeriodRole = resolvePersonCanonicalRoleForPeriod(
      { nik, name, normName },
      period,
      tempHubForRole
    );
    const parseCtx = {
      personRoleCode: resolvedPeriodRole?.rawCode || roleCode,
      personRoleLabel: resolvedPeriodRole?.label || '',
    };
    const rawOld = String(l.oldCode ?? l.oldValue ?? l.from ?? l.before ?? '').trim();
    const rawNew = String(l.newCode ?? l.newValue ?? l.to ?? l.after ?? '').trim();
    const parsedOld = parseShiftCell(rawOld, parseCtx);
    const parsedNew = parseShiftCell(rawNew, parseCtx);
    if (isNoOpShiftChange(rawOld, rawNew, parsedOld, parsedNew)) continue;
    const rawTimestamp = l.editedAt || l.timestamp || l.updatedAt || l.createdAt;
    const editedAt = formatTimestampNoWib(rawTimestamp);
    const editedAtMs = parseChangelogTimestampMs(rawTimestamp || editedAt);
    const note = String(l.note ?? l.reason ?? l.keterangan ?? '').trim();
    rawLogs.push({
      period,
      dateKey,
      group: SHIFT_GROUPS.includes(group) ? group : '',
      roleCode,
      nik,
      name,
      normName,
      oldRaw: rawOld || '-',
      newRaw: rawNew || '-',
      oldCode: parsedOld.badge || '-',
      newCode: parsedNew.badge || '-',
      oldCategory: parsedOld.category,
      newCategory: parsedNew.category,
      oldReadable: parsedOld.readableLabel || parsedOld.badge || '-',
      newReadable: parsedNew.readableLabel || parsedNew.badge || '-',
      editedAt,
      editedAtMs,
      _seq: idx,
      note,
    });
  }
  const logs = cleanAndSortChangelogEntries(rawLogs).map((entry) => ({
    ...entry,
    dedupKey: buildChangelogEntryDedupKey(entry),
  }));

  // Bangun daftar personil unik dari roles (prioritas periode terbaru, fallback schedules)
  const personMap = new Map();
  const sortedRoles = [...roles].sort((a, b) => a.period.localeCompare(b.period));
  for (const r of sortedRoles) {
    personMap.set(r.nik, {
      nik: r.nik,
      nama: r.name,
      normName: r.normName,
      grup: r.group,
      roleCode: r.roleCode,
      roleLabel: r.roleLabel,
    });
  }
  for (const s of schedules) {
    if (!personMap.has(s.nik)) {
      if (isExcludedNormalDayRole(s.roleCode)) continue;
      const hasCoreShiftOrLeave = s.days.some((rawCell) => {
        const trimmed = String(rawCell ?? '').trim();
        if (!trimmed || trimmed === '-' || trimmed === '—') return false;
        const parsed = parseShiftCell(trimmed);
        return Boolean(parsed.badge && parsed.badge !== 'ND' && parsed.category !== 'ND');
      });
      if (!hasCoreShiftOrLeave) continue;
      personMap.set(s.nik, {
        nik: s.nik,
        nama: s.name,
        normName: s.normName,
        grup: s.group,
        roleCode: s.roleCode,
        roleLabel: s.roleLabel,
      });
    }
  }

  const personnel = Array.from(personMap.values()).sort((a, b) =>
    a.nama.localeCompare(b.nama, 'id')
  );

  const holidays = prevHub?.holidays
    ? mergeHolidaysByYear(prevHub.holidays, source.holidays)
    : normalizeHolidaysList(source.holidays);
  const holidaysByYear = new Map();
  for (const h of holidays) {
    const yr = Number(h.dateKey.slice(0, 4));
    if (!holidaysByYear.has(yr)) holidaysByYear.set(yr, []);
    holidaysByYear.get(yr).push(h);
  }

  const lastSyncFormatted = source.lastSync ? formatTimestampNoWib(source.lastSync) : '-';

  return {
    sourceMode: effectiveSource,
    lastSync: source.lastSync || null,
    lastSyncFormatted,
    roles,
    schedules,
    logs,
    holidays,
    holidaysByYear,
    personnel,
    publishedPeriods: new Set(schedules.map((s) => s.period)),
  };
}

/* ==========================================================================
   28-Day Fixed Standard Yearly Rotation (Anchor 2027-01-01, Indeks 10)
   Independen dari GAS Hub dan hanya kode baku P, S, M, OFF (tanpa I / II)
   ========================================================================== */

const ANCHOR_DAY_UTC = Math.floor(Date.UTC(2027, 0, 1) / 86400000); // 2027-01-01 (Jumat)
const ANCHOR_INDEX = 10;

const CYCLE_28_STANDARD = [
  'OFF', 'M', 'M', 'OFF', 'P', 'P', 'P',
  'S', 'S', 'OFF', 'M', 'M', 'M', 'OFF',
  'P', 'P', 'S', 'S', 'OFF', 'OFF', 'M',
  'M', 'OFF', 'P', 'P', 'S', 'S', 'S',
];

const GROUP_PHASE_OFFSET = {
  A: 0,  // 2027-01-01 (idx 10): M, M, M, OFF, P, P, S, S, OFF, OFF...
  C: 7,  // 2027-01-01 (idx 17): S, OFF, OFF, M, M, OFF, P, P, S, S, S...
  D: 14, // 2027-01-01 (idx 24): P, S, S, S, OFF, M, M, OFF, P, P, P...
  B: 21, // 2027-01-01 (idx 3):  OFF, P, P, P, S, S, OFF, M, M, M...
};

export function getGroupRotationShiftCode(grup, year, monthIndex, day) {
  const targetUtcDay = Math.floor(Date.UTC(year, monthIndex, day) / 86400000);
  const diffDays = targetUtcDay - ANCHOR_DAY_UTC;
  const groupOffset = GROUP_PHASE_OFFSET[grup] ?? 0;
  const idx = (((ANCHOR_INDEX + diffDays + groupOffset) % 28) + 28) % 28;
  return CYCLE_28_STANDARD[idx];
}

export function getYearlyDayShiftCode(grup, year, monthIndex, day) {
  return getGroupRotationShiftCode(grup, year, monthIndex, day);
}

/* ==========================================================================
   Cuti Bersama (SKB 2027). Hub membuangnya karena bukan tanggal merah.
   `isOfficial: false`: menunggu surat keputusan perusahaan, lemburnya seperti hari biasa.
   `isOfficial: true`: resmi diliburkan, angkanya merah dan lemburnya seperti tanggal merah.
   Batal diliburkan: hapus tanggalnya. Tambah daftar tahun berikutnya setelah SKB-nya terbit.
   ========================================================================== */
export const JOINT_LEAVES = {
  '2027-02-05': { name: 'Cuti Bersama Imlek', isOfficial: false },
  '2027-03-09': { name: 'Cuti Bersama Idulfitri', isOfficial: false },
  '2027-03-12': { name: 'Cuti Bersama Idulfitri', isOfficial: false },
  '2027-03-15': { name: 'Cuti Bersama Idulfitri', isOfficial: false },
  '2027-03-25': { name: 'Cuti Bersama Wafat Yesus Kristus', isOfficial: false },
  '2027-05-18': { name: 'Cuti Bersama Iduladha', isOfficial: false },
  '2027-05-19': { name: 'Cuti Bersama Waisak', isOfficial: false },
  '2027-12-24': { name: 'Cuti Bersama Natal', isOfficial: false },
};

export const JOINT_LEAVE_FOOTNOTE = '* Tentative: menunggu surat keputusan perusahaan';

/** 'pending', 'official', atau '' bila bukan cuti bersama (tanggal merah didahulukan). */
export function getJointLeaveStatus(dateKey, hubData = null) {
  if (!(dateKey in JOINT_LEAVES) || isHolidayDateKey(dateKey, hubData)) return '';
  return JOINT_LEAVES[dateKey].isOfficial ? 'official' : 'pending';
}

/** Nama cuti bersama untuk keterangan; berakhiran * selama belum resmi, sama seperti libur tentative. */
export function getJointLeaveName(dateKey, hubData = null) {
  const status = getJointLeaveStatus(dateKey, hubData);
  return status && `${JOINT_LEAVES[dateKey].name}${status === 'pending' ? '*' : ''}`;
}

/** Tanggal merah dan cuti bersama, urut tanggal. `prefix`: '2027' atau '2027-03'. */
export function getHolidayListWithJointLeaves(prefix, hubData = null) {
  const jointLeaves = Object.keys(JOINT_LEAVES)
    .filter((dateKey) => dateKey.startsWith(prefix) && getJointLeaveStatus(dateKey, hubData))
    .map((dateKey) => ({ dateKey, name: getJointLeaveName(dateKey, hubData), isJointLeave: true }));
  return [...getHolidaysForYear(Number(prefix.slice(0, 4)), hubData).filter((h) => h.dateKey.startsWith(prefix)), ...jointLeaves].sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey)
  );
}

/* ==========================================================================
   National Holidays (Hub Priority -> WIB-Locked Cross-Year Native Fallback)
   Calibrated to SKB 2027 (tanpa Cuti Bersama). Non-Masehi >= 2028 bertanda (*).
   ========================================================================== */

export const TENTATIVE_HOLIDAY_FOOTNOTE =
  '* Tentative: perkiraan kalkulator, menunggu keputusan resmi SKB';

// Nama ringkasnya sama dengan formatHubHolidayLabel_ di gas/Hub.gs, supaya semua tahun seragam
const SKB_2027_HOLIDAYS = [
  { dateKey: '2027-01-01', name: 'Tahun Baru' },
  { dateKey: '2027-01-05', name: 'Isra Mikraj 1448 H' },
  { dateKey: '2027-02-06', name: 'Tahun Baru Imlek 2578 Kongzili' },
  { dateKey: '2027-03-08', name: 'Nyepi Saka 1949' },
  { dateKey: '2027-03-10', name: 'Idulfitri 1448 H' },
  { dateKey: '2027-03-11', name: 'Idulfitri 1448 H' },
  { dateKey: '2027-03-26', name: 'Wafat Yesus Kristus' },
  { dateKey: '2027-03-28', name: 'Paskah' },
  { dateKey: '2027-05-01', name: 'Hari Buruh' },
  { dateKey: '2027-05-06', name: 'Kenaikan Yesus Kristus' },
  { dateKey: '2027-05-17', name: 'Iduladha 1448 H' },
  { dateKey: '2027-05-20', name: 'Waisak 2571 BE' },
  { dateKey: '2027-06-01', name: 'Harlah Pancasila' },
  { dateKey: '2027-06-06', name: 'Tahun Baru Islam 1449 H' },
  { dateKey: '2027-08-15', name: 'Maulid Nabi 1449 H' },
  { dateKey: '2027-08-17', name: 'HUT RI' },
  { dateKey: '2027-12-25', name: 'Natal' },
  { dateKey: '2027-12-26', name: 'Isra Mikraj 1449 H' },
].map((item) => ({
  dateKey: item.dateKey,
  name: cleanHolidayName(item.name, false),
  isTentative: false,
}));

const ASTRO_DEG_TO_RAD = Math.PI / 180;
const nativeHolidayCacheByYear = new Map();

function astroSinD(deg) {
  return Math.sin(deg * ASTRO_DEG_TO_RAD);
}

function astroCosD(deg) {
  return Math.cos(deg * ASTRO_DEG_TO_RAD);
}

function astroNorm360(deg) {
  return ((deg % 360) + 360) % 360;
}

function trueMoonPhaseJd(k, phase) {
  const kf = k + phase;
  const T = kf / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  const jde =
    2451550.09766 +
    29.530588861 * kf +
    0.00015437 * T2 -
    0.00000015 * T3 +
    0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = astroNorm360(2.5534 + 29.1053567 * kf - 0.0000014 * T2 - 0.00000011 * T3);
  const Mp = astroNorm360(
    201.5643 + 385.81693528 * kf + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4
  );
  const F = astroNorm360(
    160.7108 + 390.67050284 * kf - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4
  );
  const Om = astroNorm360(124.7746 - 1.56375588 * kf + 0.0020672 * T2 + 0.00000215 * T3);

  const corr =
    phase === 0
      ? -0.4072 * astroSinD(Mp) +
        0.17241 * E * astroSinD(M) +
        0.01608 * astroSinD(2 * Mp) +
        0.01039 * astroSinD(2 * F) +
        0.00739 * E * astroSinD(Mp - M) -
        0.00514 * E * astroSinD(Mp + M) +
        0.00208 * E * E * astroSinD(2 * M) -
        0.00111 * astroSinD(Mp - 2 * F) -
        0.00057 * astroSinD(Mp + 2 * F) +
        0.00056 * E * astroSinD(2 * Mp + M) -
        0.00042 * astroSinD(3 * Mp) +
        0.00042 * E * astroSinD(M + 2 * F) +
        0.00038 * E * astroSinD(M - 2 * F) -
        0.00024 * E * astroSinD(2 * Mp - M) -
        0.00017 * astroSinD(Om) -
        0.00007 * astroSinD(Mp + 2 * M)
      : -0.40614 * astroSinD(Mp) +
        0.17302 * E * astroSinD(M) +
        0.01614 * astroSinD(2 * Mp) +
        0.01043 * astroSinD(2 * F) +
        0.00734 * E * astroSinD(Mp - M) -
        0.00515 * E * astroSinD(Mp + M) +
        0.00209 * E * E * astroSinD(2 * M) -
        0.00111 * astroSinD(Mp - 2 * F) -
        0.00057 * astroSinD(Mp + 2 * F) +
        0.00056 * E * astroSinD(2 * Mp + M) -
        0.00042 * astroSinD(3 * Mp) +
        0.00042 * E * astroSinD(M + 2 * F) +
        0.00038 * E * astroSinD(M - 2 * F) -
        0.00024 * E * astroSinD(2 * Mp - M) -
        0.00017 * astroSinD(Om) -
        0.00007 * astroSinD(Mp + 2 * M);

  return jde + corr - 69 / 86400; // TT -> UT1
}

function jdToZInTz(jd, tzHours) {
  return Math.floor(jd + 0.5 + tzHours / 24);
}

function zToCalendarParts(z) {
  const alpha = Math.floor((z - 1867216.25) / 36524.25);
  const A = z + 1 + alpha - Math.floor(alpha / 4);
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  return {
    z,
    year,
    month,
    day,
    dateKey: `${year}-${pad2(month)}-${pad2(day)}`,
  };
}

function calendarToZ(year, month, day) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524;
}

function sunEclipticLonDeg(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = astroNorm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = astroNorm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C =
    (1.914602 - 0.004817 * T) * astroSinD(M) +
    (0.019993 - 0.000101 * T) * astroSinD(2 * M) +
    0.000289 * astroSinD(3 * M);
  return astroNorm360(L0 + C);
}

function moonSunElongationDeg(jd) {
  const T = (jd - 2451545.0) / 36525;
  const D = astroNorm360(
    297.8501921 +
      445267.1114034 * T -
      0.0018819 * T * T +
      (T * T * T) / 545868 -
      (T * T * T * T) / 113065000
  );
  const M = astroNorm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
  const Mp = astroNorm360(
    134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + (T * T * T) / 69699
  );
  const F = astroNorm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T);

  const moonLonOffset =
    6.288774 * astroSinD(Mp) +
    1.274027 * astroSinD(2 * D - Mp) +
    0.658314 * astroSinD(2 * D) +
    0.213618 * astroSinD(2 * Mp) -
    0.185116 * astroSinD(M) -
    0.114332 * astroSinD(2 * F);
  const sunEqCenter = 1.914602 * astroSinD(M) + 0.019993 * astroSinD(2 * M);
  const dLon = D + moonLonOffset - sunEqCenter;
  const moonLat =
    5.128122 * astroSinD(F) +
    0.280602 * astroSinD(Mp + F) +
    0.277693 * astroSinD(Mp - F);
  const cosPsi = astroCosD(dLon) * astroCosD(moonLat);
  return Math.acos(Math.max(-1, Math.min(1, cosPsi))) / ASTRO_DEG_TO_RAD;
}

function getHijriMonthStartWibZ(hijriYear, hijriMonth) {
  // Referensi 1 Muharam 1449 H = 2027-06-06 (k ≈ 339 saat New Moon Mei/Jun 2027)
  const monthsSince1449_01 = (hijriYear - 1449) * 12 + (hijriMonth - 1);
  const estJd = 2461563.5 + monthsSince1449_01 * 29.530588861;
  let k = Math.round((estJd - 2451550.09766) / 29.530588861) - 1;
  let nmJd = trueMoonPhaseJd(k, 0);
  const targetWindowJd = estJd - 15;
  while (nmJd < targetWindowJd) {
    k += 1;
    nmJd = trueMoonPhaseJd(k, 0);
  }
  const zWib = jdToZInTz(nmJd, 7);
  // Sunset Jakarta ~18:00 WIB = 11:00 UTC -> z - 0.5 + 11/24
  const sunsetJd = zWib - 0.5 + 11 / 24;
  if (nmJd < sunsetJd && moonSunElongationDeg(sunsetJd) >= 6.35) {
    return zWib + 1;
  }
  return zWib + 2;
}

function computeEasterZ(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return calendarToZ(year, month, day);
}

function computeChineseNewYearDateKey(year) {
  const prevSolsticeZ = calendarToZ(year - 1, 12, 21);
  const kBase = Math.floor((year - 2000) * 12.3685) - 4;
  const newMoons = [];
  for (let k = kBase; k <= kBase + 18; k += 1) {
    const jd = trueMoonPhaseJd(k, 0);
    const z8 = jdToZInTz(jd, 8);
    newMoons.push({ k, jd, z8 });
  }

  let m11Idx = -1;
  for (let i = 0; i < newMoons.length - 1; i += 1) {
    // Bulan ke-11 Imlek memuat Winter Solstice (~21 Des UTC+8)
    const startZ = newMoons[i].z8;
    const endZ = newMoons[i + 1].z8;
    if (prevSolsticeZ >= startZ - 2 && prevSolsticeZ < endZ) {
      let hasSolstice = false;
      for (let z = startZ; z < endZ; z += 1) {
        const lonStart = sunEclipticLonDeg(z - 0.5 - 8 / 24);
        const lonEnd = sunEclipticLonDeg(z + 0.5 - 8 / 24);
        if (lonStart <= 270 && lonEnd >= 270) {
          hasSolstice = true;
          break;
        }
      }
      if (hasSolstice) {
        m11Idx = i;
        break;
      }
    }
  }
  if (m11Idx < 0) {
    const fallback = newMoons.find((nm) => zToCalendarParts(nm.z8).year === year && zToCalendarParts(nm.z8).month <= 2);
    return fallback ? zToCalendarParts(fallback.z8).dateKey : `${year}-02-01`;
  }

  // Cari 2 bulan setelah m11; cek apakah ada bulan kabisat tanpa zhongqi di antara dua titik balik matahari
  let m11NextIdx = -1;
  const nextSolsticeZ = calendarToZ(year, 12, 21);
  for (let i = m11Idx + 12; i < newMoons.length - 1; i += 1) {
    const startZ = newMoons[i].z8;
    const endZ = newMoons[i + 1].z8;
    if (nextSolsticeZ >= startZ - 2 && nextSolsticeZ < endZ) {
      m11NextIdx = i;
      break;
    }
  }

  let offset = 2;
  if (m11NextIdx - m11Idx === 13) {
    const isLeapMoon = (idx) => {
      const sLon = sunEclipticLonDeg(newMoons[idx].jd);
      const eLon = sunEclipticLonDeg(newMoons[idx + 1].jd);
      return Math.floor(sLon / 30) === Math.floor(eLon / 30);
    };
    if (isLeapMoon(m11Idx + 1) || isLeapMoon(m11Idx + 2)) {
      offset = 3;
    }
  }
  return zToCalendarParts(newMoons[m11Idx + offset].z8).dateKey;
}

function computeNyepiDateKey(year) {
  const kStart = Math.floor((year - 2000) * 12.3685) - 2;
  for (let k = kStart; k <= kStart + 10; k += 1) {
    const nmJd = trueMoonPhaseJd(k, 0);
    const cal = zToCalendarParts(jdToZInTz(nmJd, 7));
    if (cal.year === year && cal.month === 3) {
      return zToCalendarParts(cal.z + 1).dateKey;
    }
  }
  return `${year}-03-21`;
}

function computeWaisakDateKey(year) {
  const kStart = Math.floor((year - 2000) * 12.3685);
  let lastMayKey = null;
  for (let k = kStart; k <= kStart + 10; k += 1) {
    const fmJd = trueMoonPhaseJd(k, 0.5);
    const cal = zToCalendarParts(jdToZInTz(fmJd, 7));
    if (cal.year === year && cal.month === 5) {
      lastMayKey = cal.dateKey;
    }
  }
  return lastMayKey || `${year}-05-15`;
}

export function generateNativeHolidaysForYear(year) {
  const y = Number(year);
  if (!Number.isFinite(y) || y < MIN_YEAR) return [];
  if (y === 2027) return SKB_2027_HOLIDAYS;
  if (nativeHolidayCacheByYear.has(y)) {
    return nativeHolidayCacheByYear.get(y);
  }

  const isTentativeNonMasehi = y >= 2028;
  const byDate = new Map();
  const addHoliday = (dateKey, rawName, isFixedGregorian = false) => {
    if (!dateKey || !dateKey.startsWith(`${y}-`) || byDate.has(dateKey)) return;
    const tentative = Boolean(isTentativeNonMasehi && !isFixedGregorian);
    const name = cleanHolidayName(rawName, tentative);
    if (!name) return;
    byDate.set(dateKey, { dateKey, name, isTentative: tentative });
  };

  // 1. Hari Libur Masehi Tetap (tanpa tanda *)
  addHoliday(`${y}-01-01`, 'Tahun Baru', true);
  addHoliday(`${y}-05-01`, 'Hari Buruh', true);
  addHoliday(`${y}-06-01`, 'Harlah Pancasila', true);
  addHoliday(`${y}-08-17`, 'HUT RI', true);
  addHoliday(`${y}-12-25`, 'Natal', true);

  // 2. Paskah (Computus Gregorian, tanda * untuk 2028+)
  const easterZ = computeEasterZ(y);
  addHoliday(zToCalendarParts(easterZ - 2).dateKey, 'Wafat Yesus Kristus');
  addHoliday(zToCalendarParts(easterZ).dateKey, 'Paskah');
  addHoliday(zToCalendarParts(easterZ + 39).dateKey, 'Kenaikan Yesus Kristus');

  // 3. Imlek, Nyepi (Saka), Waisak (BE)
  addHoliday(computeChineseNewYearDateKey(y), `Tahun Baru Imlek ${y + 551} Kongzili`);
  addHoliday(computeNyepiDateKey(y), `Nyepi Saka ${y - 78}`);
  addHoliday(computeWaisakDateKey(y), `Waisak ${y + 544} BE`);

  // 4. Hijriah (aturan visibilitas MABIMS Jakarta sunset 18:00 WIB)
  const approxHijriYear = Math.floor((y - 622) * 1.03069) + 1;
  for (let hy = approxHijriYear - 3; hy <= approxHijriYear + 2; hy += 1) {
    addHoliday(zToCalendarParts(getHijriMonthStartWibZ(hy, 7) + 26).dateKey, `Isra Mikraj ${hy} H`);
    const idulfitri1Z = getHijriMonthStartWibZ(hy, 10);
    addHoliday(zToCalendarParts(idulfitri1Z).dateKey, `Idulfitri ${hy} H`);
    addHoliday(zToCalendarParts(idulfitri1Z + 1).dateKey, `Idulfitri ${hy} H`);
    addHoliday(zToCalendarParts(getHijriMonthStartWibZ(hy, 12) + 9).dateKey, `Iduladha ${hy} H`);
    addHoliday(zToCalendarParts(getHijriMonthStartWibZ(hy, 1)).dateKey, `Tahun Baru Islam ${hy} H`);
    addHoliday(zToCalendarParts(getHijriMonthStartWibZ(hy, 3) + 11).dateKey, `Maulid Nabi ${hy} H`);
  }

  const sorted = Array.from(byDate.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  nativeHolidayCacheByYear.set(y, sorted);
  return sorted;
}

export function getHolidaysForYear(year, hubData = null) {
  const gasYearList = hubData?.holidaysByYear?.get?.(year);
  if (Array.isArray(gasYearList) && gasYearList.length > 0) {
    return gasYearList;
  }
  return generateNativeHolidaysForYear(year);
}

export function getHolidayMapForYear(year, hubData = null) {
  const map = {};
  for (const h of getHolidaysForYear(year, hubData)) {
    map[h.dateKey] = h.name;
  }
  return map;
}

export function getHolidaysForMonth(year, monthIndex, hubData = null) {
  const prefix = makeMonthKey(year, monthIndex);
  return getHolidaysForYear(year, hubData).filter((h) => h.dateKey.startsWith(prefix));
}

export function isHolidayDateKey(dateKey, hubData = null) {
  if (!dateKey || typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return false;
  }
  const year = Number(dateKey.slice(0, 4));
  if (!Number.isFinite(year)) return false;
  return Boolean(getHolidayMapForYear(year, hubData)[dateKey]);
}

/* ==========================================================================
   Schedule, Role & Changelog Resolvers
   Prioritas NIK, lalu fallback nama ternormalisasi + period + group + jabatan
   ========================================================================== */

export function getPersonnelByNik(nik, hubData = null) {
  const list = hubData?.personnel || normalizeHubData(DEFAULT_RAW_HUB_PAYLOAD).personnel;
  if (!list || list.length === 0) return null;
  if (!nik) return list[0];
  // NIK tak ditemukan wajib null, jangan jatuh ke jadwal orang lain
  return list.find((p) => p.nik === nik) || null;
}

export function getActiveAssignmentForMonth(person, year, monthIndex, hubData) {
  if (!person || !hubData) return null;
  const period = makeMonthKey(year, monthIndex);
  const personNormName = person.normName || normalizePersonName(person.nama);

  // 1. Prioritas NIK di roles
  const roleByNik = hubData.roles.find((r) => r.period === period && r.nik === person.nik);
  if (roleByNik) {
    return {
      period,
      group: roleByNik.group,
      roleCode: roleByNik.roleCode,
      roleLabel: roleByNik.roleLabel,
    };
  }

  // 2. Fallback nama ternormalisasi di roles
  const roleByName =
    personNormName &&
    hubData.roles.find((r) => r.period === period && r.normName === personNormName);
  if (roleByName) {
    return {
      period,
      group: roleByName.group,
      roleCode: roleByName.roleCode,
      roleLabel: roleByName.roleLabel,
    };
  }

  // 3. Prioritas NIK di schedules
  const schedByNik = hubData.schedules.find((s) => s.period === period && s.nik === person.nik);
  if (schedByNik) {
    return {
      period,
      group: schedByNik.group,
      roleCode: schedByNik.roleCode,
      roleLabel: schedByNik.roleLabel,
    };
  }

  // 4. Fallback nama ternormalisasi di schedules
  const schedByName =
    personNormName &&
    hubData.schedules.find((s) => s.period === period && s.normName === personNormName);
  if (schedByName) {
    return {
      period,
      group: schedByName.group,
      roleCode: schedByName.roleCode,
      roleLabel: schedByName.roleLabel,
    };
  }

  return null;
}

export function getScheduleRecordForMonth(person, year, monthIndex, hubData) {
  if (!person || !hubData) return null;
  const period = makeMonthKey(year, monthIndex);
  const personNormName = person.normName || normalizePersonName(person.nama);
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);

  if (assignment) {
    const exactNik = hubData.schedules.find(
      (s) =>
        s.period === assignment.period &&
        s.group === assignment.group &&
        s.roleCode === assignment.roleCode &&
        s.nik === person.nik
    );
    if (exactNik) return exactNik;

    const exactName =
      personNormName &&
      hubData.schedules.find(
        (s) =>
          s.period === assignment.period &&
          s.group === assignment.group &&
          s.roleCode === assignment.roleCode &&
          s.normName === personNormName
      );
    if (exactName) return exactName;

    const byPosition = hubData.schedules.find(
      (s) =>
        s.period === assignment.period &&
        s.group === assignment.group &&
        s.roleCode === assignment.roleCode
    );
    if (byPosition) return byPosition;
  }

  return (
    hubData.schedules.find((s) => s.period === period && s.nik === person.nik) ||
    (personNormName &&
      hubData.schedules.find((s) => s.period === period && s.normName === personNormName)) ||
    null
  );
}

export function isMonthPublished(year, monthIndex, hubData) {
  if (year < MIN_YEAR || !hubData) return false;
  return hubData.publishedPeriods.has(makeMonthKey(year, monthIndex));
}

// Hasil per personil & bulan disimpan selama objek hubData sama. Sync membuat hubData baru,
// jadi simpanan lama otomatis tidak terpakai. Hasilnya dipakai bersama: jangan diubah pemanggil.
const monthMemoByHub = new WeakMap();

function memoizeMonth(kind, person, year, monthIndex, hubData, compute) {
  if (!person || !hubData) return compute();
  let memo = monthMemoByHub.get(hubData);
  if (!memo) monthMemoByHub.set(hubData, (memo = new Map()));
  const key = [kind, person.nik, person.normName || person.nama, year, monthIndex].join('|');
  if (!memo.has(key)) memo.set(key, compute());
  return memo.get(key);
}

export function getChangelogForMonth(person, year, monthIndex, hubData) {
  return memoizeMonth('log', person, year, monthIndex, hubData, () =>
    computeChangelogForMonth(person, year, monthIndex, hubData)
  );
}

function computeChangelogForMonth(person, year, monthIndex, hubData) {
  if (!person || !hubData || !Array.isArray(hubData.logs)) return [];
  const period = makeMonthKey(year, monthIndex);
  const personNormName = person.normName || normalizePersonName(person.nama);
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);

  const matched = hubData.logs.filter((log) => {
    if (log.period !== period) return false;
    if (log.nik) return log.nik === person.nik;
    if (log.normName && personNormName) {
      if (log.normName !== personNormName) return false;
      if (assignment && log.group && log.roleCode) {
        return log.group === assignment.group && log.roleCode === assignment.roleCode;
      }
      return true;
    }
    if (assignment && log.group && log.roleCode) {
      return log.group === assignment.group && log.roleCode === assignment.roleCode;
    }
    return false;
  });

  return cleanAndSortChangelogEntries(matched);
}

function buildDayScheduleDetail(
  sched,
  editsForDate,
  year,
  monthIndex,
  day,
  assignment = null,
  hubData = null
) {
  const dateKey = makeDateKey(year, monthIndex, day);
  const holidayEntry = getHolidaysForYear(year, hubData).find((h) => h.dateKey === dateKey) || null;
  const holidayName = holidayEntry?.name || '';
  const holidayIsTentative = Boolean(holidayEntry?.isTentative || holidayName.endsWith('*'));
  const isHoliday = Boolean(holidayName);

  if (!sched) {
    return {
      published: false,
      dateKey,
      code: null,
      rawValue: '',
      description: 'Belum tersedia',
      hours: '-',
      category: 'NONE',
      isCustom: false,
      isHoliday,
      holidayName,
      holidayIsTentative,
      isGold: false,
      isWidgetGold: false,
      baselineCode: null,
      baselineRaw: '',
      baselineCategory: 'NONE',
      edits: [],
    };
  }

  const sheetRaw = sched.days[day - 1] || '';
  const monthEdits = cleanAndSortChangelogEntries(editsForDate);

  // monthEdits terurut descending: indeks 0 adalah perubahan terbaru, indeks terakhir adalah perubahan paling awal
  const effectiveRaw =
    sheetRaw || (monthEdits.length > 0 ? monthEdits[0].newRaw : '');
  const baselineRaw =
    monthEdits.length > 0 ? monthEdits[monthEdits.length - 1].oldRaw : effectiveRaw;
  const parseContext = {
    baselineRaw,
    isHoliday,
    personRoleCode: assignment?.roleCode || sched.roleCode || '',
    personRoleLabel: assignment?.roleLabel || sched.roleLabel || '',
  };
  const parsed = parseShiftCell(effectiveRaw, parseContext);
  // Masuk saat OFF yang tidak tercatat di riwayat: jadwal asalnya diambil dari pola 28 hari grup
  const group = assignment?.group || sched.group;
  const isOffByRotation =
    monthEdits.length === 0 &&
    isWorkingShiftCategory(parsed.category) &&
    SHIFT_GROUPS.includes(group) &&
    getGroupRotationShiftCode(group, year, monthIndex, day) === 'OFF';
  const parsedBaseline = parseShiftCell(baselineRaw, {
    personRoleCode: parseContext.personRoleCode,
    personRoleLabel: parseContext.personRoleLabel,
  });

  return {
    published: Boolean(parsed.badge),
    dateKey,
    code: parsed.badge,
    rawValue: parsed.rawValue,
    description: parsed.description,
    hours: parsed.hours,
    category: parsed.category,
    isCustom: parsed.isCustom,
    isHoliday,
    holidayName,
    holidayIsTentative,
    isGold: Boolean(parsed.isGold) || isOffByRotation || (isWorkingShiftCategory(parsed.category) && getJointLeaveStatus(dateKey, hubData) === 'official'),
    isOffByRotation,
    // Widget belum mengenal cuti bersama dan pola grup; bila ikut, warnanya berganti-ganti antara kiriman app dan sync widget sendiri
    isWidgetGold: Boolean(parsed.isGold),
    overtimeType: parsed.overtimeType,
    personRoleCode: parseContext.personRoleCode || parseContext.personRoleLabel,
    substituteRoleCode: parsed.substituteRoleCode,
    isFourHourSubstitute: parsed.isFourHourSubstitute,
    baselineCode: parsedBaseline.badge,
    baselineRaw: parsedBaseline.rawValue,
    baselineCategory: parsedBaseline.category,
    edits: monthEdits,
  };
}

export function getDayScheduleDetail(person, year, monthIndex, day, hubData) {
  const sched = getScheduleRecordForMonth(person, year, monthIndex, hubData);
  if (!person || !sched) {
    return buildDayScheduleDetail(null, [], year, monthIndex, day, null, hubData);
  }
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);
  const dateKey = makeDateKey(year, monthIndex, day);
  const editsForDate = getChangelogForMonth(person, year, monthIndex, hubData).filter(
    (entry) => entry.dateKey === dateKey
  );
  return buildDayScheduleDetail(sched, editsForDate, year, monthIndex, day, assignment, hubData);
}

export function getMonthScheduleMap(person, year, monthIndex, hubData) {
  return memoizeMonth('map', person, year, monthIndex, hubData, () =>
    computeMonthScheduleMap(person, year, monthIndex, hubData)
  );
}

function computeMonthScheduleMap(person, year, monthIndex, hubData) {
  const sched = getScheduleRecordForMonth(person, year, monthIndex, hubData);
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const result = {};

  if (!sched || !person) return result;
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);

  const editsByDate = new Map();
  for (const entry of getChangelogForMonth(person, year, monthIndex, hubData)) {
    const list = editsByDate.get(entry.dateKey);
    if (list) {
      list.push(entry);
    } else {
      editsByDate.set(entry.dateKey, [entry]);
    }
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = makeDateKey(year, monthIndex, d);
    result[d] = buildDayScheduleDetail(
      sched,
      editsByDate.get(dateKey),
      year,
      monthIndex,
      d,
      assignment,
      hubData
    );
  }
  return result;
}

/* ==========================================================================
   Jadwal semua personil dalam satu bulan (tab Shift Bulanan)
   ========================================================================== */

/**
 * Daftar shift tempat seseorang muncul. Lembur 12 jam (I, II, P+, M+) melintasi dua shift.
 * Kosong bila tidak masuk atau kodenya tidak dikenali.
 */
export function getRosterShifts(detail) {
  const { category } = detail;
  if (category === 'I') return ['P', 'S'];
  if (category === 'II') return ['S', 'M'];
  if (category === 'ND') return ['P'];
  if (category === 'P') return detail.overtimeType === '4J' ? ['P', 'S'] : ['P'];
  if (category === 'M') return detail.overtimeType === '4J' ? ['S', 'M'] : ['M'];
  return category === 'S' ? ['S'] : [];
}

/** Shift yang dibuka lebih dulu di Formasi Shift. Lembur mengisi dua shift, OFF tidak mengisi apa pun. */
export function getDefaultFormationShift(detail) {
  const shifts = getRosterShifts(detail);
  return shifts.includes('M') ? 'M' : shifts[0] || 'P';
}

/** Shift yang sedang bertugas (WIB). Pukul 00:00–07:00 masih shift Malam tanggal kemarin. */
export function getRunningShift(now = new Date()) {
  const { dateKey, formattedTimestamp } = getRealWibNow(now);
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const hour = Number(formattedTimestamp.slice(-5, -3));
  const start = new Date(Date.UTC(year, monthIndex, hour < 7 ? day - 1 : day));
  if (start.getUTCFullYear() < MIN_YEAR) return { dateKey: makeDateKey(MIN_YEAR, MIN_MONTH, 1), shift: 'P' };
  const shift = hour < 7 || hour >= 23 ? 'M' : hour < 15 ? 'P' : 'S';
  return { dateKey: start.toISOString().slice(0, 10), shift };
}

/**
 * Semua jabatan pada satu shift, urut jabatan. Yang alih tugas masuk ke jabatan yang digantikan.
 * `partial`: lembur hanya mengisi sebagian shift Sore, bergantian pukul 19:00. Shift S yang 4 jamnya di posisi
 * lain tampil di kedua posisi, karena jadwal tidak menulis jam pindahnya.
 */
export function getShiftFormation(year, monthIndex, day, shift, hubData) {
  const roles = new Map(CANONICAL_ROLE_KEYS.map((key) => [key, { key, label: CANONICAL_ROLE_LABELS[key], members: [] }]));
  const others = new Map();
  for (const person of getMonthRoster(year, monthIndex, hubData)) {
    const detail = person.days[day - 1];
    if (!detail || !getRosterShifts(detail).includes(shift)) continue;
    const substituteKey = canonicalizeRoleKey(detail.substituteRoleCode || '');
    // Posisi pengganti 4 jam berlaku di jam lemburnya, yaitu bagian shift Sore; sisanya di posisi sendiri
    const isSubstitute =
      roles.has(substituteKey) && substituteKey !== person.roleKey && (!detail.isFourHourSubstitute || shift === 'S');
    const isSplit = isSubstitute && detail.isFourHourSubstitute && detail.category === 'S';
    let partial = isSplit ? '4 jam' : '';
    if (shift === 'S' && detail.category !== 'S') {
      partial = getRosterShifts(detail).includes('M') ? 'mulai 19:00' : 'sampai 19:00';
    }
    for (const key of isSplit ? [person.roleKey, substituteKey] : [isSubstitute ? substituteKey : person.roleKey]) {
      if (!roles.has(key) && !others.has(key)) others.set(key, { key, label: person.roleLabel, members: [] });
      (roles.get(key) || others.get(key)).members.push({
        nik: person.nik,
        name: person.name,
        group: person.group,
        fromRole: key === person.roleKey ? '' : person.roleLabel,
        code: detail.code,
        category: detail.category,
        partial,
      });
    }
  }
  const order = ['', '4 jam', 'sampai 19:00', 'mulai 19:00'];
  const result = [...roles.values(), ...others.values()];
  for (const role of result) role.members.sort((a, b) => order.indexOf(a.partial) - order.indexOf(b.partial));
  return result;
}

const ROSTER_ROLE_ORDER = [...CANONICAL_ROLE_KEYS, 'MAGANG'];

/** Personil terjadwal pada satu bulan, urut jabatan lalu grup lalu nama. Jangan diubah pemanggil. */
export function getMonthRoster(year, monthIndex, hubData) {
  return memoizeMonth('roster', {}, year, monthIndex, hubData, () => {
    const roster = [];
    for (const person of hubData?.personnel || []) {
      const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);
      const days = Object.values(getMonthScheduleMap(person, year, monthIndex, hubData));
      if (!assignment || days.length === 0) continue;
      const roleLabel = resolveRoleLabel(assignment.roleCode, assignment.roleLabel);
      const roleKey =
        roleLabel === 'Magang'
          ? 'MAGANG'
          : canonicalizeRoleKey(assignment.roleCode) || canonicalizeRoleKey(roleLabel) || roleLabel;
      const rank = ROSTER_ROLE_ORDER.indexOf(roleKey);
      roster.push({
        nik: person.nik,
        name: person.nama,
        group: assignment.group,
        roleKey,
        roleLabel: CANONICAL_ROLE_LABELS[roleKey] || roleLabel,
        rank: rank < 0 ? ROSTER_ROLE_ORDER.length : rank,
        days,
      });
    }
    return roster.sort(
      (a, b) =>
        a.rank - b.rank ||
        a.roleLabel.localeCompare(b.roleLabel) ||
        a.group.localeCompare(b.group) ||
        a.name.localeCompare(b.name)
    );
  });
}

export function getTomorrowWibDateKey() {
  const today = getRealWibNow().dateKey;
  const { year, monthIndex, day } = parseDateKey(today);
  const nextUtc = new Date(Date.UTC(year, monthIndex, day + 1, 12, 0, 0));
  return makeDateKey(nextUtc.getUTCFullYear(), nextUtc.getUTCMonth(), nextUtc.getUTCDate());
}

export function detectPersonScheduleChanges(person, prevHub, nextHub) {
  if (!person || !prevHub || !nextHub) {
    return { count: 0, changedDates: [] };
  }

  const changedMap = new Map();

  // 1. Cek log baru yang masuk untuk personil ini
  const prevLogKeys = new Set();
  for (const period of prevHub.publishedPeriods || []) {
    const { year, monthIndex } = parseDateKey(`${period}-01`);
    for (const l of getChangelogForMonth(person, year, monthIndex, prevHub)) {
      prevLogKeys.add(`${l.dateKey}|${l.editedAt}|${l.oldRaw}|${l.newRaw}`);
    }
  }

  for (const period of nextHub.publishedPeriods || []) {
    const { year, monthIndex } = parseDateKey(`${period}-01`);
    for (const l of getChangelogForMonth(person, year, monthIndex, nextHub)) {
      const k = `${l.dateKey}|${l.editedAt}|${l.oldRaw}|${l.newRaw}`;
      if (!prevLogKeys.has(k)) {
        changedMap.set(l.dateKey, {
          dateKey: l.dateKey,
          oldRaw: l.oldRaw,
          newRaw: l.newRaw,
        });
      }
    }
  }

  // 2. Cek sel jadwal yang berubah antar snapshot pada periode yang sama-sama tersedia
  for (const period of nextHub.publishedPeriods || []) {
    if (!prevHub.publishedPeriods?.has(period)) continue;
    const { year, monthIndex } = parseDateKey(`${period}-01`);
    const prevSched = getScheduleRecordForMonth(person, year, monthIndex, prevHub);
    const nextSched = getScheduleRecordForMonth(person, year, monthIndex, nextHub);
    if (!prevSched || !nextSched) continue;

    const maxDays = Math.max(prevSched.days?.length || 0, nextSched.days?.length || 0);
    for (let i = 0; i < maxDays; i++) {
      const oldVal = String(prevSched.days?.[i] ?? '').trim();
      const newVal = String(nextSched.days?.[i] ?? '').trim();
      if (!isNoOpShiftChange(oldVal, newVal)) {
        const dateKey = makeDateKey(year, monthIndex, i + 1);
        changedMap.set(dateKey, { dateKey, oldRaw: oldVal || '-', newRaw: newVal || '-' });
      }
    }
  }

  // Sama dengan saringan notifikasi di GAS, supaya kunci dedup-nya juga sama
  const todayKey = getRealWibNow().dateKey;
  const changedDates = Array.from(changedMap.values())
    .map((item) => ({ ...item, roleCode: resolvePersonCanonicalRoleForPeriod(person, item.dateKey.slice(0, 7), nextHub)?.canonicalKey || '' }))
    .filter((item) => isNotifiableShiftChange(item, todayKey))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  return { count: changedDates.length, changedDates };
}

export function buildChangelogEntryDedupKey(entry) {
  if (!entry || typeof entry !== 'object') return '';
  const nik = String(entry.nik || '').trim() || String(entry.normName || '').trim() || 'anon';
  const dateKey = String(entry.dateKey || '').trim();
  const oldTok = normalizeShiftCompareToken(entry.oldRaw || entry.oldCode);
  const newTok = normalizeShiftCompareToken(entry.newRaw || entry.newCode);
  const tsMinute =
    entry.editedAt && entry.editedAt !== '-'
      ? String(entry.editedAt).trim()
      : String(Math.floor((Number(entry.editedAtMs || 0) || 0) / 60000));
  return `${nik}|${dateKey}|${oldTok}|${newTok}|${tsMinute}`;
}

/** "5 JAN 2027", dipakai di semua notifikasi. */
function formatNotificationDate(dateKey) {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  return `${day} ${MONTH_UPPER_SHORT_ID[monthIndex]} ${year}`;
}

const SHORT_ROLE_LABELS = {
  'AST. SPV': 'Ast. SPV',
  'OP LAP1': 'Lap. 1',
  'OP LAP2': 'Lap. 2',
  'OP LAP3': 'Lap. 3',
};

/** Nama shift untuk notifikasi, misalnya "Lembur Pagi DCS 2". Posisi hanya ditulis bila bukan posisi sendiri. */
export function formatShiftName(shift, roleCode = '') {
  const clip = (text) => (text.length > 16 ? `${text.slice(0, 15).trim()}…` : text);
  const code = shift.badge || shift.code || '';
  if (!isWorkingShiftCategory(shift.category)) return SHIFT_META[code]?.shiftName || clip(code || 'kosong');

  const name = SHIFT_META[shift.category].shiftName;
  const ownRole = canonicalizeRoleKey(roleCode);
  const role = canonicalizeRoleKey(shift.substituteRoleCode);
  let place = '';
  if (role && role !== ownRole) place = SHORT_ROLE_LABELS[role] || role;
  else if (!role && shift.substituteRoleCode) place = clip(shift.substituteRoleCode);
  else if (!role && code.endsWith('*')) place = 'di posisi lain';

  const suffix = place ? ` ${place}` : '';
  if (shift.overtimeType === '4J') return `${name} + lembur 4 jam${suffix}`;
  return shift.isFourHourSubstitute && place ? `${name}, 4 jam di${suffix}` : `${name}${suffix}`;
}

/** Kalimat pengingat shift, sama untuk APK dan PWA. */
export function formatShiftReminderCopy(detail, isToday = false) {
  return {
    title: '⏰ Pengingat jadwal shift',
    body: `${isToday ? 'Hari ini' : 'Besok'}, ${formatNotificationDate(detail.dateKey)}: ${formatShiftName(detail, detail.personRoleCode)}`,
  };
}

/** Yang cuma merapikan tulisan, tampilannya sama di app, bukan perubahan. */
function describeShiftChange({ oldRaw, newRaw, roleCode }) {
  const context = { personRoleCode: roleCode || '' };
  const before = parseShiftCell(oldRaw, context);
  const after = parseShiftCell(newRaw, context);
  const oldName = formatShiftName(before, roleCode);
  const newName = formatShiftName(after, roleCode);
  const isSameName = oldName === newName;
  return {
    hasChanged: !isNoOpShiftChange(oldRaw, newRaw, before, after) && !(isSameName && isWorkingShiftCategory(after.category)),
    oldName,
    newName: isSameName ? `${newName}, keterangan berubah` : newName,
    isSameName,
  };
}

/** Perubahan yang layak dikabarkan: tampilannya berbeda dan tanggalnya belum lewat. */
export function isNotifiableShiftChange(change, todayKey) {
  return change.dateKey >= todayKey && describeShiftChange(change).hasChanged;
}

export function buildSyncNotificationDedupKey(nik = '', changedDates = []) {
  const cleanNik = String(nik || '').trim() || 'anon';
  const items = Array.isArray(changedDates) ? changedDates : [];
  if (items.length === 0) return '';
  const parts = items
    .map((item) => {
      const dKey = String(item?.dateKey || '').trim();
      const oldTok = normalizeShiftCompareToken(item?.oldRaw || item?.oldCode);
      const newTok = normalizeShiftCompareToken(item?.newRaw || item?.newCode);
      return `${dKey}:${oldTok}->${newTok}`;
    })
    .filter(Boolean)
    .sort();
  return `sync:${cleanNik}:${parts.join(';')}`;
}

export function formatShiftChangeNotificationCopy(changedDates = [], nik = '') {
  const list = Array.isArray(changedDates) ? changedDates : [];
  const validItems = [];
  const seenDate = new Set();
  for (const item of list) {
    const dateKey = String(item?.dateKey || item?.date || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (seenDate.has(dateKey)) continue;
    seenDate.add(dateKey);
    validItems.push({
      dateKey,
      oldRaw: String(item?.oldRaw || item?.oldCode || '').trim(),
      newRaw: String(item?.newRaw || item?.newCode || '').trim(),
      roleCode: item?.roleCode || '',
    });
  }
  validItems.sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const count = validItems.length;
  const dates = validItems.map((it) => it.dateKey);
  const primaryDateKey = dates[0] || '';
  const period = primaryDateKey ? primaryDateKey.slice(0, 7) : '';
  const dedupKey = buildSyncNotificationDedupKey(nik, validItems);

  if (count === 0) {
    return {
      title: 'Perubahan Jadwal',
      body: 'Ada pembaruan jadwal terbaru — ketuk untuk cek',
      primaryDateKey: '',
      dates: [],
      period: '',
      count: 0,
      dedupKey: '',
    };
  }

  // Satu baris per tanggal, paling banyak empat baris: batas yang ditampilkan iPhone.
  // Jam tidak ditulis karena nama shiftnya sudah mewakili (permintaan pemilik)
  const lines = validItems.slice(0, count > 4 ? 3 : 4).map((item) => {
    const { oldName, newName, isSameName } = describeShiftChange(item);
    return `${formatNotificationDate(item.dateKey)}: ${isSameName ? newName : `${oldName} → ${newName}`}`;
  });
  if (count > lines.length) lines.push(`+${count - lines.length} lainnya`);
  const title = `📢 Info perubahan jadwal shift${count > 1 ? ` (${count})` : ''}`;
  const body = lines.join('\n');
  return {
    title,
    body,
    primaryDateKey,
    dates,
    period,
    count,
    dedupKey,
  };
}

export function getMonthlyShiftRecap(person, year, monthIndex, hubData) {
  const stats = {
    P: 0,
    S: 0,
    M: 0,
    I: 0,
    II: 0,
    OFF: 0,
    leave: 0,
    overtimeCount: 0,
    substituteCount: 0,
    totalWorkingDays: 0,
  };
  if (!person || !hubData) return stats;
  const assignment = getActiveAssignmentForMonth(person, year, monthIndex, hubData);
  const parseContext = {
    personRoleCode: assignment?.roleCode || person.roleCode || '',
    personRoleLabel: assignment?.roleLabel || person.roleLabel || '',
  };
  const map = getMonthScheduleMap(person, year, monthIndex, hubData);
  for (const detail of Object.values(map)) {
    if (!detail || !detail.published || !detail.rawValue) continue;
    const parsed = parseShiftCell(detail.rawValue, {
      ...parseContext,
      baselineRaw: detail.baselineRaw || '',
    });
    const cat = parsed.category;
    if (cat === 'P' || cat === 'S' || cat === 'M' || cat === 'I' || cat === 'II') {
      stats[cat] += 1;
      stats.totalWorkingDays += 1;
    } else if (parsed.badge === 'OM') {
      stats.totalWorkingDays += 1;
    } else if (cat === 'OFF' || cat === 'CYAN' || cat === 'SAKIT') {
      if (parsed.badge === 'OFF') {
        stats.OFF += 1;
      } else {
        stats.leave += 1;
      }
    }
    if (parsed.isOvertime) stats.overtimeCount += 1;
    if (parsed.substituteRoleLabel) stats.substituteCount += 1;
  }
  return stats;
}

