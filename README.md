# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v1.0.0` (Web/PWA) & `v1.0.0` (`versionCode: 22`, Wrapper APK Android) — Rilis mayor resmi pertama dengan notifikasi perubahan jadwal 100% FCM push (toast in-app tetap aktif) + pembersihan selektif notifikasi tray saat 0 perubahan belum dibaca, sinkronisasi status baca `changelog_read_states/{nik}` terikat refresh jadwal dengan union-merge aman, pengingat H-1 anti-duplikat per perangkat, detektor update APK prioritas `versionCode` numerik via GitHub Releases, normalisasi kode `ND` (`07:00 – 16:00`, non-inti), warna `S` Light Mode amber hangat, kelompok kuning (`TRAINING`/`SERTIFIKASI`/`SPPD`/`SINERGI`) & `PELATIHAN` → `TRAINING`, serta **2 varian ukuran Widget Kalender Android (`4×3` & `4×4`)** tanpa border sel dengan angka tanggal terpusat + *red dot* di kanan dan pil `22dp` / `29dp`.

## Fitur Utama

1. **Panduan Pasang Aplikasi Khusus HP & Setup Wizard 4 Langkah (`fixed inset: 0`)**
   - Membuka aplikasi lewat browser HP menampilkan landing page lengkap dengan panduan pemasangan berbahasa Indonesia penuh untuk **iPhone (Safari)** dan **Android (Chrome)**. Mode aplikasi layar penuh di iOS menampilkan splash screen adaptif Light/Dark selaras proporsi tanpa memicu *double splash* di Android/Samsung.
   - Saat pertama kali dibuka setelah terpasang, pengguna dipandu melalui 4 langkah layar penuh: sambutan, pemilihan personil TKO Shift, tema (`Otomatis`, `Gelap`, `Terang` dengan pratinjau langsung), serta preferensi notifikasi (dapat dibuka ulang dari tab `Pengaturan`).

2. **Sinkronisasi GAS Hub, Notifikasi FCM Berbasis NIK, Pengingat Shift H-12/H-8 & Cache Lokal (`sw.js`)**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027** dengan timeout 15 detik, anti-spam 5 detik, dan pencocokan personil prioritas NIK + fallback nama ternormalisasi.
   - Mendukung notifikasi perubahan jadwal 100% berbasis push FCM (`./js/fcm-service.js` → `urea1b-project-database` / `./gas/FcmNotifier.gs`) serta penjadwalan pengingat shift lokal otomatis (**12 jam** sebelum shift `P`/`I`/`M`/`II` dan **8 jam** sebelum shift Sore `S`, anti-duplikat per perangkat).
   - Menyimpan salinan terbaru di `localStorage` (`myshift_urea1b_gas_cache_v1_0_0`) dengan banner status cache saat jaringan bermasalah.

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
├── manifest.webmanifest                   # Manifest PWA (start_url ./app.html, path relatif ./..., icon ?v=1.0.0)
├── sw.js                                  # Service Worker, cache v1.0.0, bypass version.json, guard NIK, auto-clear notif, & routing multi-tanggal
├── version.json                           # Metadata rilis APK remote (versionCode, versionName, apkUrl, apkDownloadUrl, releaseNotes)
├── .nojekyll                              # Penanda agar GitHub Pages melayani file statis langsung
├── tests/
│   ├── shift-parser-fixtures.json         # Fixture uji bersama parser shift & jabatan (PWA ↔ Widget Android)
│   └── verify-parser-parity.mjs           # Skrip verifikasi paritas parser JS & WidgetShiftParser.java
├── gas/
│   └── FcmNotifier.gs                     # Skrip Google Apps Script pengirim notifikasi FCM HTTP v1 per NIK (dedup token + myshift_schedule_alerts)
├── android-wrapper/                       # Proyek APK Android Capacitor v1.0.0 / versionCode 22 (Widget 4x3 & 4x4 borderless, pil 22dp/29dp, dot kanan, ND/YELLOW)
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
│   ├── local-shift-notifier.js # Penjadwal pengingat shift lokal H-12 jam (P/I/M/II) & H-8 jam (S) dengan dedup persisten per perangkat
│   └── state.js                # Manajemen state, deduplikasi notifikasi persisten, & cache localStorage (v1_0_0)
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
4. Untuk merilis APK baru ke GitHub Releases, naikkan `versionCode` / `versionName` di `android-wrapper` (`1.0.0` / `22`), lalu push ke `main` (atau push tag `git tag v1.0.0 && git push origin v1.0.0`). Workflow otomatis membuild `myShift.apk`, mengunggahnya ke Releases (lengkap dengan metadata `versionCode` pada deskripsi rilis), dan mem-bump `/version.json`.

