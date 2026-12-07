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
  'app/src/main/res/drawable/ic_stat_myshift.xml',
];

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
  console.log('Gradle wrapper belum tersedia, menyiapkan proyek Capacitor Android...');
  const backups = [];
  for (const relPath of CUSTOM_FILES) {
    const absPath = path.join(androidDir, relPath);
    if (fs.existsSync(absPath)) {
      backups.push({ relPath, data: fs.readFileSync(absPath) });
    }
  }

  fs.rmSync(androidDir, { recursive: true, force: true });
  execSync('npx cap add android', { cwd: wrapperRoot, stdio: 'inherit' });

  for (const item of backups) {
    const destPath = path.join(androidDir, item.relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, item.data);
  }
  console.log('Custom myShift Android files restored after cap add android.');
}

ensureGoogleServicesClasspath();
