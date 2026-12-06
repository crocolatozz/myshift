/**
 * myShift — Unified Browser Landing Page View & Interactions (v0.4.8)
 * Dipakai langsung sebagai tampilan utama di browser biasa (index.html) maupun landing.html.
 */

export function renderLandingMarkup({ hasInstallPrompt = false } = {}) {
  const quickInstallHeroBtn = hasInstallPrompt
    ? `
      <button type="button" id="lp-btn-pwa-install" class="lp-btn-primary">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Pasang Aplikasi</span>
      </button>
    `
    : `<a href="#instalasi" class="lp-btn-primary">Lihat Cara Pasang</a>`;

  const quickInstallBoxHtml = hasInstallPrompt
    ? `
      <div class="lp-apk-box lp-pwa-quick-box">
        <div>
          <h3 class="lp-apk-title">Pasang Langsung ke Layar Utama</h3>
          <p class="lp-apk-desc">
            Perangkat Android Anda siap memasang myShift langsung dari browser tanpa unduh berkas terpisah.
          </p>
        </div>
        <button type="button" id="lp-btn-pwa-install-guide" class="lp-btn-primary">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>Pasang Sekarang</span>
        </button>
      </div>
    `
    : '';

  return `
    <div class="lp-page">
      <header class="lp-header">
        <div class="lp-header-inner">
          <a href="#ringkasan" class="lp-brand">
            <img src="./assets/icons/icon.svg?v=0.4.8-1" alt="" width="28" height="28" class="lp-brand-icon" aria-hidden="true" />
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
        <!-- Bagian Atas: Identitas Ikon, Sambutan & Deskripsi Santai -->
        <section id="ringkasan" class="lp-hero" aria-labelledby="hero-heading">
          <div>
            <div class="lp-hero-brand">
              <img
                src="./assets/icons/icon.svg?v=0.4.8-1"
                alt="Ikon myShift"
                width="54"
                height="54"
                class="lp-hero-icon"
              />
              <div>
                <div class="lp-hero-appname">myShift</div>
                <p class="lp-kicker">Schedule Shift Urea 1B · Rotasi 28 Hari</p>
              </div>
            </div>
            <h1 id="hero-heading" class="lp-hero-title">
              Cek Jadwal Shift Urea 1B Lebih Cepat &amp; Praktis
            </h1>
            <p class="lp-hero-desc">
              <strong>myShift</strong> bantu personil Shift Urea 1B memantau jadwal
              <strong>rotasi tetap 28 hari</strong> untuk Grup A–D, menerima <strong>info perubahan jadwal</strong>
              dari spreadsheet resmi, menyalakan <strong>pengingat shift H-1</strong>,
              serta melihat kalender <strong>Shift Bulanan</strong> maupun <strong>Shift Tahunan</strong>
              dalam satu aplikasi ringan di HP.
            </p>
            <div class="lp-hero-actions">
              ${quickInstallHeroBtn}
              <a href="#tampilan" class="lp-btn-secondary">Lihat Tampilan</a>
            </div>
            <div class="lp-hero-meta">
              <span>Mulai Januari 2027</span>
              <span aria-hidden="true">·</span>
              <span>Grup A, B, C, D</span>
              <span aria-hidden="true">·</span>
              <span>Aman Saat Sinyal Lemah</span>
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
                    <div class="mk-day is-empty" aria-hidden="true"></div>
                    <div class="mk-day is-empty" aria-hidden="true"></div>
                    <div class="mk-day is-empty" aria-hidden="true"></div>
                    <div class="mk-day is-empty" aria-hidden="true"></div>
                    <div class="mk-day is-empty" aria-hidden="true"></div>
                    <div class="mk-day is-today">
                      <div class="mk-day-top"><span>1</span><span class="mk-dot"></span></div>
                      <span class="mk-pill cat-I">I</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>2</span></div>
                      <span class="mk-pill cat-OFF">OFF</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>3</span></div>
                      <span class="mk-pill cat-OFF">OFF</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>4</span></div>
                      <span class="mk-pill cat-M">M</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>5</span></div>
                      <span class="mk-pill cat-M">M</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>6</span></div>
                      <span class="mk-pill cat-OFF">OFF</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>7</span></div>
                      <span class="mk-pill cat-P">P</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>8</span></div>
                      <span class="mk-pill cat-P">P</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>9</span></div>
                      <span class="mk-pill cat-S">S</span>
                    </div>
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

        <!-- Bagian Tengah 1: Galeri Tampilan Aplikasi -->
        <section id="tampilan" class="lp-section" aria-labelledby="gallery-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="gallery-heading" class="lp-section-title">Tampilan Aplikasi</h2>
              <p class="lp-section-lead">
                Cuplikan langsung tampilan asli myShift yang bisa dicoba dalam mode Gelap maupun Terang.
              </p>
            </div>
            <div class="lp-theme-switch" role="group" aria-label="Pratinjau tema tampilan">
              <button type="button" class="lp-theme-btn is-active" data-lp-set-theme="dark" aria-pressed="true">Gelap</button>
              <button type="button" class="lp-theme-btn" data-lp-set-theme="light" aria-pressed="false">Terang</button>
            </div>
          </div>

          <div class="lp-gallery-grid">
            <!-- SLOT SCREENSHOT 1: ganti .lp-mockup-frame dengan <img src="./assets/..." alt="..."> jika screenshot asli siap -->
            <article class="lp-gallery-card" data-preview-slot="monthly-calendar">
              <div class="lp-gallery-meta">
                <h3 class="lp-gallery-title">Shift Bulanan &amp; Keterangan Kode</h3>
                <p class="lp-gallery-desc">
                  Kalender 7 hari dengan warna pembeda shift harian, lembur I/II, libur, dan titik merah untuk jadwal yang baru berubah.
                </p>
              </div>
              <div class="lp-mockup-frame">
                <div class="mk-cal">
                  <div class="mk-weekdays">
                    <span>MIN</span><span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span><span>SAB</span>
                  </div>
                  <div class="mk-days">
                    <div class="mk-day">
                      <div class="mk-day-top"><span>10</span></div>
                      <span class="mk-pill cat-S">S</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>11</span></div>
                      <span class="mk-pill cat-II">II</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>12</span></div>
                      <span class="mk-pill cat-OFF">OFF</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>13</span></div>
                      <span class="mk-pill cat-M">M</span>
                    </div>
                    <div class="mk-day is-today">
                      <div class="mk-day-top"><span>14</span><span class="mk-dot"></span></div>
                      <span class="mk-pill cat-I">I</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>15</span></div>
                      <span class="mk-pill cat-P">P</span>
                    </div>
                    <div class="mk-day">
                      <div class="mk-day-top"><span>16</span></div>
                      <span class="mk-pill cat-M">M+</span>
                    </div>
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

            <!-- SLOT SCREENSHOT 2: ganti .lp-mockup-frame dengan <img src="./assets/..." alt="..."> jika screenshot asli siap -->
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
                    <span style="color:var(--lp-text-secondary);">Status Shift</span>
                    <span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;">
                      <span class="mk-pill cat-I">I</span> Lembur Pagi
                    </span>
                  </div>
                  <div class="mk-kv-row">
                    <span style="color:var(--lp-text-secondary);">Jam Kerja</span>
                    <strong class="mono">07:00 – 19:00</strong>
                  </div>
                  <div class="mk-kv-row">
                    <span style="color:var(--lp-text-secondary);">Jadwal Awal</span>
                    <span class="mk-pill cat-OFF">OFF</span>
                  </div>
                  <div class="mk-kv-row">
                    <span style="color:var(--lp-text-secondary);">Data Asli</span>
                    <strong class="mono">I</strong>
                  </div>
                  <div class="mk-kv-row">
                    <span class="mono" style="font-size:11.5px;color:var(--lp-text-secondary);">Diubah 29/12/2026 08:15</span>
                    <span style="display:inline-flex;align-items:center;gap:4px;">
                      <span class="mk-pill cat-OFF">OFF</span>
                      <span>→</span>
                      <span class="mk-pill cat-I">I</span>
                    </span>
                  </div>
                </div>
              </div>
            </article>

            <!-- SLOT SCREENSHOT 3: ganti .lp-mockup-frame dengan <img src="./assets/..." alt="..."> jika screenshot asli siap -->
            <article class="lp-gallery-card" data-preview-slot="yearly-rotation">
              <div class="lp-gallery-meta">
                <h3 class="lp-gallery-title">Shift Tahunan (Rotasi 28 Hari)</h3>
                <p class="lp-gallery-desc">
                  Perkiraan pola jadwal tetap setahun penuh (P, S, M, OFF) untuk Grup A–D lengkap beserta daftar tanggal merah nasional.
                </p>
              </div>
              <div class="lp-mockup-frame">
                <div class="mk-header">
                  <strong style="font-size:13px;letter-spacing:0.04em;">JANUARI 2027</strong>
                  <span class="mono" style="font-size:12px;color:var(--lp-text-secondary);">Grup C</span>
                </div>
                <div class="mk-mini-grid">
                  <div class="mk-mini-cell is-empty" aria-hidden="true"></div>
                  <div class="mk-mini-cell is-empty" aria-hidden="true"></div>
                  <div class="mk-mini-cell is-empty" aria-hidden="true"></div>
                  <div class="mk-mini-cell is-empty" aria-hidden="true"></div>
                  <div class="mk-mini-cell is-empty" aria-hidden="true"></div>
                  <div class="mk-mini-cell cat-S is-holiday"><span>1</span><span>S</span></div>
                  <div class="mk-mini-cell cat-OFF"><span>2</span><span>OFF</span></div>
                  <div class="mk-mini-cell cat-OFF"><span>3</span><span>OFF</span></div>
                  <div class="mk-mini-cell cat-M"><span>4</span><span>M</span></div>
                  <div class="mk-mini-cell cat-M"><span>5</span><span>M</span></div>
                  <div class="mk-mini-cell cat-OFF"><span>6</span><span>OFF</span></div>
                  <div class="mk-mini-cell cat-P"><span>7</span><span>P</span></div>
                  <div class="mk-mini-cell cat-P"><span>8</span><span>P</span></div>
                  <div class="mk-mini-cell cat-S"><span>9</span><span>S</span></div>
                </div>
                <div class="mk-holiday-row">
                  <span class="mk-holiday-date mono">01 JAN 2027</span>
                  <span>Tahun Baru 2027 Masehi</span>
                </div>
              </div>
            </article>

            <!-- SLOT SCREENSHOT 4: ganti .lp-mockup-frame dengan <img src="./assets/..." alt="..."> jika screenshot asli siap -->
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
                    <div class="mk-switch-sub">Sehari sebelum jadwal masuk</div>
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
              <h3 class="lp-feature-title">03. Shift Tahunan 28 Hari</h3>
              <p class="lp-feature-desc">
                Hitung otomatis rotasi tetap 28 hari (P, S, M, OFF) untuk Grup A hingga D lintas tahun mulai 2027 beserta daftar tanggal merah nasional.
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
                Pengingat jadwal besok agar lebih siap sebelum pergantian shift, plus pilihan tema Otomatis, Terang, dan Gelap yang nyaman di mata.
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

        <!-- Bagian Bawah: Download APK & Panduan Pasang -->
        <section id="instalasi" class="lp-section" aria-labelledby="install-heading">
          <div class="lp-section-head">
            <div>
              <h2 id="install-heading" class="lp-section-title">Download APK &amp; Panduan Pasang</h2>
              <p class="lp-section-lead">
                Pasang myShift ke Layar Utama HP supaya terbuka layar penuh, jadwal tersimpan rapi, dan pengingat bisa aktif.
              </p>
            </div>
          </div>

          ${quickInstallBoxHtml}

          <div class="lp-apk-box">
            <div>
              <h3 class="lp-apk-title">Paket Aplikasi Android (APK)</h3>
              <p class="lp-apk-desc">
                Berkas instalasi APK Android saat ini masih dalam tahap penyiapan dan belum dibuka untuk unduhan umum.
              </p>
            </div>
            <button type="button" class="lp-btn-apk" disabled aria-disabled="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>Download APK</span>
            </button>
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
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">1</span>
                  <span>Untuk versi web aplikasi di <strong>Chrome</strong>: ketuk tombol <strong>Pasang Sekarang</strong> atau buka <strong>menu titik tiga</strong> di kanan atas.</span>
                </li>
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">2</span>
                  <span>Pilih <strong>Tambahkan ke layar utama</strong> atau <strong>Pasang aplikasi</strong> lalu konfirmasi pemasangan.</span>
                </li>
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">3</span>
                  <span>Jika memasang lewat berkas <strong>APK</strong> nanti: buka berkas dari <strong>File Saya</strong> dan aktifkan izin <strong>Dari sumber ini</strong> bila diminta.</span>
                </li>
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">4</span>
                  <span>Buka ikon <strong>myShift</strong> dari layar utama HP lalu selesaikan pengaturan awal.</span>
                </li>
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
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">1</span>
                  <span>Pastikan halaman <strong>myShift</strong> ini dibuka langsung menggunakan browser <strong>Safari</strong> di iPhone.</span>
                </li>
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">2</span>
                  <span>Ketuk ikon <strong>Bagikan</strong> (kotak dengan panah ke atas) atau <strong>Menu Halaman</strong> di bilah Safari.</span>
                </li>
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">3</span>
                  <span>Gulir ke bawah lalu pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.</span>
                </li>
                <li class="lp-guide-item">
                  <span class="lp-step-num" aria-hidden="true">4</span>
                  <span>Ketuk <strong>Tambah</strong>, lalu buka <strong>myShift</strong> langsung dari ikon Layar Utama iPhone.</span>
                </li>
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

export function applyLandingTheme(mode, containerEl = document) {
  const resolved = mode === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-lp-theme', resolved);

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

export function bindLandingEvents(containerEl, { onInstallClick } = {}) {
  if (!containerEl) return;

  const themeButtons = containerEl.querySelectorAll('[data-lp-set-theme]');
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-lp-set-theme');
      applyLandingTheme(mode, containerEl);
    });
  });

  if (typeof onInstallClick === 'function') {
    const installBtns = containerEl.querySelectorAll(
      '#lp-btn-pwa-install, #lp-btn-pwa-install-guide'
    );
    installBtns.forEach((btn) => {
      btn.addEventListener('click', onInstallClick);
    });
  }

  const currentTheme = document.documentElement.getAttribute('data-lp-theme') || 'dark';
  applyLandingTheme(currentTheme, containerEl);
}
