import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  APP_VERSION,
  CANONICAL_ROLE_KEYS,
  SHIFT_META,
  TENTATIVE_HOLIDAY_FOOTNOTE,
  canonicalizeRoleKey,
  cleanHolidayName,
  getDayScheduleDetail,
  getHolidaysForYear,
  isExcludedNormalDayRole,
  isHolidayDateKey,
  isWorkingShiftCategory,
  mergeHolidaysByYear,
  normalizeHolidaysList,
  normalizeHubData,
  parseShiftCell,
  resolvePersonCanonicalRoleForPeriod,
  resolveRoleLabel,
} from '../js/data.js';
import { isDateChangesUnread } from '../js/state.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const fixturesPath = path.join(__dirname, 'shift-parser-fixtures.json');
const fixtures = JSON.parse(fs.readFileSync(fixturesPath, 'utf8'));

// 1. Test JS parser (js/data.js)
assert.equal(CANONICAL_ROLE_KEYS.length, 8, 'Must define exactly 8 canonical role keys');
for (const tc of fixtures.shiftCases) {
  const actual = parseShiftCell(tc.input);
  assert.equal(
    actual.badge,
    tc.expectedJsBadge,
    `JS parseShiftCell(${JSON.stringify(tc.input)}) badge mismatch: got ${JSON.stringify(actual.badge)}, expected ${JSON.stringify(tc.expectedJsBadge)}`
  );
  assert.equal(
    actual.category,
    tc.expectedCategory,
    `JS parseShiftCell(${JSON.stringify(tc.input)}) category mismatch: got ${actual.category}, expected ${tc.expectedCategory}`
  );
  if (typeof tc.expectedIsGold === 'boolean') {
    assert.equal(
      Boolean(actual.isGold),
      tc.expectedIsGold,
      `JS parseShiftCell(${JSON.stringify(tc.input)}) isGold mismatch: got ${actual.isGold}, expected ${tc.expectedIsGold}`
    );
  }
}

for (const tc of fixtures.contextualShiftCases) {
  const actual = parseShiftCell(tc.input, {
    baselineRaw: tc.baselineRaw,
    personRoleCode: tc.personRoleCode,
  });
  assert.equal(
    actual.badge,
    tc.expectedJsBadge,
    `JS contextual parseShiftCell(${JSON.stringify(tc.input)}, role=${tc.personRoleCode}) badge mismatch: got ${JSON.stringify(actual.badge)}, expected ${JSON.stringify(tc.expectedJsBadge)}`
  );
  assert.equal(
    actual.category,
    tc.expectedCategory,
    `JS contextual parseShiftCell(${JSON.stringify(tc.input)}, role=${tc.personRoleCode}) category mismatch: got ${actual.category}, expected ${tc.expectedCategory}`
  );
}

for (const gc of fixtures.goldCases || []) {
  const actual = parseShiftCell(gc.input, {
    baselineRaw: gc.baselineRaw,
    personRoleCode: gc.personRoleCode,
    isHoliday: Boolean(gc.isHoliday),
  });
  assert.equal(
    actual.badge,
    gc.expectedJsBadge,
    `JS goldCase(${JSON.stringify(gc.input)}) badge mismatch: got ${JSON.stringify(actual.badge)}, expected ${JSON.stringify(gc.expectedJsBadge)}`
  );
  assert.equal(
    actual.category,
    gc.expectedCategory,
    `JS goldCase(${JSON.stringify(gc.input)}) category mismatch: got ${actual.category}, expected ${gc.expectedCategory}`
  );
  assert.equal(
    Boolean(actual.isGold),
    Boolean(gc.expectedIsGold),
    `JS goldCase(${JSON.stringify(gc.input)}) isGold mismatch: got ${actual.isGold}, expected ${gc.expectedIsGold}`
  );
}

for (const crc of fixtures.canonicalRoleCases) {
  const actualKey = canonicalizeRoleKey(crc.input);
  assert.equal(
    actualKey,
    crc.expected,
    `JS canonicalizeRoleKey(${JSON.stringify(crc.input)}) mismatch: got ${JSON.stringify(actualKey)}, expected ${JSON.stringify(crc.expected)}`
  );
}

for (const rc of fixtures.roleCases) {
  const actualRole = resolveRoleLabel(rc.code, rc.label);
  assert.equal(
    actualRole,
    rc.expected,
    `JS resolveRoleLabel(${JSON.stringify(rc.code)}, ${JSON.stringify(rc.label)}) mismatch: got ${JSON.stringify(actualRole)}, expected ${JSON.stringify(rc.expected)}`
  );
}

