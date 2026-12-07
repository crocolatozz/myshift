/**
 * myShift — Landing Page View, Horizontal App Carousel, SVG Toggles & OS Guides (v0.7.3)
 */

export const APK_DOWNLOAD_URL =
  'https://github.com/crocolatozz/myshift/releases/latest/download/myShift.apk';
export const APK_RELEASES_FALLBACK_URL =
  'https://github.com/crocolatozz/myshift/releases';
export const APK_FILE_NAME = 'myShift.apk';
const LOCAL_APK_CANDIDATES = [
  './assets/apk/myShift.apk',
  './assets/myShift.apk',
  './myShift.apk',
];

const ROTATION_CYCLE_28 = [
  'P', 'P', 'S', 'S', 'M', 'M', 'OFF', 'OFF',
  'P', 'P', 'S', 'S', 'M', 'M', 'OFF', 'OFF',
  'P', 'P', 'S', 'S', 'S', 'M', 'M', 'M',
  'OFF', 'OFF', 'OFF', 'OFF',
];
const GROUP_START_INDEX = { A: 13, B: 6, C: 20, D: 1 };

function getPreviewShiftCode(group, day) {
  const start = GROUP_START_INDEX[group] ?? 0;
  const idx = (((start + (day - 1)) % 28) + 28) % 28;
  return ROTATION_CYCLE_28[idx];
}

function getPreviewCatClass(code) {
  if (code === 'I') return 'cat-I';
  if (code === 'II') return 'cat-II';
  if (code === 'P') return 'cat-P';
  if (code === 'S') return 'cat-S';
  if (code === 'M') return 'cat-M';
  return 'cat-OFF';
}

export function detectLandingPlatform(uaInput = null, platformInput = null, maxTouchPointsInput = null) {
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    const ua = String(uaInput ?? nav.userAgent ?? '').toLowerCase();
    const plat = String(platformInput ?? nav.platform ?? '');
    const touchPts = Number(maxTouchPointsInput ?? nav.maxTouchPoints ?? 0);
    const isIOS = /iphone|ipad|ipod/.test(ua) || (plat === 'MacIntel' && touchPts > 1);
    return isIOS ? 'ios' : 'android';
  } catch {
    return 'android';
  }
}

export function resolveApkDownloadUrl() {
  if (APK_DOWNLOAD_URL && APK_DOWNLOAD_URL.trim()) {
    return APK_DOWNLOAD_URL.trim();
  }
  return APK_RELEASES_FALLBACK_URL;
}

function resolveGithubReleaseAssetDownloadUrl(locationLike = null) {
  try {
    const loc = locationLike || (typeof window !== 'undefined' ? window.location : null);
    if (loc && loc.hostname) {
      const host = String(loc.hostname).toLowerCase();
      if (host.endsWith('.github.io')) {
        const owner = host.replace(/\.github\.io$/i, '');
        const segments = String(loc.pathname || '')
          .split('/')
          .filter(Boolean);
        const repo = segments[0] || '';
        if (owner && repo) {
          return `https://github.com/${owner}/${repo}/releases/latest/download/myShift.apk`;
        }
      }
    }
  } catch {
    // Abaikan jika location tidak tersedia
  }
  return APK_DOWNLOAD_URL;
}

async function probeLocalApkAsset() {
  if (typeof fetch !== 'function') return '';
  for (const candidate of LOCAL_APK_CANDIDATES) {
    try {
      const res = await fetch(candidate, { method: 'HEAD', cache: 'no-store' });
      const contentType = String(res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && !contentType.includes('text/html')) {
        return candidate;
      }
    } catch {
      // Lanjut cek kandidat berikutnya
    }
  }
  return '';
}

function triggerAnchorDownload(url) {
  if (typeof document === 'undefined' || !url) return false;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', APK_FILE_NAME);
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

function triggerBackgroundIframeDownload(url, onError = null) {
  if (typeof document === 'undefined' || !url) return false;
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.setAttribute('aria-hidden', 'true');
  if (typeof onError === 'function') {
    iframe.addEventListener('error', onError, { once: true });
  }
  iframe.src = url;
  document.body.appendChild(iframe);
  setTimeout(() => {
    try {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    } catch {
      // Abaikan cleanup error
    }
  }, 15000);
  return true;
}

function lpInlineSvg(name, size = 15) {
  const wrap = (inner) => `<span class="lp-inline-svg" aria-hidden="true">${inner}</span>`;
  switch (name) {
    case 'dl':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M5 19.5h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);
    case 'folder':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2.5h7A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        </svg>
      `);
    case 'shield':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3L4.5 6.3v5.4c0 4.6 3.1 8.8 7.5 9.8 4.4-1 7.5-5.2 7.5-9.8V6.3L12 3Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
    case 'bell':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
      `);
    case 'safari':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.9"/>
          <polygon points="15,9 13.2,13.2 9,15 10.8,10.8" fill="currentColor"/>
        </svg>
      `);
    case 'share':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3v11m0-11l-3.5 3.5M12 3l3.5 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8 9.5H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2h-2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
    case 'page-menu':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="5" width="7" height="14" rx="1.8" stroke="currentColor" stroke-width="1.9"/>
          <path d="M13 7.5h8M13 12h8M13 16.5h6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
      `);
    case 'add-home':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.8" stroke="currentColor" stroke-width="1.9"/>
          <path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);
    case 'myshift':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M11 20H6.5A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M8 3.2V6.2M12 3.2V6.2M16 3.2V6.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
          <rect x="7" y="9.5" width="4" height="2" rx="1" fill="#10b981"/>
          <rect x="12.5" y="9.5" width="3.5" height="2" rx="1" fill="#f59e0b"/>
          <circle cx="16.5" cy="16.5" r="4.5" stroke="currentColor" stroke-width="1.9"/>
          <path d="M16.5 14.3v2.3l1.6 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
    default:
      return '';
  }
}

