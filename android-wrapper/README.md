# myShift Android APK (`com.urea1b.myshift` · `v0.7.5` · `versionCode: 12`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- **Widget Kalender Shift Bulanan Native (`ShiftMonthlyWidgetProvider`)**: Widget home screen *full-size* dengan grid **6×7** (`MIN`–`SAB`) berbasis `RemoteViews` + `WorkManager` tanpa `WebView`, kontrol header `<` / `>` / `refresh` XML `<vector>` + tap judul bulan ke bulan berjalan WIB, cache offline per periode `YYYY-MM`, serta tema **Carbon Dark** / **Soft Light** mengikuti `themeMode` aplikasi.
- **Splash Screen Carbon Dark Penuh**: Menggunakan `Theme.SplashScreen` (`AppTheme.NoActionBarLaunch`) berlatar `#090A0B` dan vektor `splash_icon_dark.xml` sehingga bebas squircle/bingkai putih ganda di perangkat Samsung/Android 12+ sambil tetap mempertahankan ikon launcher adaptif 2 versi (**Light Mode** `#FFFFFF` & **Dark Mode** `#090A0B`).
- **Remote Web + Fallback Offline**: `capacitor.config.json` diarahkan ke `https://crocolatozz.github.io/myshift/` (`errorPath: "app.html"`) dengan aset statis cadangan tetap disalin ke `www/`.
- **Bridge Native (`MyShiftNativePlugin.java`)**:
  - Menangkap `Intent` extra notifikasi saat cold-start & `onNewIntent` agar ketukan notifikasi langsung mengarahkan ke tanggal atau tab Riwayat yang sesuai.
  - Menyediakan `syncWidgetState` dan `setNativeThemeMode` untuk menyinkronkan profil aktif, tema, titik perubahan belum dibaca, dan snapshot jadwal ke widget native Android.
  - Menyediakan diagnostik & pintasan setelan notifikasi sistem / pembatasan baterai (penting untuk Samsung One UI & vendor Android lain).
  - Menyediakan pemeriksa versi & pengunduh + installer APK via `FileProvider` (`REQUEST_INSTALL_PACKAGES`) membaca `./version.json`.
- **Kanal Notifikasi & Pengingat**: Kanal `myshift_schedule_alerts` (`IMPORTANCE_HIGH`) untuk info perubahan jadwal real-time serta `myshift-shift-reminders` untuk pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`).

## Kebijakan Siklus Rilis (Web/PWA vs APK)

- **Push ke branch `main`**: Hanya memicu deploy versi Web/PWA dan `version.json` ke GitHub Pages (`.github/workflows/deploy.yml`).
- **Build & Publish APK ke GitHub Releases**: Hanya dipicu saat tag rilis (`v*`, misalnya `v0.7.5`) di-push atau dijalankan manual lewat **Actions → Run workflow** (`.github/workflows/build-android-apk.yml`).
- **Keamanan `version.json`**: Pastikan pembaruan `versionCode: 12` & `versionName: "0.7.5"` di `/version.json` baru di-commit **setelah** artifact `myShift.apk` `v0.7.5` selesai dibuild & terunggah ke GitHub Releases, agar aplikasi `v0.7.4` tidak menampilkan prompt update sebelum berkasnya tersedia.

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

> **Catatan Migrasi Debug → Release:** Pengguna yang sebelumnya memasang APK `v0.7.4` bertanda tangan debug perlu melakukan **uninstall satu kali** pada APK debug lama sebelum memasang APK release `v0.7.5` pertama kali; setelah itu semua update `v0.7.5 → v0.7.6+` dapat dipasang langsung menimpa aplikasi lama.

## Arsitektur Widget Kalender Shift Bulanan Android (`v0.7.5` / `versionCode: 12`)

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
