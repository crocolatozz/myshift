/**
 * myShift — Landing Page View, Full 1-Month Previews & OS Guide Modals (v0.7.1)
 */

// Opsional: isi URL langsung berkas .apk (mis. './assets/apk/myShift.apk' atau CDN langsung)
export const APK_DOWNLOAD_URL = '';
export const APK_FILE_NAME = 'myShift-v0.7.1.apk';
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
  return '';
}

function resolveGithubReleaseAssetDownloadUrl(locationLike = null) {
  try {
    const loc = locationLike || (typeof window !== 'undefined' ? window.location : null);
    if (!loc || !loc.hostname) return '';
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
  } catch {
    // Abaikan jika location tidak tersedia
  }
  return '';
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

function triggerBackgroundIframeDownload(url) {
  if (typeof document === 'undefined' || !url) return false;
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.setAttribute('aria-hidden', 'true');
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
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M5 19.5h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        </svg>
      `);
    case 'folder':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2.5h7A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        </svg>
      `);
    case 'shield':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3L4.5 6.3v5.4c0 4.6 3.1 8.8 7.5 9.8 4.4-1 7.5-5.2 7.5-9.8V6.3L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
          <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
    case 'bell':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);
    case 'safari':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
          <polygon points="15,9 13.2,13.2 9,15 10.8,10.8" fill="currentColor"/>
        </svg>
      `);
    case 'share':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M12 3v11m0-11l-3.5 3.5M12 3l3.5 3.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8 9.5H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2h-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
    case 'page-menu':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3" y="5" width="7" height="14" rx="1.8" stroke="currentColor" stroke-width="2"/>
          <path d="M13 7.5h8M13 12h8M13 16.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `);
    case 'add-home':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.8" stroke="currentColor" stroke-width="2"/>
          <path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        </svg>
      `);
    case 'myshift':
      return wrap(`
        <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none">
          <path d="M11 20H6.5A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 3.2V6.2M12 3.2V6.2M16 3.2V6.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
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

