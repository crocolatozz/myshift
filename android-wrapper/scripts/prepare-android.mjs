import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const wrapperRoot = path.resolve(__dirname, '..');
const androidDir = path.join(wrapperRoot, 'android');
const gradlewPath = path.join(androidDir, 'gradlew');

const CUSTOM_FILES = [
  'app/build.gradle',
  'app/google-services.json',
  'app/google-services.example.json',
  'app/src/main/AndroidManifest.xml',
  'app/src/main/java/com/urea1b/myshift/MainActivity.java',
  'app/src/main/java/com/urea1b/myshift/MyShiftNativePlugin.java',
  'app/src/main/java/com/urea1b/myshift/widget/WidgetShiftParser.java',
  'app/src/main/java/com/urea1b/myshift/widget/WidgetStorage.java',
  'app/src/main/java/com/urea1b/myshift/widget/ShiftWidgetSyncWorker.java',
  'app/src/main/java/com/urea1b/myshift/widget/ShiftMonthlyWidgetProvider.java',
  'app/src/main/java/com/urea1b/myshift/widget/ShiftMonthlyCompactWidgetProvider.java',
  'app/src/test/java/com/urea1b/myshift/widget/WidgetStorageTest.java',
  'app/src/main/res/layout/widget_shift_monthly.xml',
  'app/src/main/res/layout/widget_shift_monthly_preview.xml',
  'app/src/main/res/layout/widget_shift_monthly_4x3.xml',
  'app/src/main/res/layout/widget_shift_monthly_4x3_preview.xml',
  'app/src/main/res/drawable/ic_stat_myshift.xml',
  'app/src/main/res/drawable/ic_launcher_foreground.xml',
  'app/src/main/res/drawable/splash_icon_dark.xml',
  'app/src/main/res/drawable/ic_widget_chevron_left.xml',
  'app/src/main/res/drawable/ic_widget_chevron_right.xml',
  'app/src/main/res/drawable/widget_bg_dark.xml',
  'app/src/main/res/drawable/widget_bg_light.xml',
  'app/src/main/res/drawable/widget_btn_bg_dark.xml',
  'app/src/main/res/drawable/widget_btn_bg_light.xml',
  'app/src/main/res/drawable/widget_cell_today_dark.xml',
  'app/src/main/res/drawable/widget_cell_today_light.xml',
  'app/src/main/res/drawable/widget_dot_unread.xml',
  'app/src/main/res/drawable/widget_pill_p_dark.xml',
  'app/src/main/res/drawable/widget_pill_p_light.xml',
  'app/src/main/res/drawable/widget_pill_i_dark.xml',
  'app/src/main/res/drawable/widget_pill_i_light.xml',
  'app/src/main/res/drawable/widget_pill_s_dark.xml',
  'app/src/main/res/drawable/widget_pill_s_light.xml',
  'app/src/main/res/drawable/widget_pill_m_dark.xml',
  'app/src/main/res/drawable/widget_pill_m_light.xml',
  'app/src/main/res/drawable/widget_pill_ii_dark.xml',
  'app/src/main/res/drawable/widget_pill_ii_light.xml',
  'app/src/main/res/drawable/widget_pill_off_dark.xml',
  'app/src/main/res/drawable/widget_pill_off_light.xml',
  'app/src/main/res/drawable/widget_pill_sakit_dark.xml',
  'app/src/main/res/drawable/widget_pill_sakit_light.xml',
  'app/src/main/res/drawable/widget_pill_nd_dark.xml',
  'app/src/main/res/drawable/widget_pill_nd_light.xml',
  'app/src/main/res/drawable/widget_pill_cyan_dark.xml',
  'app/src/main/res/drawable/widget_pill_cyan_light.xml',
  'app/src/main/res/drawable/widget_pill_gold_dark.xml',
  'app/src/main/res/drawable/widget_pill_gold_light.xml',
  'app/src/main/res/drawable/widget_pill_none_dark.xml',
  'app/src/main/res/drawable/widget_pill_none_light.xml',
  'app/src/main/res/drawable/ic_widget_calendar_empty.xml',
  'app/src/main/res/drawable/ic_widget_calendar_empty_light.xml',
  'app/src/main/res/drawable/ic_widget_calendar_empty_dark.xml',
  'app/src/main/res/drawable/ic_widget_calendar_loading.xml',
  'app/src/main/res/drawable/ic_widget_calendar_loading_light.xml',
  'app/src/main/res/drawable/ic_widget_calendar_loading_dark.xml',
  'app/src/main/res/drawable/widget_preview_bg.xml',
  'app/src/main/res/drawable/widget_preview_btn_bg.xml',
  'app/src/main/res/drawable/widget_preview_cell_today.xml',
  'app/src/main/res/drawable/widget_preview_pill_p.xml',
  'app/src/main/res/drawable/widget_preview_pill_s.xml',
  'app/src/main/res/drawable/widget_preview_pill_m.xml',
  'app/src/main/res/drawable/widget_preview_pill_off.xml',
  'app/src/main/res/drawable-night/widget_preview_bg.xml',
  'app/src/main/res/drawable-night/widget_preview_btn_bg.xml',
  'app/src/main/res/drawable-night/widget_preview_cell_today.xml',
  'app/src/main/res/drawable-night/widget_preview_pill_p.xml',
  'app/src/main/res/drawable-night/widget_preview_pill_s.xml',
  'app/src/main/res/drawable-night/widget_preview_pill_m.xml',
  'app/src/main/res/drawable-night/widget_preview_pill_off.xml',
  'app/src/main/res/values/colors.xml',
  'app/src/main/res/values/strings.xml',
  'app/src/main/res/values/styles.xml',
  'app/src/main/res/values-night/colors.xml',
  'app/src/main/res/xml/file_paths.xml',
  'app/src/main/res/xml/shift_monthly_widget_info.xml',
  'app/src/main/res/xml/shift_monthly_compact_widget_info.xml',
  'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
  'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
  'app/src/main/res/mipmap-mdpi/ic_launcher.png',
  'app/src/main/res/mipmap-mdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-hdpi/ic_launcher.png',
  'app/src/main/res/mipmap-hdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-xhdpi/ic_launcher.png',
  'app/src/main/res/mipmap-xhdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-xxhdpi/ic_launcher.png',
  'app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
  'app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-night-mdpi/ic_launcher.png',
  'app/src/main/res/mipmap-night-mdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-night-hdpi/ic_launcher.png',
  'app/src/main/res/mipmap-night-hdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-night-xhdpi/ic_launcher.png',
  'app/src/main/res/mipmap-night-xhdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-night-xxhdpi/ic_launcher.png',
  'app/src/main/res/mipmap-night-xxhdpi/ic_launcher_round.png',
  'app/src/main/res/mipmap-night-xxxhdpi/ic_launcher.png',
  'app/src/main/res/mipmap-night-xxxhdpi/ic_launcher_round.png',
];

