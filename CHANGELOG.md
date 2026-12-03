# Changelog

Seluruh perubahan penting pada proyek **myShift — Schedule Shift Urea 1B** dicatat pada file ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [0.2.0] - 2026-12-03

### Added
- Integrasi endpoint Web App Google Apps Script Hub (`roles`, `schedules`, `logs`, `lastSync`) dengan pencocokan konsisten berbasis kombinasi `period`, `group`, dan `roleCode` (`jabatan`), termasuk pemetaan jabatan `MAGANG` (`"Magang"`).
- Mekanisme cache `localStorage` (`myshift_urea1b_gas_cache_v0_2_0`) dengan fallback snapshot awal Januari 2027 sehingga kegagalan jaringan atau *cold start* tidak mengosongkan data aktif, serta informasi `Sinkronisasi terakhir` pada tab `Pengaturan`.
- Splash screen statis iOS (`./assets/splash/`) untuk mode Terang (`#eef2f6`) dan Gelap (`#090a0b`) beserta overlay `#app-splash` dan animasi *fade-in* masuk aplikasi.
- Workflow GitHub Actions `.github/workflows/deploy.yml` untuk deploy otomatis ke GitHub Pages setiap `push` ke branch `main` maupun `workflow_dispatch`.
- Set ikon aplikasi gaya garis minimalis (`schedule simple`) dengan kotak shift warna-warni (`P`, `S`, `M`, `OFF`) pada `./assets/icons/` (`icon.svg`, `favicon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) dan `./manifest.webmanifest` / `./.nojekyll`.

### Changed
- Pembaruan palet Light Mode lembut bebas `#ffffff` (`#eef2f6` kanvas, `#f7f9fc` permukaan, `#e5ebf2` elemen sekunder) dengan kontras kartu, border, dan pil shift tetap tajam.
- Peningkatan nuansa aplikasi *native*: non-zoom viewport & gesture guard tanpa menghambat scroll normal, non-seleksi teks antarmuka (tetap aktif pada kolom input), serta penyembunyian visual scrollbar di seluruh browser.
- Tombol refresh bulat di pojok kanan atas (`#btn-sync`) terhubung langsung ke endpoint GAS dengan indikator status dan toast jelas.
- Navigasi disederhanakan menjadi 3 tab bawah (`Shift Bulanan`, `Shift Tahunan`, `Pengaturan`) dengan tombol Riwayat/Back icon-only di pojok kiri atas, Month Picker kontekstual (`JANUARI` di tahun real, `JAN 2028` di tahun lain, highlight bulan real khusus di modal), serta daftar **Tanggal Merah** di `Shift Tahunan`.
- Penyeragaman waktu perubahan menjadi `Diubah DD/MM/YYYY HH:mm` berbasis zona WIB (`Asia/Jakarta`) tanpa menampilkan teks `"WIB"` di UI.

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