## Widget Kalender Shift Bulanan Android (`v1.0.0` / `versionCode: 22`)

- **2 Varian Ukuran Terpisah di Widget Picker (`4×3` & `4×4`)**: Tersedia widget **4×3** (`ShiftMonthlyCompactWidgetProvider`, `minHeight="180dp"`, pil `minHeight="22dp"`) dan **4×4** (`ShiftMonthlyWidgetProvider`, `minHeight="250dp"`, pil `minHeight="29dp"`), keduanya berbasis `AppWidgetProvider` + `RemoteViews` bebas `WebView` maupun tag `<View>` dengan `previewLayout` statis Januari 2027.
- **Grid Bersih Tanpa Border Sel, Tanggal Terpusat + Red Dot Kanan, Pil Seimbang & Warna Khusus**: Seluruh sel tampil bersih tanpa border dengan angka tanggal tetap di tengah dan *red dot* di sisi kanan; tinggi minimal pil `22dp` (`4×3`) / `29dp` (`4×4`) tanpa `layout_weight="1"`, dukungan warna `ND` (biru Light/Dark), `S` Light (amber hangat) & Dark (oranye gelap), serta kelompok `YELLOW` (`TRAINING`, `SERTIFIKASI`, `SPPD`, `SINERGI`), ditambah efek *fade out* khusus teks kode panjang.
- **Ketuk Sel Tanggal Langsung ke Detail & Auto-Sync `WorkManager` Debounced**: Mengetuk tanggal di grid widget langsung membuka modal detail tanggal (`openDate=YYYY-MM-DD`) via `MainActivity`; `ShiftWidgetSyncWorker` berjalan otomatis dengan cooldown 60 detik saat widget diperbarui/diganti bulan maupun dari `MyShiftNative.refreshWidget()` di PWA.
- **Cache Lokal per Periode (`YYYY-MM`)**: Menyimpan snapshot hingga 12 periode `YYYY-MM` di `SharedPreferences` (`myshift_widget_store`) sehingga bulan berjalan maupun bulan-bulan sebelumnya tetap aman dibuka secara offline.

## Checklist Manual Pasca-Deploy (Di Luar Repo)

1. **Release Keystore & GitHub Secrets**: Buat keystore `.jks` via `keytool`, encode ke base64, lalu tambahkan `MYSHIFT_RELEASE_KEYSTORE_BASE64`, `MYSHIFT_RELEASE_STORE_PASSWORD`, `MYSHIFT_RELEASE_KEY_ALIAS`, dan `MYSHIFT_RELEASE_KEY_PASSWORD` di **Settings → Secrets and variables → Actions**. (Saat migrasi pertama kali dari APK debug lama ke APK release-signed, pengguna perlu uninstall APK debug lama sekali saja sebelum memasang APK release).
2. **Firebase Firestore Security Rules (`urea1b-project-database`)**: Pastikan aturan baca/tulis untuk koleksi `fcm_targets` dan `changelog_read_states` aktif di Firebase Console.
3. **Google Apps Script Hub (`./gas/FcmNotifier.gs`)**: Gunakan skrip `./gas/FcmNotifier.gs` aktif di proyek Apps Script Spreadsheet Hub dan pastikan Service Account Properties terpasang.
4. **Verifikasi Rilis APK & `version.json`**: Pastikan job `build-android-apk.yml` sukses mengunggah `myShift.apk` pada GitHub Releases `v1.0.0` dan auto-commit `/version.json` menjadi `versionCode: 22` / `versionName: "1.0.0"`.

---

© 2026 — Developed by FIKRI
