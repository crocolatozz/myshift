# myShift Android APK (`com.urea1b.myshift` · `v0.8.0` · `versionCode: 13`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- **Widget Kalender Shift Bulanan Native (`ShiftMonthlyWidgetProvider`)**: Widget home screen *full-size* dengan grid **6×7** (`MIN`–`SAB`) berbasis `RemoteViews` + `WorkManager` tanpa `WebView`, tinggi vertikal terkunci (`resizeMode="horizontal"`), header simetris `<` / `>` / `refresh` XML `<vector>` + tap judul bulan ke bulan berjalan, pil kompak (`minWidth="27dp"`, `6dp` radius), cache offline per periode `YYYY-MM`, sinkronisasi `readKeys` otomatis dari aplikasi, serta tema **Carbon Dark** / **Soft Light** (`#EEF2F6`/`#F7F9FC`).
- **Splash Screen Carbon Dark Penuh & Ikon Squircle APK**: Menggunakan `Theme.SplashScreen` (`AppTheme.NoActionBarLaunch`) berlatar `#090A0B` dan vektor `splash_icon_dark.xml`, serta ikon launcher adaptif + squircle PNG khusus APK Android (**Light Mode** `#F7F9FC` & **Dark Mode** `#090A0B`, `scale 0.54` aman zona One UI) tanpa mengubah aset PWA.
- **Remote Web + Fallback Offline**: `capacitor.config.json` diarahkan ke `https://crocolatozz.github.io/myshift/` (`errorPath: "app.html"`) dengan aset statis cadangan tetap disalin ke `www/`.
- **Bridge Native (`MyShiftNativePlugin.java`)**:
  - Menangkap `Intent` extra notifikasi saat cold-start & `onNewIntent` agar ketukan notifikasi langsung membuka cache secara instan tanpa memblokir UI sambil menyinkronkan GAS Hub di latar belakang.
  - Menyediakan `syncWidgetState` (termasuk `readKeys` titik merah belum dibaca) dan `setNativeThemeMode` untuk menyinkronkan profil aktif, tema, titik perubahan belum dibaca, dan snapshot jadwal ke widget native Android.
  - Menyediakan diagnostik & pintasan langsung ke **Info Aplikasi (Baterai)** (`ACTION_APPLICATION_DETAILS_SETTINGS`) dan setelan notifikasi sistem.
  - Menyediakan pemeriksa versi & pengunduh + installer APK via `FileProvider` (`REQUEST_INSTALL_PACKAGES`) membaca `./version.json`.
