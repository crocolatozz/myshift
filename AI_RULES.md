# AI_RULES.md — myShift (Schedule Shift Urea 1B)

Panduan pengembangan dan batasan arsitektur untuk proyek **myShift — Schedule Shift Urea 1B**.

## 1. Arsitektur & Deployment
- **Pure Static Web App**: Bangun hanya menggunakan HTML5, CSS murni, dan Vanilla JavaScript (ES Modules) tanpa build pipeline wajib agar siap langsung di-deploy ke GitHub Pages.
- **Zero External Runtime Dependencies**: Dilarang menambahkan framework UI (React/Vue/dll.), utility CSS runtime eksternal, atau bundler wajib pada source utama (`index.html`, `css/styles.css`, `js/*.js`, `sw.js`).
- **Path Relatif Subpath-Safe**: Seluruh aset lokal (`css/`, `js/`, `assets/icons/`, `assets/splash/`, `manifest.webmanifest`, `sw.js`) wajib memakai path relatif (`./...`) agar aman saat di-deploy pada subpath GitHub Pages.
- **Integrasi GAS Hub, Cache Lokal & Service Worker**: Data jadwal dikonsumsi dari Web App Google Apps Script (`roles`, `schedules`, `logs`, `holidays`, `lastSync`) dengan timeout fetch (15 detik), cooldown anti-spam (5 detik), dan fallback `localStorage`. Error jaringan atau *cold start* tidak boleh mengosongkan tampilan aktif. `./sw.js` hanya melakukan precache aset aplikasi dan membiarkan endpoint GAS selalu network-only.

## 2. Aturan Domain & Data
- **Periode Terkunci Mulai Januari 2027**: Kalender, Month Picker (`JANUARI`), dan Year Picker (`2027`) tidak boleh mundur ke tahun `2026`. Januari 2027 tidak menampilkan sisa tanggal Desember 2026.
- **Format Bulan Kontekstual**: Tahun kalender real dihitung dengan `realYear = Math.max(2027, new Date().getFullYear())`. Bulan pada `realYear` memakai nama lengkap huruf kapital (`JANUARI`–`DESEMBER`), sedangkan tahun lain memakai singkatan kapital + tahun (`JAN 2028`, `DES 2027`).
- **Profil Tunggal TKO Shift & Pencocokan Data**:
  - Daftar personil wajib difilter agar hanya menampilkan TKO Shift Grup `A`–`D` dengan **NIK numerik murni** (`^\d+$`).
  - Kecualikan jabatan *normal day* (`AVP`, `JAVP`) serta tenaga bantuan/TKNO dengan NIK berawalan huruf `K`.
  - Pencocokan jadwal, posisi, dan log perubahan memprioritaskan NIK lalu fallback ke nama ternormalisasi (`normalizePersonName`), mengacu pada kombinasi `period`, `group`, dan `roleCode` (`jabatan`), termasuk `MAGANG` (`"Magang"`).
  - Menu pilih/ganti personil hanya menampilkan **Nama** dan **NIK** saja tanpa mengunci grup atau jabatan statis.
- **Shift Tahunan Independen (Rotasi Tetap 28 Hari)**:
  - Tab `Shift Tahunan` dilarang membaca jadwal GAS Hub atau menampilkan kode `I`/`II`.
  - Gunakan rotasi deterministik 28 hari (`P`, `S`, `M`, `OFF`) berbasis `Math.floor(Date.UTC(year, monthIndex, day) / 86400000)` dengan acuan `2027-01-01` (Grup `A` = `M`, `B` = `OFF`, `C` = `S`, `D` = `P`, menggunakan modulo aman untuk semua offset).
