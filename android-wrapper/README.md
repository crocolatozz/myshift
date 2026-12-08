# myShift Android APK (`com.urea1b.myshift` · `v0.7.4` · `versionCode: 11`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- **Splash Screen Carbon Dark Penuh**: Menggunakan `Theme.SplashScreen` (`AppTheme.NoActionBarLaunch`) berlatar `#090A0B` dan vektor `splash_icon_dark.xml` sehingga bebas squircle/bingkai putih ganda di perangkat Samsung/Android 12+ sambil tetap mempertahankan ikon launcher adaptif 2 versi (**Light Mode** `#FFFFFF` & **Dark Mode** `#090A0B`).
- **Remote Web + Fallback Offline**: `capacitor.config.json` diarahkan ke `https://crocolatozz.github.io/myshift/` (`errorPath: "app.html"`) dengan aset statis cadangan tetap disalin ke `www/`.
- **Bridge Native (`MyShiftNativePlugin.java`)**:
  - Menangkap `Intent` extra notifikasi saat cold-start & `onNewIntent` agar ketukan notifikasi langsung mengarahkan ke tanggal atau tab Riwayat yang sesuai.
  - Menyediakan diagnostik & pintasan setelan notifikasi sistem / pembatasan baterai (penting untuk Samsung One UI & vendor Android lain).
  - Menyediakan pemeriksa versi & pengunduh + installer APK via `FileProvider` (`REQUEST_INSTALL_PACKAGES`) membaca `./version.json`.
- **Kanal Notifikasi & Pengingat**: Kanal `myshift_schedule_alerts` (`IMPORTANCE_HIGH`) untuk info perubahan jadwal real-time serta `myshift-shift-reminders` untuk pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`).

## Kebijakan Siklus Rilis (Web/PWA vs APK)

- **Push ke branch `main`**: Hanya memicu deploy versi Web/PWA dan `version.json` ke GitHub Pages (`.github/workflows/deploy.yml`).
- **Build & Publish APK ke GitHub Releases**: Hanya dipicu saat tag rilis (`v*`, misalnya `v0.7.4`) di-push atau dijalankan manual lewat **Actions → Run workflow** (`.github/workflows/build-android-apk.yml`).
- **Pemisahan versi lanjutan**: Pembaruan Web/PWA-only berikutnya cukup menaikkan versi Web/PWA tanpa menaikkan `versionCode`/`versionName` Android maupun mem-build ulang `android-wrapper`, kecuali ada perubahan fitur atau konfigurasi native Android.

## Langkah Build APK Lokal

1. Masuk ke folder `android-wrapper` lalu pasang dependensi:
   ```bash
   npm install
   ```
2. Letakkan berkas `google-services.json` asli dari Firebase Console (`urea1b-project-database`, package name `com.urea1b.myshift`) ke `android-wrapper/android/app/google-services.json` (contoh struktur tersedia pada `google-services.example.json`).
3. Salin aset web terbaru, siapkan wrapper Gradle Android (jika belum di-generate), validasi bebas duplikasi resource XML, dan sinkronkan plugin Capacitor:
   ```bash
   npm run cap:sync
   ```
4. Kompilasi APK debug:
   ```bash
   npm run apk:debug
   ```
   Berkas APK hasil build berada di `android-wrapper/android/app/build/outputs/apk/debug/app-debug.apk`.

## Build & Publish Otomatis via GitHub Actions

Workflow `.github/workflows/build-android-apk.yml` hanya berjalan saat push tag `v*` atau `workflow_dispatch`, mengompilasi APK debug dengan `GOOGLE_SERVICES_JSON`, lalu otomatis mengunggah `myShift.apk` ke GitHub Releases (`--clobber` aman saat dijalankan ulang) serta menyimpan artifact build. Untuk mengaktifkan FCM native pada APK hasil CI tanpa mengunggah `google-services.json` ke repository publik, simpan isi file `google-services.json` (raw JSON atau base64) ke Repository Secret `GOOGLE_SERVICES_JSON`.

## Spesifikasi Arsitektur Widget Kalender Shift Bulanan Android (Tahap Berikutnya: `v0.7.5` / `versionCode: 12`)

> Catatan: Rancangan ini disiapkan untuk tahap berikutnya dan **belum** diimplementasikan pada rilis APK `v0.7.4`.

1. **1 Ukuran Full-Size (`AppWidgetProvider`)**: Menggunakan tata letak full-size berbasis `RemoteViews` yang proporsional pada layar utama Android tanpa memecah menjadi banyak varian ukuran terpisah.
2. **Grid Kalender 6×7 Ringan & Hemat Baterai**: Merender tepat 6 baris × 7 kolom (`MIN`–`SAB`), tanpa `Service` aktif terus-menerus atau animasi berulang; pembaruan hanya dipicu secara efisien saat sinkronisasi aplikasi, ganti bulan manual, atau pergantian hari (`AlarmManager`/broadcast ringan).
3. **Seragam dengan Tampilan Bulanan Aplikasi**: Menampilkan nama bulan aktif, tombol navigasi, label grup/posisi ringkas, nomor tanggal, lencana kode shift (`P`, `S`, `M`, `OFF`, `I`, `II`), penanda hari ini, dan titik status perubahan belum dibaca.
4. **Mengikuti Tema Dark / Light Mode Pilihan Pengguna**: Membaca `themeMode` (`auto` / `dark` / `light`) dari penyimpanan state yang disinkronkan antara WebView/aplikasi dan native storage agar warna latar kanvas, kartu, border, dan pil shift selalu seragam dengan tema aktif di `myShift`.
5. **Kontrol Interaktif Lengkap di Header Widget**:
   - Tombol `<` dan `>` untuk berpindah ke bulan sebelumnya atau berikutnya (tetap terkunci mulai `Januari 2027`).
   - Tap pada **judul bulan** untuk langsung melompat kembali ke **bulan berjalan** (*current month*).
   - Tombol **refresh** untuk memicu pembaruan data jadwal terbaru dari GAS Hub.
6. **Cache Lokal per Periode `YYYY-MM`**: Menyimpan data jadwal tiap bulan berdasarkan kunci `YYYY-MM` di `SharedPreferences` Android sehingga navigasi antara bulan berjalan dan bulan-bulan sebelumnya tetap cepat, responsif, dan aman meski perangkat sedang offline.
