# myShift — Schedule Shift Urea 1B

Aplikasi web statis ringan (pure HTML5, CSS, dan Vanilla JavaScript ES Modules) untuk memantau jadwal shift bulanan, riwayat perubahan jadwal, serta rotasi shift tahunan personil TKO Shift Urea 1B mulai periode **Januari 2027**.

> **Status Rilis:** `v0.1.1 (Data Contoh)` — menggunakan data lokal terstruktur sebagai fondasi sebelum integrasi ke Google Apps Script (GAS) Web App API pada tahap berikutnya.

## Fitur Utama

1. **Shift Bulanan**
   - Kalender 7 kolom (`MIN`–`SAB`) terkunci mulai Januari 2027 dengan pratinjau tanggal bulan bersebelahan (tanpa sisa Desember 2026).
   - Palet warna pastel dengan kontras jelas antara shift reguler (`P`, `S`, `M`) dan lembur (`I`, `II`), serta `OFF`/`CUTI`/`SAKIT`/`TRAINING`.
   - Informasi grup aktif (dengan ikon grup seragam) dan nama posisi lengkap bulan berjalan (dengan ikon jabatan) di bagian bawah kartu kalender.
   - Indikator dot merah untuk perubahan jadwal yang belum dibaca; otomatis hilang setelah tanggal dibuka dan tersimpan di `localStorage`.
   - Header 3 bagian: tombol Riwayat/Back di kiri atas, Month Picker lebar tetap kontekstual di tengah, dan tombol Sync di kanan atas.

2. **Riwayat (Halaman Penuh)**
   - Diakses melalui tombol kiri atas pada header `Shift Bulanan` dan ditutup dengan tombol Back untuk kembali ke tampilan sebelumnya.
   - Menampilkan tanggal terdampak (`01 JAN 2027`), waktu perubahan (`Diubah DD/MM/YYYY HH:mm` berbasis zona WIB), transisi kode shift, dan sinkronisasi status baca.

3. **Shift Tahunan**
   - Kalkulasi rotasi pola 28 hari berkelanjutan lintas tahun untuk Grup `A`, `B`, `C`, dan `D` (acuan Minggu `27/12/2026`, aman untuk tahun kabisat).
   - Year Picker (`>= 2027`), dropdown pilih grup, serta daftar **Tanggal Merah** per kartu bulan.

4. **Pengaturan**
   - Ganti personil TKO Shift (NIK numerik, menampilkan Nama & NIK).
   - Pilihan tema `Otomatis`, `Gelap`, dan `Terang`.
   - Simulasi tanggal "Hari Ini" untuk pengujian penanda kalender 2027, tombol reset data, serta informasi versi aplikasi.

## Struktur File Utama

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # Workflow GitHub Actions auto-deploy ke GitHub Pages
├── index.html                  # Entry point HTML5 semantik (favicon & manifest relatif)
├── manifest.webmanifest        # Manifest aplikasi web statis (path relatif ./...)
├── .nojekyll                   # Penanda agar GitHub Pages melayani file statis langsung
├── assets/
│   └── icons/                  # Ikon aplikasi berwarna shift (icon.svg, favicon-32, 192, 512, apple-touch-icon)
├── css/
│   └── styles.css              # Sistem desain monochrome-surface & pastel shift CSS murni
├── js/
│   ├── app.js                  # Controller UI, rendering tab, modal, & toast
│   ├── data.js                 # Mesin tanggal WIB, rotasi 28 hari, hari libur, & data contoh
│   ├── icons.js                # Pustaka ikon SVG inline berwarna (tanpa emoji)
│   └── state.js                # Manajemen state & persistensi localStorage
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
