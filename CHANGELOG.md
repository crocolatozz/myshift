# Changelog

Seluruh perubahan penting pada proyek **myShift — Schedule Shift Urea 1B** dicatat pada file ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [Unreleased]

### Added
- Workflow GitHub Actions `.github/workflows/deploy.yml` untuk deploy otomatis ke GitHub Pages setiap `push` ke branch `main` maupun trigger manual (`workflow_dispatch`), menggunakan staging direktori bersih tanpa file pengembangan.
- Set ikon aplikasi berbasis desain kalender + jam (`schedule.png`) yang disesuaikan ke palet warna **myShift** (`#0f172a`, `#3b82f6`, `#2563eb`, `#f8fafc`, `#e2e8f0`, `#fbbf24`, `#f59e0b`, `#181b20`) dengan kotak-kotak tanggal warna-warni sesuai warna shift (`P` `#34d399`, `S` `#fb923c`, `M` `#a78bfa`, `OFF` `#fb7185`) dalam format `icon.svg`, `favicon-32.png`, `icon-192.png`, `icon-512.png`, dan `apple-touch-icon.png` di `./assets/icons/`.
- File `./manifest.webmanifest` dan `./.nojekyll` dengan referensi path relatif (`./...`) untuk kesiapan deployment di subpath GitHub Pages.

### Changed
- Navigasi disederhanakan menjadi 3 tab bawah (`Shift Bulanan`, `Shift Tahunan`, `Pengaturan`) dengan tombol Riwayat/Back icon-only di pojok kiri atas dan tombol Sync icon-only di pojok kanan atas.
- Format Month Picker bersifat kontekstual: nama bulan lengkap kapital (`JANUARI`–`DESEMBER`) pada tahun kalender real, serta singkatan + tahun (`JAN 2028`, `DES 2027`) di luar tahun real, dengan highlight bulan real khusus di dalam modal Month Picker.
- Footer kartu kalender `Shift Bulanan` menampilkan satu ikon grup seragam untuk Grup `A`–`D` serta ikon jabatan di sebelah nama posisi lengkap; jarak vertikal isi kotak kalender dirapatkan dan border hari ini diperhalus (`1px`).
- Tab `Shift Tahunan` menampilkan Year Picker di kiri atas, dropdown grup di kanan atas, serta daftar **Tanggal Merah** di bagian bawah tiap kartu bulan.
- Penyeragaman teks UI ke bahasa sehari-hari yang ringkas, prefiks `"Diubah "` pada timestamp perubahan jadwal, penghapusan tulisan `"WIB"` dari tampilan UI (tetap memakai zona `Asia/Jakarta` secara internal), dan penghapusan subjudul tanggal berhari pada modal detail tanggal.

## [0.1.1] - 2026-12-03

### Changed
- Pembaruan identitas aplikasi menjadi **myShift** dengan subtitle **Schedule Shift Urea 1B**.
- Penguncian lebar 7 kolom kalender (`minmax(0, 1fr)` dan `min-width: 0`) disertai efek fade-out halus pada tepi kanan kode shift panjang (`TRAINING`, `SAKIT`).
- Penghapusan opsi mode Monokrom sehingga seluruh jadwal memakai palet Pastel dengan pemisahan kontras warna antara `P` vs `I` dan `M` vs `II`.
- Menu pilih & ganti personil kini hanya menampilkan Nama dan NIK tanpa mengunci grup/jabatan statis.

### Added
- Mekanisme status baca (`readEditsByDate`) di `localStorage` untuk menghilangkan dot merah setelah tanggal dibuka.
- Logika rotasi 28 hari berkelanjutan lintas tahun pada tab `Shift Tahunan` (acuan Minggu `27/12/2026`) beserta penanda hari libur nasional.
- File dokumentasi repository awal: `AI_RULES.md`, `CHANGELOG.md`, dan `README.md`.

## [0.1.0] - 2026-12-02

### Added
- Rilis awal aplikasi web statis pure HTML, CSS, dan Vanilla JavaScript (Data Contoh) mulai periode Januari 2027.
- Alur Onboarding wajib untuk memilih 1 personil TKO Shift (NIK numerik, mengecualikan AVP/JAVP dan NIK berawalan `K`).
- Dataset awal Januari–Maret 2027, tombol sinkronisasi, tema `Otomatis`/`Gelap`/`Terang`, modal detail tanggal, dan toast notifikasi berbasis SVG inline.