function buildFullMonthlyPreviewDaysHtml() {
  // Januari 2027 dimulai pada hari Jumat (index 5 => 5 sel kosong awal)
  const cells = [];
  for (let i = 0; i < 5; i++) {
    cells.push('<div class="mk-day is-empty" aria-hidden="true"></div>');
  }
  for (let d = 1; d <= 31; d++) {
    let code = getPreviewShiftCode('C', d);
    // Contoh pembaruan lembur Pagi (I) pada 1 Jan 2027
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
  // 6 sel penutup akhir bulan agar grid 7 kolom penuh rapi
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
  // Januari 2027 lengkap 1..31 dengan rotasi tetap 28 hari (tanpa kode I/II)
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
      <span>Ketuk tombol ${lpInlineSvg('dl')}<strong>Download APK</strong> untuk mengunduh berkas instalasi resmi <strong>myShift</strong> ke HP Android Anda.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">2</span>
      <span>Buka berkas <strong>.apk</strong> yang selesai diunduh lewat notifikasi browser atau aplikasi ${lpInlineSvg('folder')}<strong>File Saya</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">3</span>
      <span>Bila muncul peringatan keamanan, aktifkan ${lpInlineSvg('shield')}<strong>Izinkan dari sumber ini</strong> pada browser atau pengelola file lalu ketuk <strong>Pasang</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">4</span>
      <span>Buka aplikasi ${lpInlineSvg('myshift')}<strong>myShift</strong>, pilih nama personil, lalu cek dan aktifkan ${lpInlineSvg('bell')}<strong>Izin Notifikasi</strong> agar pengingat shift H-1 berjalan otomatis.</span>
    </li>
  `;
}

export function renderIosPwaStepsHtml() {
  return `
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">1</span>
      <span>Pastikan halaman ${lpInlineSvg('myshift')}<strong>myShift</strong> dibuka langsung memakai browser ${lpInlineSvg('safari')}<strong>Safari</strong> di iPhone.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">2</span>
      <span>Ketuk ikon ${lpInlineSvg('share')}<strong>Bagikan</strong> atau ${lpInlineSvg('page-menu')}<strong>Menu Halaman</strong> di bilah Safari.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">3</span>
      <span>Gulir ke bawah lalu pilih ${lpInlineSvg('add-home')}<strong>Tambah ke Layar Utama (Add to Home Screen)</strong> dan ketuk <strong>Tambah</strong>.</span>
    </li>
    <li class="lp-guide-item">
      <span class="lp-step-num" aria-hidden="true">4</span>
      <span>Buka ikon ${lpInlineSvg('myshift')}<strong>myShift</strong> dari Layar Utama iPhone, lalu aktifkan ${lpInlineSvg('bell')}<strong>Izin Notifikasi</strong> saat setup awal.</span>
    </li>
  `;
}

export function renderGuideModalMarkup(guideType = 'android', apkUrl = '') {
  const isIos = guideType === 'ios';
  const title = isIos ? 'Panduan Pasang PWA — iPhone' : 'Panduan Pasang Aplikasi Android (APK)';
  const subtitle = isIos
    ? 'Pasang langsung lewat Safari agar terbuka layar penuh'
    : 'Langkah cepat unduh & pasang APK myShift di Android';

  const headerIcon = isIos
    ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M16.365 12.64c-.022-2.29 1.87-3.394 1.955-3.448-1.066-1.56-2.724-1.773-3.314-1.797-1.408-.143-2.752.83-3.467.83-.715 0-1.82-.81-2.993-.788-1.54.023-2.962.896-3.755 2.277-1.602 2.779-.41 6.895 1.15 9.148.763 1.103 1.672 2.342 2.866 2.297 1.15-.046 1.585-.744 2.976-.744 1.39 0 1.782.744 2.995.721 1.238-.022 2.021-1.124 2.778-2.231.876-1.281 1.237-2.521 1.258-2.585-.027-.012-2.426-.931-2.449-3.68zM14.084 6.134c.635-.77 1.063-1.84.946-2.909-.916.037-2.024.61-2.681 1.379-.588.68-1.104 1.77-.965 2.815 1.021.079 2.065-.517 2.7-1.285z"/></svg>`
    : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M7.5 8.5L5.8 5.6M16.5 8.5l1.7-2.9" stroke="#10b981" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 16.5a7.5 7.5 0 0 1 15 0v1.2a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3v-1.2Z" fill="#3ddc84" fill-opacity="0.24" stroke="#10b981" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.2" cy="14" r="1.15" fill="#10b981"/><circle cx="14.8" cy="14" r="1.15" fill="#10b981"/></svg>`;

  const noteText = isIos
    ? 'Di iPhone, notifikasi jadwal baru bisa aktif setelah myShift ditambahkan ke Layar Utama melalui Safari.'
    : 'Setelah APK terpasang, pastikan izin notifikasi disetujui agar pengingat shift H-1 (12 jam & 8 jam sebelum masuk) berjalan otomatis.';

  const primaryAction = !isIos
    ? `<button type="button" class="lp-btn-primary" data-lp-download-apk>
         ${lpInlineSvg('dl', 17)}
         <span>Download APK</span>
       </button>`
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
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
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

export function renderLandingMarkup({ platform = detectLandingPlatform(), apkUrl = resolveApkDownloadUrl() } = {}) {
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
      <button type="button" id="lp-hero-cta" class="lp-btn-primary" data-lp-open-guide="android" data-lp-download-apk>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Download APK</span>
      </button>
    `;

  const apkBoxBtnHtml = `
    <button type="button" class="lp-btn-primary" data-lp-open-guide="android" data-lp-download-apk>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Download APK</span>
    </button>
  `;

  return `
    <div class="lp-page">
      <header class="lp-header">
        <div class="lp-header-inner">
          <a href="#ringkasan" class="lp-brand">
            <img src="./assets/icons/icon.svg?v=0.7.1" alt="" width="28" height="28" class="lp-brand-icon" aria-hidden="true" />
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
              Cek Jadwal Shift Urea 1B Lebih Cepat &amp; Praktis
            </h1>
            <p class="lp-hero-desc">
              myShift bantu personil Shift Urea 1B memantau kalender shift bulanan maupun shift tahunan, menerima info perubahan jadwal dari spreadsheet resmi, serta menyalakan pengingat shift H-1 dalam satu aplikasi ringan di HP.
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

        <!-- Bagian Tengah 1: Galeri Tampilan Aplikasi (Toggle Terang/Gelap Scoped ke Mockup Saja) -->
        <section id="tampilan" class="lp-section" aria-labelledby="gallery-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="gallery-heading" class="lp-section-title">Tampilan Aplikasi</h2>
              <p class="lp-section-lead">
                Tampilan aplikasi myShift dalam mode Gelap dan Terang.
              </p>
            </div>
            <div class="lp-theme-switch" role="group" aria-label="Pratinjau tema kartu tampilan">
              <button type="button" class="lp-theme-btn is-active" data-lp-set-theme="dark" aria-pressed="true">Gelap</button>
              <button type="button" class="lp-theme-btn" data-lp-set-theme="light" aria-pressed="false">Terang</button>
            </div>
          </div>

          <div class="lp-gallery-grid" data-lp-preview-theme="dark">
            <article class="lp-gallery-card" data-preview-slot="monthly-calendar">
              <div class="lp-gallery-meta">
                <h3 class="lp-gallery-title">Shift Bulanan &amp; Keterangan Kode</h3>
                <p class="lp-gallery-desc">
                  Kalender 1 bulan penuh dengan warna pembeda shift harian, lembur I/II, libur, dan titik merah untuk jadwal yang baru berubah.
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
                  <span class="mk-legend-item"><span class="mk-dot"></span> Perubahan belum dibaca</span>
                </div>
              </div>
            </article>

            <article class="lp-gallery-card" data-preview-slot="day-detail">
              <div class="lp-gallery-meta">
                <h3 class="lp-gallery-title">Detail Tanggal &amp; Riwayat Perubahan</h3>
                <p class="lp-gallery-desc">
                  Ketuk tanggal mana pun untuk membuka panel detail berisi status shift, jam kerja, jadwal awal, dan catatan perubahan.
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
                <h3 class="lp-gallery-title">Shift Tahunan</h3>
                <p class="lp-gallery-desc">
                  Perkiraan pola jadwal tetap setahun penuh (P, S, M, OFF) lengkap 1 bulan beserta daftar tanggal merah nasional.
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
                <h3 class="lp-gallery-title">Pengaturan Tema &amp; Pengingat</h3>
                <p class="lp-gallery-desc">
                  Ganti personil kapan saja, atur tema Otomatis · Terang · Gelap, serta aktifkan Info Perubahan Jadwal dan Pengingat Shift H-1.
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
        </section>

        <!-- Bagian Tengah 2: Fitur Utama (Swipe Horizontal di HP + Scroll Snap) -->
        <section id="fitur" class="lp-section" aria-labelledby="features-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="features-heading" class="lp-section-title">Fitur Utama myShift</h2>
              <p class="lp-section-lead">
                Dibuat khusus untuk kebutuhan harian operator shift Urea 1B supaya cepat dibaca di HP.
              </p>
            </div>
            <span class="lp-swipe-hint" aria-hidden="true">Geser ke samping →</span>
          </div>

          <div class="lp-features-grid" role="region" aria-label="Daftar fitur utama myShift">
            <article class="lp-feature-item">
              <h3 class="lp-feature-title">01. Kalender Shift Bulanan</h3>
              <p class="lp-feature-desc">
                Jadwal harian langsung terhubung ke spreadsheet resmi, lengkap dengan warna kode shift normal, lembur I/II, tukar shift, hingga cuti atau izin.
              </p>
            </article>
            <article class="lp-feature-item">
              <h3 class="lp-feature-title">02. Detail Tanggal &amp; Riwayat</h3>
              <p class="lp-feature-desc">
                Ketuk tanggal apa saja untuk melihat status shift, jam kerja, jadwal awal, serta daftar perubahan lengkap dengan tanda titik merah pembaruan.
              </p>
            </article>
            <article class="lp-feature-item">
              <h3 class="lp-feature-title">03. Kalender Shift Tahunan</h3>
              <p class="lp-feature-desc">
                Pantau pola jadwal P, S, M, OFF lintas bulan dan tahun mulai 2027 lengkap beserta daftar tanggal merah nasional.
              </p>
            </article>
            <article class="lp-feature-item">
              <h3 class="lp-feature-title">04. Info Perubahan Jadwal</h3>
              <p class="lp-feature-desc">
                Siap memberi notifikasi saat ada pergantian jadwal pada nama Anda ketika data diperbarui atau aplikasi dibuka di HP.
              </p>
            </article>
            <article class="lp-feature-item">
              <h3 class="lp-feature-title">05. Pengingat Shift H-1 &amp; Tema</h3>
              <p class="lp-feature-desc">
                Pengingat otomatis sebelum jam masuk shift, plus pilihan tema Otomatis, Terang, dan Gelap yang nyaman di mata.
              </p>
            </article>
            <article class="lp-feature-item">
              <h3 class="lp-feature-title">06. Tetap Aman Saat Sinyal Lemah</h3>
              <p class="lp-feature-desc">
                Jadwal terakhir tersimpan otomatis di HP sehingga tetap bisa dicek kapan pun meskipun sinyal di area pabrik sedang turun.
              </p>
            </article>
          </div>
        </section>

        <!-- Bagian Bawah: Download APK Android & Panduan Pasang -->
        <section id="instalasi" class="lp-section" aria-labelledby="install-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="install-heading" class="lp-section-title">Pasang myShift di HP</h2>
              <p class="lp-section-lead">
                Gunakan aplikasi Android (APK) atau pasang lewat Safari di iPhone agar jadwal tersimpan rapi dan pengingat shift bisa aktif.
              </p>
            </div>
          </div>

          <div class="lp-apk-box">
            <div>
              <h3 class="lp-apk-title">Aplikasi Android (APK)</h3>
              <p class="lp-apk-desc">
                Unduh berkas APK myShift untuk Android agar pengingat jadwal lokal H-1 dan notifikasi perubahan jadwal berjalan lebih optimal.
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

export function bindLandingEvents(containerEl, modalRootEl = null) {
  if (!containerEl) return;

  let resolvedDirectApkUrl = resolveApkDownloadUrl();
  probeLocalApkAsset()
    .then((foundUrl) => {
      if (foundUrl) resolvedDirectApkUrl = foundUrl;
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

  const startDirectApkDownload = () => {
    if (resolvedDirectApkUrl) {
      triggerAnchorDownload(resolvedDirectApkUrl);
      return true;
    }
    const ghDirectUrl = resolveGithubReleaseAssetDownloadUrl();
    if (ghDirectUrl) {
      triggerBackgroundIframeDownload(ghDirectUrl);
      return true;
    }
    if (modalRootEl) {
      const noteEl = modalRootEl.querySelector('.lp-modal-note');
      if (noteEl) {
        noteEl.textContent =
          'Berkas APK belum tersedia di server pratinjau ini. Di situs resmi terpasang, unduhan APK otomatis dimulai tanpa membuka GitHub.';
      }
    }
    return false;
  };

  const openGuideModal = (guideType) => {
    if (!modalRootEl) return;
    lockBackgroundScroll();
    modalRootEl.innerHTML = renderGuideModalMarkup(guideType, resolvedDirectApkUrl);
  };

  const themeButtons = containerEl.querySelectorAll('[data-lp-set-theme]');
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-lp-set-theme');
      applyLandingPreviewTheme(mode, containerEl);
    });
  });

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
