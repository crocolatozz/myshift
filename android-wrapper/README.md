# myShift Android APK (`com.urea1b.myshift` · `v0.7.2`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- Ikon aplikasi adaptif 2 versi (**Light Mode** latar `#FFFFFF` garis slate tegas & **Dark Mode** latar `#090A0B` garis terang) yang otomatis menyesuaikan tema launcher Android.
- Pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`, melewati `OFF` / `ND` / cuti).
- Notifikasi push native (`@capacitor/push-notifications`) yang langsung mendaftarkan token FCM ke koleksi Firestore `fcm_targets`.

## Kebijakan Siklus Rilis (Web/PWA vs APK)

- **Push ke branch `main`**: Hanya memicu deploy versi Web/PWA ke GitHub Pages (`.github/workflows/deploy.yml`).
- **Build & Publish APK ke GitHub Releases**: Hanya dipicu saat tag rilis (`v*`, misalnya `v0.7.2`) di-push atau dijalankan manual lewat **Actions → Run workflow** (`.github/workflows/build-android-apk.yml`).
- **Pemisahan versi lanjutan**: Pembaruan Web/PWA-only berikutnya cukup menaikkan versi Web/PWA tanpa menaikkan `versionCode`/`versionName` Android maupun mem-build ulang `android-wrapper`, kecuali ada perubahan fitur atau konfigurasi native Android.

## Langkah Build APK Lokal

1. Masuk ke folder `android-wrapper` lalu pasang dependensi:
   ```bash
   npm install
   ```
2. Letakkan berkas `google-services.json` asli dari Firebase Console (`urea1b-project-database`, package name `com.urea1b.myshift`) ke `android-wrapper/android/app/google-services.json` (contoh struktur tersedia pada `google-services.example.json`).
3. Salin aset web terbaru, siapkan wrapper Gradle Android (jika belum di-generate), dan sinkronkan plugin Capacitor:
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