- **Parser Sel Non-Templat & Hari Libur**:
  - Pertahankan `rawValue` pada detail tanggal & riwayat. Dukung tukar murni (`I/II`), lembur 4 jam (`+` dengan jam `15:00–19:00` untuk `P` dan `19:00–23:00` untuk `M`), posisi non-templat (`*`), serta kelompok cuti/izin (`CUTI`, `CUBES`/*Cuti Besar*, `SAKIT`, `IZIN`, `DISPEN`, `SPPD`).
  - Dilarang memakai karakter `"•"` atau pengulangan kata `"Posisi"` dalam deskripsi shift, hindari duplikasi deskripsi yang sama persis dengan kode pil (`TRAINING`, `SPPD`), serta tampilkan sel teks bebas custom (`LIBURAN`, `PATIGENI`, `SINERGI`) secara bersih tanpa keterangan tambahan.
  - Prioritaskan `holidays` dari JSON GAS Hub bila valid, dengan fallback daftar libur bawaan mulai 2027.
- **Zona Waktu & Format Tanggal**:
  - Kunci seluruh parsing periode GAS, hari aktif, dan timestamp di zona **WIB (`Asia/Jakarta`, UTC+7)** tanpa menampilkan tulisan `"WIB"` di UI.
  - Format tanggal detail/kalender: `DD/MM/YYYY`, format daftar riwayat: `01 JAN 2027`, dan format waktu edit: `Diubah DD/MM/YYYY HH:mm`.

## 3. Aturan Visual, UI & Interaksi
- **Gerbang Install HP & Wizard Setup 4 Langkah**:
  - Aplikasi membedakan mode browser biasa (menampilkan panduan instalasi khusus HP berbahasa Indonesia penuh dengan nomor urut `1`–`4`/`1`–`3`, ikon header iPhone perak/Android hijau, serta SVG inline `currentColor` di depan kata kunci berhuruf tebal) dan mode aplikasi terpasang (`standalone`).
  - Splash screen kustom (`#app-splash` + `apple-touch-startup-image`) hanya aktif di iOS PWA ter-install; browser biasa dan Android/Samsung tidak menampilkan splash ganda.
  - Onboarding menggunakan wizard layar penuh 4 langkah (`100dvh`): sambutan, pilih personil, tema dengan pratinjau langsung, dan preferensi notifikasi (dapat dibuka ulang dari `Pengaturan`), dengan ikon SVG kontras tinggi pada seluruh tombol wizard.
  - Elemen `<input>` pencarian personil (`#onboarding-search` dan `#modal-person-search`) wajib tetap stabil di DOM (hanya daftar hasil `#wizard-personnel-list` / `#modal-personnel-list` yang diperbarui saat mengetik) tanpa *remount* atau `.focus()`/`.setSelectionRange()` agar keyboard virtual Android/iOS tidak ter-reset, serta memakai `font-size: 16px` untuk mencegah *auto-zoom* iOS.
- **Nama, Navigasi Freeze & Modal Portal**: Aplikasi bernama **myShift** (subtitle **Schedule Shift Urea 1B**) dengan 3 tab bawah `fixed` (`Shift Bulanan`, `Shift Tahunan`, `Pengaturan`) yang dipasang di luar `#app` (`#bottom-nav-root`) tanpa ancestor `overflow`/`transform`/`filter`/`backdrop-filter` agar benar-benar terkunci di dasar viewport iOS & Android menyatu dengan `env(safe-area-inset-bottom)`. Seluruh modal (`#modal-root`, `z-index: 9990`) dirender sebagai portal langsung di bawah `document.body`, terpusat vertikal dalam batas safe-area tanpa `backdrop-filter`, berada di bawah toast (`z-index: 9995`) dan splash (`z-index: 9999`), serta modal pencarian personil memiliki tinggi tetap agar tidak menyusut saat mengetik. Tombol Back UI & hardware menutup modal terlebih dahulu dan dari halaman sekunder mana pun (`Shift Tahunan`, `Pengaturan`, `Riwayat Perubahan`) selalu kembali *single-level* langsung ke `Shift Bulanan`.
- **Baseline iOS 13+ (iPhone 13+)**: Gunakan `viewport-fit=cover`, `env(safe-area-inset-top)` + jarak aman notch pada header tanpa `backdrop-filter`, `env(safe-area-inset-bottom)` pada bottom navigation, padding bawah dan `scroll-padding-bottom` memadai pada `.main-content` dan `Shift Tahunan`, `touch-action: manipulation` untuk anti-zoom tanpa memblokir klik cepat, non-seleksi teks antarmuka, dan hidden visual scrollbar.
- **Light Mode Tanpa `#ffffff`, Kalender Padat, Outline & Ikon Legenda**: Light Mode dan ikon antarmuka bebas putih silau `#ffffff`, sel kalender bulanan rapat proporsional dengan skala font terbaca di HP, kotak tanggal `Shift Tahunan` memiliki *outline* `1px solid` dan skala font memadai, kontras lencana tajam di Dark Mode, legenda `OFF` berlabel `Libur`, dan ikon legenda memakai tag biru-zamrud kontras tinggi di Light & Dark Mode. Ikon aplikasi menggunakan garis kalender terbuka lega dengan 4 pil warna shift berbeda dan variasi nada monokrom slate yang jelas di Light & Dark Mode tanpa bingkai tebal, serta membiarkan masking OS iOS/Android bekerja alami.
- **Bahasa Operator, Toast & Aksi Aman**: Gunakan bahasa operator ringkas, hapus simbol titik (`•`) di seluruh teks/subjudul/banner (`Menampilkan cache lokal (Sync DD/MM/YYYY HH:mm)`), dan gunakan satu slot toast terpusat di bawah header. Tidak ada fitur simulasi tanggal uji maupun reset data di halaman Pengaturan.
- **Ikonografi & Dialog**: Gunakan SVG inline berwarna atau aset ikon/splash resmi di `./assets/` (dilarang memakai emoji mentah sebagai ikon UI). Dilarang menggunakan `window.alert()`, `window.confirm()`, atau `window.prompt()`.
- **Kredit Wajib**: Tampilkan kredit di footer/tentang aplikasi dengan format tepat: `© 2026 — Developed by FIKRI`.