function cleanupConflictingCapacitorResources() {
  const resDir = path.join(androidDir, 'app/src/main/res');
  if (!fs.existsSync(resDir)) return;

  const conflictingRelPaths = [
    'values/ic_launcher_background.xml',
    'drawable/ic_launcher_background.xml',
    'drawable-v24/ic_launcher_foreground.xml',
  ];

  for (const rel of conflictingRelPaths) {
    const abs = path.join(resDir, rel);
    if (fs.existsSync(abs)) {
      fs.rmSync(abs, { force: true });
      console.log(`Removed conflicting Capacitor template resource: res/${rel}`);
    }
  }

  for (const entry of fs.readdirSync(resDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const subDir = path.join(resDir, entry.name);
    if (entry.name.startsWith('mipmap-')) {
      for (const file of fs.readdirSync(subDir)) {
        if (
          /^ic_launcher(_round|_foreground)?\.webp$/i.test(file) ||
          /^ic_launcher_foreground\.png$/i.test(file)
        ) {
          fs.rmSync(path.join(subDir, file), { force: true });
          console.log(`Removed stale launcher bitmap: res/${entry.name}/${file}`);
        }
      }
    }
    if (entry.name.startsWith('drawable') && fs.readdirSync(subDir).length === 0) {
      fs.rmdirSync(subDir);
    }
  }
}

function validateNoDuplicateXmlResources() {
  const resDir = path.join(androidDir, 'app/src/main/res');
  if (!fs.existsSync(resDir)) return;

  const duplicates = [];
  for (const entry of fs.readdirSync(resDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith('values')) continue;
    const valuesDir = path.join(resDir, entry.name);
    const seen = new Map();

    for (const file of fs.readdirSync(valuesDir).sort()) {
      if (!file.endsWith('.xml')) continue;
      const xml = fs.readFileSync(path.join(valuesDir, file), 'utf8');
      const tagRegex = /<(color|string|style|dimen|bool|integer|array|string-array)\b[^>]*\bname=["']([^"']+)["']/g;
      let match;
      while ((match = tagRegex.exec(xml)) !== null) {
        const resKey = `${match[1]}/${match[2]}`;
        const origin = `${entry.name}/${file}`;
        if (seen.has(resKey)) {
          duplicates.push(`${resKey} (${seen.get(resKey)} vs ${origin})`);
        } else {
          seen.set(resKey, origin);
        }
      }
    }
  }

  if (duplicates.length > 0) {
    throw new Error(`Duplicate Android XML resources detected:\n- ${duplicates.join('\n- ')}`);
  }
}

function ensureGoogleServicesClasspath() {
  const rootBuildGradle = path.join(androidDir, 'build.gradle');
  if (!fs.existsSync(rootBuildGradle)) return;

  let content = fs.readFileSync(rootBuildGradle, 'utf8');
  if (!content.includes('com.google.gms:google-services')) {
    const target = /dependencies\s*\{/;
    if (target.test(content)) {
      content = content.replace(
        target,
        "dependencies {\n        classpath 'com.google.gms:google-services:4.4.2'"
      );
      fs.writeFileSync(rootBuildGradle, content, 'utf8');
      console.log('Added com.google.gms:google-services classpath to android/build.gradle');
    }
  }
}

if (!fs.existsSync(gradlewPath)) {
  const capCliBin = path.join(wrapperRoot, 'node_modules', '@capacitor', 'cli', 'bin', 'capacitor');
  if (!fs.existsSync(capCliBin)) {
    console.log('Capacitor CLI belum terpasang di android-wrapper/node_modules; lewati regenerasi gradlew.');
    cleanupConflictingCapacitorResources();
    validateNoDuplicateXmlResources();
    ensureGoogleServicesClasspath();
    process.exit(0);
  }

  console.log('Gradle wrapper belum tersedia, menyiapkan proyek Capacitor Android...');
  const backups = [];
  for (const relPath of CUSTOM_FILES) {
    const absPath = path.join(androidDir, relPath);
    if (fs.existsSync(absPath)) {
      backups.push({ relPath, data: fs.readFileSync(absPath) });
    }
  }

  try {
    fs.rmSync(androidDir, { recursive: true, force: true });
    execSync('npx cap add android', { cwd: wrapperRoot, stdio: 'inherit' });
  } finally {
    for (const item of backups) {
      const destPath = path.join(androidDir, item.relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, item.data);
    }
  }
  console.log('Custom myShift Android files restored after cap add android.');
}

cleanupConflictingCapacitorResources();
validateNoDuplicateXmlResources();
ensureGoogleServicesClasspath();
