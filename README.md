# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.7.4` (Web/PWA) — Landing page utama di `index.html` (header bersih fokus ke CTA **Download APK** berikon Android, fallback rilis APK aman, carousel tampilan, switcher Gelap/Terang 2-SVG presisi) & aplikasi jadwal PWA mandiri di `app.html`, siap iOS 13+ & Android, konfigurasi Firebase aktif (`urea1b-project-database`), pengirim FCM HTTP v1 (`./gas/FcmNotifier.gs`), pengingat shift lokal **H-12/H-8 jam**, header fixed + pull-to-refresh `Shift Bulanan`, serta wrapper APK Android (`./android-wrapper/`, rilis `v0.7.2`).

## Fitur Utama

1. **Panduan Pasang Aplikasi Khusus HP & Setup Wizard 4 Langkah (`fixed inset: 0`)**
   - Membuka aplikasi lewat browser HP menampilkan landing page lengkap dengan panduan pemasangan berbahasa Indonesia penuh untuk **iPhone (Safari)** dan **Android (Chrome)**. Mode aplikasi layar penuh di iOS menampilkan splash screen adaptif Light/Dark selaras proporsi tanpa memicu *double splash* di Android/Samsung.
   - Saat pertama kali dibuka setelah terpasang, pengguna dipandu melalui 4 langkah layar penuh: sambutan, pemilihan personil TKO Shift, tema (`Otomatis`, `Gelap`, `Terang` dengan pratinjau langsung), serta preferensi notifikasi (dapat dibuka ulang dari tab `Pengaturan`).

2. **Sinkronisasi GAS Hub, Notifikasi FCM Berbasis NIK, Pengingat Shift H-12/H-8 & Cache Lokal (`sw.js`)**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027** dengan timeout 15 detik, anti-spam 5 detik, dan pencocokan personil prioritas NIK + fallback nama ternormalisasi.
   - Mendukung notifikasi perubahan jadwal berbasis NIK aktif melalui `./js/fcm-service.js` (terhubung ke proyek `urea1b-project-database` dan pengirim `./gas/FcmNotifier.gs`) serta penjadwalan pengingat shift lokal otomatis (**12 jam** sebelum shift `P`/`I`/`M`/`II` dan **8 jam** sebelum shift Sore `S`, tanpa pengingat di hari `OFF`/`ND`).
   - Menyimpan salinan terbaru di `localStorage` (`myshift_urea1b_gas_cache_v0_7_4`) dengan banner `Menampilkan cache lokal (Sync DD/MM/YYYY HH:mm)` saat jaringan bermasalah.

