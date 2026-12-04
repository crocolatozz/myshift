# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.4.0` — PWA siap iOS 13+ (*baseline* iPhone 13 `1170x2532` ke atas) dengan gerbang install PWA, wizard setup awal 4 langkah layar penuh, notifikasi perubahan jadwal & pengingat H-1, integrasi Google Apps Script (GAS) Hub, *history stack* navigasi, parser sel non-templat bebas duplikasi, serta Service Worker offline (`./sw.js`).

## Fitur Utama

1. **Gerbang Install PWA & Setup Wizard 4 Langkah (`100dvh`)**
   - Membuka aplikasi lewat browser biasa menampilkan halaman panduan instalasi PWA (iOS Safari *Add to Home Screen* & `beforeinstallprompt` di browser kompatibel). Mode PWA ter-install di iOS menampilkan splash screen khusus tanpa memicu *double splash* di Android/Samsung.
   - Saat pertama kali dibuka dalam mode ter-install, pengguna dipandu melalui 4 langkah layar penuh: sambutan, pemilihan personil TKO Shift dengan pencarian langsung, tema (`Otomatis`, `Gelap`, `Terang` dengan pratinjau langsung), serta preferensi notifikasi (dapat dibuka ulang dari tab `Pengaturan`).

2. **Sinkronisasi GAS Hub, Deteksi Perubahan & Cache Offline (`sw.js`)**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027** dengan timeout 15 detik, cooldown anti-spam 5 detik, dan pencocokan personil prioritas NIK + fallback nama ternormalisasi.
   - Mendeteksi perubahan jadwal saat sinkronisasi dan pengingat jadwal H-1 (menampilkan toast dan notifikasi sistem bila diaktifkan/diizinkan, tanpa push server eksternal).
   - Menyimpan salinan terbaru di `localStorage` (`myshift_urea1b_gas_cache_v0_4_0`) serta mendukung offline app-shell lewat Service Worker `./sw.js`; kegagalan jaringan tetap menampilkan data aktif disertai indikator mode cache lokal.

3. **Shift Bulanan & Parser Sel Non-Templat**
   - Kalender 7 kolom (`MIN`–`SAB`) terkunci mulai Januari 2027 dengan tinggi sel lega dan lencana kode shift tertata di bagian bawah sel.
   - Mendukung parse otomatis kode tukar shift (`I/II`, `P/S`), lembur 4 jam (`+`, seperti `M+` / `P+` dengan jam `15:00–19:00` atau `19:00–23:00`), perubahan posisi non-templat (`*`), `CUBES` (*Cuti Besar*), teks bebas bersih tanpa keterangan tambahan (`LIBURAN`, `PATIGENI`, `SINERGI`), serta mempertahankan `rawValue` asli di detail tanggal.
   - Legenda ringkas (`OFF` berlabel `Libur`) dengan ikon palet krem, dan informasi grup/posisi aktif di bagian bawah kartu kalender.
   - Indikator dot merah untuk perubahan jadwal yang belum dibaca; otomatis hilang setelah tanggal dibuka dan tersimpan di `localStorage`.

4. **Riwayat (Halaman Penuh) & History Stack**
   - Diakses melalui tombol kiri atas pada header `Shift Bulanan` dan mendukung tombol Back/swipe kembali iOS/browser melalui `history.pushState` / `popstate`.
   - Menampilkan tanggal terdampak (`01 JAN 2027`), waktu perubahan (`Diubah DD/MM/YYYY HH:mm` berbasis zona WIB tanpa teks `"WIB"`), transisi kode shift bersih tanpa simbol `"•"` atau pengulangan `"Posisi"`, dan sinkronisasi status baca.

5. **Shift Tahunan (Rotasi Tetap 28 Hari)**
   - Independen dari jadwal GAS Hub dan tidak pernah menampilkan kode lembur `I`/`II`; menghitung pola tetap 28 hari kontinu (`P`, `S`, `M`, `OFF`) untuk Grup `A`–`D` berbasis `Date.UTC` (acuan `2027-01-01`).
   - Year Picker (`>= 2027`), dropdown pilih grup, serta daftar **Tanggal Merah** per kartu bulan (prioritas `holidays` dari GAS Hub dengan fallback bawaan).

6. **Pengaturan & Pengalaman Native iOS 13+**
   - Ganti personil TKO Shift dalam modal pencarian berdimensi tetap (tidak menyusut saat mengetik), pilihan tema `Otomatis`, `Gelap`, dan `Terang` (Light Mode bebas `#ffffff`), tombol **Buka Ulang Setup Awal**, kontrol notifikasi, serta status sinkronisasi & sumber data.
   - Optimasi *native*: `env(safe-area-inset-top/bottom)` yang aman di bawah notch tanpa blur bertumpuk, bottom bar `fixed`, non-zoom CSS `touch-action: manipulation`, non-seleksi teks antarmuka, hidden scrollbar, ikon kalender cool slate multi-pil, dan splash screen iOS `1170x2532` ke atas.

## Struktur File Utama

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # Workflow GitHub Actions auto-deploy ke GitHub Pages
├── index.html                  # Entry point HTML5 semantik (splash iOS-only, safe-area, manifest relatif)
├── manifest.webmanifest        # Manifest PWA (path relatif ./..., termasuk icon maskable)
├── sw.js                       # Service Worker offline & cache versioning (v0.4.0)
├── .nojekyll                   # Penanda agar GitHub Pages melayani file statis langsung
├── assets/
│   ├── icons/                  # Ikon aplikasi cool slate multi-pil (SVG, PNG, maskable, apple-touch)
│   └── splash/                 # Splash screen statis iOS >= 1170x2532 (Light #eef2f6 & Dark #090a0b)
├── css/
│   └── styles.css              # Sistem desain CSS murni (install gate, wizard 4 langkah, Light bebas #ffffff, Dark kontras tinggi)
├── js/
│   ├── app.js                  # Controller UI, PWA gate, wizard setup, notifikasi, history stack, sinkronisasi GAS, & SW register
│   ├── data.js                 # Mesin tanggal WIB, parser sel bersih tanpa bullet, deteksi perubahan, & rotasi 28 hari
│   ├── icons.js                # Pustaka ikon SVG inline berwarna (termasuk palet krem, tanpa emoji)
│   └── state.js                # Manajemen state, preferensi notifikasi/setup, & cache localStorage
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
