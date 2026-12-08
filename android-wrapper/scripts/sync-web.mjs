import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const wrapperRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(wrapperRoot, '..');
const outDir = path.join(wrapperRoot, 'www');

const REQUIRED_FILES = ['index.html', 'app.html', 'manifest.webmanifest'];
const OPTIONAL_FILES = ['sw.js', 'version.json', '.nojekyll'];
const DIRS_TO_COPY = ['css', 'js', 'assets'];

for (const reqFile of REQUIRED_FILES) {
  const fullPath = path.join(repoRoot, reqFile);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`File wajib web tidak ditemukan: ${reqFile}`);
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of [...REQUIRED_FILES, ...OPTIONAL_FILES]) {
  const src = path.join(repoRoot, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(outDir, file));
  }
}

for (const dir of DIRS_TO_COPY) {
  const src = path.join(repoRoot, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(outDir, dir), { recursive: true, force: true });
  }
}

// Pada wrapper APK Android, boot langsung diarahkan ke ./app.html tanpa merender landing page
const apkEntryRedirectHtml = `<!DOCTYPE html>
<html lang="id" data-theme="dark" style="background-color:#090a0b;">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta http-equiv="refresh" content="0;url=./app.html">
  <title>myShift</title>
  <script>
    (function () {
      var target = './app.html' + (window.location.search || '') + (window.location.hash || '');
      window.location.replace(target);
    })();
  </script>
</head>
<body style="margin:0;background:#090a0b;"></body>
</html>
`;

fs.writeFileSync(path.join(outDir, 'index.html'), apkEntryRedirectHtml, 'utf8');

console.log('myShift static web assets copied to android-wrapper/www (APK entry -> ./app.html)');
