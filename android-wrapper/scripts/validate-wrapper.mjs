import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const wrapperRoot = path.resolve(__dirname, '..');
const androidDir = path.join(wrapperRoot, 'android');
const appDir = path.join(androidDir, 'app');
const resDir = path.join(appDir, 'src', 'main', 'res');

const ALLOWED_REMOTE_VIEW_TAGS = new Set([
  'LinearLayout',
  'FrameLayout',
  'RelativeLayout',
  'GridLayout',
  'TextView',
  'ImageView',
  'Button',
  'Chronometer',
  'ProgressBar',
  'AnalogClock',
  'ViewFlipper',
  'ListView',
  'GridView',
  'StackView',
  'AdapterViewFlipper',
  'ViewStub',
]);

const errors = [];

function checkXmlWellFormed(filePath, content) {
  const cleaned = content
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const stack = [];
  const tagRegex = /<\s*(\/?)\s*([A-Za-z0-9_.:-]+)([^>]*)>/g;
  let match;
  while ((match = tagRegex.exec(cleaned)) !== null) {
    const isClosing = match[1] === '/';
    const tagName = match[2];
    const attrs = match[3] || '';
    const isSelfClosing = attrs.trim().endsWith('/');

    if (isClosing) {
      if (stack.length === 0) {
        errors.push(`${filePath}: Closing tag </${tagName}> without matching opening tag`);
        return;
      }
      const top = stack.pop();
      if (top !== tagName) {
        errors.push(`${filePath}: Mismatched closing tag </${tagName}> (expected </${top}>)`);
        return;
      }
    } else if (!isSelfClosing) {
      stack.push(tagName);
    }
  }
  if (stack.length > 0) {
    errors.push(`${filePath}: Unclosed XML tag(s): ${stack.join(', ')}`);
  }
}

function walkDir(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

// 1. Validate XML files in res/
const xmlFiles = walkDir(resDir).filter((f) => f.endsWith('.xml'));
if (xmlFiles.length === 0) {
  errors.push('No XML files found under android/app/src/main/res');
}

for (const abs of xmlFiles) {
  const rel = path.relative(wrapperRoot, abs);
  const content = fs.readFileSync(abs, 'utf8');
  checkXmlWellFormed(rel, content);

  const fileName = path.basename(abs);
  const parentDir = path.basename(path.dirname(abs));
  if (parentDir.startsWith('layout') && fileName.startsWith('widget_')) {
    const cleaned = content
      .replace(/<\?xml[\s\S]*?\?>/g, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    const openTagRegex = /<\s*([A-Za-z0-9_.:-]+)\b/g;
    let m;
    while ((m = openTagRegex.exec(cleaned)) !== null) {
      const tag = m[1];
      if (!ALLOWED_REMOTE_VIEW_TAGS.has(tag)) {
        errors.push(`${rel}: Unsupported RemoteViews tag <${tag}> detected`);
      }
    }
    if (/\bandroid:onClick\s*=/.test(cleaned)) {
      errors.push(`${rel}: Unsupported RemoteViews attribute android:onClick detected`);
    }
    if (/\b(?:xmlns:app|xmlns:tools|app:[A-Za-z0-9_]+|tools:[A-Za-z0-9_]+)\s*=/.test(cleaned)) {
      errors.push(`${rel}: Unsupported app:/tools: namespace or attribute in RemoteViews layout`);
    }
    if (/\?(?:android:)?attr\//.test(cleaned)) {
      errors.push(`${rel}: Theme attribute reference ?attr/ is disallowed in RemoteViews widget layout`);
    }
    if (/#ffffff\b/i.test(content)) {
      errors.push(`${rel}: Pure #ffffff color is disallowed in widget layouts`);
    }
  }
}

// 2. Validate no duplicate resource names in values* directories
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
        errors.push(`Duplicate XML resource ${resKey}: ${seen.get(resKey)} vs ${origin}`);
      } else {
        seen.set(resKey, origin);
      }
    }
  }
}

