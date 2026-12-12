# myShift Android APK (`com.urea1b.myshift` · `v1.0.1` · `versionCode: 23`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- **Widget Kalender Shift Bulanan Native 2 Ukuran (`4×3` & `4×4`)**: Widget home screen grid **6×7** (`MIN`–`SAB`) berbasis `RemoteViews` + `WorkManager` tanpa `WebView` maupun tag non-`@RemoteView`, tersedia terpisah dalam ukuran padat **`4×3`** (`ShiftMonthlyCompactWidgetProvider`, `180dp`, pil `minHeight="22dp"`) dan **`4×4`** (`ShiftMonthlyWidgetProvider`, `250dp`, pil `minHeight="29dp"`), lengkap dengan `previewLayout` statis `JANUARI 2027`, angka tanggal terpusat dengan *red dot* di sisi kanan (disinkronkan dari state unread lokal APK), warna `ND` (biru 2 mode), `S` Light amber hangat & Dark oranye, kelompok **Cyan** (`TRAINING`/`SERTIFIKASI`/`SPPD`/`SINERGI`), efek *fade out* di ujung kanan khusus teks kode shift panjang (`>= 6` karakter), sel bersih tanpa garis border grid, bebas footer/tombol refresh manual, tap tanggal ke `dayDetail`, serta tema **Carbon Dark** / **Soft Light**.
- **Splash Screen Carbon Dark Penuh & Ikon APK**: Menggunakan `Theme.SplashScreen` (`AppTheme.NoActionBarLaunch`) berlatar `#090A0B` dan vektor `splash_icon_dark.xml`, ikon launcher adaptif squircle (`Light Mode` `#F7F9FC` & `Dark Mode` `#090A0B`, `scale 0.54` aman zona One UI), serta ikon status bar notifikasi `ic_stat_myshift.xml` monokrom bersih tanpa bingkai squircle luar (selaras `/assets/icons/icon-dark.svg`) tanpa mengubah aset PWA.
- **Remote Web + Fallback Offline**: `capacitor.config.json` diarahkan ke `https://crocolatozz.github.io/myshift/` (`errorPath: "app.html"`) dengan aset statis cadangan tetap disalin ke `www/`.
- **Bridge Native (`MyShiftNativePlugin.java` & `MainActivity.java`)**:
  - Menangkap routing notifikasi dan deep-link widget dari `Intent.getData()` URI maupun `Intent.getExtras()` saat cold-start & `onNewIntent`.
  - Menyediakan `syncWidgetState` (termasuk `readKeys` & `unreadDates` titik merah belum dibaca), `setNativeThemeMode`, `refreshWidget` (cooldown 450 ms, tanpa self-broadcast `ACTION_APPWIDGET_UPDATE`), serta `clearScheduleNotifications` untuk menghapus selektif notifikasi perubahan jadwal saat seluruh perubahan telah dibaca tanpa menyentuh pengingat shift lokal H-1.
  - Menyediakan diagnostik & pintasan langsung ke **Info Aplikasi (Baterai)** (`ACTION_APPLICATION_DETAILS_SETTINGS`) dan setelan notifikasi sistem.
  - Menyediakan `getAppVersionInfo` (tampil di `Tentang Aplikasi` format `v1.0.1 · build 23`), pemeriksaan update beranimasi prioritas `versionCode` numerik via GitHub Releases (`/repos/crocolatozz/myshift/releases/latest`) + `./version.json`, serta pengunduh + installer APK via `FileProvider` (`REQUEST_INSTALL_PACKAGES`).