assert.equal(APP_VERSION, 'v1.2.2', 'APP_VERSION must be v1.2.2');
assert.ok(isWorkingShiftCategory('P') && isWorkingShiftCategory('II') && !isWorkingShiftCategory('ND') && !isWorkingShiftCategory('OFF'));
assert.ok(!('PELATIHAN' in SHIFT_META), 'PELATIHAN must be merged into TRAINING, not kept in SHIFT_META');
assert.equal(SHIFT_META.ND?.label, 'Normal Day', 'ND label must be Normal Day without Mutasi Temporer');
assert.equal(SHIFT_META.ND?.hours, '07:00 – 16:00', 'ND hours must be 07:00 – 16:00');
for (const code of ['TRAINING', 'SERTIFIKASI', 'SPPD', 'SINERGI', 'WORKSHOP', 'DISPEN', 'SPKG', 'PUK', 'PATIGENI']) {
  assert.equal(SHIFT_META[code]?.hours, 'Tidak bertugas', `${code} hours must equal OFF (Tidak bertugas)`);
}
assert.ok(isExcludedNormalDayRole('ND') && isExcludedNormalDayRole('NORMAL DAY'), 'ND role must be excluded');
const hubWithNdTest = normalizeHubData(
  {
    roles: [
      { period: '2027-01', group: 'A', roleCode: 'ND', nik: '9990001', name: 'Person ND Role' },
      { period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990002', name: 'Person Shift Inti' },
      { period: '2027-02', group: 'A', roleCode: 'KORLAP', nik: '9990002', name: 'Person Shift Inti' },
    ],
    schedules: [
      { period: '2027-01', group: 'A', roleCode: 'ND', nik: '9990001', name: 'Person ND Role', days: ['ND', 'ND', 'P', 'OFF'] },
      { period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990003', name: 'Person ND Only Cell', days: ['ND', '-'] },
      { period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990002', name: 'Person Shift Inti', days: ['I(KORLAP)', 'I(DCS 1)', 'P', 'OFF'] },
      { period: '2027-02', group: 'A', roleCode: 'KORLAP', nik: '9990002', name: 'Person Shift Inti', days: ['I(KORLAP)', 'I(DCS 1)'] },
    ],
    logs: [],
    holidays: [
      { dateKey: '2027-01-03', name: 'Hari Libur Uji' },
      { dateKey: '2027-12-25', name: 'Kelahiran Yesus Kristus (Natal)' },
      { dateKey: '2027-12-26', name: 'Cuti Bersama Hari Raya Natal' },
    ],
  },
  'test'
);
assert.equal(hubWithNdTest.personnel.length, 1, 'Only core shift personnel should be included');
assert.equal(hubWithNdTest.personnel[0].nik, '9990002', 'Pure ND role or ND-only schedule must not enter core personnel');

// Per-NIK + Bulan/Tahun role scoping must not leak across months
const personTest = hubWithNdTest.personnel[0];
assert.equal(resolvePersonCanonicalRoleForPeriod(personTest, '2027-01', hubWithNdTest)?.canonicalKey, 'DCS 1');
assert.equal(resolvePersonCanonicalRoleForPeriod(personTest, '2027-02', hubWithNdTest)?.canonicalKey, 'KORLAP');
assert.equal(resolvePersonCanonicalRoleForPeriod(personTest, '2027-03', hubWithNdTest), null, 'Missing period must return null');
assert.equal(getDayScheduleDetail(personTest, 2027, 0, 1, hubWithNdTest).code, 'I*');
assert.equal(getDayScheduleDetail(personTest, 2027, 0, 2, hubWithNdTest).code, 'I');
const holidayWorkDetail = getDayScheduleDetail(personTest, 2027, 0, 3, hubWithNdTest);
assert.equal(holidayWorkDetail.isHoliday, true);
assert.equal(holidayWorkDetail.isGold, true, 'Working shift on national holiday must set isGold=true');
assert.equal(getDayScheduleDetail(personTest, 2027, 1, 1, hubWithNdTest).code, 'I');
assert.equal(getDayScheduleDetail(personTest, 2027, 1, 2, hubWithNdTest).code, 'I*');

assert.equal(normalizeHolidaysList([{ dateKey: '2027-12-26', name: 'Cuti Bersama Hari Raya Natal' }]).length, 0, 'Cuti Bersama must be filtered out');
assert.equal(getHolidaysForYear(2027).length, 17, 'Fallback 2027 holidays must have 17 official SKB 2027 holidays');
assert.ok(getHolidaysForYear(2027).every((h) => !h.isTentative && !h.name.endsWith('*') && h.name.length <= 31), '2027 SKB holidays must never have * and must be <= 31 chars');
for (const y of [2028, 2029, 2030, 2031]) {
  const list = getHolidaysForYear(y);
  assert.ok(list.length >= 16, `Fallback ${y} holidays must have cross-year holidays`);
  assert.ok(list.every((h) => h.name.length <= 31), `All ${y} holiday names must be <= 31 chars even with *`);
  const fixed2028Plus = list.filter((h) => /-(01-01|05-01|06-01|08-17|12-25)$/.test(h.dateKey));
  assert.equal(fixed2028Plus.length, 5, `${y} must have all 5 fixed Gregorian national holidays`);
  assert.ok(fixed2028Plus.every((h) => !h.isTentative && !h.name.endsWith('*')), `${y} fixed Gregorian holidays must NOT have *`);
  const nonFixed = list.filter((h) => !/-(01-01|05-01|06-01|08-17|12-25)$/.test(h.dateKey));
  assert.ok(nonFixed.length >= 10 && nonFixed.every((h) => h.isTentative && h.name.endsWith('*')), `${y} non-Gregorian fallback holidays must have isTentative=true and *`);
}
assert.equal(cleanHolidayName('Cuti Bersama Natal dan Tahun Baru'), '');
assert.ok(cleanHolidayName('Tahun Baru Imlek 2579 Kongzili (Tentative)', true).endsWith('*'));
assert.ok(cleanHolidayName('Tahun Baru Imlek 2579 Kongzili (Tentative)', true).length <= 31);
assert.ok(TENTATIVE_HOLIDAY_FOOTNOTE.includes('* Tentative:'));

// Cross-year Hub merge retention test: updating 2027 Hub must NOT erase stored 2028 Hub year
const mergedHubHolidays = mergeHolidaysByYear(
  [
    { dateKey: '2027-01-01', name: 'Old 2027' },
    { dateKey: '2028-03-27', name: 'Nyepi 2028 Resmi Hub' },
  ],
  [
    { dateKey: '2027-01-01', name: 'Tahun Baru 2027 Masehi' },
  ]
);
assert.ok(mergedHubHolidays.some((h) => h.dateKey === '2027-01-01' && h.name === 'Tahun Baru 2027 Masehi'));
assert.ok(mergedHubHolidays.some((h) => h.dateKey === '2028-03-27' && h.name === 'Nyepi 2028 Resmi Hub' && !h.isTentative));
const mergedHubObj = normalizeHubData(
  {
    roles: [{ period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990002', name: 'Person Shift Inti' }],
    schedules: [{ period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990002', name: 'Person Shift Inti', days: ['P'] }],
    logs: [],
    holidays: [{ dateKey: '2027-01-01', name: 'Tahun Baru 2027' }],
  },
  'live',
  { holidays: [{ dateKey: '2028-05-02', name: 'Hari Libur Hub 2028' }] }
);
assert.equal(getHolidaysForYear(2028, mergedHubObj).length, 1, 'Stored Hub year 2028 must remain intact when new payload only carries 2027');
assert.equal(getHolidaysForYear(2028, mergedHubObj)[0].isTentative, false, 'Hub holidays must never be tentative');
assert.ok(isHolidayDateKey('2027-01-01') && !isHolidayDateKey('2027-12-26'));

// Per-date unread dedup test: stale readEditsByDate count must NOT hide new unread edit on same date
const mockState = {
  readChangeKeys: { '2170057|2027-01-05|P|S|02/01/2027 08:00': true },
  readEditsByDate: { '2170057|2027-01-05': 2 },
};
assert.equal(
  isDateChangesUnread(mockState, '2170057', '2027-01-05', [
    { dedupKey: '2170057|2027-01-05|S|M|03/01/2027 08:00' },
    { dedupKey: '2170057|2027-01-05|P|S|02/01/2027 08:00' },
  ]),
  true,
  'New unread edit on the same date must stay unread even if older edit/count was previously marked read'
);
assert.equal(
  isDateChangesUnread(
    { readChangeKeys: {}, readEditsByDate: { '2170057|2027-01-05': 1 } },
    '2170057',
    '2027-01-05',
    [{ dedupKey: '2170057|2027-01-05|P|S|02/01/2027 08:00' }]
  ),
  false,
  'Legacy readEditsByDate fallback applies only when no individual dedupKey for that date is in readChangeKeys'
);

assert.equal(APP_VERSION, 'v1.2.2', 'APP_VERSION must match v1.2.2');
console.log(
  `JS parser parity OK (${fixtures.shiftCases.length} shift, ${fixtures.contextualShiftCases.length} contextual, ${(fixtures.goldCases || []).length} gold, ${fixtures.canonicalRoleCases.length} canonical, ${fixtures.roleCases.length} role cases, APP_VERSION=${APP_VERSION})`
);

// 2. Test UI APK version spacing & v1.0.2 architecture invariants (PWA + Android Widget)
const appJsSrc = fs.readFileSync(path.join(repoRoot, 'js', 'app.js'), 'utf8');
assert.match(
  appJsSrc,
  /return\s+`v\$\{cleanName\} · build \$\{code\}`;/,
  'formatNativeApkVersionLabel must format with single normal spaces around middle dot: `v${cleanName} · build ${code}`'
);
assert.ok(
  appJsSrc.includes('api.github.com/repos/crocolatozz/myshift/releases/latest') &&
    appJsSrc.includes('extractNumericVersionCode') &&
    appJsSrc.includes('scheduleNativeWidgetRefresh') &&
    appJsSrc.includes('parseReleaseNotesLines') &&
    appJsSrc.includes('apk-notes-fallback'),
  'js/app.js must check GitHub Releases latest with numeric versionCode, scheduleNativeWidgetRefresh, filtered APK release notes, and fallback copy'
);
assert.ok(
  appJsSrc.includes('unreadDates: Array.from(unreadDateSet).sort()') &&
    appJsSrc.includes('buildChangelogEntryDedupKey') &&
    appJsSrc.includes('unreadDateSet.size') &&
    appJsSrc.includes('shownDotForDate') &&
    appJsSrc.includes('holidays: holidayPayload') &&
    appJsSrc.includes('force: Boolean(immediate)') &&
    appJsSrc.includes("scheduleNativeWidgetRefresh('gas-sync', { immediate: true })"),
  'js/app.js must deduplicate unread dates, render single dot per unread date, sync holidays, and force widget refresh on gas-sync'
);
assert.ok(
  appJsSrc.includes('Pengingat H-1 sebelum jadwal shift dimulai.') &&
    !appJsSrc.includes('Pengingat 12 jam sebelum') &&
    !appJsSrc.includes('8 jam khusus shift sore'),
  'js/app.js must use shortened H-1 reminder description without explicit 12/8 hour breakdown'
);
assert.ok(
  appJsSrc.includes('clearScheduleNotificationsIfAllRead') &&
    appJsSrc.includes('syncReadStateWithScheduleRefresh') &&
    appJsSrc.includes('getRealWibNow().year < MIN_YEAR') &&
    appJsSrc.includes("detail.category === 'SAKIT'"),
  'js/app.js must couple read-state sync, auto-clear schedule notifications, conditional 2027 note, and SAKIT H-1 exclusion'
);
const syncWithGasMatch = appJsSrc.match(/async function syncWithGas\([\s\S]*?\n\}/);
assert.ok(syncWithGasMatch, 'syncWithGas function must exist in js/app.js');
assert.ok(
  !syncWithGasMatch[0].includes('showSystemNotification(') &&
    syncWithGasMatch[0].includes('syncReadStateWithScheduleRefresh(') &&
    syncWithGasMatch[0].includes('clearScheduleNotificationsIfAllRead('),
  'syncWithGas must couple read-state sync + notification clear and NOT trigger local OS showSystemNotification'
);

assert.ok(
  appJsSrc.includes('data-toggle-gold-shift') &&
    appJsSrc.includes('syncNativeGoldShiftEnabledToWidget') &&
    appJsSrc.includes('showGoldShift') &&
    appJsSrc.includes('wizard-heading-welcome') &&
    appJsSrc.includes("iconSvg('waving-hand', '1.05em')") &&
    appJsSrc.includes("iconSvg('widget', 20)") &&
    appJsSrc.includes('wizard-heading-with-icon') &&
    appJsSrc.includes('buildWizardConfettiSvgMarkup') &&
    appJsSrc.includes('buildWizardBrandIconSvgMarkup') &&
    appJsSrc.includes('wizard-screen--step1') &&
    appJsSrc.includes('wizard-confetti-stage') &&
    appJsSrc.includes("renderShiftPill('SPPD', 'CYAN', 'is-preview-sppd')") &&
    appJsSrc.includes('TENTATIVE_HOLIDAY_FOOTNOTE') &&
    appJsSrc.includes('hasTentativeMonthHoliday') &&
    appJsSrc.includes('buildSleepSplashSvgMarkup') &&
    appJsSrc.includes('bindSleepSplashWakeRecovery') &&
    appJsSrc.includes('isFocusedInteractiveControlForBlur') &&
    appJsSrc.includes('app-sleep-splash') &&
    appJsSrc.includes('applyNativeSystemInsets') &&
    appJsSrc.includes('__myshiftApplyNativeInsets') &&
    appJsSrc.includes('syncNativeNavigationInsets') &&
    appJsSrc.includes('syncWebAndroidThreeButtonSafeArea') &&
    appJsSrc.includes('payload.navMode') &&
    appJsSrc.includes('payload.bottomInsetPx') &&
    appJsSrc.includes('systemInsetsChanged'),
  'js/app.js must implement v1.2.2 tentative holiday footnotes, Step 1 static confetti + light-aware inline icon, gold shift sync, reliable PWA sleep splash, and isolated dual-key Android 3-button safe-area bridge'
);
const wizardStep1Match = appJsSrc.match(/if \(setupStep === 1\) \{[\s\S]*?\} else if \(setupStep === 2\)/);
assert.ok(wizardStep1Match && !wizardStep1Match[0].includes("iconSvg('tab-settings'"), 'Wizard Step 1 heading must NOT render tab-settings gear icon');
assert.ok(
  wizardStep1Match &&
    !wizardStep1Match[0].includes('<animate') &&
    !wizardStep1Match[0].includes('icon.svg') &&
    !wizardStep1Match[0].includes('wizard-confetti-stage'),
  'Wizard Step 1 confetti must be strictly static without <animate>, use theme-aware inline SVG icon, and sit beneath .wizard-topbar rather than inside .wizard-hero-card'
);

const stateJsSrc = fs.readFileSync(path.join(repoRoot, 'js', 'state.js'), 'utf8');
assert.ok(
  stateJsSrc.includes('myshift_urea1b_state_v1_2_2') &&
    stateJsSrc.includes('myshift_urea1b_state_v1_2_1') &&
    stateJsSrc.includes('mergeHolidaysByYear') &&
    stateJsSrc.includes('goldShiftEnabled: false') &&
    stateJsSrc.includes('Boolean(parsed.goldShiftEnabled === true)'),
  'js/state.js must use v1_2_2 storage keys, v1_2_1 fallback, mergeHolidaysByYear, and default goldShiftEnabled to false'
);

const iconsJsSrc = fs.readFileSync(path.join(repoRoot, 'js', 'icons.js'), 'utf8');
assert.ok(
  iconsJsSrc.includes("case 'waving-hand':") &&
    iconsJsSrc.includes("case 'widget':") &&
    iconsJsSrc.includes('isNumericSize'),
  'js/icons.js must define inline SVG waving-hand/widget icons and support em unit sizing'
);

const cssStylesSrc = fs.readFileSync(path.join(repoRoot, 'css', 'styles.css'), 'utf8');
assert.ok(
  cssStylesSrc.includes('--shift-s-bg: #fef3c7;') &&
    cssStylesSrc.includes('--shift-s-text: #92400e;') &&
    cssStylesSrc.includes('--shift-s-border: #fde68a;') &&
    cssStylesSrc.includes('--shift-sakit-bg: #fee2e2;') &&
    cssStylesSrc.includes('--shift-sakit-text: #991b1b;') &&
    cssStylesSrc.includes('--shift-sakit-border: #f87171;') &&
    cssStylesSrc.includes('.shift-cat-SAKIT') &&
    cssStylesSrc.includes('--shift-cyan-bg: #cffafe;') &&
    cssStylesSrc.includes('--shift-cyan-text: #155e75;') &&
    cssStylesSrc.includes('.shift-cat-CYAN') &&
    cssStylesSrc.includes('--shift-gold-bg:') &&
    cssStylesSrc.includes('.shift-pill.is-gold') &&
    cssStylesSrc.includes('.day-cell:not(.is-adjacent).is-holiday .day-num') &&
    !cssStylesSrc.includes('.shift-cat-YELLOW') &&
    cssStylesSrc.includes('.apk-notes-fallback') &&
    cssStylesSrc.includes('.about-active-note') &&
    cssStylesSrc.includes('.app-sleep-splash') &&
    !cssStylesSrc.includes('--splash-bg: #ffffff;') &&
    cssStylesSrc.includes('--wizard-icon-frame: #0f172a;') &&
    cssStylesSrc.includes('.wizard-screen--step1 .wizard-topbar') &&
    cssStylesSrc.includes('.wizard-confetti-stage') &&
    cssStylesSrc.includes('.wizard-brand-svg') &&
    !cssStylesSrc.includes('.install-brand-img') &&
    cssStylesSrc.includes('.holiday-tentative-note') &&
    cssStylesSrc.includes('.detail-kv-note') &&
    cssStylesSrc.includes('.wizard-heading-welcome') &&
    cssStylesSrc.includes('.wizard-heading-with-icon') &&
    cssStylesSrc.includes('repeat(5, minmax(0, 1fr))') &&
    cssStylesSrc.includes('.shift-pill.is-preview-sppd') &&
    cssStylesSrc.includes('--bottom-nav-safe-pad: 0px;') &&
    cssStylesSrc.includes('--native-nav-inset-bottom: 0px;') &&
    cssStylesSrc.includes('--bottom-nav-bottom-pad: 14px;') &&
    cssStylesSrc.includes("html[data-android-nav-mode='3button']"),
  'css/styles.css must define v1.2.2 tokens, reset 0px base safe-area pad with isolated 3-button overrides, zero-#ffffff light splash/sleep splash, wizard icon & top-pinned static confetti classes, and 5-column SPPD preview'
);
assert.ok(
  !fs.existsSync(path.join(repoRoot, 'public', 'assets', 'aistudio')),
  'Unused raw uploaded screenshots/assets under public/assets/aistudio must be cleaned up'
);

const landingJsSrc = fs.readFileSync(path.join(repoRoot, 'js', 'landing.js'), 'utf8');
const landingViewSrc = fs.readFileSync(path.join(repoRoot, 'js', 'landing-view.js'), 'utf8');
const landingCssSrc = fs.readFileSync(path.join(repoRoot, 'css', 'landing.css'), 'utf8');
assert.ok(
  landingJsSrc.includes('syncLandingAndroidThreeButtonSafeArea') &&
    landingViewSrc.includes('widget-dark.webp') &&
    landingViewSrc.includes('widget-light.webp') &&
    landingViewSrc.includes('data-preview-slot="home-widget"') &&
    landingViewSrc.includes('data-lp-carousel-dot="4"') &&
    !landingViewSrc.includes('lp-widget-showcase') &&
    !landingCssSrc.includes('.lp-widget-showcase') &&
    landingCssSrc.includes("html[data-android-nav-mode='3button'] .lp-footer") &&
    landingCssSrc.includes('aspect-ratio: 810 / 1722'),
  'Landing page must showcase Android Home Screen widget as the 5th carousel item with proportional 810/1722 Dark/Light WebP previews and isolated 3-button safe-area support'
);

const swSrc = fs.readFileSync(path.join(repoRoot, 'sw.js'), 'utf8');
assert.ok(
  swSrc.includes("CACHE_NAME = 'myshift-urea1b-v1.2.2'") &&
    swSrc.includes('widget-dark.webp') &&
    swSrc.includes('widget-light.webp') &&
    swSrc.includes('clearScheduleChangeNotifications') &&
    swSrc.includes('MYSHIFT_CLEAR_SCHEDULE_NOTIFICATIONS'),
  'sw.js must use v1.2.2 cache, widget preview precache, and targeted clearScheduleChangeNotifications'
);

const mainActivitySrc = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/java/com/urea1b/myshift/MainActivity.java'),
  'utf8'
);
assert.ok(
  mainActivitySrc.includes('WindowInsetsCompat.Type.tappableElement()') &&
    mainActivitySrc.includes('WindowInsetsCompat.Type.navigationBars()') &&
    mainActivitySrc.includes('WindowInsetsCompat.Type.ime()') &&
    mainActivitySrc.includes('"navigation_mode"') &&
    mainActivitySrc.includes('registerNavigationModeObserver') &&
    mainActivitySrc.includes('ContentObserver') &&
    mainActivitySrc.includes('onWindowFocusChanged') &&
    mainActivitySrc.includes('computeSystemInsetsSync') &&
    mainActivitySrc.includes('decorRootInsets') &&
    !mainActivitySrc.includes('Math.min(dispThreeBtnPx, geometricOverlapPx)') &&
    mainActivitySrc.includes('setAppearanceLightNavigationBars'),
  'MainActivity.java must detect WindowInsetsCompat tappableElement/navigationBars/ime, ContentObserver on navigation_mode, onWindowFocusChanged, computeSystemInsetsSync, decorRootInsets without dispatched over-clamp, and sync light/dark navigation bar icon contrast'
);

const nativePluginSrc = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/java/com/urea1b/myshift/MyShiftNativePlugin.java'),
  'utf8'
);
assert.ok(
  nativePluginSrc.includes('clearScheduleNotifications') &&
    nativePluginSrc.includes('getActiveNotifications') &&
    nativePluginSrc.includes('WidgetStorage.mergeHolidaysByYear') &&
    nativePluginSrc.includes('setNativeGoldShiftEnabled') &&
    nativePluginSrc.includes('getSystemNavigationInsets') &&
    nativePluginSrc.includes('computeSystemInsetsSync') &&
    nativePluginSrc.includes('"navMode"') &&
    nativePluginSrc.includes('"navigationMode"') &&
    nativePluginSrc.includes('"bottomInsetPx"') &&
    nativePluginSrc.includes('"bottomPx"') &&
    nativePluginSrc.includes('__myshiftApplyNativeInsets') &&
    nativePluginSrc.includes('FALLBACK_VERSION_CODE = 29') &&
    nativePluginSrc.includes('FALLBACK_VERSION_NAME = "1.2.2"') &&
    nativePluginSrc.includes('call.getBoolean("force", false)') &&
    !nativePluginSrc.includes('cancelAll('),
  'MyShiftNativePlugin.java must implement v1.2.2 real-time dual-key navigation inset bridge, gold shift bridge, version fallback 29/1.2.2, targeted clearScheduleNotifications, cross-year mergeHolidaysByYear, and no cancelAll()'
);

const pillSLightXml = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/widget_pill_s_light.xml'),
  'utf8'
);
assert.ok(
  pillSLightXml.includes('#FEF3C7') && pillSLightXml.includes('#FDE68A'),
  'widget_pill_s_light.xml must stay warm amber (#FEF3C7 / #FDE68A)'
);

const pillSakitLightXml = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/widget_pill_sakit_light.xml'),
  'utf8'
);
const pillSakitDarkXml = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/widget_pill_sakit_dark.xml'),
  'utf8'
);
assert.ok(
  pillSakitLightXml.includes('#FEE2E2') && pillSakitLightXml.includes('#F87171') &&
    pillSakitDarkXml.includes('#7F1D1D') && pillSakitDarkXml.includes('#F87171'),
  'widget_pill_sakit_*.xml drawables must define red light (#FEE2E2/#F87171) and dark (#7F1D1D/#F87171) palettes'
);

const pillGoldLightXml = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/widget_pill_gold_light.xml'),
  'utf8'
);
const pillGoldDarkXml = fs.readFileSync(
  path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/widget_pill_gold_dark.xml'),
  'utf8'
);
assert.ok(
  pillGoldLightXml.includes('#F3D97D') && pillGoldLightXml.includes('#C89614') &&
    !pillGoldLightXml.toLowerCase().includes('#ffffff') &&
    pillGoldDarkXml.includes('#3D2B05') && pillGoldDarkXml.includes('#EAB308'),
  'widget_pill_gold_*.xml drawables must define gold light/dark palettes without #ffffff'
);

const localNotifierSrc = fs.readFileSync(path.join(repoRoot, 'js', 'local-shift-notifier.js'), 'utf8');
assert.ok(
  localNotifierSrc.includes('buildStableNotificationId') &&
    localNotifierSrc.includes('hasH1ReminderFired') &&
    localNotifierSrc.includes('localNotificationReceived') &&
    localNotifierSrc.includes('scheduleSignature') &&
    localNotifierSrc.includes("category === 'SAKIT'"),
  'js/local-shift-notifier.js must enforce per-device H-1 dedup, deterministic IDs, signature guard, and SAKIT exclusion'
);

const widgetProviderSrc = fs.readFileSync(
  path.join(
    repoRoot,
    'android-wrapper/android/app/src/main/java/com/urea1b/myshift/widget/ShiftMonthlyWidgetProvider.java'
  ),
  'utf8'
);
assert.ok(
  !widgetProviderSrc.includes('ACTION_REFRESH') &&
    !widgetProviderSrc.includes('widget_btn_refresh') &&
    !widgetProviderSrc.includes('widget_footer_') &&
    !widgetProviderSrc.includes('widget_cell_dark') &&
    !widgetProviderSrc.includes('widget_cell_light') &&
    !widgetProviderSrc.includes('ACTION_APPWIDGET_UPDATE') &&
    !widgetProviderSrc.includes('widget_pill_yellow'),
  'v1.1.0 ShiftMonthlyWidgetProvider.java must stay borderless, avoid ACTION_APPWIDGET_UPDATE self-broadcasts, and avoid deprecated YELLOW pill styles'
);
assert.ok(
  widgetProviderSrc.includes('ShiftMonthlyCompactWidgetProvider.class') &&
    widgetProviderSrc.includes('widget_cell_today_dark') &&
    widgetProviderSrc.includes('widget_pill_sakit_dark') &&
    widgetProviderSrc.includes('widget_pill_sakit_light') &&
    widgetProviderSrc.includes('widget_pill_nd_dark') &&
    widgetProviderSrc.includes('widget_pill_nd_light') &&
    widgetProviderSrc.includes('widget_pill_cyan_dark') &&
    widgetProviderSrc.includes('widget_pill_cyan_light') &&
    widgetProviderSrc.includes('widget_pill_gold_dark') &&
    widgetProviderSrc.includes('widget_pill_gold_light') &&
    widgetProviderSrc.includes('WidgetStorage.getHolidayDateSet') &&
    widgetProviderSrc.includes('isHoliday ? holidayText') &&
    widgetProviderSrc.includes('WidgetStorage.hasApkUnreadState') &&
    widgetProviderSrc.includes('WidgetStorage.getUnreadDates') &&
    widgetProviderSrc.includes('#991B1B') &&
    widgetProviderSrc.includes('#92400E') &&
    widgetProviderSrc.includes('#155E75') &&
    widgetProviderSrc.includes('#5C3D00') &&
    widgetProviderSrc.includes('#FDE68A') &&
    widgetProviderSrc.includes('enqueueDebounced') &&
    widgetProviderSrc.includes('formatPillTextWithRightFade') &&
    widgetProviderSrc.includes('ForegroundColorSpan'),
  'v1.2.0 ShiftMonthlyWidgetProvider.java must support loading state, gold toggle gating, holiday red date numbers, gold pill drawables, SAKIT, Light S, ND & CYAN pill styles, local APK unreadDates sync, debounced auto-sync, and right-edge text fade'
);
assert.ok(
  widgetProviderSrc.includes('widget_loading_state') &&
    widgetProviderSrc.includes('WidgetStorage.isGoldShiftEnabled'),
  'ShiftMonthlyWidgetProvider.java must handle widget_loading_state and WidgetStorage.isGoldShiftEnabled'
);

const widgetStorageSrc = fs.readFileSync(
  path.join(
    repoRoot,
    'android-wrapper/android/app/src/main/java/com/urea1b/myshift/widget/WidgetStorage.java'
  ),
  'utf8'
);
assert.ok(
  widgetStorageSrc.includes('KEY_UNREAD_DATES') &&
    widgetStorageSrc.includes('KEY_HAS_APK_UNREAD_STATE') &&
    widgetStorageSrc.includes('KEY_HOLIDAYS') &&
    widgetStorageSrc.includes('KEY_GOLD_SHIFT_ENABLED') &&
    widgetStorageSrc.includes('KEY_SYNCING_STARTED_AT') &&
    widgetStorageSrc.includes('getHolidayDateSet') &&
    widgetStorageSrc.includes('setHolidays') &&
    widgetStorageSrc.includes('mergeHolidaysByYear') &&
    widgetStorageSrc.includes('getUnreadDates') &&
    widgetStorageSrc.includes('setUnreadDates') &&
    widgetStorageSrc.includes('.commit()') &&
    !widgetStorageSrc.includes('.apply()'),
  'WidgetStorage.java must persist unread_dates, national_holidays (with cross-year merge), gold_shift_enabled, and syncing state synchronously with .commit()'
);

const widgetStorageTestPath = path.join(
  repoRoot,
  'android-wrapper/android/app/src/test/java/com/urea1b/myshift/widget/WidgetStorageTest.java'
);
assert.ok(fs.existsSync(widgetStorageTestPath), 'WidgetStorageTest.java must exist');

const validateWorkflowSrc = fs.readFileSync(
  path.join(repoRoot, '.github/workflows/validate-android-wrapper.yml'),
  'utf8'
);
const buildApkWorkflowSrc = fs.readFileSync(
  path.join(repoRoot, '.github/workflows/build-android-apk.yml'),
  'utf8'
);
assert.ok(
  validateWorkflowSrc.includes('workflow_run:') &&
    validateWorkflowSrc.includes('Deploy myShift to GitHub Pages') &&
    validateWorkflowSrc.includes('testDebugUnitTest') &&
    buildApkWorkflowSrc.includes('workflow_run:') &&
    buildApkWorkflowSrc.includes('Validate Android Wrapper (myShift)') &&
    buildApkWorkflowSrc.includes('release_notes') &&
    buildApkWorkflowSrc.includes('releaseNotes'),
  'GitHub Actions workflows must chain sequentially via workflow_run, run testDebugUnitTest, and inject releaseNotes into /version.json'
);

const compactProviderPath = path.join(
  repoRoot,
  'android-wrapper/android/app/src/main/java/com/urea1b/myshift/widget/ShiftMonthlyCompactWidgetProvider.java'
);
assert.ok(fs.existsSync(compactProviderPath), 'ShiftMonthlyCompactWidgetProvider.java must exist');

for (const layoutName of [
  'widget_shift_monthly.xml',
  'widget_shift_monthly_preview.xml',
  'widget_shift_monthly_4x3.xml',
  'widget_shift_monthly_4x3_preview.xml',
]) {
  const xmlSrc = fs.readFileSync(
    path.join(repoRoot, 'android-wrapper/android/app/src/main/res/layout', layoutName),
    'utf8'
  );
  const isCompactXml = layoutName.includes('_4x3');
  const pillTags = [...xmlSrc.matchAll(/<TextView\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => tag.includes('android:minHeight='));
  const expectedMinHeight = isCompactXml ? '22dp' : '29dp';
  assert.equal(pillTags.length, 42, `${layoutName} must contain exactly 42 shift pill TextViews`);
  assert.ok(
    pillTags.every(
      (tag) =>
        tag.includes(`android:minHeight="${expectedMinHeight}"`) &&
        tag.includes('android:layout_width="match_parent"') &&
        tag.includes('android:layout_height="wrap_content"') &&
        !tag.includes('layout_weight')
    ),
    `${layoutName} pills must all use match_parent, wrap_content, no layout_weight, and minHeight="${expectedMinHeight}"`
  );
  assert.ok(
    xmlSrc.includes('android:fontFamily="monospace"') &&
      xmlSrc.includes('android:letterSpacing="-0.02"') &&
      xmlSrc.includes('android:requiresFadingEdge="horizontal"') &&
      xmlSrc.includes('android:ellipsize="none"') &&
      xmlSrc.includes('<RelativeLayout') &&
      xmlSrc.includes('android:layout_centerInParent="true"') &&
      xmlSrc.includes('android:layout_toEndOf=') &&
      xmlSrc.includes(isCompactXml ? 'android:minHeight="22dp"' : 'android:minHeight="29dp"') &&
      xmlSrc.includes(isCompactXml ? 'android:textSize="14.5sp"' : 'android:textSize="15.5sp"') &&
      !xmlSrc.includes('minHeight="25dp"') &&
      !xmlSrc.includes('minHeight="19dp"') &&
      !xmlSrc.includes('minHeight="27dp"') &&
      !xmlSrc.includes('minHeight="21dp"') &&
      !xmlSrc.includes('minHeight="17dp"') &&
      !xmlSrc.includes('minHeight="15dp"') &&
      !xmlSrc.includes('widget_cell_dark') &&
      !xmlSrc.includes('widget_cell_light') &&
      !xmlSrc.includes('widget_footer_') &&
      !xmlSrc.includes('widget_btn_refresh'),
    `${layoutName} must use borderless cells, centered date numbers with right-side dot RelativeLayout, tuned pill minHeight (${expectedMinHeight}), and right-edge text fading`
  );
  if (layoutName.includes('preview')) {
    assert.ok(
      xmlSrc.includes('@color/widget_preview_holiday_text') &&
        !xmlSrc.includes('#FFFFFF') &&
        !xmlSrc.includes('#ffffff'),
      `${layoutName} preview must use theme-qualified colors/drawables without hardcoded #FFFFFF`
    );
  } else {
    assert.ok(
      xmlSrc.includes('widget_empty_icon') &&
        xmlSrc.includes('widget_loading_state') &&
        xmlSrc.includes('Ketuk judul bulan untuk kembali ke bulan ini.') &&
        !xmlSrc.includes('atau buka myShift'),
      `${layoutName} must define static empty icon, loading fallback container, and clean empty-state copy`
    );
  }
}

assert.ok(
  fs.existsSync(
    path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable-night/widget_preview_bg.xml')
  ) &&
    fs.existsSync(
      path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/ic_widget_calendar_empty.xml')
    ) &&
    fs.existsSync(
      path.join(repoRoot, 'android-wrapper/android/app/src/main/res/drawable/ic_widget_calendar_loading.xml')
    ),
  'Android widget drawable-night preview and static empty/loading vector assets must exist'
);

// 3. Test Java WidgetShiftParser.java directly via javac + java when JDK is installed
function hasJavaCompiler() {
  try {
    execFileSync('javac', ['-version'], { stdio: 'ignore' });
    execFileSync('java', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

if (hasJavaCompiler()) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'myshift-parser-test-'));
  try {
    const pkgWidgetDir = path.join(tmpDir, 'com', 'urea1b', 'myshift', 'widget');
    const pkgJsonDir = path.join(tmpDir, 'org', 'json');
    fs.mkdirSync(pkgWidgetDir, { recursive: true });
    fs.mkdirSync(pkgJsonDir, { recursive: true });

    // Minimal stubs for org.json.* and WidgetStorage so WidgetShiftParser compiles standalone
    fs.writeFileSync(
      path.join(pkgJsonDir, 'JSONArray.java'),
      `package org.json;
import java.util.ArrayList;
public class JSONArray {
  private final ArrayList<Object> items = new ArrayList<>();
  public int length() { return items.size(); }
  public JSONObject optJSONObject(int idx) { return (idx >= 0 && idx < items.size() && items.get(idx) instanceof JSONObject) ? (JSONObject) items.get(idx) : null; }
  public String optString(int idx, String def) { return (idx >= 0 && idx < items.size() && items.get(idx) != null) ? String.valueOf(items.get(idx)) : def; }
  public void put(Object v) { items.add(v); }
}
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(pkgJsonDir, 'JSONObject.java'),
      `package org.json;
import java.util.*;
public class JSONObject {
  private final Map<String, Object> map = new LinkedHashMap<>();
  public boolean has(String k) { return map.containsKey(k); }
  public Iterator<String> keys() { return map.keySet().iterator(); }
  public String optString(String k, String def) { Object v = map.get(k); return v == null ? def : String.valueOf(v); }
  public JSONArray optJSONArray(String k) { Object v = map.get(k); return v instanceof JSONArray ? (JSONArray) v : null; }
  public JSONObject optJSONObject(String k) { Object v = map.get(k); return v instanceof JSONObject ? (JSONObject) v : null; }
  public void put(String k, Object v) { map.put(k, v); }
}
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(pkgWidgetDir, 'WidgetStorage.java'),
      `package com.urea1b.myshift.widget;
public final class WidgetStorage {
  public static final int MIN_YEAR = 2027;
}
`,
      'utf8'
    );

    fs.copyFileSync(
      path.join(
        repoRoot,
        'android-wrapper/android/app/src/main/java/com/urea1b/myshift/widget/WidgetShiftParser.java'
      ),
      path.join(pkgWidgetDir, 'WidgetShiftParser.java')
    );

    const escapeJavaStr = (s) =>
      String(s)
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\n');

    const shiftAssertions = fixtures.shiftCases
      .map(
        (tc) =>
          `    assertShift("${escapeJavaStr(tc.input)}", "${escapeJavaStr(tc.expectedWidgetCode)}", "${escapeJavaStr(tc.expectedCategory)}", ${typeof tc.expectedIsGold === 'boolean' ? String(tc.expectedIsGold) : 'null'});`
      )
      .join('\n');

    const contextualAssertions = fixtures.contextualShiftCases
      .map(
        (tc) =>
          `    assertContextualShift("${escapeJavaStr(tc.input)}", "${escapeJavaStr(tc.baselineRaw)}", "${escapeJavaStr(tc.personRoleCode)}", "${escapeJavaStr(tc.expectedWidgetCode)}", "${escapeJavaStr(tc.expectedCategory)}");`
      )
      .join('\n');

    const goldAssertions = (fixtures.goldCases || [])
      .map(
        (gc) =>
          `    assertGoldShift("${escapeJavaStr(gc.input)}", "${escapeJavaStr(gc.baselineRaw)}", "${escapeJavaStr(gc.personRoleCode)}", ${Boolean(gc.isHoliday)}, "${escapeJavaStr(gc.expectedWidgetCode)}", "${escapeJavaStr(gc.expectedCategory)}", ${Boolean(gc.expectedIsGold)});`
      )
      .join('\n');

    const canonicalAssertions = fixtures.canonicalRoleCases
      .map((crc) =>
        crc.expected === null
          ? `    assertCanonicalRoleNull("${escapeJavaStr(crc.input)}");`
          : `    assertCanonicalRole("${escapeJavaStr(crc.input)}", "${escapeJavaStr(crc.expected)}");`
      )
      .join('\n');

    const roleAssertions = fixtures.roleCases
      .map(
        (rc) =>
          `    assertRole("${escapeJavaStr(rc.label)}", "${escapeJavaStr(rc.code)}", "${escapeJavaStr(rc.expected)}");`
      )
      .join('\n');

    fs.writeFileSync(
      path.join(tmpDir, 'ParityHarness.java'),
      `import com.urea1b.myshift.widget.WidgetShiftParser;
public class ParityHarness {
  private static void assertShift(String input, String expCode, String expCat, Boolean expGold) {
    WidgetShiftParser.ParsedShift parsed = WidgetShiftParser.parseCell(input);
    if (!expCode.equals(parsed.code) || !expCat.equals(parsed.category)) {
      throw new AssertionError("Java parseCell(\\"" + input + "\\") mismatch: got (" + parsed.code + ", " + parsed.category + "), expected (" + expCode + ", " + expCat + ")");
    }
    if (expGold != null && expGold.booleanValue() != parsed.isGold) {
      throw new AssertionError("Java parseCell(\\"" + input + "\\") isGold mismatch: got " + parsed.isGold + ", expected " + expGold);
    }
  }
  private static void assertContextualShift(String input, String baselineRaw, String personRoleCode, String expCode, String expCat) {
    WidgetShiftParser.ParsedShift parsed = WidgetShiftParser.parseCell(input, baselineRaw, personRoleCode);
    if (!expCode.equals(parsed.code) || !expCat.equals(parsed.category)) {
      throw new AssertionError("Java parseCell(\\"" + input + "\\", \\"" + personRoleCode + "\\") mismatch: got (" + parsed.code + ", " + parsed.category + "), expected (" + expCode + ", " + expCat + ")");
    }
  }
  private static void assertGoldShift(String input, String baselineRaw, String personRoleCode, boolean isHoliday, String expCode, String expCat, boolean expGold) {
    WidgetShiftParser.ParsedShift parsed = WidgetShiftParser.parseCell(input, baselineRaw, personRoleCode, isHoliday);
    if (!expCode.equals(parsed.code) || !expCat.equals(parsed.category) || expGold != parsed.isGold) {
      throw new AssertionError("Java gold parseCell(\\"" + input + "\\") mismatch: got (" + parsed.code + ", " + parsed.category + ", gold=" + parsed.isGold + "), expected (" + expCode + ", " + expCat + ", gold=" + expGold + ")");
    }
  }
  private static void assertCanonicalRole(String input, String expKey) {
    String actual = WidgetShiftParser.canonicalizeRoleKey(input);
    if (!expKey.equals(actual)) {
      throw new AssertionError("Java canonicalizeRoleKey(\\"" + input + "\\") mismatch: got \\"" + actual + "\\", expected \\"" + expKey + "\\"");
    }
  }
  private static void assertCanonicalRoleNull(String input) {
    String actual = WidgetShiftParser.canonicalizeRoleKey(input);
    if (actual != null) {
      throw new AssertionError("Java canonicalizeRoleKey(\\"" + input + "\\") expected null, got \\"" + actual + "\\"");
    }
  }
  private static void assertRole(String label, String code, String expRole) {
    String actual = WidgetShiftParser.resolveRoleDisplay(label, code);
    if (!expRole.equals(actual)) {
      throw new AssertionError("Java resolveRoleDisplay(\\"" + label + "\\", \\"" + code + "\\") mismatch: got \\"" + actual + "\\", expected \\"" + expRole + "\\"");
    }
  }
  public static void main(String[] args) {
${shiftAssertions}
${contextualAssertions}
${goldAssertions}
${canonicalAssertions}
${roleAssertions}
    System.out.println("Java WidgetShiftParser parity OK (${fixtures.shiftCases.length} shift, ${fixtures.contextualShiftCases.length} contextual, ${(fixtures.goldCases || []).length} gold, ${fixtures.canonicalRoleCases.length} canonical, ${fixtures.roleCases.length} role cases)");
  }
}
`,
      'utf8'
    );

    execFileSync(
      'javac',
      [
        path.join(pkgJsonDir, 'JSONArray.java'),
        path.join(pkgJsonDir, 'JSONObject.java'),
        path.join(pkgWidgetDir, 'WidgetStorage.java'),
        path.join(pkgWidgetDir, 'WidgetShiftParser.java'),
        path.join(tmpDir, 'ParityHarness.java'),
      ],
      { cwd: tmpDir, stdio: 'inherit' }
    );

    execFileSync('java', ['-cp', tmpDir, 'ParityHarness'], {
      cwd: tmpDir,
      stdio: 'inherit',
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
} else {
  const parserJavaSrc = fs.readFileSync(
    path.join(
      repoRoot,
      'android-wrapper/android/app/src/main/java/com/urea1b/myshift/widget/WidgetShiftParser.java'
    ),
    'utf8'
  );
  assert.ok(
    parserJavaSrc.includes('ASSISTANT') &&
      parserJavaSrc.includes('CANONICAL_ROLE_KEYS') &&
      parserJavaSrc.includes('canonicalizeRoleKey') &&
      parserJavaSrc.includes('isWorkingShiftCategory') &&
      parserJavaSrc.includes('evaluateIsGoldShift') &&
      parserJavaSrc.includes('SKB_2027_HOLIDAY_DATES') &&
      parserJavaSrc.includes('generateNativeHolidayDateSetForYear') &&
      parserJavaSrc.includes('mergeHolidaySetsByYear') &&
      parserJavaSrc.includes('cleanHolidayName') &&
      parserJavaSrc.includes('O_ATTACHED_PATTERN') &&
      parserJavaSrc.includes('SAKIT') &&
      parserJavaSrc.includes('WORKSHOP') &&
      parserJavaSrc.includes('PATIGENI') &&
      parserJavaSrc.includes('CYAN_EVENT_PATTERN') &&
      parserJavaSrc.includes('"CYAN"') &&
      !parserJavaSrc.includes('"YELLOW"'),
    'WidgetShiftParser.java must include canonical role keys, OFF Masuk patterns, isGold/cross-year SKB-2027 WIB holiday helpers, SAKIT/CYAN mappings, and CYAN_EVENT_PATTERN'
  );
  console.log(
    'JDK (javac/java) not present in environment; skipped JVM bytecode parity run (structural check OK).'
  );
}