// 3. Validate google-services.example.json
const gsExamplePath = path.join(appDir, 'google-services.example.json');
if (!fs.existsSync(gsExamplePath)) {
  errors.push('Missing android/app/google-services.example.json');
} else {
  try {
    JSON.parse(fs.readFileSync(gsExamplePath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in google-services.example.json: ${err.message}`);
  }
}

// 4. Validate version consistency across package.json, build.gradle, MyShiftNativePlugin.java
const pkgPath = path.join(wrapperRoot, 'package.json');
const gradlePath = path.join(appDir, 'build.gradle');
const pluginPath = path.join(appDir, 'src/main/java/com/urea1b/myshift/MyShiftNativePlugin.java');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const gradleSrc = fs.readFileSync(gradlePath, 'utf8');
const pluginSrc = fs.readFileSync(pluginPath, 'utf8');

const gradleCodeMatch = gradleSrc.match(/\bversionCode\s+(\d+)/);
const gradleNameMatch = gradleSrc.match(/\bversionName\s+"([^"]+)"/);
const pluginCodeMatch = pluginSrc.match(/FALLBACK_VERSION_CODE\s*=\s*(\d+)/);
const pluginNameMatch = pluginSrc.match(/FALLBACK_VERSION_NAME\s*=\s*"([^"]+)"/);

if (!gradleCodeMatch || !gradleNameMatch) {
  errors.push('Could not parse versionCode / versionName in android/app/build.gradle');
} else {
  if (pkg.version !== gradleNameMatch[1]) {
    errors.push(`Version mismatch: package.json=${pkg.version} vs build.gradle=${gradleNameMatch[1]}`);
  }
  if (!pluginNameMatch || pluginNameMatch[1] !== gradleNameMatch[1]) {
    errors.push(`Version mismatch: MyShiftNativePlugin=${pluginNameMatch?.[1]} vs build.gradle=${gradleNameMatch[1]}`);
  }
  if (!pluginCodeMatch || Number(pluginCodeMatch[1]) !== Number(gradleCodeMatch[1])) {
    errors.push(`versionCode mismatch: MyShiftNativePlugin=${pluginCodeMatch?.[1]} vs build.gradle=${gradleCodeMatch[1]}`);
  }
}

// 5. Validate CUSTOM_FILES listed in prepare-android.mjs exist (except optional google-services.json)
const preparePath = path.join(__dirname, 'prepare-android.mjs');
const prepareSrc = fs.readFileSync(preparePath, 'utf8');
const customBlockMatch = prepareSrc.match(/const CUSTOM_FILES = \[([\s\S]*?)\];/);
if (!customBlockMatch) {
  errors.push('Could not inspect CUSTOM_FILES in prepare-android.mjs');
} else {
  const itemRegex = /'([^']+)'/g;
  let m;
  while ((m = itemRegex.exec(customBlockMatch[1])) !== null) {
    const rel = m[1];
    if (rel === 'app/google-services.json') continue;
    const abs = path.join(androidDir, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`CUSTOM_FILES entry missing on disk: android/${rel}`);
    }
  }
}

// 6. Validate initialLayout & previewLayout referenced by all *widget_info.xml files exist
const widgetInfoFiles = [
  'shift_monthly_widget_info.xml',
  'shift_monthly_compact_widget_info.xml',
];
for (const infoFile of widgetInfoFiles) {
  const widgetInfoPath = path.join(resDir, 'xml', infoFile);
  if (!fs.existsSync(widgetInfoPath)) {
    errors.push(`Missing widget provider info XML: res/xml/${infoFile}`);
    continue;
  }
  const widgetInfoXml = fs.readFileSync(widgetInfoPath, 'utf8');
  const initialMatch = widgetInfoXml.match(/android:initialLayout="@layout\/([^"]+)"/);
  if (!initialMatch) {
    errors.push(`${infoFile} is missing android:initialLayout`);
  } else {
    const initialXmlPath = path.join(resDir, 'layout', `${initialMatch[1]}.xml`);
    if (!fs.existsSync(initialXmlPath)) {
      errors.push(`${infoFile}: Referenced initialLayout @layout/${initialMatch[1]} does not exist`);
    }
  }
  const previewMatch = widgetInfoXml.match(/android:previewLayout="@layout\/([^"]+)"/);
  if (!previewMatch) {
    errors.push(`${infoFile} is missing android:previewLayout`);
  } else {
    const previewXmlPath = path.join(resDir, 'layout', `${previewMatch[1]}.xml`);
    if (!fs.existsSync(previewXmlPath)) {
      errors.push(`${infoFile}: Referenced previewLayout @layout/${previewMatch[1]} does not exist`);
    }
  }
}

if (errors.length > 0) {
  console.error('Android wrapper validation FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}

console.log(
  `Android wrapper validation OK (${xmlFiles.length} XML files, version ${gradleNameMatch?.[1]} / versionCode ${gradleCodeMatch?.[1]}).`
);
