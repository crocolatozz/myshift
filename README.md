# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.8.3` (Web/PWA) & `v0.8.3` (`versionCode: 16`, Wrapper APK Android) — Penyempurnaan reliabilitas rilis CI/CD (`build-android-apk.yml`), keselarasan 100% parser kode shift & jabatan `js/data.js` ↔ `WidgetShiftParser.java` dengan *shared test fixture* (`./tests/`), perapian spasi label **Versi APK** (`v0.8.3 · build 16`) di `Pengaturan`, serta dukungan penuh seluruh fitur widget 6×7 & notifikasi dari `v0.8.2`.

## Fitur Utama

1. **Panduan Pasang Aplikasi Khusus HP & Setup Wizard 4 Langkah (`fixed inset: 0`)**
   - Membuka aplikasi lewat browser HP menampilkan landing page lengkap dengan panduan pemasangan berbahasa Indonesia penuh untuk **iPhone (Safari)** dan **Android (Chrome)**. Mode aplikasi layar penuh di iOS menampilkan splash screen adaptif Light/Dark selaras proporsi tanpa memicu *double splash* di Android/Samsung.
   - Saat pertama kali dibuka setelah terpasang, pengguna dipandu melalui 4 langkah layar penuh: sambutan, pemilihan personil TKO Shift, tema (`Otomatis`, `Gelap`, `Terang` dengan pratinjau langsung), serta preferensi notifikasi (dapat dibuka ulang dari tab `Pengaturan`).

2. **Sinkronisasi GAS Hub, Notifikasi FCM Berbasis NIK, Pengingat Shift H-12/H-8 & Cache Lokal (`sw.js`)**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027** dengan timeout 15 detik, anti-spam 5 detik, dan pencocokan personil prioritas NIK + fallback nama ternormalisasi.
   - Mendukung notifikasi perubahan jadwal berbasis NIK aktif melalui `./js/fcm-service.js` (terhubung ke proyek `urea1b-project-database` dan pengirim `./gas/FcmNotifier.gs`) serta penjadwalan pengingat shift lokal otomatis (**12 jam** sebelum shift `P`/`I`/`M`/`II` dan **8 jam** sebelum shift Sore `S`, tanpa pengingat di hari `OFF`/`ND`).
   - Menyimpan salinan terbaru di `localStorage` (`myshift_urea1b_gas_cache_v0_8_3`) dengan banner status cache saat jaringan bermasalah.

3. **Shift Bulanan & Parser Sel Non-Templat**
   - Kalender 7 kolom (`MIN`–`SAB`) terkunci mulai Januari 2027 dengan tinggi sel padat proporsional dan jarak rapat antara nomor tanggal dan lencana kode shift.
   - Mendukung parse otomatis kode tukar shift (`I/II`, `P/S`), lembur 4 jam (`+`, seperti `M+` / `P+` dengan jam `15:00–19:00` atau `19:00–23:00`), perubahan posisi non-templat (`*`), `CUBES` (*Cuti Besar*), teks bebas bersih tanpa keterangan tambahan (`LIBURAN`, `PATIGENI`, `SINERGI`), serta mempertahankan `rawValue` asli di detail tanggal.
   - Legenda berurutan ringkas (`P`, `S`, `M`, `OFF` Libur, `I`, `II`, indikator belum dibaca) dengan ikon tag dua nada biru-zamrud kontras tinggi di Light & Dark Mode, dan informasi grup/posisi aktif di bagian bawah kartu kalender.
   - Indikator dot merah untuk perubahan jadwal yang belum dibaca; otomatis hilang setelah tanggal dibuka dan tersimpan di `localStorage` sekaligus disinkronkan ke Firestore (`changelog_read_states/{nik}`).

4. **Riwayat (Halaman Penuh) & History Stack**
   - Diakses melalui tombol kiri atas pada header `Shift Bulanan` dan mendukung tombol Back/swipe kembali iOS/browser melalui `history.pushState` / `popstate`.
   - Menampilkan tanggal terdampak (`01 JAN 2027`), waktu perubahan (`Diubah DD/MM/YYYY HH:mm` berbasis zona WIB tanpa teks `"WIB"`), transisi kode shift bersih tanpa simbol titik (`•`) atau pengulangan `"Posisi"`, dan sinkronisasi status baca.

5. **Shift Tahunan (Rotasi Tetap 28 Hari)**
   - Independen dari jadwal GAS Hub dan tidak pernah menampilkan kode lembur `I`/`II`; menghitung pola tetap 28 hari kontinu (`P`, `S`, `M`, `OFF`) untuk Grup `A`–`D` berbasis `Date.UTC` (acuan `2027-01-01`).
   - Year Picker (`>= 2027`), dropdown pilih grup, kotak tanggal dengan *outline* `1px solid` dan skala font lebih mudah dibaca, serta daftar **Tanggal Merah** per kartu bulan (prioritas `holidays` dari GAS Hub dengan fallback bawaan).

