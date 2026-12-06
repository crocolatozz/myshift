# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.4.8` — PWA siap iOS 13+ & Android (*baseline* iPhone 13 `1170x2532` ke atas) dengan landing page scroll panjang sebagai tampilan utama browser (lengkap dengan ikon hero, pratinjau UI akurat, dan fitur swipe horizontal), aset ikon proporsional khusus iOS vs Android (`?v=0.4.8-1`), bottom sheet `dayDetail` tampil penuh & scrollable dengan gestur *swipe-down* terkendali, aturan *cold start* tegas, urutan tema seragam (`Otomatis` → `Terang` → `Gelap`), kapsul *month picker* lebih ringkas, dan fokus input pencarian bebas garis putih.

## Fitur Utama

1. **Panduan Pasang Aplikasi Khusus HP & Setup Wizard 4 Langkah (`fixed inset: 0`)**
   - Membuka aplikasi lewat browser HP menampilkan panduan pemasangan berbahasa Indonesia penuh untuk **iPhone (Safari)** (4 langkah bernomor) dan **Android (Chrome)** (3 langkah bernomor) lengkap dengan ikon SVG logo Apple / Android hijau dan ikon SVG inline di depan kata kunci berhuruf tebal. Mode aplikasi layar penuh di iOS menampilkan splash screen khusus tanpa memicu *double splash* di Android/Samsung.
   - Saat pertama kali dibuka setelah terpasang, pengguna dipandu melalui 4 langkah layar penuh dengan topbar sejajar header utama, footer tombol aksi `14px` terkunci stabil tanpa balok hitam di batas bawah viewport, ikon tombol kontras tinggi, dan input pencarian stabil tanpa *remount* DOM: sambutan, pemilihan personil TKO Shift, tema (`Otomatis`, `Gelap`, `Terang` dengan pratinjau langsung), serta preferensi notifikasi (dapat dibuka ulang dari tab `Pengaturan`).

2. **Sinkronisasi GAS Hub, Deteksi Perubahan & Cache Lokal (`sw.js`)**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027** dengan timeout 15 detik, anti-spam 5 detik, dan pencocokan personil prioritas NIK + fallback nama ternormalisasi.
   - Mendeteksi perubahan jadwal saat sinkronisasi dan pengingat jadwal H-1 secara otomatis saat aplikasi dibuka atau disegarkan di HP.
   - Menyimpan salinan terbaru di `localStorage` (`myshift_urea1b_gas_cache_v0_4_8`) dengan banner `Menampilkan cache lokal (Sync DD/MM/YYYY HH:mm)` saat jaringan bermasalah.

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
│       └── deploy.yml          # Workflow GitHub Actions auto-deploy ke GitHub Pages
├── index.html                  # Entry point utama (Landing Page di browser biasa, PWA penuh saat standalone)
├── landing.html                # Versi URL langsung halaman landing page browser
├── manifest.webmanifest        # Manifest PWA (start_url tetap ./, path relatif ./..., icon ?v=0.4.8-1)
├── sw.js                       # Service Worker & cache versioning (v0.4.8-1)
├── .nojekyll                   # Penanda agar GitHub Pages melayani file statis langsung
├── assets/
│   ├── icons/                  # Ikon kalender garis terbuka (iOS seimbang, Android safe-zone proporsional)
│   └── splash/                 # Splash screen statis iOS >= 1170x2532 (Light #eef2f6 & Dark #090a0b)
├── css/
│   ├── styles.css              # Sistem desain CSS murni (bottom sheet + swipe-down, wizard fixed inset:0, month picker ramping)
│   └── landing.css             # Stylesheet landing page & swipe fitur horizontal (scroll-snap)
├── js/
│   ├── app.js                  # Controller UI, router browser vs standalone, bottom sheet swipe-down, cold start guard
│   ├── data.js                 # Mesin tanggal WIB, parser sel bersih, deteksi perubahan, & rotasi 28 hari
│   ├── icons.js                # Pustaka ikon SVG inline berwarna, logo Apple, & ikon panduan install inline currentColor
│   ├── landing-view.js         # Renderer & interaksi landing page (dipakai bersama index.html & landing.html)
│   ├── landing.js              # Skrip entry halaman landing.html
│   └── state.js                # Manajemen state, cold start reset/home guard, & cache localStorage (v0_4_8)
├── AI_RULES.md                 # Aturan arsitektur & domain proyek
├── CHANGELOG.md                # Catatan perubahan versi
└── README.md                   # Dokumentasi utama repository
```

## Cara Deploy ke GitHub Pages

Aplikasi menggunakan path relatif (`./...`) tanpa dependensi build step di browser, sehingga aman di-deploy pada root maupun subpath GitHub Pages (`https://<username>.github.io/<repo>/`):

1. Push repository ke GitHub (`main` branch).
2. Buka **Settings → Pages** pada repository GitHub.
3. Pada **Build and deployment → Source**, pilih **GitHub Actions** agar workflow `.github/workflows/deploy.yml` berjalan otomatis setiap `push` ke `main` (atau jalankan manual via tab **Actions → Run workflow**).
4. Setelah workflow selesai, aplikasi langsung aktif di URL GitHub Pages.

---

© 2026 — Developed by FIKRI
