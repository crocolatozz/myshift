import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const wrapperRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(wrapperRoot, '..');
const outDir = path.join(wrapperRoot, 'www');

const FILES_TO_COPY = [
  'index.html',
  'landing.html',
  'manifest.webmanifest',
  'sw.js',
  '.nojekyll',
];

const DIRS_TO_COPY = ['css', 'js', 'assets'];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of FILES_TO_COPY) {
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

console.log('myShift static web assets copied to android-wrapper/www');