- **Kanal Notifikasi & Pengingat**: Kanal `myshift_schedule_alerts` (`IMPORTANCE_HIGH`) untuk info perubahan jadwal real-time serta `myshift-shift-reminders` untuk pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`).

## Kebijakan Siklus Rilis (Web/PWA vs APK)

- **Push ke branch `main`**: Hanya memicu deploy versi Web/PWA dan `version.json` ke GitHub Pages (`.github/workflows/deploy.yml`).
- **Build & Publish APK ke GitHub Releases**: Hanya dipicu saat tag rilis (`v*`, misalnya `v0.8.0`) di-push atau dijalankan manual lewat **Actions → Run workflow** (`.github/workflows/build-android-apk.yml`).
- **Keamanan `version.json`**: Pastikan pembaruan `versionCode: 13` & `versionName: "0.8.0"` di `/version.json` baru di-commit **setelah** artifact `myShift.apk` `v0.8.0` selesai dibuild & terunggah ke GitHub Releases, agar aplikasi `v0.7.4`+ tidak menampilkan prompt update sebelum berkasnya tersedia.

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
4. Kompilasi APK:
   - Debug APK: `npm run apk:debug` (`android/app/build/outputs/apk/debug/app-debug.apk`).
   - Release APK (memerlukan env `MYSHIFT_RELEASE_STORE_FILE`, `MYSHIFT_RELEASE_STORE_PASSWORD`, `MYSHIFT_RELEASE_KEY_ALIAS`, `MYSHIFT_RELEASE_KEY_PASSWORD`):
     ```bash
     cd android && ./gradlew assembleRelease
     ```

## Build & Publish Otomatis via GitHub Actions & Release Keystore Signing

Workflow `.github/workflows/build-android-apk.yml` hanya berjalan saat push tag `v*` atau `workflow_dispatch`, mengekstrak `GOOGLE_SERVICES_JSON` dan keystore rilis (jika tersedia), mengompilasi APK (`assembleRelease` atau fallback `assembleDebug` bila secret keystore belum diatur), menghapus keystore sementara pada langkah `always()`, lalu mengunggah `myShift.apk` ke GitHub Releases (`--clobber`).

Untuk mengaktifkan **Release Keystore Signing** agar pembaruan APK mendatang bisa ditimpa langsung via updater in-app tanpa penolakan tanda tangan:
1. Buat keystore satu kali di komputer lokal:
   ```bash
   keytool -genkey -v -keystore myshift-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias myshift
   ```
2. Konversi `myshift-release.jks` ke base64 (satu baris):
   ```bash
   base64 -w 0 myshift-release.jks
   ```
3. Simpan ke **Repository Secrets** GitHub (`Settings → Secrets and variables → Actions`):
   - `GOOGLE_SERVICES_JSON`: Isi file `google-services.json` (raw JSON atau base64).
   - `MYSHIFT_RELEASE_KEYSTORE_BASE64`: Output base64 dari file `.jks`.
   - `MYSHIFT_RELEASE_STORE_PASSWORD`: Kata sandi keystore.
   - `MYSHIFT_RELEASE_KEY_ALIAS`: Alias kunci (misalnya `myshift`).
   - `MYSHIFT_RELEASE_KEY_PASSWORD`: Kata sandi kunci.

> **Catatan Migrasi Debug → Release:** Pengguna yang sebelumnya memasang APK `v0.7.4` bertanda tangan debug perlu melakukan **uninstall satu kali** pada APK debug lama sebelum memasang APK release `v0.8.0` pertama kali; setelah itu semua update berikutnya dapat dipasang langsung menimpa aplikasi lama.

## Arsitektur Widget Kalender Shift Bulanan Android (`v0.8.0` / `versionCode: 13`)

1. **1 Ukuran Full-Size (`AppWidgetProvider` + `RemoteViews`)**: Merender tata letak full-size proporsional pada layar utama Android tanpa `WebView` maupun polling agresif.
2. **Grid Kalender 6×7 Ringan & Hemat Baterai**: Tepat 6 baris × 7 kolom (`MIN`–`SAB`); pembaruan latar belakang dijadwalkan via `WorkManager` berkala tiap 6 jam dengan constraint `NetworkType.CONNECTED`, serta diperbarui instan saat ada aksi ketukan pengguna atau sinkronisasi aplikasi.
3. **Seragam dengan Tampilan Bulanan Aplikasi**: Menampilkan nama bulan aktif, grup/posisi ringkas, status sync terakhir, nomor tanggal, lencana kode shift (`P`, `S`, `M`, `OFF`, `I`, `II`, dll.), penanda hari ini, dan titik merah perubahan belum dibaca.
4. **Tema Carbon Dark & Soft Light**: Membaca `themeMode` (`auto` / `dark` / `light`) dari `SharedPreferences` (`myshift_widget_store`) yang disinkronkan dari aplikasi utama (`MyShiftNative.syncWidgetState` / `setNativeThemeMode`), serta merespons perubahan mode malam sistem pada `MainActivity.onConfigurationChanged`.
5. **Kontrol Interaktif Lengkap di Header Widget (XML `<vector>`)**:
   - Tombol panah kiri/kanan (`<` / `>`) untuk berpindah bulan (terkunci mulai `Januari 2027` hingga `Desember 2030`).
   - Tap pada **judul bulan** untuk melompat kembali ke **bulan berjalan WIB**.
   - Tombol **refresh** untuk memicu `ShiftWidgetSyncWorker.enqueueImmediate()` mengambil data terbaru dari GAS Hub.
   - Tap grid / footer untuk langsung membuka aplikasi `myShift`.
6. **Cache Lokal per Periode `YYYY-MM`**: Menyimpan hingga **12 periode** ter-parse (`YYYY-MM`) di `SharedPreferences` dengan prioritas mempertahankan bulan berjalan & bulan-bulan sebelumnya agar navigasi cepat dan tetap tersedia offline.
