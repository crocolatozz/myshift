# myShift Android APK (`com.urea1b.myshift` · `v0.6.0`)

Folder ini berisi fondasi proyek Android berbasis Capacitor untuk membungkus aplikasi web **myShift** (`urea1b-project-database`) menjadi berkas APK native Android lengkap dengan pengingat jadwal lokal (`H-12 jam` untuk `P`, `I`, `M`, `II` dan `H-8 jam` untuk Shift Sore `S`, tanpa pengingat di hari libur `OFF` / `ND`).

## Langkah Build APK

1. Masuk ke folder `android-wrapper` lalu pasang dependensi:
   ```bash
   npm install
   ```
2. Salin aset web terbaru ke `android-wrapper/www` dan inisialisasi/sinkronkan proyek Android:
   ```bash
   npm run sync:web
   npx cap add android   # jalankan sekali jika Gradle wrapper proyek belum dibuat penuh
   npm run cap:sync
   ```
3. Unduh `google-services.json` asli dari Firebase Console (`urea1b-project-database`, package name `com.urea1b.myshift`) dan letakkan ke `android-wrapper/android/app/google-services.json` (lihat contoh struktur di `google-services.example.json`).
4. Pastikan file konfigurasi Gradle/manifest di `android-wrapper/android/app/` sudah terpasang lalu kompilasi APK debug atau release:
   ```bash
   npm run apk:debug
   ```
   atau buka di Android Studio lewat `npm run cap:open`.
