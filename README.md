# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.2.0` — terhubung ke endpoint Google Apps Script (GAS) Hub dengan cache `localStorage` cadangan dan *baseline snapshot* Januari 2027.

## Fitur Utama

1. **Sinkronisasi Google Apps Script Hub & Cache Offline**
   - Mengambil data JSON resmi (`roles`, `schedules`, `logs`, `lastSync`) untuk personil TKO Shift Grup `A`–`D` (NIK numerik) mulai **Januari 2027**.
   - Menyimpan salinan terbaru di `localStorage` sebagai cache cadangan saat offline atau *cold start*; kegagalan jaringan tidak mengosongkan tampilan aktif.
   - Tombol sinkronisasi di pojok kanan atas memicu pembaruan data langsung disertai notifikasi status yang jelas.

2. **Shift Bulanan**
   - Kalender 7 kolom (`MIN`–`SAB`) terkunci mulai Januari 2027 dengan pratinjau tanggal bulan bersebelahan (tanpa sisa Desember 2026).
   - Palet warna pastel (serta Light Mode lembut tanpa `#ffffff`) dengan kontras jelas antara shift reguler (`P`, `S`, `M`) dan lembur (`I`, `II`), serta `OFF`/`CUTI`/`SAKIT`/`TRAINING`.
   - Informasi grup aktif dan nama posisi lengkap bulan berjalan (termasuk `MAGANG` -> `Magang`) di bagian bawah kartu kalender berbasis pencocokan `period`, `group`, dan `roleCode`.
   - Indikator dot merah untuk perubahan jadwal yang belum dibaca; otomatis hilang setelah tanggal dibuka dan tersimpan di `localStorage`.

3. **Riwayat (Halaman Penuh)**
   - Diakses melalui tombol kiri atas pada header `Shift Bulanan` dan ditutup dengan tombol Back untuk kembali ke tampilan sebelumnya.
   - Menampilkan tanggal terdampak (`01 JAN 2027`), waktu perubahan (`Diubah DD/MM/YYYY HH:mm` berbasis zona WIB tanpa teks `"WIB"`), transisi kode shift, dan sinkronisasi status baca.

4. **Shift Tahunan**
   - Mengutamakan jadwal resmi dari GAS Hub untuk periode terbit, lalu melanjutkan rotasi pola 28 hari berkelanjutan lintas tahun untuk Grup `A`–`D` (acuan Minggu `27/12/2026`).
   - Year Picker (`>= 2027`), dropdown pilih grup, serta daftar **Tanggal Merah** per kartu bulan.

5. **Pengaturan & Pengalaman Native**
   - Ganti personil TKO Shift (NIK numerik), pilihan tema `Otomatis`, `Gelap`, dan `Terang`, simulasi tanggal pengujian, reset cache/profil, serta waktu `Sinkronisasi terakhir`.
   - Optimasi nuansa aplikasi *native*: non-zoom, teks UI non-seleksi (kecuali input), hidden scrollbar, splash screen iOS (`./assets/splash/`), serta transisi masuk *fade-in*.

## Struktur File Utama

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # Workflow GitHub Actions auto-deploy ke GitHub Pages
├── index.html                  # Entry point HTML5 semantik (splash iOS, no-zoom, manifest relatif)
├── manifest.webmanifest        # Manifest aplikasi web statis (path relatif ./...)
├── .nojekyll                   # Penanda agar GitHub Pages melayani file statis langsung
├── assets/
│   ├── icons/                  # Ikon aplikasi schedule simple warna shift (SVG & PNG)
│   └── splash/                 # Splash screen statis iOS (Light #eef2f6 & Dark #090a0b)
├── css/
│   └── styles.css              # Sistem desain CSS murni (Light bebas #ffffff, Dark, UX native)
├── js/
│   ├── app.js                  # Controller UI, sinkronisasi GAS, splash fade-in, modal, & toast
│   ├── data.js                 # Mesin tanggal WIB, normalizer GAS Hub, rotasi 28 hari, & hari libur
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

©2026 — Developed by FIKRI