3. **Shift Bulanan & Parser Sel Non-Templat**
   - Kalender 7 kolom (`MIN`–`SAB`) terkunci mulai Januari 2027 dengan tinggi sel padat proporsional dan jarak rapat antara nomor tanggal dan lencana kode shift.
   - Mendukung parse otomatis kode tukar shift (`I/II`, `P/S`), lembur 4 jam (`+`, seperti `M+` / `P+` dengan jam `15:00–19:00` atau `19:00–23:00`), perubahan posisi non-templat (`*`), `CUBES` (*Cuti Besar*), teks bebas bersih tanpa keterangan tambahan (`LIBURAN`, `PATIGENI`, `SINERGI`), serta mempertahankan `rawValue` asli di detail tanggal.
   - Legenda berurutan ringkas (`P`, `S`, `M`, `OFF` Libur, `I`, `II`, indikator belum dibaca) dengan ikon tag dua nada biru-zamrud kontras tinggi di Light & Dark Mode, dan informasi grup/posisi aktif di bagian bawah kartu kalender.
   - Indikator dot merah untuk perubahan jadwal yang belum dibaca; otomatis hilang setelah tanggal dibuka dan tersimpan di `localStorage`.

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
│       ├── deploy.yml              # Deploy Web/PWA otomatis ke GitHub Pages pada push ke main
│       └── build-android-apk.yml   # Build & publish myShift.apk ke GitHub Releases hanya pada tag v* / manual
├── index.html                  # Halaman Landing Page utama (auto-redirect ke app.html saat mode standalone/APK)
├── app.html                    # Rute aplikasi PWA jadwal shift utama (wizard, kalender, pengaturan)
├── manifest.webmanifest        # Manifest PWA (start_url ./app.html, path relatif ./..., icon ?v=0.7.4)
├── sw.js                       # Service Worker, cache v0.7.4, handler push & notificationclick
├── .nojekyll                   # Penanda agar GitHub Pages melayani file statis langsung
├── gas/
│   └── FcmNotifier.gs          # Skrip Google Apps Script pengirim notifikasi FCM HTTP v1 per NIK
├── android-wrapper/            # Proyek APK Android Capacitor (com.urea1b.myshift, ikon adaptif 2 versi)
├── assets/
│   ├── icons/                  # Ikon adaptif 2 versi (Light & Dark), SVG media query, & maskable safe-zone
│   └── splash/                 # Splash screen statis iOS >= 1170x2532 (Light #ffffff & Dark #090a0b, 264px@3x)
├── css/
│   ├── styles.css              # Sistem desain CSS murni (bottom sheet + swipe-down, toast interaktif, wizard)
│   └── landing.css             # Stylesheet landing page, carousel tampilan horizontal, & toggle SVG
├── js/
│   ├── app.js                  # Controller UI PWA, deep-link tanggal, pull-to-refresh, & trigger notifikasi
│   ├── data.js                 # Mesin tanggal WIB, parser sel bersih, deteksi perubahan, & rotasi 28 hari
│   ├── fcm-service.js          # Layanan izin push, pengikatan target NIK di Firestore, & antrean ulang senyap
│   ├── firebase-config.js      # Konfigurasi Firebase Web & VAPID Key (urea1b-project-database)
│   ├── icons.js                # Pustaka ikon SVG inline berwarna, logo Apple, & ikon panduan install inline currentColor
│   ├── landing-view.js         # Renderer landing page, carousel galeri, toggle SVG tema, & unduh langsung APK
│   ├── landing.js              # Skrip entry halaman landing index.html
│   ├── local-shift-notifier.js # Penjadwal pengingat shift lokal H-12 jam (P/I/M/II) & H-8 jam (S)
│   └── state.js                # Manajemen state, cold start reset/home guard, & cache localStorage (v0_7_4)
├── AI_RULES.md                 # Aturan arsitektur & domain proyek
├── CHANGELOG.md                # Catatan perubahan versi
└── README.md                   # Dokumentasi utama repository
```

## Kebijakan Rilis & Cara Deploy

- **Web/PWA (`main` branch)**: Setiap push ke `main` hanya menjalankan `.github/workflows/deploy.yml` untuk memperbarui aplikasi web & PWA di GitHub Pages.
- **Android APK (`v*` tag / manual)**: `.github/workflows/build-android-apk.yml` hanya berjalan saat push tag versi (`v*`) atau `workflow_dispatch`, lalu langsung mengunggah `myShift.apk` ke GitHub Releases. Pembaruan Web/PWA berikutnya tidak akan mem-build atau menaikkan versi APK kecuali terdapat perubahan native Android.

1. Push repository ke GitHub (`main` branch).
2. Buka **Settings → Pages** pada repository GitHub.
3. Pada **Build and deployment → Source**, pilih **GitHub Actions** agar workflow `.github/workflows/deploy.yml` berjalan otomatis setiap `push` ke `main` (atau jalankan manual via tab **Actions → Run workflow**).
4. Untuk merilis APK baru ke GitHub Releases, buat & push tag rilis (misalnya `git tag v0.7.2 && git push origin v0.7.2`).

---

© 2026 — Developed by FIKRI