6. **Pengaturan & Pengalaman Native iOS 13+ / Android**
   - Bottom navigation berada pada lapisan terpisah di luar `#app` sehingga benar-benar terkunci di dasar layar pada iOS dan Android tanpa tertutup baris/kartu terbawah.
   - Ganti personil TKO Shift dalam modal bottom sheet berdimensi tetap (tidak menyusut saat mengetik), pilihan tema `Otomatis`, `Gelap`, dan `Terang` (Light Mode bebas `#ffffff`), tombol **Buka Ulang Setup Awal**, kontrol notifikasi, serta status sinkronisasi & sumber data.
   - Optimasi *native*: `env(safe-area-inset-top/bottom)` yang aman di bawah notch tanpa efek blur menumpuk, `touch-action: manipulation`, non-seleksi teks antarmuka, hidden scrollbar, ikon kalender garis terbuka warna shift yang lega tanpa bingkai tebal, dan splash screen iOS `1170x2532` ke atas.

## Struktur File Utama

```text
├── .github/
│   └── workflows/
│       ├── deploy.yml                     # Deploy Web/PWA & version.json ke GitHub Pages pada push ke main
│       ├── build-android-apk.yml          # Build & publish myShift.apk (smart gate versionCode pada push main / tag v* / manual)
│       └── validate-android-wrapper.yml   # Validasi XML RemoteViews, versi, & kompilasi Java Android pada PR/perubahan wrapper
├── index.html                             # Halaman Landing Page utama (auto-redirect ke app.html saat mode standalone/APK)
├── app.html                               # Rute aplikasi PWA jadwal shift utama (wizard, kalender, pengaturan)
├── manifest.webmanifest                   # Manifest PWA (start_url ./app.html, path relatif ./..., icon ?v=0.8.3)
├── sw.js                                  # Service Worker, cache v0.8.3, bypass version.json, guard NIK & routing multi-tanggal
├── version.json                           # Metadata rilis APK remote (versionCode, versionName, apkUrl, apkDownloadUrl, releaseNotes)
├── .nojekyll                              # Penanda agar GitHub Pages melayani file statis langsung
├── tests/
│   ├── shift-parser-fixtures.json         # Fixture uji bersama parser shift & jabatan (PWA ↔ Widget Android)
│   └── verify-parser-parity.mjs           # Skrip verifikasi paritas parser JS & WidgetShiftParser.java
├── gas/
│   └── FcmNotifier.gs                     # Skrip Google Apps Script pengirim notifikasi FCM HTTP v1 per NIK (dedup token + myshift_schedule_alerts)
├── android-wrapper/                       # Proyek APK Android Capacitor v0.8.3 / versionCode 16 (Widget 6x7 fixed, deep-link tanggal, validate-wrapper.mjs)
├── assets/
│   ├── icons/                  # Ikon adaptif 2 versi (Light & Dark), SVG media query, urea1b-logo.svg, & maskable safe-zone
│   ├── previews/               # Screenshot preview landing page mode Gelap & Terang (.webp)
│   └── splash/                 # Splash screen statis iOS >= 1170x2532 (Light #ffffff & Dark #090a0b, 264px@3x)
├── css/
│   ├── styles.css              # Sistem desain CSS murni (bottom sheet, toast interaktif, wizard, modal update APK)
│   └── landing.css             # Stylesheet landing page, carousel tampilan horizontal, preview hero, & toggle SVG
├── js/
│   ├── app.js                  # Controller UI PWA, routing notifikasi 1-lapis, sinkronisasi GAS, & updater APK native
│   ├── data.js                 # Mesin tanggal WIB, parser sel bersih, copy notifikasi ringkas, & rotasi 28 hari
│   ├── fcm-service.js          # Layanan izin push, target NIK & read-state riwayat di Firestore (urea1b-project-database)
│   ├── firebase-config.js      # Konfigurasi Firebase Web, koleksi FCM & changelog_read_states
│   ├── icons.js                # Pustaka ikon SVG inline berwarna, logo Apple, & ikon panduan install inline currentColor
│   ├── landing-view.js         # Renderer landing page, carousel galeri, toggle SVG tema, & unduh langsung APK
│   ├── landing.js              # Skrip entry halaman landing index.html
│   ├── local-shift-notifier.js # Penjadwal pengingat shift lokal H-12 jam (P/I/M/II) & H-8 jam (S)
│   └── state.js                # Manajemen state, deduplikasi notifikasi persisten, & cache localStorage (v0_8_3)
├── AI_RULES.md                 # Aturan arsitektur & domain proyek
├── CHANGELOG.md                # Catatan perubahan versi
└── README.md                   # Dokumentasi utama repository
```

## Kebijakan Rilis & Cara Deploy