function lpAccentSvg(name, size = 18, subtleBox = false) {
  const cls = subtleBox ? 'lp-accent-icon lp-accent-icon--subtle' : 'lp-accent-icon';
  let inner = '';
  switch (name) {
    case 'gallery':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.9"/><path d="M3 9.5h18M9 9.5V20" stroke="currentColor" stroke-width="1.9"/></svg>`;
      break;
    case 'features':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><path d="M12 3l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 8.2l5-.7L12 3Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`;
      break;
    case 'install':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><rect x="6" y="2.5" width="12" height="19" rx="2.8" stroke="currentColor" stroke-width="1.9"/><path d="M12 7v7m0 0l-2.6-2.6M12 14l2.6-2.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      break;
    case 'calendar':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><rect x="3.5" y="4.5" width="17" height="16" rx="3" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 9.5h17M8 2.8V6M16 2.8V6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
      break;
    case 'detail':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.8v4.5l2.8 1.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      break;
    case 'yearly':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><rect x="3.5" y="3.5" width="7.2" height="7.2" rx="1.8" stroke="currentColor" stroke-width="1.9"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="1.8" stroke="currentColor" stroke-width="1.9"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1.8" stroke="currentColor" stroke-width="1.9"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1.8" stroke="currentColor" stroke-width="1.9"/></svg>`;
      break;
    case 'bell':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
      break;
    case 'theme':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
      break;
    case 'offline':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><path d="M12 3.2L5 6.4v5.2c0 4.4 3 8.4 7 9.4 4-1 7-5 7-9.4V6.4l-7-3.2Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.2 12.2l2 2 3.8-4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      break;
    default:
      return '';
  }
  return `<span class="${cls}" aria-hidden="true">${inner}</span>`;
}

function buildThemeSwitchIconsHtml(type) {
  if (type === 'dark') {
    return `
      <span class="lp-theme-icon-wrap" aria-hidden="true">
        <svg class="lp-icon-on" viewBox="0 0 24 24" fill="none">
          <path d="M19.2 14.3A7.5 7.5 0 0 1 9.7 4.8a7.6 7.6 0 1 0 9.5 9.5Z" fill="#f8fafc" stroke="#f8fafc" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M17.5 4.2v2.4M16.3 5.4h2.4M20.4 8.6v1.8M19.5 9.5h1.8" stroke="#fbbf24" stroke-width="1.7" stroke-linecap="round"/>
        </svg>
        <svg class="lp-icon-off" viewBox="0 0 24 24" fill="none">
          <path d="M19.2 14.3A7.5 7.5 0 0 1 9.7 4.8a7.6 7.6 0 1 0 9.5 9.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M17.5 4.6v1.8M16.6 5.5h1.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </span>
    `;
  }
  // type === 'light' -> On: full sun, Off: dimmed sunset
  return `
    <span class="lp-theme-icon-wrap" aria-hidden="true">
      <svg class="lp-icon-on" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4.3" fill="#fbbf24" stroke="#fbbf24" stroke-width="1.6"/>
        <path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      <svg class="lp-icon-off" viewBox="0 0 24 24" fill="none">
        <path d="M12 5v2.2M5.8 8.2l1.5 1.5M18.2 8.2l-1.5 1.5M3.5 16h17M6.5 19.5h11" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M8 16a4 4 0 0 1 8 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>
    </span>
  `;
}

function buildFullMonthlyPreviewDaysHtml() {
  const cells = [];
  for (let i = 0; i < 5; i++) {
    cells.push('<div class="mk-day is-empty" aria-hidden="true"></div>');
  }
  for (let d = 1; d <= 31; d++) {
    let code = getPreviewShiftCode('C', d);
    if (d === 1) code = 'I';
    const isToday = d === 1;
    const dotHtml = d === 1 ? '<span class="mk-dot"></span>' : '';
    const catCls = getPreviewCatClass(code);
    cells.push(`
      <div class="mk-day ${isToday ? 'is-today' : ''}">
        <div class="mk-day-top"><span>${d}</span>${dotHtml}</div>
        <span class="mk-pill ${catCls}">${code}</span>
      </div>
    `);
  }
  for (let i = 1; i <= 6; i++) {
    const nextCode = getPreviewShiftCode('C', 31 + i);
    const catCls = getPreviewCatClass(nextCode);
    cells.push(`
      <div class="mk-day is-adjacent" aria-hidden="true">
        <div class="mk-day-top"><span>${i}</span></div>
        <span class="mk-pill ${catCls}">${nextCode}</span>
      </div>
    `);
  }
  return cells.join('');
}

function buildFullYearlyPreviewDaysHtml() {
  const cells = [];
  for (let i = 0; i < 5; i++) {
    cells.push('<div class="mk-mini-cell is-empty" aria-hidden="true"></div>');
  }
  for (let d = 1; d <= 31; d++) {
    const code = getPreviewShiftCode('C', d);
    const catCls = getPreviewCatClass(code);
    const holidayCls = d === 1 ? ' is-holiday' : '';
    cells.push(
      `<div class="mk-mini-cell ${catCls}${holidayCls}"><span>${d}</span><span>${code}</span></div>`
    );
  }
  return cells.join('');
}

export function renderAndroidApkStepsHtml() {
  return `
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">1</span>
      <span>Ketuk ${lpInlineSvg('dl')}<strong>Download APK</strong> untuk mengunduh berkas <strong>myShift</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">2</span>
      <span>Buka file <strong>.apk</strong> lewat notifikasi unduhan atau ${lpInlineSvg('folder')}<strong>File Saya</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">3</span>
      <span>Jika diminta, aktifkan ${lpInlineSvg('shield')}<strong>Izinkan dari sumber ini</strong> lalu ketuk <strong>Pasang</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">4</span>
      <span>Buka ${lpInlineSvg('myshift')}<strong>myShift</strong>, pilih personil, lalu setujui ${lpInlineSvg('bell')}<strong>Izin Notifikasi</strong>.</span>
    </li>
  `;
}

export function renderIosPwaStepsHtml() {
  return `
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">1</span>
      <span>Buka halaman ${lpInlineSvg('myshift')}<strong>myShift</strong> langsung lewat ${lpInlineSvg('safari')}<strong>Safari</strong> di iPhone.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">2</span>
      <span>Ketuk ikon ${lpInlineSvg('share')}<strong>Bagikan</strong> atau ${lpInlineSvg('page-menu')}<strong>Menu Halaman</strong> di bilah Safari.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">3</span>
      <span>Pilih ${lpInlineSvg('add-home')}<strong>Tambah ke Layar Utama</strong> lalu ketuk <strong>Tambah</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">4</span>
      <span>Buka ${lpInlineSvg('myshift')}<strong>myShift</strong> dari Layar Utama dan aktifkan ${lpInlineSvg('bell')}<strong>Izin Notifikasi</strong>.</span>
    </li>
  `;
}

export function renderGuideModalMarkup(guideType = 'android') {
  const isIos = guideType === 'ios';
  const title = isIos ? 'Panduan Pasang — iPhone' : 'Panduan Pasang — Android (APK)';
  const subtitle = isIos
    ? 'Pasang lewat Safari agar tampil layar penuh'
    : 'Unduh dan pasang APK langsung di HP Android';

  const headerIcon = isIos
    ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/></svg>`
    : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M7.5 8.5L5.8 5.6M16.5 8.5l1.7-2.9" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 16.5a7.5 7.5 0 0 1 15 0v1.2a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3v-1.2Z" fill="#3ddc84" fill-opacity="0.24" stroke="#10b981" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.2" cy="14" r="1.15" fill="#10b981"/><circle cx="14.8" cy="14" r="1.15" fill="#10b981"/></svg>`;

  const noteText = isIos
    ? 'Di iPhone, notifikasi jadwal baru aktif setelah myShift ditambahkan ke Layar Utama Safari.'
    : 'Pastikan izin notifikasi aktif agar pengingat shift H-1 berjalan otomatis di HP.';

  const primaryAction = !isIos
    ? `<a href="${APK_DOWNLOAD_URL}" download="${APK_FILE_NAME}" class="lp-btn-primary" data-lp-download-apk>
         ${lpInlineSvg('dl', 17)}
         <span>Download APK</span>
       </a>
       <a href="${APK_RELEASES_FALLBACK_URL}" target="_blank" rel="noopener noreferrer" class="lp-btn-secondary" data-lp-releases-fallback>
         Rilis GitHub
       </a>`
    : `<a href="./app.html" class="lp-btn-primary">Buka Aplikasi Web</a>`;

  return `
    <div class="lp-modal-backdrop" id="lp-guide-backdrop" role="dialog" aria-modal="true" aria-labelledby="lp-modal-title">
      <div class="lp-modal-panel">
        <div class="lp-modal-handle" aria-hidden="true"></div>
        <div class="lp-modal-head">
          <div>
            <h2 id="lp-modal-title" class="lp-modal-title">${headerIcon}<span>${title}</span></h2>
            <p class="lp-modal-sub">${subtitle}</p>
          </div>
          <button type="button" class="lp-modal-close" data-lp-close-modal aria-label="Tutup panduan">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="lp-modal-body">
          <ol class="lp-guide-list">
            ${isIos ? renderIosPwaStepsHtml() : renderAndroidApkStepsHtml()}
          </ol>
          <div class="lp-modal-note">${noteText}</div>
          <div class="lp-modal-actions">
            ${primaryAction}
            <button type="button" class="lp-btn-secondary" data-lp-close-modal>Tutup</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderLandingMarkup({ platform = detectLandingPlatform() } = {}) {
  const isIos = platform === 'ios';
  const monthlyDaysHtml = buildFullMonthlyPreviewDaysHtml();
  const yearlyDaysHtml = buildFullYearlyPreviewDaysHtml();

  const heroCtaHtml = isIos
    ? `
      <button type="button" id="lp-hero-cta" class="lp-btn-primary" data-lp-open-guide="ios">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/>
        </svg>
        <span>Panduan Pasang PWA</span>
      </button>
    `
    : `
      <a href="${APK_DOWNLOAD_URL}" download="${APK_FILE_NAME}" id="lp-hero-cta" class="lp-btn-primary" data-lp-open-guide="android" data-lp-download-apk>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Download APK</span>
      </a>
    `;

  const apkBoxBtnHtml = `
    <a href="${APK_DOWNLOAD_URL}" download="${APK_FILE_NAME}" class="lp-btn-primary" data-lp-open-guide="android" data-lp-download-apk>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Download APK</span>
    </a>
  `;

  return `
    <div class="lp-page">
      <header class="lp-header">
        <div class="lp-header-inner">
          <a href="#ringkasan" class="lp-brand">
            <img src="./assets/icons/icon-dark.svg?v=0.7.3" alt="" width="28" height="28" class="lp-brand-icon" aria-hidden="true" />
            <span>myShift</span>
          </a>
          <nav class="lp-nav" aria-label="Navigasi halaman informasi">
            <a href="#ringkasan" class="lp-nav-link">Ringkasan</a>
            <a href="#tampilan" class="lp-nav-link">Tampilan</a>
            <a href="#fitur" class="lp-nav-link">Fitur</a>
            <a href="#instalasi" class="lp-nav-link">Cara Pasang</a>
          </nav>
          <a href="#instalasi" class="lp-header-action">Cara Pasang</a>
        </div>
      </header>

      <main class="lp-main">
        <!-- Bagian Atas: Ringkasan & CTA Dinamis -->
        <section id="ringkasan" class="lp-hero" aria-labelledby="hero-heading">
          <div>
            <h1 id="hero-heading" class="lp-hero-title">
              Cek Jadwal Shift <span class="lp-nowrap">Urea 1B</span> Lebih Cepat &amp; <span class="lp-nowrap">Praktis<span class="lp-hero-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#10b981"/><path d="M8 12.4l2.7 2.7 5.5-5.8" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>
            </h1>
            <p class="lp-hero-desc">
              Pantau kalender shift bulanan, rotasi tahunan, perubahan resmi, dan pengingat shift H-1 langsung dari HP.
            </p>
            <div class="lp-hero-actions">
              ${heroCtaHtml}
            </div>
          </div>

          <div class="lp-hero-visual">
            <div class="lp-phone-shell" aria-label="Pratinjau antarmuka Shift Bulanan myShift">
              <div class="lp-mockup-frame">
                <div class="mk-header">
                  <span class="mk-circle-btn" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
                      <path d="M4 12a8 8 0 1 0 2.34-5.66L4 8.7" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
                      <path d="M12 7.5V12L15 13.8" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <span class="mk-dot"></span>
                  </span>
                  <span class="mk-month-pill">&lt;&nbsp;&nbsp;JANUARI&nbsp;&nbsp;&gt;</span>
                  <span class="mk-circle-btn" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
                      <path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
                      <path d="M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4" stroke="#10b981" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                  </span>
                </div>

                <div class="mk-cal">
                  <div class="mk-weekdays">
                    <span>MIN</span><span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span><span>SAB</span>
                  </div>
                  <div class="mk-days">
                    ${monthlyDaysHtml}
                  </div>
                  <div class="mk-cal-foot">
                    <span>Grup C</span>
                    <span>Lapangan 1</span>
                  </div>
                </div>

                <div class="mk-bottom-nav" aria-hidden="true">
                  <span class="is-active">Shift Bulanan</span>
                  <span>Shift Tahunan</span>
                  <span>Pengaturan</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Bagian Tengah 1: Galeri Tampilan Aplikasi Horizontal Carousel + SVG Theme Switcher -->
        <section id="tampilan" class="lp-section" aria-labelledby="gallery-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="gallery-heading" class="lp-section-title">
                ${lpAccentSvg('gallery', 20)}
                <span>Tampilan Aplikasi</span>
              </h2>
              <p class="lp-section-lead">
                Pratinjau myShift dalam mode Gelap dan Terang.
              </p>
            </div>
            <div class="lp-theme-switch" role="group" aria-label="Pratinjau tema kartu tampilan">
              <button type="button" class="lp-theme-btn is-active" data-lp-set-theme="dark" aria-pressed="true">
                ${buildThemeSwitchIconsHtml('dark')}
                <span>Gelap</span>
              </button>
              <button type="button" class="lp-theme-btn" data-lp-set-theme="light" aria-pressed="false">
                ${buildThemeSwitchIconsHtml('light')}
                <span>Terang</span>
              </button>
            </div>
          </div>

          <div class="lp-gallery-carousel">
            <div class="lp-gallery-grid" id="lp-gallery-track" data-lp-preview-theme="dark" role="region" aria-label="Galeri tampilan aplikasi myShift">
              <article class="lp-gallery-card" data-preview-slot="monthly-calendar">
                <div class="lp-gallery-meta">
                  <h3 class="lp-gallery-title">
                    ${lpAccentSvg('calendar', 16)}
                    <span>Shift Bulanan</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Kalender 1 bulan penuh warna kode shift, lembur, dan titik merah pembaruan.
                  </p>
                </div>
                <div class="lp-mockup-frame">
                  <div class="mk-header">
                    <strong style="font-size:12.5px;letter-spacing:0.04em;">JANUARI 2027</strong>
                    <span class="mono" style="font-size:11.5px;color:var(--mk-text-secondary);">Grup C</span>
                  </div>
                  <div class="mk-cal">
                    <div class="mk-weekdays">
                      <span>MIN</span><span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span><span>SAB</span>
                    </div>
                    <div class="mk-days">
                      ${monthlyDaysHtml}
                    </div>
                  </div>
                  <div class="mk-legend">
                    <span class="mk-legend-item"><span class="mk-pill cat-P">P</span> Pagi</span>
                    <span class="mk-legend-item"><span class="mk-pill cat-S">S</span> Sore</span>
                    <span class="mk-legend-item"><span class="mk-pill cat-M">M</span> Malam</span>
                    <span class="mk-legend-item"><span class="mk-pill cat-OFF">OFF</span> Libur</span>
                    <span class="mk-legend-item"><span class="mk-pill cat-I">I</span> Lembur Pagi</span>
                    <span class="mk-legend-item"><span class="mk-pill cat-II">II</span> Lembur Malam</span>
                    <span class="mk-legend-item"><span class="mk-dot"></span> Belum dibaca</span>
                  </div>
                </div>
              </article>

              <article class="lp-gallery-card" data-preview-slot="day-detail">
                <div class="lp-gallery-meta">
                  <h3 class="lp-gallery-title">
                    ${lpAccentSvg('detail', 16)}
                    <span>Detail Tanggal</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Ketuk tanggal untuk melihat status shift, jam kerja, dan riwayat perubahan.
                  </p>
                </div>
                <div class="lp-mockup-frame">
                  <div class="mk-sheet">
                    <div class="mk-handle" aria-hidden="true"></div>
                    <div class="mk-sheet-head">
                      <strong class="mono" style="font-size:13.5px;">01/01/2027</strong>
                      <span class="mk-close-x" aria-hidden="true">×</span>
                    </div>
                    <div class="mk-kv-row">
                      <span class="mk-kv-label">Status Shift</span>
                      <span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;">
                        <span class="mk-pill cat-I">I</span> Lembur Pagi
                      </span>
                    </div>
                    <div class="mk-kv-row">
                      <span class="mk-kv-label">Jam Kerja</span>
                      <strong class="mono">07:00 – 19:00</strong>
                    </div>
                    <div class="mk-kv-row">
                      <span class="mk-kv-label">Jadwal Awal</span>
                      <span class="mk-pill cat-OFF">OFF</span>
                    </div>
                    <div class="mk-kv-row">
                      <span class="mk-kv-label">Data Asli</span>
                      <strong class="mono">I</strong>
                    </div>
                    <div class="mk-kv-row">
                      <span class="mono mk-kv-label" style="font-size:11.5px;">Diubah 29/12/2026 08:15</span>
                      <span style="display:inline-flex;align-items:center;gap:4px;">
                        <span class="mk-pill cat-OFF">OFF</span>
                        <span>→</span>
                        <span class="mk-pill cat-I">I</span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>

              <article class="lp-gallery-card" data-preview-slot="yearly-rotation">
                <div class="lp-gallery-meta">
                  <h3 class="lp-gallery-title">
                    ${lpAccentSvg('yearly', 16)}
                    <span>Shift Tahunan</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Pola tetap P, S, M, OFF setahun penuh beserta daftar tanggal merah nasional.
                  </p>
                </div>
                <div class="lp-mockup-frame">
                  <div class="mk-mini-card">
                    <div class="mk-header">
                      <strong style="font-size:12.5px;letter-spacing:0.04em;">JANUARI 2027</strong>
                      <span class="mono" style="font-size:11.5px;color:var(--mk-text-secondary);">Grup C</span>
                    </div>
                    <div class="mk-mini-weekdays">
                      <span>MIN</span><span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span><span>SAB</span>
                    </div>
                    <div class="mk-mini-grid">
                      ${yearlyDaysHtml}
                    </div>
                    <div class="mk-holiday-row">
                      <span class="mk-holiday-date mono">01 JAN 2027</span>
                      <span>Tahun Baru 2027 Masehi</span>
                    </div>
                  </div>
                </div>
              </article>

              <article class="lp-gallery-card" data-preview-slot="settings-notify">
                <div class="lp-gallery-meta">
                  <h3 class="lp-gallery-title">
                    ${lpAccentSvg('theme', 16)}
                    <span>Tema &amp; Pengingat</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Atur mode tema, ganti personil, dan nyalakan notifikasi pengingat shift.
                  </p>
                </div>
                <div class="lp-mockup-frame">
                  <div class="mk-seg" aria-hidden="true">
                    <span>Otomatis</span>
                    <span data-mk-theme="light">Terang</span>
                    <span data-mk-theme="dark" class="is-active">Gelap</span>
                  </div>
                  <div class="mk-switch-row">
                    <div>
                      <div>Info Perubahan Jadwal</div>
                      <div class="mk-switch-sub">Saat jadwal baru diperbarui</div>
                    </div>
                    <span class="mk-switch-on" aria-hidden="true"><i></i></span>
                  </div>
                  <div class="mk-switch-row">
                    <div>
                      <div>Pengingat Shift H-1</div>
                      <div class="mk-switch-sub">12 jam sebelum masuk (8 jam shift sore)</div>
                    </div>
                    <span class="mk-switch-on" aria-hidden="true"><i></i></span>
                  </div>
                </div>
              </article>
            </div>

            <div class="lp-carousel-bar">
              <div class="lp-carousel-dots" role="tablist" aria-label="Slide tampilan aplikasi">
                <button type="button" class="lp-carousel-dot is-active" data-lp-carousel-dot="0" aria-label="Slide 1: Shift Bulanan" aria-selected="true"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="1" aria-label="Slide 2: Detail Tanggal" aria-selected="false"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="2" aria-label="Slide 3: Shift Tahunan" aria-selected="false"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="3" aria-label="Slide 4: Tema & Pengingat" aria-selected="false"></button>
              </div>
              <div class="lp-carousel-nav">
                <button type="button" class="lp-carousel-btn" data-lp-carousel-prev aria-label="Tampilan sebelumnya" disabled>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button type="button" class="lp-carousel-btn" data-lp-carousel-next aria-label="Tampilan berikutnya">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Bagian Tengah 2: Fitur Utama -->
        <section id="fitur" class="lp-section" aria-labelledby="features-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="features-heading" class="lp-section-title">
                ${lpAccentSvg('features', 20)}
                <span>Fitur Utama</span>
              </h2>
              <p class="lp-section-lead">
                Dirancang ringkas untuk kebutuhan harian personil shift Urea 1B.
              </p>
            </div>
            <span class="lp-swipe-hint" aria-hidden="true">Geser →</span>
          </div>

          <div class="lp-features-grid" role="region" aria-label="Daftar fitur utama myShift">
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('calendar', 17, true)}
                <h3 class="lp-feature-title">Kalender Shift Bulanan</h3>
              </div>
              <p class="lp-feature-desc">
                Terhubung langsung ke spreadsheet resmi lengkap dengan kode shift, lembur, dan cuti.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('detail', 17, true)}
                <h3 class="lp-feature-title">Detail &amp; Riwayat</h3>
              </div>
              <p class="lp-feature-desc">
                Cek status shift, jam kerja, jadwal awal, dan riwayat perubahan dengan sekali ketuk.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('yearly', 17, true)}
                <h3 class="lp-feature-title">Shift Tahunan</h3>
              </div>
              <p class="lp-feature-desc">
                Lihat pola tetap P, S, M, OFF setahun penuh lengkap dengan daftar tanggal merah.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('bell', 17, true)}
                <h3 class="lp-feature-title">Info Perubahan Jadwal</h3>
              </div>
              <p class="lp-feature-desc">
                Kirim notifikasi otomatis ketika ada perubahan jadwal pada nama Anda.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('theme', 17, true)}
                <h3 class="lp-feature-title">Pengingat H-1 &amp; Tema</h3>
              </div>
              <p class="lp-feature-desc">
                Pengingat otomatis sebelum jam masuk shift plus pilihan tema Otomatis, Terang, dan Gelap.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('offline', 17, true)}
                <h3 class="lp-feature-title">Aman Saat Offline</h3>
              </div>
              <p class="lp-feature-desc">
                Jadwal terakhir tersimpan lokal di HP sehingga tetap bisa dibuka saat sinyal lemah.
              </p>
            </article>
          </div>
        </section>

        <!-- Bagian Bawah: Download APK Android & Panduan Pasang -->
        <section id="instalasi" class="lp-section" aria-labelledby="install-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="install-heading" class="lp-section-title">
                ${lpAccentSvg('install', 20)}
                <span>Pasang myShift di HP</span>
              </h2>
              <p class="lp-section-lead">
                Pilih versi Android (APK) atau pasang langsung lewat Safari di iPhone.
              </p>
            </div>
          </div>

          <div class="lp-apk-box">
            <div>
              <h3 class="lp-apk-title">
                ${lpAccentSvg('dl', 18)}
                <span>Aplikasi Android (APK)</span>
              </h3>
              <p class="lp-apk-desc">
                Unduh file APK myShift untuk notifikasi perubahan jadwal dan pengingat shift H-1 yang lebih optimal.
              </p>
            </div>
            ${apkBoxBtnHtml}
          </div>

          <div class="lp-install-wrap">
            <div class="lp-guide-card">
              <h3 class="lp-guide-head">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                  <path d="M7.5 8.5L5.8 5.6M16.5 8.5l1.7-2.9" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/>
                  <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0v1.2a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3v-1.2Z" fill="#3ddc84" fill-opacity="0.24" stroke="#10b981" stroke-width="1.8" stroke-linejoin="round"/>
                  <circle cx="9.2" cy="14" r="1.15" fill="#10b981"/>
                  <circle cx="14.8" cy="14" r="1.15" fill="#10b981"/>
                </svg>
                <span>Panduan Pasang — Android (APK)</span>
              </h3>
              <ol class="lp-guide-list">
                ${renderAndroidApkStepsHtml()}
              </ol>
            </div>

            <div class="lp-guide-card">
              <h3 class="lp-guide-head">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                  <path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/>
                </svg>
                <span>Panduan Pasang — iPhone (Safari)</span>
              </h3>
              <ol class="lp-guide-list">
                ${renderIosPwaStepsHtml()}
              </ol>
            </div>
          </div>
        </section>
      </main>

      <footer class="lp-footer">
        © 2026 — Developed by FIKRI
      </footer>
    </div>
  `;
}

export function applyLandingPreviewTheme(mode, containerEl = document) {
  const resolved = mode === 'light' ? 'light' : 'dark';
  const scopeTargets = containerEl.querySelectorAll('.lp-gallery-grid');
  scopeTargets.forEach((grid) => {
    grid.setAttribute('data-lp-preview-theme', resolved);
  });

  const buttons = containerEl.querySelectorAll('[data-lp-set-theme]');
  buttons.forEach((btn) => {
    const active = btn.getAttribute('data-lp-set-theme') === resolved;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  const mockSegItems = containerEl.querySelectorAll('[data-mk-theme]');
  mockSegItems.forEach((el) => {
    el.classList.toggle('is-active', el.getAttribute('data-mk-theme') === resolved);
  });
}

function bindGalleryCarousel(containerEl) {
  const track = containerEl.querySelector('#lp-gallery-track');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.lp-gallery-card'));
  const dots = Array.from(containerEl.querySelectorAll('[data-lp-carousel-dot]'));
  const prevBtn = containerEl.querySelector('[data-lp-carousel-prev]');
  const nextBtn = containerEl.querySelector('[data-lp-carousel-next]');
  if (!cards.length) return;

  let activeIdx = 0;
  let rafId = 0;

  const updateControls = (idx) => {
    activeIdx = Math.max(0, Math.min(cards.length - 1, idx));
    dots.forEach((dot, i) => {
      const active = i === activeIdx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (prevBtn) {
      prevBtn.disabled = activeIdx <= 0 && track.scrollLeft <= 4;
    }
    if (nextBtn) {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      nextBtn.disabled = activeIdx >= cards.length - 1 || atEnd;
    }
  };

  const scrollToSlide = (idx) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, idx));
    const card = cards[clamped];
    if (!card) return;
    const targetLeft = card.offsetLeft - track.offsetLeft;
    track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    updateControls(clamped);
  };

  const syncFromScroll = () => {
    rafId = 0;
    const left = track.scrollLeft;
    let closestIdx = 0;
    let minDist = Infinity;
    cards.forEach((card, i) => {
      const cardLeft = card.offsetLeft - track.offsetLeft;
      const dist = Math.abs(cardLeft - left);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    });
    updateControls(closestIdx);
  };

  track.addEventListener(
    'scroll',
    () => {
      if (rafId) return;
      rafId = requestAnimationFrame(syncFromScroll);
    },
    { passive: true }
  );

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-lp-carousel-dot') || 0);
      scrollToSlide(idx);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => scrollToSlide(activeIdx - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => scrollToSlide(activeIdx + 1));
  }

  updateControls(0);
}

export function bindLandingEvents(containerEl, modalRootEl = null) {
  if (!containerEl) return;

  let localApkUrl = '';
  probeLocalApkAsset()
    .then((foundUrl) => {
      if (foundUrl) localApkUrl = foundUrl;
    })
    .catch(() => {});

  let lockedScrollY = null;

  const lockBackgroundScroll = () => {
    if (lockedScrollY !== null || typeof window === 'undefined' || typeof document === 'undefined') return;
    lockedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    document.documentElement.classList.add('lp-modal-open');
    document.body.classList.add('lp-modal-open');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  };

  const unlockBackgroundScroll = () => {
    if (lockedScrollY === null || typeof window === 'undefined' || typeof document === 'undefined') return;
    const restoreY = lockedScrollY;
    lockedScrollY = null;
    document.body.classList.remove('lp-modal-open');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, restoreY);
    document.documentElement.classList.remove('lp-modal-open');
  };

  const closeModal = () => {
    if (modalRootEl) modalRootEl.innerHTML = '';
    unlockBackgroundScroll();
  };

  const updateModalDownloadFeedback = (message) => {
    if (!modalRootEl) return;
    const noteEl = modalRootEl.querySelector('.lp-modal-note');
    if (noteEl && message) {
      noteEl.textContent = message;
    }
  };

  const startDirectApkDownload = () => {
    if (localApkUrl) {
      triggerAnchorDownload(localApkUrl);
      updateModalDownloadFeedback(
        'Mengunduh myShift.apk langsung ke perangkat. Ikuti langkah pemasangan di atas.'
      );
      return true;
    }
    const targetUrl = resolveApkDownloadUrl() || resolveGithubReleaseAssetDownloadUrl();
    if (targetUrl && targetUrl !== APK_RELEASES_FALLBACK_URL) {
      triggerBackgroundIframeDownload(targetUrl, () => {
        updateModalDownloadFeedback(
          'Unduhan langsung belum merespons. Ketuk tombol Rilis GitHub di bawah untuk mengunduh myShift.apk.'
        );
      });
      updateModalDownloadFeedback(
        'Memulai unduhan myShift.apk. Bila unduhan belum berjalan atau file belum tersedia, ketuk tombol Rilis GitHub di bawah.'
      );
      return true;
    }
    updateModalDownloadFeedback(
      'File APK dapat diunduh lewat tombol Rilis GitHub di bawah.'
    );
    return false;
  };

  const openGuideModal = (guideType) => {
    if (!modalRootEl) return;
    lockBackgroundScroll();
    modalRootEl.innerHTML = renderGuideModalMarkup(guideType);
  };

  const themeButtons = containerEl.querySelectorAll('[data-lp-set-theme]');
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-lp-set-theme');
      applyLandingPreviewTheme(mode, containerEl);
    });
  });

  bindGalleryCarousel(containerEl);

  const guideTriggers = containerEl.querySelectorAll('[data-lp-open-guide]');
  guideTriggers.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const guideType = el.getAttribute('data-lp-open-guide') || 'android';
      openGuideModal(guideType);
      if (el.hasAttribute('data-lp-download-apk') || guideType === 'android') {
        startDirectApkDownload();
      }
    });
  });

  if (modalRootEl) {
    modalRootEl.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (target.closest('[data-lp-download-apk]')) {
        e.preventDefault();
        startDirectApkDownload();
        return;
      }
      if (target.id === 'lp-guide-backdrop' || target.closest('[data-lp-close-modal]')) {
        closeModal();
      }
    });

    modalRootEl.addEventListener(
      'touchmove',
      (e) => {
        const target = e.target instanceof Element ? e.target : null;
        const bodyEl = target ? target.closest('.lp-modal-body') : null;
        if (!bodyEl) {
          if (e.cancelable) e.preventDefault();
          return;
        }
        if (bodyEl.scrollHeight <= bodyEl.clientHeight && e.cancelable) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalRootEl.innerHTML) {
        closeModal();
      }
    });
  }

  const currentGrid = containerEl.querySelector('.lp-gallery-grid');
  const initialPreviewTheme =
    (currentGrid && currentGrid.getAttribute('data-lp-preview-theme')) || 'dark';
  applyLandingPreviewTheme(initialPreviewTheme, containerEl);
}
