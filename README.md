# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.3.0` — PWA siap iOS 13+ (*baseline* iPhone 13 `1170x2532` ke atas) dengan integrasi Google Apps Script (GAS) Hub, *history stack* navigasi, parser sel non-templat, serta Service Worker offline (`./sw.js`).

## Fitur Utama

1. **Sinkronisasi Google Apps Script Hub & Cache Offline (`sw.js`)**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027** dengan batas timeout 15 detik, anti-spam cooldown 5 detik, dan pencocokan personil prioritas NIK + fallback nama ternormalisasi.
   - Menyimpan salinan terbaru di `localStorage` (`myshift_urea1b_gas_cache_v0_3_0`) serta mendukung offline app-shell lewat Service Worker `./sw.js`; kegagalan jaringan tetap menampilkan data aktif disertai indikator mode cache lokal.

2. **Shift Bulanan & Parser Sel Non-Templat**
   - Kalender 7 kolom (`MIN`–`SAB`) terkunci mulai Januari 2027 dengan tinggi sel lega dan lencana kode shift tertata di bagian bawah sel.
   - Mendukung parse otomatis kode tukar shift (`I/II`, `P/S`), lembur 4 jam (`+`, seperti `M+` / `P+` dengan jam `15:00–19:00` atau `19:00–23:00`), perubahan posisi non-templat (`*`), `CUBES` (*Cuti Besar*), serta mempertahankan `rawValue` asli di detail tanggal.
   - Informasi grup aktif dan posisi bulan berjalan di bagian bawah kartu kalender berbasis pencocokan `period`, `group`, dan `roleCode`.
   - Indikator dot merah untuk perubahan jadwal yang belum dibaca; otomatis hilang setelah tanggal dibuka dan tersimpan di `localStorage`.

3. **Riwayat (Halaman Penuh) & History Stack**
   - Diakses melalui tombol kiri atas pada header `Shift Bulanan` dan mendukung tombol Back/swipe kembali iOS/browser melalui `history.pushState` / `popstate`.
   - Menampilkan tanggal terdampak (`01 JAN 2027`), waktu perubahan (`Diubah DD/MM/YYYY HH:mm` berbasis zona WIB tanpa teks `"WIB"`), transisi kode shift dengan deskripsi posisi/lembur, dan sinkronisasi status baca.

4. **Shift Tahunan (Rotasi Tetap 28 Hari)**
   - Independen dari jadwal GAS Hub dan tidak pernah menampilkan kode lembur `I`/`II`; menghitung pola tetap 28 hari kontinu (`P`, `S`, `M`, `OFF`) untuk Grup `A`–`D` berbasis `Date.UTC` (acuan `2027-01-01`).
   - Year Picker (`>= 2027`), dropdown pilih grup, serta daftar **Tanggal Merah** per kartu bulan (prioritas `holidays` dari GAS Hub dengan fallback bawaan).

5. **Pengaturan & Pengalaman Native iOS 13+**
   - Ganti personil TKO Shift (NIK numerik), pilihan tema `Otomatis`, `Gelap`, dan `Terang` (Light Mode bebas `#ffffff`), serta status sinkronisasi & sumber data.
   - Optimasi *native*: `env(safe-area-inset-top/bottom)`, bottom bar `fixed`, non-zoom, non-seleksi teks antarmuka, hidden scrollbar, ikon monokrom-pil adaptif, dan splash screen iOS `1170x2532` ke atas.

## Struktur File Utama

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # Workflow GitHub Actions auto-deploy ke GitHub Pages
├── index.html                  # Entry point HTML5 semantik (splash iOS, safe-area, manifest relatif)
├── manifest.webmanifest        # Manifest PWA (path relatif ./...)
├── sw.js                       # Service Worker offline & cache versioning (v0.3.0)
├── .nojekyll                   # Penanda agar GitHub Pages melayani file statis langsung
├── assets/
│   ├── icons/                  # Ikon aplikasi monokrom + aksen pil zamrud (SVG & PNG)
│   └── splash/                 # Splash screen statis iOS >= 1170x2532 (Light #eef2f6 & Dark #090a0b)
├── css/
│   └── styles.css              # Sistem desain CSS murni (Light bebas #ffffff, Dark kontras tinggi, iOS safe area)
├── js/
│   ├── app.js                  # Controller UI, history stack, sinkronisasi GAS, single-slot toast, & SW register
│   ├── data.js                 # Mesin tanggal WIB, parser sel non-templat, normalizer GAS Hub, & rotasi 28 hari
│   ├── icons.js                # Pustaka ikon SVG inline berwarna (tanpa emoji)
│   └── state.js                # Manajemen state & persistensi cache localStorage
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
