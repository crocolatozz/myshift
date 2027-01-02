/**
 * myShift — Landing Page View, Horizontal App Carousel, SVG Toggles & OS Guides (v1.2.5)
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

function triggerAnchorDownload(url, { newTab = false } = {}) {
  if (typeof document === 'undefined' || !url) return false;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', APK_FILE_NAME);
  if (newTab) {
    link.target = '_blank';
  }
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

function buildAndroidCtaSvgHtml(size = 18) {
  return `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" aria-hidden="true">
      <path d="M7.6 8.2L5.9 5.3M16.4 8.2l1.7-2.9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M4.2 16.5a7.8 7.8 0 0 1 15.6 0v1.1a1.4 1.4 0 0 1-1.4 1.4H5.6a1.4 1.4 0 0 1-1.4-1.4v-1.1Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="9.2" cy="14" r="1.2" fill="currentColor"/>
      <circle cx="14.8" cy="14" r="1.2" fill="currentColor"/>
    </svg>
  `;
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
          <path d="M5.5 6.2h4.2c0-1.7.9-2.7 2.3-2.7s2.3 1 2.3 2.7h2.9A1.5 1.5 0 0 1 18.7 7.7v1c1.6 0 2.3.8 2.3 2s-.7 2-2.3 2H5.5A1.5 1.5 0 0 1 4 11.2V7.7a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>
          <path d="M4.5 16.5h15M4.5 20.2h15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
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
    case 'mine':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M21 10V7a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h4M3 9.5H21M8 2.5V5.5M16 2.5V5.5"/><circle cx="17" cy="14.6" r="2.3"/><path d="M12.8 21.5a4.2 4.2 0 0 1 8.4 0"/></svg>`;
      break;
    case 'roster':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9.5H21M8 2.5V5.5M16 2.5V5.5"/><path d="M7.5 13.4h.01M12 13.4h.01M16.5 13.4h.01M7.5 17.2h.01M12 17.2h.01M16.5 17.2h.01" stroke-width="2.3"/></svg>`;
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
    case 'widget':
      inner = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"><rect x="3.5" y="4" width="17" height="16" rx="3" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 9.2h17M8.5 13h2.2M13.3 13h2.2M8.5 16.5h2.2M13.3 16.5h2.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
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
        <svg class="lp-icon-on" viewBox="0 0 24 24" width="17" height="17" fill="none">
          <path d="M19.2 14.3A7.5 7.5 0 0 1 9.7 4.8a7.6 7.6 0 1 0 9.5 9.5Z" fill="#f8fafc" stroke="#f8fafc" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M17.5 4.2v2.4M16.3 5.4h2.4M20.4 8.6v1.8M19.5 9.5h1.8" stroke="#fbbf24" stroke-width="1.7" stroke-linecap="round"/>
        </svg>
        <svg class="lp-icon-off" viewBox="0 0 24 24" width="17" height="17" fill="none">
          <path d="M19.2 14.3A7.5 7.5 0 0 1 9.7 4.8a7.6 7.6 0 1 0 9.5 9.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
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

function renderPreviewScreenshotPairHtml({ darkSrc, lightSrc, altDark, altLight }) {
  return `
    <div class="lp-shot-stage">
      <img
        src="./assets/previews/${darkSrc}?v=1.2.5"
        alt="${altDark}"
        width="810"
        height="1722"
        class="lp-shot-img lp-shot-img--dark"
        loading="lazy"
        decoding="async"
      />
      <img
        data-lp-src="./assets/previews/${lightSrc}?v=1.2.5"
        alt="${altLight}"
        width="810"
        height="1722"
        class="lp-shot-img lp-shot-img--light"
        loading="lazy"
        decoding="async"
      />
    </div>
  `;
}

function renderHeroMonthlyPreviewHtml() {
  return `
    <div class="lp-hero-preview" id="lp-hero-preview" data-lp-preview-theme="dark" aria-hidden="true">
      <div class="lp-hero-preview-frame">
        <div class="lp-hero-shot-sharp">
          <img
            src="./assets/previews/monthly-dark.webp?v=1.2.5"
            alt=""
            width="810"
            height="1722"
            class="lp-hero-shot-img lp-shot-img--dark"
            loading="eager"
            decoding="async"
          />
          <img
            data-lp-src="./assets/previews/monthly-light.webp?v=1.2.5"
            alt=""
            width="810"
            height="1722"
            class="lp-hero-shot-img lp-shot-img--light"
            loading="eager"
            decoding="async"
          />
        </div>
        <div class="lp-hero-shot-blur">
          <img
            src="./assets/previews/monthly-dark.webp?v=1.2.5"
            alt=""
            width="810"
            height="1722"
            class="lp-hero-shot-img lp-shot-img--dark"
            loading="eager"
            decoding="async"
          />
          <img
            data-lp-src="./assets/previews/monthly-light.webp?v=1.2.5"
            alt=""
            width="810"
            height="1722"
            class="lp-hero-shot-img lp-shot-img--light"
            loading="eager"
            decoding="async"
          />
        </div>
        <div class="lp-hero-preview-fade"></div>
      </div>
    </div>
  `;
}

export function renderAndroidApkStepsHtml() {
  return `
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">1</span>
      <span>Ketuk ${lpInlineSvg('dl')}<strong>Download APK</strong> untuk mengunduh berkas <strong>myShift</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">2</span>
      <span>Buka file <strong>aplikasi Android</strong> lewat notifikasi unduhan atau ${lpInlineSvg('folder')}<strong>File Saya</strong>.</span>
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
  const title = isIos ? 'Panduan Pasang — iPhone' : 'Panduan Pasang — Android';
  const subtitle = isIos
    ? 'Pasang lewat Safari agar tampil layar penuh'
    : 'Unduh dan pasang aplikasi langsung di HP Android';

  const headerIcon = isIos
    ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/></svg>`
    : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M7.5 8.5L5.8 5.6M16.5 8.5l1.7-2.9" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 16.5a7.5 7.5 0 0 1 15 0v1.2a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3v-1.2Z" fill="#3ddc84" fill-opacity="0.24" stroke="#10b981" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.2" cy="14" r="1.15" fill="#10b981"/><circle cx="14.8" cy="14" r="1.15" fill="#10b981"/></svg>`;

  const noteText = isIos
    ? 'Di iPhone, notifikasi jadwal baru aktif setelah myShift ditambahkan ke Layar Utama Safari.'
    : 'Pastikan izin notifikasi aktif agar pengingat jadwal shift berjalan otomatis di HP.';

  const primaryAction = !isIos
    ? `<a href="${APK_DOWNLOAD_URL}" download="${APK_FILE_NAME}" target="_blank" rel="noopener noreferrer" class="lp-btn-primary" data-lp-download-apk>
         ${buildAndroidCtaSvgHtml(17)}
         <span>Download APK</span>
       </a>
       <a href="${APK_RELEASES_FALLBACK_URL}" target="_blank" rel="noopener noreferrer" class="lp-btn-secondary" data-lp-releases-fallback>
         Halaman Unduhan
       </a>`
    : '';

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
            <button type="button" class="lp-btn-secondary${isIos ? ' lp-btn-full' : ''}" data-lp-close-modal>Tutup</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderLandingMarkup({ platform = detectLandingPlatform() } = {}) {
  const isIos = platform === 'ios';

  const heroCtaHtml = isIos
    ? `
      <button type="button" id="lp-hero-cta" class="lp-btn-primary" data-lp-open-guide="ios">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/>
        </svg>
        <span>Pasang di iPhone</span>
      </button>
    `
    : `
      <a href="${APK_DOWNLOAD_URL}" download="${APK_FILE_NAME}" id="lp-hero-cta" class="lp-btn-primary" data-lp-open-guide="android" data-lp-download-apk>
        ${buildAndroidCtaSvgHtml(18)}
        <span>Download APK</span>
      </a>
    `;

  const apkBoxBtnHtml = `
    <a href="${APK_DOWNLOAD_URL}" download="${APK_FILE_NAME}" class="lp-btn-primary" data-lp-open-guide="android" data-lp-download-apk>
      ${buildAndroidCtaSvgHtml(18)}
      <span>Download APK</span>
    </a>
  `;

  return `
    <div class="lp-page">
      <header class="lp-header">
        <div class="lp-header-inner">
          <a href="#ringkasan" class="lp-brand">
            <img src="./assets/icons/icon-dark.svg?v=1.2.5" alt="" width="28" height="28" class="lp-brand-icon" aria-hidden="true" />
            <span>myShift</span>
          </a>
          <nav class="lp-nav" aria-label="Navigasi halaman informasi">
            <a href="#ringkasan" class="lp-nav-link">Ringkasan</a>
            <a href="#tampilan" class="lp-nav-link">Tampilan</a>
            <a href="#fitur" class="lp-nav-link">Fitur</a>
            <a href="#instalasi" class="lp-nav-link">Cara Pasang</a>
          </nav>
          <div class="lp-header-right">
            <span class="lp-urea-mark" title="Urea 1B">
              <img src="./assets/icons/urea1b-logo.svg?v=1.2.5" alt="Logo Urea 1B" width="30" height="30" class="lp-urea-icon" />
            </span>
          </div>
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
              Pantau jadwal pribadi dan rekan kerja, rotasi tahunan, perubahan jadwal, pengingat jadwal shift, hingga widget home screen langsung dari HP.
            </p>
            <div class="lp-hero-actions">
              ${heroCtaHtml}
            </div>
          </div>
          ${renderHeroMonthlyPreviewHtml()}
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
                Pratinjau antarmuka myShift dan widget home screen dalam mode Gelap dan Terang.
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
                    ${lpAccentSvg('mine', 16)}
                    <span>Shift Saya</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Kalender pribadi 1 bulan dengan warna kode shift, lembur, dan titik merah pembaruan.
                  </p>
                </div>
                ${renderPreviewScreenshotPairHtml({
                  darkSrc: 'monthly-dark.webp',
                  lightSrc: 'monthly-light.webp',
                  altDark: 'Tampilan Shift Saya myShift mode gelap',
                  altLight: 'Tampilan Shift Saya myShift mode terang',
                })}
              </article>

              <article class="lp-gallery-card" data-preview-slot="monthly-roster">
                <div class="lp-gallery-meta">
                  <h3 class="lp-gallery-title">
                    ${lpAccentSvg('roster', 16)}
                    <span>Shift Bulanan</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Jadwal semua personil sebulan dalam satu tabel, bisa dilihat layar penuh.
                  </p>
                </div>
                ${renderPreviewScreenshotPairHtml({
                  darkSrc: 'roster-dark.webp',
                  lightSrc: 'roster-light.webp',
                  altDark: 'Tampilan Shift Bulanan myShift mode gelap',
                  altLight: 'Tampilan Shift Bulanan myShift mode terang',
                })}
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
                ${renderPreviewScreenshotPairHtml({
                  darkSrc: 'detail-tanggal-dark.webp',
                  lightSrc: 'detail-tanggal-light.webp',
                  altDark: 'Tampilan Detail Tanggal myShift mode gelap',
                  altLight: 'Tampilan Detail Tanggal myShift mode terang',
                })}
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
                ${renderPreviewScreenshotPairHtml({
                  darkSrc: 'yearly-dark.webp',
                  lightSrc: 'yearly-light.webp',
                  altDark: 'Tampilan Shift Tahunan myShift mode gelap',
                  altLight: 'Tampilan Shift Tahunan myShift mode terang',
                })}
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
                ${renderPreviewScreenshotPairHtml({
                  darkSrc: 'settings-dark.webp',
                  lightSrc: 'settings-light.webp',
                  altDark: 'Tampilan Pengaturan myShift mode gelap',
                  altLight: 'Tampilan Pengaturan myShift mode terang',
                })}
              </article>

              <article class="lp-gallery-card" data-preview-slot="home-widget">
                <div class="lp-gallery-meta">
                  <h3 class="lp-gallery-title">
                    ${lpAccentSvg('widget', 16)}
                    <span>Widget Home Screen</span>
                  </h3>
                  <p class="lp-gallery-desc">
                    Pantau jadwal shift bulanan langsung dari layar utama Android tanpa membuka aplikasi.
                  </p>
                </div>
                ${renderPreviewScreenshotPairHtml({
                  darkSrc: 'widget-dark.webp',
                  lightSrc: 'widget-light.webp',
                  altDark: 'Tampilan Widget Home Screen Android myShift mode gelap',
                  altLight: 'Tampilan Widget Home Screen Android myShift mode terang',
                })}
              </article>
            </div>

            <div class="lp-carousel-bar">
              <div class="lp-carousel-dots" role="tablist" aria-label="Slide tampilan aplikasi">
                <button type="button" class="lp-carousel-dot is-active" data-lp-carousel-dot="0" aria-label="Slide 1: Shift Saya" aria-selected="true"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="1" aria-label="Slide 2: Shift Bulanan" aria-selected="false"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="2" aria-label="Slide 3: Detail Tanggal" aria-selected="false"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="3" aria-label="Slide 4: Shift Tahunan" aria-selected="false"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="4" aria-label="Slide 5: Tema & Pengingat" aria-selected="false"></button>
                <button type="button" class="lp-carousel-dot" data-lp-carousel-dot="5" aria-label="Slide 6: Widget Home Screen" aria-selected="false"></button>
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
                ${lpAccentSvg('mine', 17, true)}
                <h3 class="lp-feature-title">Shift Saya</h3>
              </div>
              <p class="lp-feature-desc">
                Kalender pribadi dari spreadsheet jadwal shift, lengkap dengan kode shift, lembur, cuti, dan detail tiap tanggal.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('roster', 17, true)}
                <h3 class="lp-feature-title">Shift Bulanan</h3>
              </div>
              <p class="lp-feature-desc">
                Lihat siapa saja yang masuk pagi, sore, atau malam. Semua personil sebulan dalam satu tabel.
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
                Notifikasi otomatis saat jadwal Anda berubah, lengkap dengan riwayat perubahannya.
              </p>
            </article>
            <article class="lp-feature-item">
              <div class="lp-feature-head">
                ${lpAccentSvg('theme', 17, true)}
                <h3 class="lp-feature-title">Pengingat &amp; Tema</h3>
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
                Pilih versi Android atau pasang langsung lewat Safari di iPhone.
              </p>
            </div>
          </div>

          <div class="lp-apk-box">
            <div>
              <h3 class="lp-apk-title">
                ${lpAccentSvg('dl', 18)}
                <span>Aplikasi Android</span>
              </h3>
              <p class="lp-apk-desc">
                Unduh aplikasi myShift untuk notifikasi perubahan jadwal dan pengingat jadwal shift yang lebih optimal.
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
                <span>Panduan Pasang — Android</span>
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
  const scopeTargets = containerEl.querySelectorAll('[data-lp-preview-theme]');
  scopeTargets.forEach((target) => {
    target.setAttribute('data-lp-preview-theme', resolved);
  });

  if (resolved === 'light') {
    containerEl.querySelectorAll('img[data-lp-src]').forEach((img) => {
      img.src = img.dataset.lpSrc;
      img.removeAttribute('data-lp-src');
    });
  }

  const buttons = containerEl.querySelectorAll('[data-lp-set-theme]');
  buttons.forEach((btn) => {
    const active = btn.getAttribute('data-lp-set-theme') === resolved;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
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

  const getMaxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const usesProportionalDesktopStops = () => {
    const maxScroll = getMaxScroll();
    const lastOffset = cards[cards.length - 1].offsetLeft - track.offsetLeft;
    return maxScroll > 0 && lastOffset - maxScroll > (cards[0].offsetWidth || 280) * 0.45;
  };
  const getTargetLeft = (idx) => {
    const maxScroll = getMaxScroll();
    if (maxScroll <= 0) return 0;
    if (usesProportionalDesktopStops()) {
      return Math.round((idx / Math.max(1, cards.length - 1)) * maxScroll);
    }
    return Math.min(maxScroll, cards[idx].offsetLeft - track.offsetLeft);
  };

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
    track.scrollTo({ left: getTargetLeft(clamped), behavior: 'smooth' });
    updateControls(clamped);
  };

  const syncFromScroll = () => {
    rafId = 0;
    const left = track.scrollLeft;
    const maxScroll = getMaxScroll();
    if (maxScroll <= 0) {
      updateControls(0);
      return;
    }
    if (usesProportionalDesktopStops()) {
      const ratioIdx = Math.round((left / maxScroll) * (cards.length - 1));
      updateControls(ratioIdx);
      return;
    }
    let closestIdx = 0;
    let minDist = Infinity;
    cards.forEach((_, i) => {
      const targetLeft = getTargetLeft(i);
      const dist = Math.abs(targetLeft - left);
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
  if (!containerEl || containerEl.dataset.lpBound === '1') return;
  containerEl.dataset.lpBound = '1';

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
      triggerAnchorDownload(localApkUrl, { newTab: false });
      updateModalDownloadFeedback(
        'Mengunduh aplikasi myShift langsung ke HP. Ikuti langkah pemasangan di atas.'
      );
      return true;
    }
    const targetUrl = resolveApkDownloadUrl();
    if (targetUrl && targetUrl !== APK_RELEASES_FALLBACK_URL) {
      triggerAnchorDownload(targetUrl, { newTab: true });
      updateModalDownloadFeedback(
        'Memulai unduhan aplikasi myShift. Jika unduhan belum berjalan, ketuk tombol Halaman Unduhan di bawah.'
      );
      return true;
    }
    updateModalDownloadFeedback(
      'Aplikasi dapat diunduh lewat tombol Halaman Unduhan di bawah.'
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

  if (modalRootEl && modalRootEl.dataset.lpModalBound !== '1') {
    modalRootEl.dataset.lpModalBound = '1';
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
