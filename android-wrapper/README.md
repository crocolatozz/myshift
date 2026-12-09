# myShift Android APK (`com.urea1b.myshift` · `v0.8.2` · `versionCode: 15`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- **Widget Kalender Shift Bulanan Native (`ShiftMonthlyWidgetProvider`)**: Widget home screen *full-size* dengan grid **6×7** (`MIN`–`SAB`) berbasis `RemoteViews` + `WorkManager` tanpa `WebView` maupun tag non-`@RemoteView`, dimensi `4×4` (`250dp × 250dp`) dilengkapi `previewLayout` statis Januari 2027 Grup C, pil shift seragam (`match_parent`) dengan `WidgetShiftParser` yang selaras penuh dengan `parseShiftCell()` aplikasi (`+`, `*`, `4J`, `P/S`, `M/II`), lebar judul bulan terkunci agar `<` / `>` konsisten, tanggal pudar bulan berikutnya, tap tanggal langsung ke `dayDetail`, serta tema **Carbon Dark** / **Soft Light**.
- **Splash Screen Carbon Dark Penuh & Ikon APK**: Menggunakan `Theme.SplashScreen` (`AppTheme.NoActionBarLaunch`) berlatar `#090A0B` dan vektor `splash_icon_dark.xml`, ikon launcher adaptif squircle (`Light Mode` `#F7F9FC` & `Dark Mode` `#090A0B`, `scale 0.54` aman zona One UI), serta ikon status bar notifikasi `ic_stat_myshift.xml` monokrom bersih tanpa bingkai squircle luar (selaras `/assets/icons/icon-dark.svg`) tanpa mengubah aset PWA.
- **Remote Web + Fallback Offline**: `capacitor.config.json` diarahkan ke `https://crocolatozz.github.io/myshift/` (`errorPath: "app.html"`) dengan aset statis cadangan tetap disalin ke `www/`.
- **Bridge Native (`MyShiftNativePlugin.java` & `MainActivity.java`)**:
  - Menangkap routing notifikasi dan deep-link widget dari `Intent.getData()` URI maupun `Intent.getExtras()` saat cold-start & `onNewIntent`.
  - Menyediakan `syncWidgetState` (termasuk `readKeys` titik merah belum dibaca) dan `setNativeThemeMode` untuk menyinkronkan profil aktif, tema, titik perubahan belum dibaca, dan snapshot jadwal ke widget native Android.
  - Menyediakan diagnostik & pintasan langsung ke **Info Aplikasi (Baterai)** (`ACTION_APPLICATION_DETAILS_SETTINGS`) dan setelan notifikasi sistem.
  - Menyediakan `getAppVersionInfo` (tampil di `Tentang Aplikasi` format `v0.8.2  ·  build 15`), pemeriksaan update beranimasi via `./version.json`, serta pengunduh + installer APK via `FileProvider` (`REQUEST_INSTALL_PACKAGES`).
- **Kanal Notifikasi & Pengingat**: Kanal `myshift_schedule_alerts` (`IMPORTANCE_HIGH`) untuk info perubahan jadwal real-time serta `myshift-shift-reminders` untuk pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`).

## Kebijakan Siklus Rilis (Web/PWA vs APK)

- **Push ke branch `main`**: Memicu deploy versi Web/PWA ke GitHub Pages (`.github/workflows/deploy.yml`). Untuk APK (`.github/workflows/build-android-apk.yml`), terdapat *smart gate* yang hanya membangun ulang & merilis `myShift.apk` apabila `versionCode` di `android/app/build.gradle` lebih besar daripada `/version.json`.
- **Validasi Wrapper Otomatis**: `.github/workflows/validate-android-wrapper.yml` menjalankan `node ./scripts/validate-wrapper.mjs` (cek tag `@RemoteView`, validitas XML, duplikasi resource, kesesuaian versi, dan kompilasi `compileDebugJavaWithJavac`) pada PR dan perubahan `android-wrapper/**`.
- **Auto-Bump `version.json`**: Setelah `myShift.apk` selesai diunggah ke GitHub Releases dari `main`, workflow otomatis memperbarui `/version.json` dan melakukan commit `[skip ci]` agar pengguna tidak pernah mendapat prompt update prematur sebelum berkas APK tersedia.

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

Workflow `.github/workflows/build-android-apk.yml` berjalan otomatis pada `push` ke `main` (hanya jika `build.gradle` `versionCode` > `/version.json`), push tag `v*`, atau `workflow_dispatch`. Workflow menjalankan `validate-wrapper.mjs`, mengekstrak `GOOGLE_SERVICES_JSON` dan keystore rilis (jika tersedia), mengompilasi APK (`assembleRelease` atau fallback `assembleDebug`), menghapus keystore sementara pada `if: always()`, mengunggah `myShift.apk` ke GitHub Releases (`--clobber`), lalu memperbarui `/version.json` secara otomatis (`[skip ci]`).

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

## Arsitektur Widget Kalender Shift Bulanan Android (`v0.8.2` / `versionCode: 15`)

1. **1 Ukuran Full-Size (`AppWidgetProvider` + `RemoteViews`)**: Merender tata letak full-size `4×4` (`250dp × 250dp`) bebas `<View>` (`@RemoteView`-only), dilengkapi `previewLayout` statis Januari 2027 Grup C tanpa `WebView`.
2. **Grid Kalender 6×7 Ringan & Hemat Baterai**: Tepat 6 baris × 7 kolom (`MIN`–`SAB`); `WorkManager` (`ShiftWidgetSyncWorker`) mendukung payload `schedules` berbentuk array GAS Hub (`myShift Hub v0.3.1`) maupun objek tiap 6 jam dengan constraint `NetworkType.CONNECTED`.
3. **Ketuk Tanggal Langsung ke Detail (`dayDetail`)**: Setiap sel tanggal pada grid widget mengirim `PendingIntent` unik (`myshift://widget/open?openDate=YYYY-MM-DD` + extras) agar tap tanggal langsung membuka rincian shift tanggal terkait di aplikasi.
4. **Tema Carbon Dark & Soft Light**: Membaca `themeMode` (`auto` / `dark` / `light`) dari `SharedPreferences` (`myshift_widget_store`) yang disinkronkan dari aplikasi utama (`MyShiftNative.syncWidgetState` / `setNativeThemeMode`), serta merespons perubahan mode malam sistem pada `MainActivity.onConfigurationChanged`.
5. **Kontrol Interaktif Lengkap di Header Widget (XML `<vector>`)**:
   - Tombol panah kiri/kanan (`<` / `>`) untuk berpindah bulan (terkunci mulai `Januari 2027` hingga `Desember 2030`).
   - Tap pada **judul bulan** untuk melompat kembali ke **bulan berjalan WIB**.
   - Tombol **refresh** untuk memicu `ShiftWidgetSyncWorker.enqueueImmediate()` mengambil data terbaru dari GAS Hub.
   - Tap tanggal untuk membuka detail shift tanggal tersebut, atau tap footer untuk membuka aplikasi `myShift`.
6. **Cache Lokal per Periode `YYYY-MM`**: Menyimpan hingga **12 periode** ter-parse (`YYYY-MM`) di `SharedPreferences` dengan prioritas mempertahankan bulan berjalan & bulan-bulan sebelumnya agar navigasi cepat dan tetap tersedia offline.
