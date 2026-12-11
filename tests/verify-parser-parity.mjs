import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  APP_VERSION,
  SHIFT_META,
  getHolidaysForYear,
  isExcludedNormalDayRole,
  normalizeHolidaysList,
  normalizeHubData,
  parseShiftCell,
  resolveRoleLabel,
} from '../js/data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const fixturesPath = path.join(__dirname, 'shift-parser-fixtures.json');
const fixtures = JSON.parse(fs.readFileSync(fixturesPath, 'utf8'));

// 1. Test JS parser (js/data.js)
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
}

for (const rc of fixtures.roleCases) {
  const actualRole = resolveRoleLabel(rc.code, rc.label);
  assert.equal(
    actualRole,
    rc.expected,
    `JS resolveRoleLabel(${JSON.stringify(rc.code)}, ${JSON.stringify(rc.label)}) mismatch: got ${JSON.stringify(actualRole)}, expected ${JSON.stringify(rc.expected)}`
  );
}

assert.equal(APP_VERSION, 'v0.8.8', 'APP_VERSION must be v0.8.8');
assert.ok(!('PELATIHAN' in SHIFT_META), 'PELATIHAN must be merged into TRAINING, not kept in SHIFT_META');
assert.equal(SHIFT_META.ND?.hours, '07:00 – 16:00', 'ND hours must be 07:00 – 16:00');
for (const code of ['TRAINING', 'SERTIFIKASI', 'SPPD', 'SINERGI']) {
  assert.equal(SHIFT_META[code]?.hours, 'Tidak bertugas', `${code} hours must equal OFF (Tidak bertugas)`);
}
assert.ok(isExcludedNormalDayRole('ND') && isExcludedNormalDayRole('NORMAL DAY'), 'ND role must be excluded');
const hubWithNdTest = normalizeHubData(
  {
    roles: [
      { period: '2027-01', group: 'A', roleCode: 'ND', nik: '9990001', name: 'Person ND Role' },
      { period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990002', name: 'Person Shift Inti' },
    ],
    schedules: [
      { period: '2027-01', group: 'A', roleCode: 'ND', nik: '9990001', name: 'Person ND Role', days: ['ND', 'ND'] },
      { period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990003', name: 'Person ND Only Cell', days: ['ND', '-'] },
      { period: '2027-01', group: 'A', roleCode: 'DCS 1', nik: '9990002', name: 'Person Shift Inti', days: ['P', 'ND'] },
    ],
    logs: [],
    holidays: [
      { dateKey: '2027-12-25', name: 'Kelahiran Yesus Kristus (Natal)' },
      { dateKey: '2027-12-26', name: 'Cuti Bersama Hari Raya Natal' },
    ],
  },
  'test'
);
assert.equal(hubWithNdTest.personnel.length, 1, 'Only core shift personnel should be included');
assert.equal(hubWithNdTest.personnel[0].nik, '9990002', 'Pure ND role or ND-only schedule must not enter core personnel');
assert.equal(normalizeHolidaysList([{ dateKey: '2027-12-26', name: 'Cuti Bersama Hari Raya Natal' }]).length, 0, 'Cuti Bersama must be filtered out');
assert.equal(getHolidaysForYear(2027).length, 17, 'Fallback 2027 holidays must have 17 official national holidays');
assert.ok(!getHolidaysForYear(2027).some((h) => h.dateKey === '2027-12-26'), '2027-12-26 Cuti Bersama must not exist');

console.log(
  `JS parser parity OK (${fixtures.shiftCases.length} shift cases, ${fixtures.roleCases.length} role cases, APP_VERSION=${APP_VERSION})`
);

// 2. Test UI APK version spacing & v0.8.8 architecture invariants (PWA + Android Widget)
const appJsSrc = fs.readFileSync(path.join(repoRoot, 'js', 'app.js'), 'utf8');
assert.match(
  appJsSrc,
  /return\s+`v\$\{cleanName\} · build \$\{code\}`;/,
  'formatNativeApkVersionLabel must format with single normal spaces around middle dot: `v${cleanName} · build ${code}`'
);
assert.ok(
  appJsSrc.includes('api.github.com/repos/crocolatozz/myshift/releases/latest') &&
    appJsSrc.includes('extractNumericVersionCode') &&
    appJsSrc.includes('scheduleNativeWidgetRefresh'),
  'js/app.js must check GitHub Releases latest with numeric versionCode & scheduleNativeWidgetRefresh'
);
const syncWithGasMatch = appJsSrc.match(/async function syncWithGas\([\s\S]*?\n\}/);
assert.ok(syncWithGasMatch, 'syncWithGas function must exist in js/app.js');
assert.ok(
  !syncWithGasMatch[0].includes('showSystemNotification('),
  'syncWithGas must NOT trigger local OS showSystemNotification (keep toast only; FCM handles OS change alerts)'
);

const localNotifierSrc = fs.readFileSync(path.join(repoRoot, 'js', 'local-shift-notifier.js'), 'utf8');
assert.ok(
  localNotifierSrc.includes('buildStableNotificationId') &&
    localNotifierSrc.includes('hasH1ReminderFired') &&
    localNotifierSrc.includes('localNotificationReceived') &&
    localNotifierSrc.includes('scheduleSignature'),
  'js/local-shift-notifier.js must enforce per-device H-1 dedup, deterministic IDs, and signature guard'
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
    !widgetProviderSrc.includes('widget_cell_light'),
  'v0.8.8 ShiftMonthlyWidgetProvider.java must stay borderless and free of manual refresh/footer views'
);
assert.ok(
  widgetProviderSrc.includes('ShiftMonthlyCompactWidgetProvider.class') &&
    widgetProviderSrc.includes('widget_cell_today_dark') &&
    widgetProviderSrc.includes('widget_pill_nd_dark') &&
    widgetProviderSrc.includes('widget_pill_nd_light') &&
    widgetProviderSrc.includes('widget_pill_yellow_dark') &&
    widgetProviderSrc.includes('widget_pill_yellow_light') &&
    widgetProviderSrc.includes('enqueueDebounced') &&
    widgetProviderSrc.includes('formatPillTextWithRightFade') &&
    widgetProviderSrc.includes('ForegroundColorSpan'),
  'v0.8.8 ShiftMonthlyWidgetProvider.java must support 4x3 compact provider, today highlight, ND & YELLOW pill styles, debounced auto-sync, and right-edge text fade for long codes'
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
}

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
          `    assertShift("${escapeJavaStr(tc.input)}", "${escapeJavaStr(tc.expectedWidgetCode)}", "${escapeJavaStr(tc.expectedCategory)}");`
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
  private static void assertShift(String input, String expCode, String expCat) {
    WidgetShiftParser.ParsedShift parsed = WidgetShiftParser.parseCell(input);
    if (!expCode.equals(parsed.code) || !expCat.equals(parsed.category)) {
      throw new AssertionError("Java parseCell(\\"" + input + "\\") mismatch: got (" + parsed.code + ", " + parsed.category + "), expected (" + expCode + ", " + expCat + ")");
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
${roleAssertions}
    System.out.println("Java WidgetShiftParser parity OK (${fixtures.shiftCases.length} shift cases, ${fixtures.roleCases.length} role cases)");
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
    parserJavaSrc.includes('ASSISTANT SUPERVISOR') &&
      parserJavaSrc.includes('KOORDINATOR LAPANGAN') &&
      parserJavaSrc.includes('OPERATOR 1'),
    'WidgetShiftParser.java must include full Hub v0.3.1 role mappings'
  );
  console.log(
    'JDK (javac/java) not present in environment; skipped JVM bytecode parity run (structural check OK).'
  );
}
