# AI_RULES.md — myShift (Schedule Shift Urea 1B)

Panduan pengembangan dan batasan arsitektur untuk proyek **myShift — Schedule Shift Urea 1B**.

## 1. Arsitektur & Deployment
- **Pure Static Web App**: Bangun hanya menggunakan HTML5, CSS murni, dan Vanilla JavaScript (ES Modules) tanpa build pipeline wajib agar siap langsung di-deploy ke GitHub Pages.
- **Zero External Runtime Dependencies**: Dilarang menambahkan framework UI (React/Vue/dll.), utility CSS runtime eksternal, atau bundler wajib pada source utama (`index.html`, `css/styles.css`, `js/*.js`).
- **Path Relatif Subpath-Safe**: Seluruh aset lokal (`css/`, `js/`, `assets/icons/`, `assets/splash/`, `manifest.webmanifest`) wajib memakai path relatif (`./...`) agar aman saat di-deploy pada subpath GitHub Pages.
- **Integrasi GAS Hub & Cache Lokal**: Data jadwal dikonsumsi dari Web App Google Apps Script (`roles`, `schedules`, `logs`, `lastSync`) lalu disimpan di `localStorage` sebagai cache cadangan. Error jaringan atau *cold start* tidak boleh mengosongkan tampilan aktif. Gunakan `localStorage` juga untuk profil aktif, preferensi tema, grup tahunan terakhir, serta status baca (`readEditsByDate`).

## 2. Aturan Domain & Data
- **Periode Terkunci Mulai Januari 2027**: Kalender, Month Picker (`JANUARI`), dan Year Picker (`2027`) tidak boleh mundur ke tahun `2026`. Januari 2027 tidak menampilkan sisa tanggal Desember 2026.
- **Format Bulan Kontekstual**: Tahun kalender real dihitung dengan `realYear = Math.max(2027, new Date().getFullYear())`. Bulan pada `realYear` memakai nama lengkap huruf kapital (`JANUARI`–`DESEMBER`), sedangkan tahun lain memakai singkatan kapital + tahun (`JAN 2028`, `DES 2027`).
- **Profil Tunggal TKO Shift & Pencocokan Data**:
  - Daftar personil wajib difilter agar hanya menampilkan TKO Shift Grup `A`–`D` dengan **NIK numerik murni** (`^\d+$`).
  - Kecualikan jabatan *normal day* (`AVP`, `JAVP`) serta tenaga bantuan/TKNO dengan NIK berawalan huruf `K`.
  - Pencocokan jadwal, posisi, dan log perubahan harus mengacu konsisten pada kombinasi `period`, `group`, dan `roleCode` (`jabatan`), termasuk `MAGANG` (label `"Magang"`).
  - Menu pilih/ganti personil hanya menampilkan **Nama** dan **NIK** saja tanpa mengunci grup atau jabatan statis.
- **Rotasi 28 Hari Lintas Tahun**:
  - Pada `Shift Tahunan`, prioritaskan data `schedules` resmi dari GAS Hub untuk periode terbit, lalu gunakan pola 28 hari kontinu (acuan **Minggu 27/12/2026**, modulo aman `(((diffDays + groupOffset) % 28) + 28) % 28`) untuk bulan berikutnya.
- **Zona Waktu & Format Tanggal**:
  - Kunci seluruh parsing periode GAS, hari aktif, dan timestamp di zona **WIB (`Asia/Jakarta`, UTC+7)** tanpa menampilkan tulisan `"WIB"` di UI.
  - Format tanggal detail/kalender: `DD/MM/YYYY`, format daftar riwayat: `01 JAN 2027`, dan format waktu edit: `Diubah DD/MM/YYYY HH:mm`.

## 3. Aturan Visual, UI & Interaksi
- **Nama & Navigasi**: Aplikasi bernama **myShift** (subtitle **Schedule Shift Urea 1B**) dengan 3 tab bawah tetap (`Shift Bulanan`, `Shift Tahunan`, `Pengaturan`) serta halaman penuh `Riwayat` yang dibuka lewat tombol kiri atas header (berubah menjadi tombol Back di halaman Riwayat).
- **Header 3 Bagian Kondisional**: Hanya tampil di `Shift Bulanan` dan `Riwayat` (tersembunyi di `Shift Tahunan` dan `Pengaturan`), terdiri dari tombol Riwayat/Back (kiri), Month Picker lebar tetap (tengah), dan tombol Sync (kanan). Highlight bulan kalender real hanya tampil di dalam modal Month Picker.
- **Light Mode Tanpa `#ffffff` & Palet Pastel**: Light Mode wajib bebas warna putih murni `#ffffff` menggunakan permukaan daylight lembut (`#eef2f6`/`#f7f9fc`) dengan pemisahan kartu yang tegas, serta palet pastel dengan kontras jelas antara `P` vs `I` dan `M` vs `II` di mode Terang maupun Gelap.
- **Nuansa Aplikasi Native**: Cegah zoom layar (`user-scalable=no` & gesture guard) tanpa menghambat scroll normal, nonaktifkan seleksi teks antarmuka (kecuali elemen input), sembunyikan visual scrollbar, serta gunakan splash screen iOS + animasi *fade-in* saat masuk aplikasi.
- **Bahasa UI Awam & Konsisten**: Hindari istilah teknis/redundan (seperti `sel`, `terbit`, `changelog`, atau gabungan bergaris miring ganda).
- **Status Baca (Dot Merah)**: Titik merah perubahan belum dibaca pada tanggal kalender dan daftar riwayat wajib langsung hilang begitu tanggal tersebut dibuka dan tersimpan ke `localStorage`.
- **Ikonografi & Dialog**: Gunakan SVG inline berwarna atau aset ikon/splash resmi di `./assets/` (dilarang memakai emoji mentah sebagai ikon UI). Dilarang menggunakan `window.alert()`, `window.confirm()`, atau `window.prompt()`.
- **Kredit Wajib**: Tampilkan kredit di bagian Tentang Aplikasi pada Pengaturan dengan format tepat: `©2026 — Developed by FIKRI`.