- **Web/PWA (`main` branch)**: Setiap push ke `main` menjalankan `.github/workflows/deploy.yml` untuk memperbarui aplikasi web & PWA di GitHub Pages.
- **Android APK (Smart Gate `main` / tag `v*` / manual)**: `.github/workflows/build-android-apk.yml` memiliki gate `versionCode` otomatis—saat push ke `main`, APK hanya dibangun bila `versionCode` di `android-wrapper/android/app/build.gradle` lebih besar dari `/version.json`. Setelah `myShift.apk` terunggah ke GitHub Releases, workflow otomatis memperbarui & meng-commit `/version.json` dengan `[skip ci]`. Perubahan Android juga divalidasi oleh `.github/workflows/validate-android-wrapper.yml`.

1. Push repository ke GitHub (`main` branch).
2. Buka **Settings → Pages** pada repository GitHub.
3. Pada **Build and deployment → Source**, pilih **GitHub Actions** agar workflow `.github/workflows/deploy.yml` berjalan otomatis setiap `push` ke `main` (atau jalankan manual via tab **Actions → Run workflow**).
4. Untuk merilis APK baru ke GitHub Releases, naikkan `versionCode` / `versionName` di `android-wrapper` (`0.8.3` / `16`), lalu push ke `main` (atau push tag `git tag v0.8.3 && git push origin v0.8.3`). Workflow otomatis membuild `myShift.apk`, mengunggahnya ke Releases, dan mem-bump `/version.json`.

## Widget Kalender Shift Bulanan Android (`v0.8.3` / `versionCode: 16`)

- **1 Ukuran Full-Size (`AppWidgetProvider` + `RemoteViews`)**: Grid kalender **6×7** ringan & hemat baterai tanpa `WebView` maupun tag non-`@RemoteView` (bebas `<View>` crash), dimensi min `250dp × 250dp` (`4×4`) dengan `previewLayout` statis Januari 2027 Grup C, tinggi terkunci vertikal (`resizeMode="horizontal"`), pil kode shift seragam satu baris, jarak footer longgar, dan baris tanggal pudar bulan berikutnya yang menjaga tinggi tetap konsisten.
- **Ketuk Sel Tanggal Langsung ke Detail & Sync `WorkManager`**: Mengetuk tanggal di grid widget langsung membuka modal detail tanggal (`openDate=YYYY-MM-DD`) via `MainActivity` (`Intent` data URI & extras); `WidgetShiftParser` selaras penuh dengan `parseShiftCell()` front-end (`+`, `*`, `4 JAM`, `P/S`, `M/II`, `CUBES`) dan mendukung payload array maupun objek dari `myShift Hub`.
- **Konsistensi Visual, Tema & Sync Otomatis**: Seragam dengan tab `Shift Bulanan` di aplikasi (kolom `MIN`–`SAB`, nomor tanggal, pil kode shift `P`, `S`, `M`, `OFF`, `I`, `II`, penanda hari aktif, dan titik merah belum dibaca). Perubahan status baca titik merah maupun ganti personil dari aplikasi otomatis menyinkronkan snapshot + `read_keys` ke widget dan menyiarkan `ACTION_APPWIDGET_UPDATE`.
- **Kontrol Header Vektor & Navigasi Terkunci**: Tombol `<` dan `>` (`32dp × 28dp`) mengapit judul bulan berlebar tetap (`110dp`) agar posisi chevron tidak bergeser antar-bulan, tap judul bulan untuk kembali ke **bulan berjalan**, serta tombol refresh XML vector.
- **Cache Lokal per Periode (`YYYY-MM`)**: Menyimpan snapshot hingga 12 periode `YYYY-MM` di `SharedPreferences` (`myshift_widget_store`) sehingga bulan berjalan maupun bulan-bulan sebelumnya tetap aman dibuka secara offline.

## Checklist Manual Pasca-Deploy (Di Luar Repo)

1. **Release Keystore & GitHub Secrets**: Buat keystore `.jks` via `keytool`, encode ke base64, lalu tambahkan `MYSHIFT_RELEASE_KEYSTORE_BASE64`, `MYSHIFT_RELEASE_STORE_PASSWORD`, `MYSHIFT_RELEASE_KEY_ALIAS`, dan `MYSHIFT_RELEASE_KEY_PASSWORD` di **Settings → Secrets and variables → Actions**. (Saat migrasi pertama kali dari APK debug lama ke APK release-signed, pengguna perlu uninstall APK debug lama sekali saja sebelum memasang APK release).
2. **Firebase Firestore Security Rules (`urea1b-project-database`)**: Pastikan aturan baca/tulis untuk koleksi `fcm_targets` dan `changelog_read_states` aktif di Firebase Console.
3. **Google Apps Script Hub (`./gas/FcmNotifier.gs`)**: Gunakan skrip `./gas/FcmNotifier.gs` aktif di proyek Apps Script Spreadsheet Hub dan pastikan Service Account Properties terpasang.
4. **Verifikasi Rilis APK & `version.json`**: Pastikan job `build-android-apk.yml` sukses mengunggah `myShift.apk` pada GitHub Releases `v0.8.3` dan auto-commit `/version.json` menjadi `versionCode: 16` / `versionName: "0.8.3"`.

---

© 2026 — Developed by FIKRI