- **Kanal Notifikasi & Pengingat**: Kanal `myshift_schedule_alerts` (`IMPORTANCE_HIGH`) untuk info perubahan jadwal real-time (100% FCM push) serta `myshift-shift-reminders` untuk pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`, anti-duplikat per perangkat).

## Kebijakan Siklus Rilis (Web/PWA vs APK)

- **Eksekusi Berantai 3 Workflow pada `push` ke `main`**: `.github/workflows/deploy.yml` berjalan lebih dulu untuk validasi sintaks & deploy Web/PWA ke GitHub Pages; setelah sukses, `.github/workflows/validate-android-wrapper.yml` terpicu via `workflow_run`; dan setelah validasi lulus, `.github/workflows/build-android-apk.yml` terpicu via `workflow_run` dengan *smart gate* yang hanya membuild ulang & merilis `myShift.apk` apabila `versionCode` di `android/app/build.gradle` lebih besar daripada `/version.json`.
- **Validasi Wrapper Otomatis**: `.github/workflows/validate-android-wrapper.yml` menjalankan `node ./scripts/validate-wrapper.mjs` (cek tag `@RemoteView`, validitas XML, duplikasi resource, kesesuaian versi, dan kompilasi `compileDebugJavaWithJavac`) pada `workflow_run` dari `deploy.yml`, PR, atau perubahan `android-wrapper/**`.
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

## Arsitektur Widget Kalender Shift Bulanan Android (`v1.0.1` / `versionCode: 23`)

1. **2 Varian Ukuran Terpisah di Widget Picker (`4×3` & `4×4`)**:
   - **Kalender Shift Bulanan (`4×3`)**: `ShiftMonthlyCompactWidgetProvider` + `widget_shift_monthly_4x3.xml` (`minHeight="180dp"`, judul `14.5sp`, hari `10.5sp`, tanggal `11sp`, pil `11sp` dengan `minHeight="22dp"` & `layout_marginBottom="1.5dp"`).
   - **Kalender Shift Bulanan (`4×4`)**: `ShiftMonthlyWidgetProvider` + `widget_shift_monthly.xml` (`minHeight="250dp"`, judul `15.5sp`, hari `12sp`, tanggal `12sp`, pil `12sp` dengan `minHeight="29dp"` & `layout_marginBottom="2dp"`).
   - Keduanya bebas tag `<View>` (`@RemoteView`-only), tanpa `#ffffff`, dan dilengkapi `previewLayout` statis `JANUARI 2027`.
2. **Grid Bersih Tanpa Border Sel, Tanggal Terpusat + Red Dot Kanan & Fade Out Teks Panjang**: Seluruh sel 6×7 tampil bersih tanpa garis pembatas kotak (highlight hari ini `widget_cell_today_dark` / `widget_cell_today_light` tetap dipertahankan) dengan angka tanggal terpusat dan *red dot* di kanan via `<RelativeLayout>` yang membaca `unread_dates` lokal dari `WidgetStorage` (fallback aman kosong jika rusak/belum ada); pil kode shift memakai `android:fontFamily="monospace"`, tebal, `letterSpacing="-0.02"`, warna `ND` (biru 2 mode), `S` Light amber hangat & Dark oranye, dan kelompok **Cyan** (`TRAINING`, `SERTIFIKASI`, `SPPD`, `SINERGI`). Khusus kode panjang (`>= 6` karakter seperti `TRAINING` atau custom teks) memakai `formatPillTextWithRightFade()` (`SpannableString` + `ForegroundColorSpan`) dan `requiresFadingEdge="horizontal"` agar hanya teksnya yang memudar di kanan sementara kotak pil tetap solid, sedangkan kode pendek (`II*`, `I*`, `P/M`, `S/P`) tetap tampil utuh.
3. **Auto-Sync Debounced Tanpa Footer & Tanpa Tombol Refresh Manual**: Menghapus footer teks dan ikon refresh manual agar grid kalender lebih lega dan header `< [BULAN] >` simetris di tengah; `ShiftWidgetSyncWorker.enqueueDebounced` (cooldown 60 detik) + `MyShiftNative.refreshWidget` menjaga data widget tetap mutakhir.
4. **Ketuk Tanggal Langsung ke Detail (`dayDetail`)**: Setiap sel tanggal pada grid widget mengirim `PendingIntent` unik (`myshift://widget/open?openDate=YYYY-MM-DD` + extras) agar tap tanggal langsung membuka rincian shift tanggal terkait di aplikasi.
5. **Tema Carbon Dark & Soft Light + Cache 12 Periode (`YYYY-MM`)**: Membaca `themeMode` (`auto` / `dark` / `light`) dari `SharedPreferences` (`myshift_widget_store`) serta menyimpan hingga 12 periode ter-parse untuk akses offline.
