# myShift Android APK (`com.urea1b.myshift` · `v0.7.1`)

Folder ini berisi proyek pembungkus Android berbasis Capacitor untuk membungkus aplikasi web statis **myShift** (`urea1b-project-database`) menjadi berkas APK Android dengan:
- Pengingat shift lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`, melewati `OFF` / `ND` / cuti).
- Notifikasi push native (`@capacitor/push-notifications`) yang langsung mendaftarkan token FCM ke koleksi Firestore `fcm_targets`.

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

## Build Otomatis via GitHub Actions

Workflow `.github/workflows/build-android-apk.yml` mendukung kompilasi otomatis APK debug di GitHub Actions. Untuk mengaktifkan FCM native pada APK hasil CI tanpa mengunggah `google-services.json` ke repository publik, simpan isi file `google-services.json` (raw JSON atau base64) ke Repository Secret `GOOGLE_SERVICES_JSON`.
