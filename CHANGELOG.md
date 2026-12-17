# Changelog

Seluruh perubahan penting pada proyek **myShift — Schedule Shift Urea 1B** dicatat pada file ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [1.2.2] (Web/PWA & Android APK `versionCode: 29`) - 2026-12-17

### Changed & Fixed
- **Perbaikan Bottom Safe Area Real-Time untuk Navigasi 3 Tombol Android (`MainActivity.java`, `MyShiftNativePlugin.java`, `css/styles.css`, `css/landing.css`, `js/app.js`, `js/landing.js`)**:
  - Mereset dasar offset safe area bawah (`--bottom-nav-safe-pad: 0px;`, `--native-nav-inset-bottom: 0px;`) dan mengisolasi seluruh penyesuaian 3-button klasik hanya di bawah selector `html[data-android-nav-mode='3button']`, sehingga **iOS** (Safari & PWA) serta **Android navigasi swipe/gesture** tetap 100% pas di `14px` tanpa pergeseran atau padding tambahan.
  - Menambahkan `ContentObserver` pada `Settings.Secure "navigation_mode"`, `OnGlobalLayoutListener` pada `decorView`, `onWindowFocusChanged`, follow-up relayout berjeda, pembacaan langsung `decorRootInsets` tanpa over-clamp inset terpakai, serta komputasi sinkron `computeSystemInsetsSync()` pada `getSystemNavigationInsets` dan payload dual-key (`navMode`/`navigationMode` + `bottomInsetPx`/`bottomPx`) sehingga pergantian mode navigasi (`Gesture` ↔ `3-button`) dan buka/tutup keyboard (`IME` → `0px`) langsung merespons secara real-time.
  - Menerapkan safe area terpisah antara `.bottom-nav` (tetap sticky/fixed di `#bottom-nav-root`) dengan padding scroll konten (`.main-content`, `body.is-history-page .main-content`, `.wizard-footer` Langkah 1–4, `.modal-panel`, `.modal-panel.is-fixed-picker`, `.lp-footer`, dan `.lp-modal-panel` mobile) tanpa double padding.
- **Sinkronisasi Versi `v1.2.2` (`versionCode: 29`)**:
  - Menaikkan versi serentak ke `1.2.2` / `v1.2.2` / `versionCode: 29` di APK Android (`build.gradle`, `MyShiftNativePlugin.java`) dan `v1.2.2` di aset Web/PWA (`js/data.js`, `js/state.js`, `js/app.js`, `js/fcm-service.js`, `js/local-shift-notifier.js`, `js/landing.js`, `js/landing-view.js`, `sw.js`, `manifest.webmanifest`, `app.html`, `index.html`, `css/styles.css`, `css/landing.css`) dengan rantai migrasi `localStorage` `v1_2_1`, tanpa mengubah `/version.json`, `/gas/FcmNotifier.gs`, maupun workflow `.github/workflows/*.yml`.

## [1.2.1] (Web/PWA & Android APK `versionCode: 27`) - 2026-12-16

### Changed & Fixed
- **Prioritas Tanggal Merah Hub Utama → Fallback Kalkulator Native WIB (`js/data.js`, `js/state.js`, `WidgetShiftParser.java`, `WidgetStorage.java`, `MyShiftNativePlugin.java`)**:
  - Memprioritaskan data tanggal merah resmi dari Hub per tahun dan menggabungkannya dengan `mergeHolidaysByYear()` / `mergeHolidaySetsByYear()` agar pembaruan satu tahun dari Hub tidak menimpa atau menghapus tahun lain yang sudah tersimpan.
  - Menyediakan fallback kalkulator native lintas tahun (Masehi, Hijriah MABIMS Jakarta, Saka Nyepi, Imlek `UTC+8`, Waisak, dan Paskah Computus) yang terkalibrasi ke 17 hari libur SKB 2027 (tanpa `Cuti Bersama`) serta terkunci zona waktu `Asia/Jakarta` (`YYYY-MM-DD`).
  - Menyalurkan hanya tanggal merah asli Hub dari `syncNativeWidgetSnapshot` (`js/app.js`) ke `WidgetStorage.mergeHolidaysByYear` agar data fallback kalkulator tidak mencemari penyimpanan Hub native.
- **Standarisasi Penamaan, Tanda `*`, & Catatan Kaki Tentative Bersyarat (`js/data.js`, `js/app.js`, `css/styles.css`)**:
  - Menyeragamkan panjang nama event `<= 31` karakter (termasuk `*`), menambahkan `*` **hanya** pada hari libur non-Masehi fallback `2028+` (tidak pernah pada Hub, 2027, maupun 5 libur tetap Masehi), serta menampilkan `* Tentative: perkiraan kalkulator, menunggu keputusan resmi SKB` di Shift Tahunan & Detail Tanggal hanya jika ada item `*`.
- **Perbaikan Sleep Overlay iOS PWA (`js/app.js`, `css/styles.css`)**:
  - Merender SVG identitas `#app-sleep-splash` secara sinkron dengan latar seragam tema (`#eef2f6` light / `#090a0b` dark, nol `#ffffff`) sebelum snapshot App Switcher iOS, serta menambahkan pengaman multi-event wake recovery dan penjagaan fokus `<select>`/`<input>` agar layar tidak nyangkut atau berkedip putih saat bangun.
- **Revisi Setup Wizard — Langkah 1 (`js/app.js`, `js/icons.js`, `css/styles.css`)**:
  - Menghapus ikon gear kiri di heading Langkah 1, menyamakan ukuran font ke skala `21px` (`clamp(17px, 5vw, 21px)`) satu baris rata kiri dengan ikon tangan melambai berskala `em`, memperlebar jarak subjudul ke daftar fitur, dan mengurangi ruang kosong berlebih di atas tombol `"Mulai Pengaturan ->"`.
- **Sinkronisasi Versi `v1.2.1` (`versionCode: 27`)**:
  - Menaikkan versi serentak ke `1.2.1` / `v1.2.1` / `versionCode: 27` di PWA (`js/data.js`, `js/state.js`, `js/app.js`, `js/fcm-service.js`, `js/local-shift-notifier.js`, `sw.js`, `manifest.webmanifest`, `app.html`, `index.html`, `css/styles.css`), Android wrapper (`package.json`, `build.gradle`, `MyShiftNativePlugin.java`), dan `build-android-apk.yml` (tanpa mengubah `/version.json`, `/gas/FcmNotifier.gs`, maupun `.github/workflows/deploy.yml`).

## [1.0.1] (Web/PWA & Android APK `versionCode: 23`) - 2026-12-11

### Changed & Fixed
- **Rilis Patch `v1.0.1` (`versionCode: 23`) & Migrasi Penyimpanan Aman**:
  - Menaikkan identitas versi terpadu ke `1.0.1` / `v1.0.1` pada `APP_VERSION` (`./js/data.js`), cache Service Worker (`myshift-urea1b-v1.0.1`), query aset `?v=1.0.1`, `manifest.webmanifest`, `android-wrapper/package.json` (`1.0.1`), `build.gradle` (`versionCode 23`, `versionName "1.0.1"`), dan `MyShiftNativePlugin.java` (mempertahankan `/version.json` di `versionCode: 21` untuk gerbang CI/CD).
  - Menambahkan rantai fallback migrasi `v1_0_0` pada seluruh kunci `localStorage` `v1_0_1` (`state`, `gas_cache`, `notif_dedup`, `device_id`, `migrated_device_id`, `fcm_sync`, `native_fcm_token`, `read_sync_queue`, `local_reminders`, `h1_dedup`, dan theme loader `app.html`).
- **Eksekusi Berantai 3 Workflow GitHub Actions (`deploy` → `validate` → `build-apk`)**:
  - Menambahkan verifikasi sintaks JS (`node --check`) & kelengkapan berkas di `.github/workflows/deploy.yml`, lalu mengikat `.github/workflows/validate-android-wrapper.yml` via `workflow_run` setelah `Deploy myShift to GitHub Pages` sukses dan `.github/workflows/build-android-apk.yml` via `workflow_run` setelah `Validate Android Wrapper (myShift)` sukses dengan `concurrency` dan penjagaan `head_sha` / `head_branch == 'main'` / `[skip ci]` anti-tabrakan.
- **Pergantian Palet Warna Kuning → Cyan (`TRAINING`, `SERTIFIKASI`, `SPPD`, `SINERGI`)**:
  - Mengganti kategori `YELLOW` menjadi `CYAN` beserta drawable `widget_pill_cyan_light.xml` (`#CFFAFE` / `#155E75` / `#A5F3FC`) & `widget_pill_cyan_dark.xml` (`#083344` / `#A5F3FC` / `#22D3EE`), CSS `--shift-cyan-*` & `.shift-cat-CYAN`, `ShiftMonthlyWidgetProvider.java`, `prepare-android.mjs`, dan fixture parity; menghapus drawable `widget_pill_yellow_*`.
- **Perbaikan Parser Bintang (`*`) vs Event Cyan**:
  - Memastikan tanda bintang `*` (`P/S*`, `S/P*`, `P*`) hanya muncul pada pergantian posisi jabatan (misal `P / S KORLAP` → `P/S*`) dan **tidak pernah** muncul pada kombinasi event Cyan (`S/P TRAINING` → `TRAINING`, `P/S PELATIHAN` → `TRAINING`, `M/II SERTIFIKASI` → `SERTIFIKASI`, `P TRAINING` → `TRAINING`) di `./js/data.js`, `WidgetShiftParser.java`, dan `./gas/FcmNotifier.gs`.
- **Sinkronisasi *Red Dot* Widget Langsung dari State Unread Lokal APK**:
  - Menyimpan daftar `unreadDates` & flag `has_apk_unread_state` di `WidgetStorage.java` dari `syncNativeWidgetSnapshot` (`./js/app.js` → `MyShiftNativePlugin.java`) serta memperbaruinya saat `applyGasHubPayload`, menghapus self-broadcast `ACTION_APPWIDGET_UPDATE` di `ShiftMonthlyWidgetProvider.java` (mencegah loop update), menambahkan penjagaan `ids != null && ids.length > 0` + `try-catch`, dan fallback aman jika JSON rusak.
- **Penyederhanaan Bottom Sheet Update APK (`apkUpdate`)**:
  - Menghapus pengulangan nama aplikasi & versi di dalam kartu meta, membersihkan *boilerplate* markdown/rilis (`Rilis APK Android myShift...`, `versionName:`, `versionCode:`, heading) via `parseReleaseNotesLines()`, membatasi maksimal 4 poin ringkas, serta menyediakan fallback copy `.apk-notes-fallback` saat catatan rilis kosong.

## [1.0.0] (Web/PWA & Android APK `versionCode: 22`) - 2026-12-11

### Changed
- **Rilis Mayor Resmi `v1.0.0` (`versionCode: 22`) & Migrasi Penyimpanan Aman**:
  - Menaikkan versi terpadu ke `1.0.0` / `v1.0.0` pada `APP_VERSION` (`./js/data.js`), cache Service Worker (`myshift-urea1b-v1.0.0`), query aset `?v=1.0.0`, `manifest.webmanifest`, `android-wrapper/package.json` (`1.0.0`), `build.gradle` (`versionCode 22`, `versionName "1.0.0"`), dan `MyShiftNativePlugin.java`.
  - Menambahkan rantai fallback migrasi `v0_8_8` pada seluruh kunci `localStorage` `v1_0_0` (`state`, `gas_cache`, `notif_dedup`, `device_id`, `migrated_device_id`, `fcm_sync`, `native_fcm_token`, `read_sync_queue`, `local_reminders`, `h1_dedup`, dan theme loader `app.html`).
- **Pemulihan Total Warna Shift Sore (`S`) Light Mode**:
  - Mengembalikan warna Shift Sore (`S`) khusus **Light Mode** ke palet amber hangat (`#FEF3C7` latar, `#92400E` teks, `#FDE68A` border) di `./css/styles.css`, `widget_pill_s_light.xml`, dan `ShiftMonthlyWidgetProvider.java`, sambil tetap mempertahankan warna **Dark Mode** (`#58290F` / `#FFEDD5` / `#FB923C`) agar kontras dan berbeda dari `ND` maupun kelompok `YELLOW`.
- **Sinkronisasi Titik Merah Riwayat (`changelog_read_states/{nik}`) Lebih Ketat Saat Refresh Jadwal**:
  - Mengikat sinkronisasi status baca (`syncReadStateWithScheduleRefresh`: flush antrean tertunda + `fetchChangelogReadStateFromFirestore` dengan union-merge terhadap antrean lokal) ke setiap alur `syncWithGas()`, langsung menandai dibaca dan me-refresh widget saat membuka tanggal bertitik merah atau menekan `"Tandai Semua Dibaca"`, menambah cooldown resume `10 detik` pada `initFcmService()`, dan menjaga perpindahan tab maupun navigasi bulan/tahun 100% lokal tanpa request jaringan.
- **Pembersihan Otomatis Notifikasi Perubahan Jadwal di Tray Saat 0 Perubahan Belum Dibaca**:
  - Menambahkan `clearScheduleNotifications` di `MyShiftNativePlugin.java` (`NotificationManager.getActiveNotifications()`, Android M+) dan `clearScheduleChangeNotifications` di `./sw.js` + `clearWebScheduleNotifications` di `./js/fcm-service.js` yang secara selektif hanya menghapus notifikasi perubahan jadwal saat seluruh perubahan telah terbaca—tanpa menyentuh pengingat shift lokal H-1 (`myshift-shift-reminders` / `isH1Reminder`) atau menggunakan `cancelAll()`.
- **Penyempurnaan Copy & Tata Letak Pengaturan / Detail**:
  - Menyederhanakan label `ND` di detail hari (`./js/data.js`) menjadi **`Normal Day`**.
  - Memusatkan teks **`Jadwal aktif dimulai Januari 2027.`** tepat di atas kredit footer via `.about-active-note` dan menyembunyikannya otomatis saat tahun kalender WIB mencapai `2027` ke atas.
  - Mempersingkat deskripsi **`Pengingat Shift H-1`** di Setup Wizard Langkah 4 dan tab Pengaturan menjadi **`Pengingat H-1 sebelum jadwal shift dimulai.`** tanpa mengubah logika penjadwalan.

## [0.8.8] (Web/PWA & Android APK `versionCode: 21`) - 2026-12-11

### Changed
- **Penyesuaian Layout & Visual Widget Kalender (`4×3`, `4×4`, & Preview)**:
  - Menaikkan `android:minHeight` ke-42 pil kode shift menjadi **`"22dp"`** pada varian **`4×3`** (`widget_shift_monthly_4x3.xml` & `widget_shift_monthly_4x3_preview.xml`) dan **`"29dp"`** pada varian **`4×4`** (`widget_shift_monthly.xml` & `widget_shift_monthly_preview.xml`), tetap memakai `match_parent` + `wrap_content` tanpa `layout_weight="1"`.
  - Memindahkan indikator *red dot* (`w_dot_*`) ke sisi kanan angka tanggal melalui `<RelativeLayout>` agar angka tanggal (`w_num_*`) tetap terpusat sempurna dengan jarak spasi lega (`4dp` di `4×4`, `3.5dp` di `4×3`).
- **Aturan Kode Shift, Jam Kerja, & Warna Terpadu (APK, Widget, & PWA)**:
  - **Kode `ND` (Normal Day)**: Jam kerja `07:00 – 16:00` (mutasi temporer), mengecualikan `ND`/`NORMAL DAY` dari penambahan daftar personil inti (`isExcludedNormalDayRole` & `normalizeHubData`), mengecualikan `ND` dari pengingat lokal H-1, serta menambahkan palet 2 gaya biru terpisah untuk Light Mode & Dark Mode (`--shift-nd-*` & `widget_pill_nd_light/dark`).
  - **Shift Sore (`S`)**: Menggeser warna Light Mode ke palet oranye (`--shift-s-*` & `widget_pill_s_light` `#FDBA74` / `#FB923C` / `#7C2D12`) agar konsisten dengan Dark Mode dan terpisah dari kelompok kuning.
  - **Kelompok Kuning (`TRAINING`, `SERTIFIKASI`, `SPPD`, `SINERGI`)**: Memberi warna kuning khusus Light & Dark Mode (`--shift-yellow-*` & `widget_pill_yellow_light/dark`) dengan jam/status setara `OFF` (`Tidak bertugas`), dikecualikan dari pengingat H-1, dan tidak dihitung sebagai hari kerja shift.
  - **Normalisasi `PELATIHAN` → `TRAINING`**: Menyeragamkan seluruh input `PELATIHAN` menjadi `TRAINING` di parser JS, `WidgetShiftParser.java`, `FcmNotifier.gs`, dan pengingat lokal tanpa menghapus pola tukar atau catatan tambahan (`P/S PELATIHAN` → `P/S*`).
- **Sinkronisasi Hari Libur Nasional (`Hub v0.3.2` / Master v2)**:
  - Menghapus `2027-12-26` (Cuti Bersama Natal) dari `NATIONAL_HOLIDAYS_BY_YEAR[2027]` menjadi 17 hari libur nasional resmi serta memfilter defensif entri `Cuti Bersama` pada `normalizeHolidaysList`, sembari mempertahankan penentuan hari libur bawaan 2028+ di frontend.
- **Bump Versi Terpadu `v0.8.8` (`versionCode: 21`)**: Menaikkan `APP_VERSION` (`v0.8.8`), cache Service Worker (`myshift-urea1b-v0.8.8`), `manifest.webmanifest`, query aset `?v=0.8.8`, kunci `localStorage` (`v0_8_8` dengan fallback migrasi `v0_8_7`), `versionCode 21` / `versionName "0.8.8"` di wrapper Android, *parity tests*, dan dokumentasi.

## [0.8.7] (Web/PWA & Android APK `versionCode: 20`) - 2026-12-10

### Changed
- **Penyesuaian Tinggi Minimal Pil Kode Shift Widget (`widget_shift_monthly*.xml`)**:
  - **Varian `4×4`** (`widget_shift_monthly.xml` & `widget_shift_monthly_preview.xml`): Menaikkan `android:minHeight` ke-42 elemen pil kode shift dari `"17dp"` menjadi **`"25dp"`** dengan tetap memakai `android:layout_width="match_parent"`, `android:layout_height="wrap_content"`, dan tanpa `android:layout_weight="1"` agar proporsi pil lebih berisi tanpa menarik penuh hingga dasar sel.
  - **Varian `4×3`** (`widget_shift_monthly_4x3.xml` & `widget_shift_monthly_4x3_preview.xml`): Menaikkan `android:minHeight` ke-42 elemen pil kode shift dari `"15dp"` menjadi **`"19dp"`** dengan tetap memakai `android:layout_width="match_parent"`, `android:layout_height="wrap_content"`, dan tanpa `android:layout_weight="1"`.
  - Mempertahankan seluruh ukuran font, padding/margin sel, grid bersih tanpa border, highlight hari ini, efek *fade out* teks panjang, parser jadwal, dan notifikasi tanpa perubahan perilaku.
- **Bump Versi Terpadu `v0.8.7` (`versionCode: 20`)**: Menaikkan `APP_VERSION` (`v0.8.7`), cache Service Worker (`myshift-urea1b-v0.8.7`), `manifest.webmanifest`, query aset `?v=0.8.7`, kunci `localStorage` (`v0_8_7` dengan fallback migrasi `v0_8_6`), `versionCode 20` / `versionName "0.8.7"` di wrapper Android, *parity tests*, dan dokumentasi.

## [0.8.6] (Web/PWA & Android APK `versionCode: 19`) - 2026-12-10

### Changed
- **Perbesar Semua Font Widget & Turunkan Tinggi Pil Kode Shift (`widget_shift_monthly*.xml`, `ShiftMonthlyWidgetProvider.java`)**:
  - Memperbesar seluruh tipografi secara merata pada varian widget `4×4` (judul bulan `14sp → 15.5sp`, hari `10.5sp → 12sp`, tanggal `11sp → 12sp`, pil shift `11sp/9.5sp/8.5sp → 12sp/10.5sp/9.5sp/9sp`) dan `4×3` (judul bulan `13sp → 14.5sp`, hari `9.5sp → 10.5sp`, tanggal `10sp → 11sp`, pil shift `10sp/9sp/8sp → 11sp/10sp/9sp/8.5sp`) agar jauh lebih terbaca.
  - Melepas `layout_weight="1"` pada `w_pill_*` serta menurunkan `minHeight` pil (`27dp → 17dp` untuk `4×4` dan `21dp → 15dp` untuk `4×3`) dengan `layout_marginBottom` aman (`3dp` / `2.5dp`), sehingga pil menjadi lebih proporsional terhadap teks yang lebih besar sekaligus memberi ruang aman terhadap angka tanggal di baris bawah tanpa menggeser posisi grid atau memicu *clipping* di berbagai skala font launcher.
- **Efek Fade Out Khusus Teks Kode Shift Panjang di Ujung Kanan (`ShiftMonthlyWidgetProvider.java`, `widget_shift_monthly*.xml`)**: Menambahkan `formatPillTextWithRightFade()` berbasis `SpannableString` + `ForegroundColorSpan` (ditambah `ellipsize="none"` & `requiresFadingEdge="horizontal"` di XML) khusus untuk kode panjang (`>= 6` karakter seperti `TRAINING`, `PATIGENI`, `DISPENSASI`, atau custom kode panjang), sehingga hanya tulisannya yang memudar halus di sisi kanan sementara kotak latar pil tetap 100% solid dan kode pendek (`II*`, `I*`, `P/M`, `S/P`, `M/II`, `OFF`, `CUBES`) tampil utuh tanpa terpotong.
- **Pertahankan 2 Varian Ukuran Widget Terpisah (`4×3` & `4×4`) Tanpa Border Sel**: Mempertahankan `ShiftMonthlyCompactWidgetProvider` (`4×3`) dan `ShiftMonthlyWidgetProvider` (`4×4`) beserta preview `JANUARI 2027` serta tampilan grid bersih tanpa garis pembatas kotak antar-sel (highlight hari ini tetap aktif).
- **Bump Versi Terpadu `v0.8.6` (`versionCode: 19`)**: Menaikkan `APP_VERSION` (`v0.8.6`), cache Service Worker (`myshift-urea1b-v0.8.6`), `manifest.webmanifest`, query aset `?v=0.8.6`, kunci `localStorage` (`v0_8_6` dengan fallback migrasi `v0_8_5`), `versionCode 19` / `versionName "0.8.6"` di wrapper Android, *parity tests*, dan dokumentasi.

## [0.8.5] (Web/PWA & Android APK `versionCode: 18`) - 2026-12-10

### Changed
- **Hapus Garis Pembatas Antar-Sel Widget (`ShiftMonthlyWidgetProvider.java`, `widget_shift_monthly*.xml`, `prepare-android.mjs`)**: Menghapus `widget_cell_dark.xml` dan `widget_cell_light.xml` beserta latar border `1dp` pada 42 sel grid di widget `4×3`, `4×4`, dan preview `JANUARI 2027` agar tampilan kalender bersih tanpa garis kotak sel (highlight hari ini `widget_cell_today_dark` / `widget_cell_today_light` tetap dipertahankan).
- **Pil Kode Shift Widget Lebih Tinggi ke Bawah (`widget_shift_monthly.xml`, `widget_shift_monthly_preview.xml`, `widget_shift_monthly_4x3.xml`, `widget_shift_monthly_4x3_preview.xml`)**: Mengatur `android:layout_height="wrap_content"`, `android:layout_weight="1"`, `android:minHeight="27dp"` (`4×4`) dan `"21dp"` (`4×3`), serta memperketat padding atas/bawah baris & sel sehingga sisi bawah pil kode shift memanjang mendekati tepi bawah sel untuk proporsi kotak selaras `.shift-pill` di aplikasi tanpa menabrak angka tanggal atau terpotong di berbagai skala font launcher.
- **Pertahankan 2 Varian Ukuran Widget Terpisah (`4×3` & `4×4`)**: Tetap memisahkan `ShiftMonthlyCompactWidgetProvider` (`4×3`) dan `ShiftMonthlyWidgetProvider` (`4×4`) beserta preview `JANUARI 2027` masing-masing demi menghindari bug *re-inflate* / pergeseran grid di launcher Android.
- **Verifikasi Karakter `*` Monospace pada Pil Widget (`WidgetShiftParser.java`, `./js/data.js`)**: Memastikan token berbintang (`P*`, `I*`, `II*`) menggunakan karakter ASCII `*` (`U+002A`) standar yang konsisten antara PWA dan widget Android tanpa substitusi karakter berisiko clipping.
- **Bump Versi Terpadu `v0.8.5` (`versionCode: 18`)**: Menaikkan `APP_VERSION` (`v0.8.5`), cache Service Worker (`myshift-urea1b-v0.8.5`), `manifest.webmanifest`, query aset `?v=0.8.5`, kunci `localStorage` (`v0_8_5` dengan fallback migrasi `v0_8_4`), serta `versionCode 18` / `versionName "0.8.5"` di wrapper Android.

## [0.8.4] (Web/PWA & Android APK `versionCode: 17`) - 2026-12-10

### Added
- **Varian Ukuran Widget Android 4×3 & 4×4 (`ShiftMonthlyCompactWidgetProvider`, `shift_monthly_compact_widget_info.xml`, `widget_shift_monthly_4x3*.xml`)**: Menambahkan opsi widget `Kalender Shift Bulanan (4×3)` berproporsi padat (`minHeight="180dp"`, pil `17dp`) mendampingi `Kalender Shift Bulanan (4×4)` berpil kotak lebih tinggi (`minHeight="250dp"`, pil `24dp`), lengkap dengan preview `JANUARI 2027` di widget picker launcher.
- **Border Halus 1dp Sel Kalender Widget (`widget_cell_dark.xml`, `widget_cell_light.xml`)**: Menambahkan garis tepi tipis `1dp` berbasis `<layer-list>`/`<shape>` (`@RemoteView`-safe tanpa tag `<View>` dan bebas `#ffffff`) pada seluruh sel tanggal termasuk sel kosong awal bulan dan bulan bersebelahan agar struktur grid 6×7 tegas dan simetris di mode Gelap maupun Terang.
- **Auto-Sync Widget Debounced & Trigger dari PWA (`ShiftWidgetSyncWorker.enqueueDebounced`, `MyShiftNativePlugin.refreshWidget`, `./js/app.js`)**: Menggantikan tombol refresh manual widget dengan sinkronisasi otomatis ber-cooldown 60 detik saat widget diperbarui/diganti bulan, ditambah sinyal `refreshWidget()` ber-cooldown 450 ms saat aplikasi dibuka, kembali aktif (`visibilitychange`), dan selesai sinkronisasi GAS Hub.

### Changed
- **Notifikasi Perubahan Jadwal 100% Push FCM (`./js/app.js`)**: Menghapus pemicu `showSystemNotification` lokal di dalam `syncWithGas()` sehingga notifikasi sistem OS perubahan jadwal sepenuhnya berasal dari FCM via GAS (mencegah notif sistem ganda berbeda gaya lintas perangkat Android/iOS), sambil tetap mempertahankan toast banner in-app, uji notifikasi manual, dan pengingat H-1 PWA.
- **Font Pil Widget Monospace ala Aplikasi & Pembersihan Footer/Tombol Refresh (`widget_shift_monthly*.xml`, `ShiftMonthlyWidgetProvider.java`)**: Menerapkan `android:fontFamily="monospace"`, `textStyle="bold"`, dan `letterSpacing="-0.02"` pada pil shift widget agar karakter `*` (`P*`, `I*`, `II*`) tampil sejajar bersih; sekaligus menghapus bar footer teks dan ikon refresh manual (`ic_widget_refresh.xml`) agar ruang grid 6×7 lebih lega dengan kontrol `< [BULAN] >` simetris di tengah.
- **Deteksi Update APK Prioritas `versionCode` Numerik via GitHub Releases (`./js/app.js`, `./.github/workflows/build-android-apk.yml`)**: Workflow CI kini menyisipkan `versionCode` dan `versionName` ke catatan rilis GitHub Releases, sementara `checkForApkUpdate()` memeriksa `/repos/crocolatozz/myshift/releases/latest` bersama `./version.json` dengan prioritas perbandingan numerik `versionCode` (fallback semver) dan hanya memperbarui `lastApkCheckAt` saat fetch sukses.
- **Bump Versi Terpadu `v0.8.4` (`versionCode: 17`)**: Menaikkan `APP_VERSION` (`v0.8.4`), cache Service Worker (`myshift-urea1b-v0.8.4`), `manifest.webmanifest`, query aset `?v=0.8.4`, kunci `localStorage` (`v0_8_4` dengan migrasi dari `v0_8_3`), serta `versionCode 17` / `versionName "0.8.4"` di wrapper Android.

### Fixed
- **Anti-Duplikat Pengingat Lokal H-12 / H-8 per Perangkat (`./js/local-shift-notifier.js`, `./js/app.js`)**: Menambahkan dedup persisten per perangkat + NIK + tanggal + kategori shift (`myshift_urea1b_h1_dedup_v0_8_4`, TTL 14 hari), ID notifikasi deterministik berbasis hash FNV-1a (`buildStableNotificationId`), tanda tangan jadwal `scheduleSignature` + cek `getPending()` untuk mencegah cancel-reschedule berulang, serta listener `localNotificationReceived`.
- **Isolasi Cleanup Dokumen Lama `Dev` di `fcm_targets` (`./js/fcm-service.js`)**: Memisahkan pembersihan dokumen legacy `_dev_*` / `ephemeral` (`cleanupLegacyDevTargetDocs` dengan `deleteDoc` + fallback `enabled: false`) dan `disableTargetDocsSafely` dari jalur penulisan target aktif `${nik}_${deviceId}` agar kegagalan rules pada dokumen lama tidak pernah menghalangi aktivasi perangkat baru, serta melacak `syncedAppVersion` saat update versi.

## [0.8.3] (Web/PWA & Android APK `versionCode: 16`) - 2026-12-09

### Added
- **Fixture Uji Silang Parser JS & Java (`./tests/shift-parser-fixtures.json`, `./tests/verify-parser-parity.mjs`)**: Menambahkan *shared JSON test fixture* serta skrip pengujian otomatis lintas `parseShiftCell()`/`resolveRoleLabel()` di `./js/data.js` dan `WidgetShiftParser.parseCell()`/`resolveRoleDisplay()` di widget Android, yang ikut dijalankan pada workflow CI `validate-android-wrapper.yml` dan `build-android-apk.yml`.

### Fixed
- **Reliabilitas Pembuatan GitHub Release & Auto-Update `version.json` (`./.github/workflows/build-android-apk.yml`)**: Memperbaiki alur publish GitHub Release agar aman baik pada pemicu `push` maupun `workflow_dispatch` (termasuk penanganan tag yang sudah ada di remote, pembersihan flag `--draft`, penandaan `--latest`, serta pembersihan artefak sinkronisasi sementara sebelum `git rebase` dan *push retry* untuk pembaruan `/version.json`).
- **Sinkronisasi Penuh Parser Shift & Jabatan (`./js/data.js`, `./android-wrapper/.../WidgetShiftParser.java`)**: Menyelaraskan kasus tepi `parseShiftCell()` untuk sel `"-"`/`"—"`, badge `+` langsung (`P+`, `M+`), segmen `/` bertanda `*` (`S/I*ASS`, `P/S*`), dan posisi pengganti tanpa garis miring (`P*`, `II*KORLAP`), sekaligus menyamakan pemetaan lengkap `ROLE_FULL_NAME` dan `resolveRoleDisplay()` mengikuti `myShift Hub v0.3.1` (`ASSISTANT SUPERVISOR`, `SUPERVISOR`, `KOORDINATOR LAPANGAN`, `OPERATOR 1–3`).
- **Perapian Spasi Label Versi APK (`./js/app.js`)**: Merapikan format tampilan baris **Versi APK** di kartu `Tentang Aplikasi` tab `Pengaturan` (khusus APK native) dari spasi ganda berlebih menjadi satu spasi normal di sekitar titik tengah (`v0.8.3 · build 16`), sambil mempertahankan spasi *footer* widget tanpa regresi.

### Changed
- **Bump Versi Terpadu `v0.8.3` (`versionCode: 16`)**: Menaikkan versi Web/PWA (`v0.8.3`), cache Service Worker (`myshift-urea1b-v0.8.3`), serta wrapper APK Android (`0.8.3` / `versionCode: 16`) lengkap dengan migrasi aman seluruh kunci `localStorage` dari `v0_8_2`.

## [0.8.2] (Web/PWA & Android APK `versionCode: 15`) - 2026-12-09

### Added
- **Tampilan Versi APK & Tombol Cek Update Beranimasi di `Pengaturan` (`./js/app.js`, `./css/styles.css`)**:
  - Menambahkan baris **Versi APK** (`v0.8.2  ·  build 15`, membaca `versionName` dan `versionCode` langsung dari `MyShiftNative.getAppVersionInfo()`) di dalam kartu `Tentang Aplikasi` khusus wrapper APK Android (tersembunyi otomatis pada Web/PWA).
  - Menambahkan animasi putar halus pada ikon panah melingkar, teks `"Memeriksa update..."` dengan titik berjalan tanpa pergeseran lebar, serta status nonaktif/guard klik ganda pada tombol **Cek Update Aplikasi** lengkap dengan pembersihan timer aman pada blok `finally`, perpindahan tab, dan `pagehide`.

### Fixed
- **Penyelarasan Penuh Parser Kode Shift Widget (`./android-wrapper/.../WidgetShiftParser.java`, `ShiftMonthlyWidgetProvider.java`)**: Menyelaraskan `parseCell()` di widget Android 100% dengan `parseShiftCell()` di front-end `./js/data.js`, termasuk tanda `+` (`4 JAM`/`4J` → `P+`, `M+`), tanda `*` (`P*`, `I*`, `II*`, `P/S*`), tukar shift (`P/S`, `M/II`), `CUBES`, `TRAINING`, dan fallback label jabatan `myShift Hub` tanpa memotong karakter `*` maupun memunculkan kode lama seperti `4J AS`/`4J KL`.
- **Pencegahan Crash Inflate Widget Android & Penguatan Validator (`./android-wrapper/.../widget_shift_monthly.xml`, `./android-wrapper/scripts/validate-wrapper.mjs`)**: Memberikan `android:id="@+id/widget_header_spacer"` eksplisit pada `<FrameLayout>` spacer header (bebas `<View>` pemicu `InflateException` di Samsung One UI `HoneySpace`) serta memperketat validator untuk memblokir atribut tidak valid `@RemoteView` (`android:onClick`, `app:*`, `tools:*`, `?attr/`).
- **Formatter Tampilan `ASS` → `Ast. SPV` Khusus `Status Shift` (`./js/data.js`)**: Menambahkan konversi kata utuh berdiri sendiri `\bASS\b` (case-insensitive) menjadi `Ast. SPV` di `formatCleanShiftDescription()` tanpa menyentuh `Data Asli` maupun `Riwayat Perubahan`.

### Changed
- **Proporsi, Kepadatan Font, & Tata Letak Widget 6×7 (`./android-wrapper/.../widget_shift_monthly.xml`, `widget_shift_monthly_preview.xml`, `ShiftMonthlyWidgetProvider.java`)**:
  - Menyeragamkan lebar pil kode shift antar-sel (`match_parent` dengan padding sel horizontal seimbang) agar tidak membesar/mengecil mengikuti panjang teks maupun bersentuhan antar-kolom, serta ukuran font adaptif satu baris untuk kode panjang.
  - Mengunci lebar judul bulan (`110dp`, `14sp`) sehingga tombol `<` dan `>` tetap stabil sejajar untuk semua nama bulan (`JANUARI` hingga `SEPTEMBER`), memperlebar area sentuh chevron (`32dp × 28dp`), menambah jarak vertikal ke baris `MIN`–`SAB` (`10.5sp`), memaksimalkan keterbacaan tanggal (`11sp`) & pil shift (`10.5sp`), mempertahankan 6 baris tetap + tanggal pudar bulan berikutnya, serta melonggarkan jarak pemisah footer (`Grup C   ·   Op. Lap. 1`) tanpa memotong status `Sync` di kanan.
- **Pembaruan Ikon Notifikasi Status Bar Android (`./android-wrapper/android/app/src/main/res/drawable/ic_stat_myshift.xml`)**: Menghapus bingkai squircle luar pada `ic_stat_myshift.xml` dan menggantinya dengan siluet kalender terbuka + 3 tab + 4 pil jadwal + jam sudut kanan bawah monokrom `#FFFFFF` penuh selaras `/assets/icons/icon-dark.svg`, tanpa mengubah ikon launcher maupun aset PWA.
- **Bump Versi Terpadu `v0.8.2` (`versionCode: 15`)**: Menaikkan versi Web/PWA (`v0.8.2`) dan wrapper APK Android (`0.8.2` / `versionCode: 15`) beserta migrasi aman seluruh kunci `localStorage` dari `v0_8_1`.

## [0.8.1] (Web/PWA & Android APK `versionCode: 14`) - 2026-12-09

### Fixed
- **Persistensi Status Baca Riwayat ke Firestore (`./js/fcm-service.js`, `./js/app.js`)**: Mengaudit & memperbaiki kegagalan senyap penulisan dokumen `changelog_read_states/{nik}`—payload kini diselaraskan ketat dengan skema whitelist Firestore Security Rules (`nik`, `keys`, `readKeys`, `readDedupKeys`, `updatedAt`, `syncedAt`, `version`), menghapus field liar yang ditolak rules dan mengganti `arrayUnion` dengan `getDoc` read-before-write merge + batas aman `<= 450` kunci agar lolos constraint ukuran daftar, menambahkan concurrency guard (`isFlushingReadSync` / `hasQueuedReadSyncFlush`), serta flushing `{ immediate: true }` saat membuka tanggal atau menandai semua perubahan.
- **Widget Android `"Couldn't add widget"` & Sync Array GAS Hub (`./android-wrapper/...`)**: Mengganti tag `<View>` tidak didukung `@RemoteView` pada `widget_shift_monthly.xml` menjadi `<FrameLayout>`, menyesuaikan dimensi `shift_monthly_widget_info.xml` ke `4×4` (`250dp × 250dp`), menambahkan `widget_shift_monthly_preview.xml` statis (Januari 2027 Grup C) untuk picker launcher, serta memperbaiki `WidgetShiftParser.buildSnapshotsFromGasPayload` agar mem-parse `schedules` berbentuk `JSONArray` dari GAS Hub (`oldCode`/`newCode` di `logs`).
- **Pencegahan Notifikasi Ganda Pasca-Ketuk (`./js/app.js`, `./js/state.js`)**: Memperbaiki urutan pemeriksaan `hasNotificationDedupKey` sebelum `recordNotificationDedupKey` di `syncWithGas()` serta menambahkan supresi sementara per NIK + tanggal (`tapdate:{nik}:{dateKey}`, TTL 5 menit) saat notifikasi diketuk agar sync latar belakang tidak memunculkan toast/notifikasi lokal berulang.
- **Pembersihan Target Lama `_dev_*` di `fcm_targets` (`./js/fcm-service.js`)**: Menambahkan `discoverLegacyDevTargetsToDisable` untuk mendeteksi dan menonaktifkan dokumen target `{nik}_dev_*` yang masih aktif pada perangkat lama saat rekonsiliasi target FCM.

### Added
- **Tombol `"Tandai Semua Dibaca"` pada Tab Riwayat (`./js/app.js`, `./css/styles.css`)**: Menambahkan toolbar `.history-toolbar` dengan tombol cepat untuk menandai seluruh perubahan bulan aktif sebagai dibaca dan langsung menyinkronkan ke Firestore + Widget.
- **Ketuk Tanggal Widget Langsung ke Detail (`./android-wrapper/.../ShiftMonthlyWidgetProvider.java`, `MainActivity.java`)**: Setiap sel tanggal pada widget kini mengirim `PendingIntent` unik (`myshift://widget/open?openDate=YYYY-MM-DD` beserta extras); `MainActivity` membaca parameter routing dari `intent.getData()` maupun `intent.getExtras()` untuk membuka modal detail tanggal secara instan.
- **Validator Wrapper & Otomatisasi CI (`./android-wrapper/scripts/validate-wrapper.mjs`, `./.github/workflows/`)**: Menambahkan skrip validasi XML `@RemoteView`/duplikat/versi + workflow PR `validate-android-wrapper.yml`, serta smart gate `versionCode` & auto-bump `version.json` (`[skip ci]`) pada `build-android-apk.yml`.

### Changed
- **Penyelarasan `myShift Hub v0.3.1` & Pembersihan Teks Shift (`./js/data.js`, `./js/local-shift-notifier.js`)**: Menyelaraskan `ROLE_FULL_NAME` / `BASE_ROLES_JAN_2027` (`Ast. Supervisor`, `Supervisor`, `Op. DCS 1/2`, `KORLAP`, `Op. Lap. 1/2/3`, `Magang`) dan melengkapi fallback hari libur 2027 (`2027-03-28`, `2027-12-26`), serta membersihkan kata `"Shift"` berulang pada penjelasan sel shift tanpa mengubah `"Status Shift"` maupun label dari Hub.
- **Routing Multi-Tanggal Service Worker & Bump Versi `v0.8.1` (`./sw.js`, `./manifest.webmanifest`, `./index.html`, `./app.html`)**: Mengarahkan ketukan notifikasi multi-tanggal (`count > 1` / `dates.length > 1` / `openHistory`) ke `openHistory=1`, serta menaikkan versi Web/PWA (`v0.8.1`) dan Android (`0.8.1` / `versionCode: 14`) dengan migrasi aman kunci state dari `v0_8_0`.

## [0.8.0] (Web/PWA & Android APK `versionCode: 13`) - 2026-12-08

### Added
- **Sinkronisasi Titik Merah Riwayat Real-Time Lintas Perangkat (`./js/fcm-service.js`, `./js/app.js`)**: Menambahkan listener Firestore `onSnapshot` (`subscribeChangelogReadState` / `unsubscribeChangelogReadState`) dengan pengaman sequence monotonik & kesesuaian NIK aktif sehingga saat salah satu perangkat (HP Android/PWA/APK) membuka detail perubahan jadwal, titik merah pada perangkat lain ikut hilang otomatis secara real-time tanpa reload; termasuk resync saat `online`, `focus`, dan `visibilitychange`.
- **Dukungan Multi-Perangkat & Multi-Platform (`./js/fcm-service.js`, `./gas/FcmNotifier.gs`)**: Menambahkan prefix platform pada `deviceKey` persisten (`apk_` untuk Capacitor Android vs `pwa_` untuk browser/PWA) beserta migrasi otomatis dari kunci `dev_` lama dan penonaktifan dokumen target lama pada perangkat yang sama; turut menambahkan deduplikasi token FCM identik per NIK pada `notifyScheduleChangesByNik` di `./gas/FcmNotifier.gs` agar notifikasi tidak terkirim ganda.

### Changed
- **Sinkronisasi Langsung `fcm_targets/{nik}_{deviceKey}` Saat Ganti Personil & Guard NIK (`./js/fcm-service.js`, `./js/app.js`, `./sw.js`)**: Mengaktifkan langsung target `{ nik: newNik, deviceKey, token, enabled: true }` dan menonaktifkan `{ nik: oldNik, deviceKey, token: '', enabled: false }` (khusus `deviceKey` perangkat terkait agar perangkat lain milik personil lama tetap aktif) segera saat ganti personil atau menyelesaikan onboarding tanpa menunggu reload, lengkap dengan antrean persisten `pendingDisableNiks` bila offline. Service Worker (`./sw.js`) kini juga menyimpan NIK aktif di Cache Storage (`myshift-meta-v1`) dan mengabaikan diam-diam notifikasi push/ketuk yang NIK-nya tidak cocok dengan NIK aktif.
- **Respon Ketukan Notifikasi Instan Tanpa Blocking (`./js/app.js`, `./css/styles.css`)**: Mengubah `handleNotificationTargetInvocation()` agar langsung membuka modal `dayDetail` (atau tab `Riwayat` untuk notifikasi banyak tanggal) menggunakan data payload & cache lokal, menampilkan banner halus `.modal-sync-banner` (`Memperbarui data jadwal...`), serta menyegarkan GAS Hub di latar belakang dengan guard sequence `notifTapSyncSeq` tanpa memblokir UI maupun menumpuk history.
- **Proporsi, Tinggi Terkunci & Sinkronisasi Otomatis Widget 6×7 Android (`./android-wrapper/...`)**:
  - Mengunci tinggi vertikal widget (`resizeMode="horizontal"`, `minHeight="288dp"`, `minResizeHeight="288dp"`, `maxResizeHeight="328dp"`), menyeimbangkan header dengan spacer kiri `30dp` agar kontrol `< [BULAN] >` berada persis di tengah, menambah padding horizontal root `14dp` & footer `4dp`, serta memperhalus pil shift (`wrap_content`, `minWidth="27dp"`, `minHeight="17dp"`, radius `6dp`).
  - Menyinkronkan `readKeys` (`readChangeKeys` + `readEditsByDate`) ke `WidgetStorage` setiap kali status baca atau NIK berubah dari `updateState()`, membersihkan `read_keys` saat ganti personil agar `ShiftWidgetSyncWorker` tidak menghidupkan ulang titik merah yang sudah dibaca, dan menyiarkan `ACTION_APPWIDGET_UPDATE` eksplisit pada `ShiftMonthlyWidgetProvider.refreshAllWidgets()`.
- **Pintasan Info Aplikasi untuk Pengaturan Baterai (`./android-wrapper/.../MyShiftNativePlugin.java`, `./js/app.js`)**: Mengarahkan tombol `Buka Info Aplikasi (Baterai)` langsung ke `Settings.ACTION_APPLICATION_DETAILS_SETTINGS` dengan fallback aman.
- **Ikon Squircle Khusus APK Android (`./android-wrapper/android/app/src/main/res/`)**: Memperbarui ikon launcher `mipmap-*` & `mipmap-night-*` serta `ic_launcher_foreground.xml` (`scale 0.54`, safe-zone margin ~10%) dan `ic_stat_myshift.xml` ke bentuk squircle superellipse halus khusus APK Android tanpa mengubah `/assets/icons/*` untuk PWA.
- **Konsistensi Versi `v0.8.0` / `versionCode: 13`**: Memperbarui seluruh referensi versi Web/PWA dan Android (`0.8.0` / `versionCode 13`), `CACHE_NAME` (`myshift-urea1b-v0.8.0`), query aset `?v=0.8.0`, dan `localStorage` (`v0_8_0` dengan migrasi aman dari `v0_7_10`). Nilai `versionCode` / `versionName` di `/version.json` tetap di `11` (`0.7.4`) sampai APK `v0.8.0` selesai dirilis ke GitHub Releases.

### Fixed
- **Hidrasi Status Baca Firestore Awal (`./js/app.js`)**: Memastikan `hydrateReadStateFromFirestore` dan `mergeRemoteReadKeys` melakukan set-union deterministik dengan validasi NIK aktif dan `readStateSyncSeq` agar data lama/personil sebelumnya tidak pernah menimpa state aktif.

## [0.7.10] (Web/PWA) & Android Wrapper [0.7.5] (`versionCode: 12`) - 2026-12-08

### Added
- **Widget Kalender Shift Bulanan Android Native (`ShiftMonthlyWidgetProvider`, `ShiftWidgetSyncWorker`, `WidgetStorage`, `WidgetShiftParser`)**: Mengimplementasikan 1 ukuran *full-size* widget Android berbasis `AppWidgetProvider` + `RemoteViews` dengan grid kalender **6×7** (`MIN`–`SAB`), tanpa `WebView`, sinkronisasi latar belakang hemat baterai via `WorkManager` (`6 jam` dengan constraint jaringan + refresh instan saat diketuk), kontrol header `<` / `>` / `refresh` memakai XML `<vector>` + tap judul bulan untuk melompat ke bulan berjalan (`>= 2027-01`), cache lokal terikat per periode `YYYY-MM` hingga 12 bulan di `SharedPreferences` (`myshift_widget_store`) untuk menjaga bulan berjalan & bulan sebelumnya tetap aman saat offline, serta tampilan adaptif **Carbon Dark** (`#090A0B`/`#111317`) & **Soft Light** (`#EEF2F6`/`#F7F9FC`, bebas `#ffffff`) mengikuti `themeMode` pengguna.
- **Bridge Sinkronisasi Widget Web ↔ Native (`./js/app.js`, `./android-wrapper/.../MyShiftNativePlugin.java`, `MainActivity.java`)**: Menambahkan metode `@PluginMethod syncWidgetState` dan `setNativeThemeMode` agar perubahan profil personil, tema (`auto`/`dark`/`light`), status baca titik merah riwayat, serta hasil sinkronisasi GAS Hub langsung memperbarui widget home screen; turut menyegarkan widget saat perubahan mode malam sistem (`onConfigurationChanged`).
- **Dukungan Release Keystore Signing & CI Build APK (`./android-wrapper/android/app/build.gradle`, `./.github/workflows/build-android-apk.yml`)**: Menambahkan `signingConfigs.release` berbasis variabel lingkungan (`MYSHIFT_RELEASE_STORE_FILE`, `MYSHIFT_RELEASE_STORE_PASSWORD`, `MYSHIFT_RELEASE_KEY_ALIAS`, `MYSHIFT_RELEASE_KEY_PASSWORD`) dengan fallback aman ke debug keystore jika secrets belum diisi, serta dekode `MYSHIFT_RELEASE_KEYSTORE_BASE64` di GitHub Actions dilengkapi pembersihan file `.jks` sementara pada langkah `if: always()`.

### Fixed
- **Hidrasi Status Baca Riwayat dari Firestore (`./js/app.js`)**: Memperbaiki `hydrateReadStateFromFirestore()` agar membaca properti `remoteResult?.keys` (sesuai struktur objek `{ nik, keys, updatedAt }` yang dikembalikan `fetchChangelogReadStateFromFirestore()`), sehingga sinkronisasi titik merah perubahan riwayat lintas perangkat dan pasca-install ulang berjalan akurat serta ikut membersihkan indikator pada widget Android.
- **Parser Kode `ND` (`Normal Day`) (`./js/data.js`)**: Menambahkan definisi eksplisit `ND` pada `SHIFT_META` (`07:00 – 16:00`, kategori `NONE`) agar sel `ND` dirender rapi tanpa dihitung sebagai hari cuti/izin.

### Changed
- **Pembaruan Versi & Kebijakan Keamanan `version.json` (`v0.7.10` Web / `v0.7.5` APK `versionCode: 12`)**: Memperbarui `APP_VERSION` (`v0.7.10`), Service Worker (`myshift-urea1b-v0.7.10`), `manifest.webmanifest`, query aset `?v=0.7.10`, kunci penyimpanan `localStorage` (`v0_7_10` dengan migrasi mundur otomatis dari `v0_7_9`), serta menaikkan `android-wrapper` ke `0.7.5` (`versionCode: 12`). Nilai `versionCode` / `versionName` di `/version.json` sementara tetap dipertahankan di `11` (`0.7.4`) sampai artifact APK `v0.7.5` selesai dibuild dan dipublikasikan ke GitHub Releases agar pengguna `v0.7.4` tidak menerima prompt update prematur.

## [0.7.9] (Web/PWA) & Android Wrapper [0.7.4] (`versionCode: 11`) - 2026-12-08

### Added
- **Sinkronisasi Status Baca Riwayat ke Firestore (`./js/firebase-config.js`, `./js/fcm-service.js`, `./js/state.js`, `./js/app.js`)**: Menambahkan koleksi `changelog_read_states/{nik}` untuk menyimpan daftar `dedupKey` riwayat yang sudah dibuka dengan debounce sinkronisasi (~1,4 detik), antrean offline otomatis via `localStorage` + retry saat `online`/`visibilitychange`, serta pembacaan lintas sesi/install ulang.
- **Detektor & Installer Update APK Otomatis (`./version.json`, `./js/app.js`, `./android-wrapper/.../MyShiftNativePlugin.java`, `./android-wrapper/.../file_paths.xml`)**: Menambahkan `/version.json` (dikecualikan dari cache `sw.js` dan ikut disalin ke staging GitHub Pages & Capacitor), pemeriksaan `versionCode` jarak jauh pada APK Android, modal Carbon Dark/Emerald `Update Aplikasi Tersedia` (`Update Sekarang` / `Nanti Saja`), serta pengunduh HTTPS + `FileProvider` package installer (`REQUEST_INSTALL_PACKAGES`).
- **Diagnostik Izin & Pembatasan Baterai Android (`./js/app.js`, `./css/styles.css`, `./android-wrapper/.../MyShiftNativePlugin.java`)**: Menambahkan kartu status notifikasi & optimasi baterai di `Pengaturan` khusus wrapper APK lengkap dengan pintasan langsung ke **Setelan Notifikasi HP** dan **Matikan Pembatasan Baterai**.
- **Spesifikasi Desain Widget Kalender Shift Bulanan Android (`v0.7.5` / `versionCode: 12` — Tahap Berikutnya)**: Menetapkan rancangan 1 ukuran *full-size* dengan grid **6×7** ringan & hemat baterai, visual seragam dengan tab `Shift Bulanan`, mengikuti tema Dark/Light pilihan pengguna, kontrol pindah bulan `< / >` + tap judul ke bulan ini + tombol refresh, serta cache lokal per periode `YYYY-MM` untuk bulan berjalan dan bulan-bulan sebelumnya (arsitektur dokumentasi di `README.md` & `android-wrapper/README.md`).

### Changed
- **Copy Notifikasi Ringkas Tanpa Prefiks `"myShift"` (`./gas/FcmNotifier.gs`, `./js/data.js`, `./js/fcm-service.js`, `./sw.js`, `./js/local-shift-notifier.js`)**: Menyederhanakan judul & isi notifikasi perubahan jadwal (tunggal: `Perubahan Jadwal` / `12 Jan 2027: M → Lembur Malam (II) DCS 2`; ganda: `{count} Perubahan Jadwal` / daftar ringkas tanggal `— ketuk untuk cek`) agar mudah terbaca dari panel notifikasi Android/iOS.
- **Routing Ketukan Notifikasi Tunggal vs Ganda & Cold-Start Safe (`./js/app.js`, `./sw.js`, `./android-wrapper/.../MainActivity.java`, `./android-wrapper/.../MyShiftNativePlugin.java`)**: Menangani tap notifikasi secara deterministik—otomatis menyegarkan jadwal dari GAS Hub (fallback aman ke cache), lalu membuka **1 tampilan saja** tanpa modal bertumpuk (`dayDetail` untuk 1 tanggal atau tab `Riwayat` terfokus untuk >1 tanggal). Mendukung cold-start maupun warm-start Intent Android (`onNewIntent` + `pendingNotificationTarget` pasca-onboarding).
- **Konfigurasi Server Remote Capacitor (`./android-wrapper/capacitor.config.json`)**: Mengunci `server.url` ke `https://crocolatozz.github.io/myshift/` dengan `errorPath: "app.html"`, serta menyelaraskan channel notifikasi Android `myshift_schedule_alerts` (`IMPORTANCE_HIGH`).
- **Versi & Migrasi (`v0.7.9` Web / `v0.7.4` APK)**: Menaikkan `APP_VERSION` (`v0.7.9`), Service Worker (`myshift-urea1b-v0.7.9`), `manifest.webmanifest`, query aset `?v=0.7.9`, kunci state `v0_7_9`, serta `versionCode 11` / `versionName "0.7.4"`.

### Fixed
- **Eliminasi Splash Putih Ganda Samsung (`./android-wrapper/android/app/src/main/res/values/styles.xml`, `./android-wrapper/android/app/src/main/res/drawable/splash_icon_dark.xml`)**: Menerapkan `Theme.SplashScreen` (`AppTheme.NoActionBarLaunch`) dengan latar penuh Carbon Dark (`#090A0B`) dan vektor `splash_icon_dark` aman zona 2/3 Android 12+ tanpa mengganggu ikon launcher adaptif Light (`#FFFFFF`) / Dark (`#090A0B`).
- **Deduplikasi Notifikasi Ketat Tanpa Notifikasi Ulang saat Refresh Manual (`./js/state.js`, `./js/app.js`, `./sw.js`)**: Menambahkan penyimpanan persisten `dedupKey` (`myshift_urea1b_notif_dedup_v0_7_9`, TTL 7 hari) dan guard `manual: true` pada tombol refresh & pull-to-refresh agar refresh manual tidak pernah memicu ulang notifikasi sistem OS.

## [0.7.4] - 2026-12-07

### Changed
- **Header Landing Page Lebih Fokus (`./index.html`, `./css/landing.css`, `./js/landing-view.js`)**: Menghapus tombol `Cara Pasang` di sisi kanan atas header dan menjaga tinggi/padding header tetap seimbang (`min-height: 64px` dengan spacer kanan di desktop) agar fokus CTA langsung tertuju pada tombol utama **Download APK**.
- **Ikon SVG Android pada Tombol Download APK & Unduhan Aman Bebas Hidden Iframe (`./index.html`, `./js/landing-view.js`)**: Mengganti ikon panah generik pada tombol **Download APK** dengan ikon SVG Android proporsional kontras tinggi (`flex-shrink: 0`), mempertahankan warna default hijau emerald (`#10b981`), serta mengganti mekanisme unduhan latar belakang dari `<iframe>` (yang rawan terblokir header CSP `frame-ancestors 'none'` pada GitHub) ke `<a download target="_blank" rel="noopener noreferrer">` menuju `https://github.com/crocolatozz/myshift/releases/latest/download/myShift.apk` dengan tombol fallback `Rilis GitHub`.
- **Switcher Mode Gelap 2 Ikon SVG Terpisah (`./js/landing-view.js`, `./css/landing.css`)**: Memisahkan ikon tombol **Gelap** menjadi dua `<svg>` statis setara (`viewBox="0 0 24 24"`, `17×17`) tanpa tumpang tindih: bulan polos tanpa bintang saat nonaktif dan bulan + bintang menyala saat aktif.
- **Ikon SVG "Menu Halaman" Safari Otentik (`./js/landing-view.js`, `./js/icons.js`, `./css/styles.css`)**: Menyelaraskan ikon **Menu Halaman** pada panduan iPhone/Safari (puzzle piece di atas + 2 garis horizontal di bawah) berukuran proporsional (`em`) dengan warna monokrom terang.
- **Rilis Web/PWA `v0.7.4` (Wrapper APK Tetap di `v0.7.2`)**: Memperbarui `APP_VERSION` (`v0.7.4`), Service Worker (`myshift-urea1b-v0.7.4`), `manifest.webmanifest`, query aset `?v=0.7.4`, serta migrasi `localStorage` dari `v0_7_3` ke `v0_7_4`, sambil tetap mempertahankan wrapper APK Android di `v0.7.2` (`versionCode: 9`).

## [0.7.3] - 2026-12-07

### Fixed
- **Default Hijau Emerald CTA Download APK & Fallback Rilis (`./css/landing.css`, `./js/landing-view.js`)**: Mengganti reset tombol `.lp-page button` ke `:where(.lp-page, .lp-modal-root) button` agar spesifisitas reset tidak lagi menimpa `.lp-btn-primary`, sehingga tombol utama **Download APK** langsung tampil hijau emerald solid (`#10b981`) sejak render awal (hover `#059669`, active/tap `#047857` + press scale). Tautan unduhan diarahkan ke `https://github.com/crocolatozz/myshift/releases/latest/download/myShift.apk` dengan umpan balik status responsif dan tombol fallback `Rilis GitHub` di dalam modal panduan.
- **Offset Lompatan Section Bebas Tertutup Header (`./css/landing.css`)**: Menambahkan `scroll-margin-top: calc(74px + env(safe-area-inset-top, 0px))` pada seluruh section dan judul ber-ID (`#ringkasan`, `#tampilan`, `#fitur`, `#instalasi`) agar navigasi anchor mendarat akurat di bawah navbar fixed.
- **Ikon Centang Bulat Hijau Hero, Proporsi SVG Label & Warna Panduan (`./index.html`, `./css/landing.css`, `./js/landing-view.js`)**: Menambahkan ikon centang bulat hijau (`.lp-hero-check`) tepat setelah `Praktis` di akhir judul hero (terikat bersama agar tidak yatim ke baris baru) sambil mempertahankan `Urea 1B` pada 1 baris, menyeragamkan ukuran ikon SVG di tombol/judul/fitur secara proporsional berbasis `em`, serta mengembalikan warna ikon inline & nomor langkah pada panduan instalasi ke monokrom terang (`var(--lp-text)` / elevated surface).
- **Favicon Tab Browser Konsisten Terang/Transparan (`./index.html`, `./app.html`)**: Menghapus selector `media="(prefers-color-scheme: ...)"` dan tautan `192x192`/`512x512` pada `<link rel="icon">` agar tab browser selalu memakai ikon transparan bergaris terang (`icon-dark.svg?v=0.7.3` & `favicon-32-dark.png?v=0.7.3`) tanpa tertimpa ikon gelap.

### Changed
- **Rilis Web/PWA `v0.7.3` (Wrapper APK Tetap di `v0.7.2`)**: Memperbarui `APP_VERSION` (`v0.7.3`), cache Service Worker (`myshift-urea1b-v0.7.3`), query aset `?v=0.7.3`, dan migrasi `localStorage` dari `v0_7_2` ke `v0_7_3`, sambil menjaga wrapper APK Android tetap di `v0.7.2` (`versionCode: 9`).

## [0.7.2] - 2026-12-07

### Added
- **Ikon Adaptif 2 Versi Light & Dark (`./assets/icons/`, `./android-wrapper/`)**: Menambahkan varian ikon adaptif untuk tema **Terang** (latar `#ffffff`, garis kalender & jam slate gelap `#0f172a`/`#1e293b`) dan **Gelap** (latar `#090a0b`, garis terang `#e2e8f0`/`#f8fafc`) beserta selector favicon adaptif `prefers-color-scheme` dan resource launcher Android (`values/`, `values-night/`, `mipmap-anydpi-v26/`, `mipmap-night-*`).
- **Carousel Horizontal Galeri Tampilan Aplikasi (`./js/landing-view.js`, `./css/landing.css`)**: Mengubah bagian **Tampilan Aplikasi** menjadi carousel horizontal mulus (`scroll-snap-type: x mandatory`, `overscroll-behavior-x: contain`) dilengkapi indikator slide aktif serta tombol prev/next tanpa memicu scroll horizontal halaman utama.
- **Auto Publish APK ke GitHub Releases (`.github/workflows/build-android-apk.yml`)**: Mengatur workflow build APK hanya berjalan saat push tag `v*` atau `workflow_dispatch`, memberi izin `contents: write`, menyalin keluaran ke `myShift.apk`, serta mengunggah aset rilis otomatis secara idempoten (`--clobber`).

### Changed
- **Visual & Interaksi Landing Page (`./index.html`, `./css/landing.css`, `./js/landing-view.js`)**:
  - Membungkus frasa `Urea 1B` pada judul hero dengan `.lp-nowrap` agar selalu tetap 1 baris tanpa overflow horizontal di layar HP kecil.
  - Mengatur CTA utama langsung berwarna hijau emerald (`#10b981`) sejak render awal dengan state hover (`#059669`) dan tap/active (`#047857` + press feedback), serta menyederhanakan label/berkas unduhan menjadi netral (`Download APK` / `myShift.apk`).
  - Menambahkan ikon SVG bulan sabit & bintang (menyala vs redup) serta matahari penuh vs sunset pada tombol switcher mode Gelap/Terang dengan transisi `180ms` yang halus tanpa tumpukan ikon.
  - Meringkas salinan teks landing page agar lebih cepat dibaca serta menambahkan ikon SVG beraksen emerald dengan ketebalan stroke seragam pada judul bagian dan daftar fitur.
- **Pemisahan Siklus Rilis Web/PWA & APK (`./.github/workflows/`, `./README.md`, `./android-wrapper/README.md`)**: Push ke branch `main` hanya men-deploy Web/PWA ke GitHub Pages; pembaruan Web/PWA berikutnya tidak lagi membangun atau menaikkan versi APK Android kecuali ada perubahan native.
- **Versi, Anti-Cache & Migrasi (`v0.7.2`)**: Memperbarui `APP_VERSION` (`v0.7.2`), `sw.js` (`myshift-urea1b-v0.7.2` + precache seluruh aset ikon & splash Light/Dark), query aset `?v=0.7.2`, `versionCode 9` (`0.7.2`), dan migrasi `localStorage` dari `v0_7_1` ke `v0_7_2`.

### Fixed
- **Transisi Splash Screen iOS PWA Bebas Lompat Ukuran & Kedip Ganda (`./app.html`, `./css/styles.css`, `./assets/splash/`)**: Menyamakan latar `#app-splash` (`#ffffff` untuk `data-theme="light"`, `#090a0b` untuk `dark`), warna goresan SVG ikon, serta proporsi fisik ikon tepat `264px` (`@3x` = `88px` CSS) di ke-8 berkas `apple-touch-startup-image` agar transisi *cold start* di iPhone 13 tampil mulus tanpa loncatan ukuran.

## [0.7.1] - 2026-12-06

### Fixed
- **Unduh Langsung APK Tanpa Redirect GitHub (`./js/landing-view.js`)**: Mengubah seluruh tombol `Download APK` menjadi aksi unduhan langsung ke perangkat/browser (mendeteksi berkas `.apk` lokal atau aset rilis langsung melalui tautan unduh/iframe latar belakang) tanpa mengalihkan tab ke halaman GitHub sambil tetap menampilkan modal panduan pemasangan APK.
- **Kunci Scroll Halaman Belakang Saat Modal Panduan Terbuka (`./css/landing.css`, `./js/landing-view.js`)**: Mengunci scroll `html`/`body` secara aman (termasuk iOS Safari via `position: fixed` + offset `scrollY` dan guard `touchmove`) saat modal panduan pasang APK/PWA terbuka dan mengembalikan posisi scroll semula saat modal ditutup.
- **Guard Preview AI Studio Anti-Plain-HTML (`./index.html`, `./js/landing.js`, `./js/app.js`, `./sw.js`)**: Menambahkan pembersihan otomatis Service Worker & cache lama pada host/preview Vite dev (`/@vite/client` & `ais-dev-*`), validasi MIME CSS, serta guard iframe untuk deteksi `standalone` pada `index.html`.

### Changed
- **Penyederhanaan Hero & Deskripsi Tampilan (`./index.html`, `./js/landing-view.js`, `./css/landing.css`)**: Menghapus lencana `"Urea I B · Kalendar Shift"` di atas judul hero, menghapus sub-teks di bawah tombol CTA pada mode Android maupun iPhone, merapikan jarak vertikal hero, serta memperbarui deskripsi bagian **Tampilan Aplikasi** menjadi `"Tampilan aplikasi myShift dalam mode Gelap dan Terang."`.
- **Label Pull-to-Refresh `Shift Bulanan` (`./js/app.js`, `./css/styles.css`)**: Mengubah teks indikator tarik-untuk-segarkan menjadi `"Tarik untuk update"` saat ditarik dan `"Mengupdate..."` dengan ikon berputar selama sinkronisasi berjalan.
- **Versi & Migrasi (`v0.7.1`)**: Memperbarui `APP_VERSION` (`v0.7.1`), Service Worker (`myshift-urea1b-v0.7.1`), query aset `?v=0.7.1`, `versionCode 8` (`0.7.1`), serta migrasi `localStorage` dari `v0_7_0` ke `v0_7_1`.

## [0.7.0] - 2026-12-06

### Added
- **Rute Terpisah Landing Page (`index.html`) & Aplikasi PWA (`app.html`)**: Menjadikan `index.html` sebagai pintu masuk utama Landing Page (menggantikan `landing.html`), sementara aplikasi jadwal utama berjalan mandiri di `./app.html` (`manifest.webmanifest` `"start_url": "./app.html"`, redirect otomatis non-loop saat mode `standalone`/Capacitor, serta sinkronisasi `sw.js`, `.github/workflows/deploy.yml`, `.github/workflows/build-android-apk.yml`, dan `android-wrapper/scripts/sync-web.mjs`).
- **Pull-to-Refresh Khusus Tab `Shift Bulanan` (`./js/app.js`, `./css/styles.css`)**: Menambahkan interaksi tarik ke bawah hanya pada tab `Shift Bulanan` saat posisi scroll paling atas dan tidak ada modal terbuka untuk menyegarkan data jadwal GAS Hub + indikator visual `#ptr-indicator`.

### Changed
- **Konten Hero, CTA Dinamis & Panduan Instalasi (`./js/landing-view.js`, `./css/landing.css`)**:
  - Memperbarui kalimat hero agar fokus pada pemantauan kalender bulanan/tahunan, info perubahan spreadsheet resmi, dan pengingat shift H-1 tanpa istilah teknis rotasi/grup.
  - Mengganti duplikasi blok logo di hero menjadi lencana konteks `Urea I B · Kalendar Shift`, menyisakan satu CTA dinamis sesuai perangkat (`Download APK` + pop-up panduan instalasi APK Android vs `Panduan Pasang PWA` + pop-up panduan Safari iPhone), dan mengembalikan ikon SVG inline `currentColor` di depan istilah berhuruf tebal pada panduan instalasi.
  - Memastikan toggle tema Gelap/Terang pada bagian `"Tampilan Aplikasi"` hanya memengaruhi kartu pratinjau (`[data-lp-preview-theme]` dengan token terisolasi `--mk-*`) tanpa mengubah tema halaman landing gelap.
  - Menampilkan kalender 1 bulan penuh Januari 2027 (`1`–`31`) pada pratinjau `Shift Bulanan` dan `Shift Tahunan`.
- **Header Fixed Anti-Bounce & Lebar Pill Bulan (`./css/styles.css`)**: Mengunci `.top-header` (`position: fixed`) dengan kompensasi padding atas `.main-content`, serta melebarkan `.month-label-btn` (`min-width: 132px`) agar `"SEPTEMBER"` muat stabil tanpa menggeser ukuran kapsul header.
- **Isolasi Token Warna Light Mode & Build Preview (`./css/styles.css`, `./css/landing.css`, `./vite.config.ts`, `./sw.js`)**: Memisahkan pemuatan stylesheet landing & PWA serta mengganti token warna pratinjau landing menjadi `--mk-shift-*` agar pratinjau `Terang` di Setup Wizard Langkah 3 tampil akurat sesuai Light Mode, sekaligus menambah guard `sw.js` dan dukungan multi-page Vite (`index.html` + `app.html`).
- **Versi & Migrasi (`v0.7.0`)**: Memperbarui `APP_VERSION` menjadi `v0.7.0`, cache Service Worker `myshift-urea1b-v0.7.0`, versi Android `versionCode 7` (`0.7.0`), serta migrasi `localStorage` dari `v0_6_0` ke `v0_7_0`.

## [0.6.0] - 2026-12-06

### Added
- **Konfigurasi Firebase Aktif (`urea1b-project-database`)**: Mengisi `FIREBASE_CONFIG` dan `vapidKey` resmi pada `./js/firebase-config.js` agar pendaftaran target `fcm_targets/{nik}_{deviceKey}`, perpindahan NIK otomatis saat **Ganti Personil**, antrean ulang diam-diam di latar belakang, serta navigasi `dayDetail` dari ketukan notifikasi berjalan aktif.
- **Pengirim Notifikasi Google Apps Script (`./gas/FcmNotifier.gs`)**: Menambahkan skrip siap tempel untuk spreadsheet Hub / Master Jadwal Presensi berbasis FCM HTTP v1 (`urea1b-project-database`) dengan pembacaan kredensial Service Account aman dari `PropertiesService.getScriptProperties()`, pembuatan JWT/OAuth2, pengelompokan perubahan per NIK, pembacaan `fcm_targets` aktif di Firestore `(default)`, pembersihan otomatis token tidak terdaftar, wrapper aman `notifyScheduleChangesSafely()`, serta fungsi cek & uji kirim ke NIK `2170057`.
- **Fondasi APK Android & Penjadwalan Pengingat Shift Lokal (`./android-wrapper/`, `./js/local-shift-notifier.js`)**: Menyiapkan proyek Capacitor Android (`com.urea1b.myshift`) lengkap dengan `AndroidManifest.xml`, `build.gradle`, `MainActivity.java` (*channel* notifikasi Android 8+), skrip salin aset `sync-web.mjs`, serta modul `./js/local-shift-notifier.js` yang menjadwalkan pengingat lokal **12 jam sebelum mulai shift** (`P`, `I`, `M`, `II`) dan **8 jam sebelum mulai Shift Sore (`S`)**, mengabaikan hari libur (`OFF` / `ND`), dan memperbarui jadwal otomatis saat ganti personil atau data jadwal berubah.

### Changed
- **Versi, Cache & Migrasi (`v0.6.0`)**: Memperbarui `APP_VERSION` menjadi `v0.6.0`, cache Service Worker menjadi `myshift-urea1b-v0.6.0` (termasuk precache `./js/local-shift-notifier.js` dan query aset `?v=0.6.0`), serta migrasi `localStorage` dari `v0_5_0` ke `v0_6_0`.

## [0.5.0] - 2026-12-06

### Added
- **Arsitektur & Inisialisasi Aman Firebase Cloud Messaging PWA (`./js/firebase-config.js`, `./js/fcm-service.js`)**: Menambahkan modul konfigurasi Firebase terpusat (`apiKey`, `authDomain`, `projectId`, `messagingSenderId`, `appId`, `vapidKey`, dan `firestoreDatabaseId`) beserta layanan notifikasi dorong berbasis Web Push dengan *guard* aman—saat konfigurasi masih kosong atau perangkat belum mendukung Web Push (misalnya iOS sebelum ditambahkan ke Layar Utama), aplikasi tetap berjalan mulus tanpa *error console* maupun crash.
- **Pengikatan Target Berbasis NIK Aktif & Perpindahan Atomik (`fcm_targets/{nik}_{deviceKey}`)**: Saat **Info Perubahan Jadwal** aktif dan izin notifikasi disetujui, perangkat didaftarkan pada dokumen Firestore untuk NIK aktif; ketika pengguna mengganti profil melalui **Ganti Personil**, ikatan NIK lama dilepas dan dipindahkan secara atomik (`writeBatch`) ke NIK baru; ketika toggle **Info Perubahan Jadwal** dimatikan, ikatan target pada NIK aktif dilepas bersih.
- **Antrean Ulang Latar Belakang Tanpa Indikator UI**: Menambahkan pemulihan otomatis dengan jeda bertahap eksponensial (`5s` hingga `300s`, serta pemicu `online` dan `visibilitychange`) apabila pendaftaran/perpindahan NIK gagal akibat jaringan lemah atau offline, tanpa memunculkan label teknis maupun status antrean di antarmuka.
- **Penanganan Push & Deep-Link di Service Worker (`./sw.js`)**: Menangani event `push` dan `notificationclick` tanpa mengganggu precache offline maupun alur *cold start*; ketukan notifikasi (baik dari latar belakang maupun saat aplikasi aktif) membuka fokus ke `myShift`, berpindah langsung ke bulan dan tanggal terkait, serta membuka bottom sheet detail tanggal (`dayDetail`). Notifikasi saat aplikasi terbuka juga menyegarkan jadwal/riwayat dan menampilkan toast interaktif yang dapat diketuk.

### Changed
- **Versi, Cache & Migrasi (`v0.5.0`)**: Memperbarui `APP_VERSION` menjadi `v0.5.0`, cache Service Worker menjadi `myshift-urea1b-v0.5.0` (menambahkan precache `./js/firebase-config.js` & `./js/fcm-service.js`, query aset `?v=0.5.0`), serta migrasi `localStorage` dari `v0_4_8` ke `v0_5_0`.
- **Bahasa Operator Bersih**: Menyempurnakan teks izin, pengingat, serta pesan notifikasi dalam bahasa Indonesia yang santai tanpa istilah teknis.

## [0.4.8] - 2026-12-06

### Added
- **Halaman Utama Browser Langsung ke Landing Page (`./js/landing-view.js`, `./landing.html`, `./css/landing.css`, `./js/landing.js`)**: Saat dibuka melalui browser biasa (non-standalone), aplikasi langsung menampilkan landing page scroll panjang sebagai halaman utama lengkap dengan ikon `myShift` pada judul sambutan, bahasa santai non-teknis, pratinjau UI autentik (`Shift Bulanan`, `Detail Tanggal`, `Shift Tahunan`, `Pengaturan`) dengan switcher Gelap/Terang, deretan Fitur Utama `01`–`06` yang dapat di-swipe horizontal di HP (`scroll-snap-type: x mandatory` + peek kartu kanan), tombol `Download APK` nonaktif bersih (tanpa teks "Segera Hadir"), panduan pasang Android & iOS, serta footer `© 2026 — Developed by FIKRI`. Mode standalone PWA tetap menjalankan alur inti aplikasi sesuai aturan cold start.

### Changed
- **Penyesuaian Skala Ikon Android vs iOS (`?v=0.4.8-1`)**: Menjaga aset ikon iOS (`apple-touch-icon.png`) tetap seimbang seperti semula, sambil menyesuaikan ulang skala `icon-192.png` / `icon-512.png` (`84%`) dan safe zone `icon-maskable-512.png` (`66%`) agar lebih proporsional di launcher Android/Samsung (tetap lebih besar dari sebelum v0.4.8), beserta cache Service Worker `myshift-urea1b-v0.4.8-1`.
- **Urutan Opsi Tema Seragam (`Otomatis` → `Terang` → `Gelap`)**: Menyeragamkan urutan tombol tema di `Setup Wizard` dan `Pengaturan` dengan binding nilai eksplisit (`auto`, `light`, `dark`).
- **Kapsul Month Picker Header Lebih Ramping**: Memperkecil lebar kapsul month picker (`min-width: 104px; max-width: 134px; padding: 0 11px`) agar proporsional tanpa ruang kosong berlebih sambil tetap aman menampung `SEPTEMBER`, `NOVEMBER`, dan `DESEMBER`.
- **Versi, Cache & Migrasi (`v0.4.8`)**: Memperbarui `APP_VERSION` ke `v0.4.8`, cache Service Worker menjadi `myshift-urea1b-v0.4.8-1` (termasuk precache `landing-view.js`/`landing.html`/`css/landing.css`/`js/landing.js`), migrasi `localStorage` dari `v0_4_7` ke `v0_4_8`, serta menyertakan `landing.html` pada staging GitHub Pages.

### Fixed
- **Bottom Sheet Detail Shift (`dayDetail`) Tampil Penuh & Scroll Lancar**: Memperbaiki `flex: 1 1 auto` pada `.modal-body` non-picker dan `max-height` `.modal-panel` agar seluruh rincian tanggal (`Status Shift`, `Jam Kerja`, `Jadwal Awal`, `Data Asli`, dan `Riwayat Perubahan`) tampil penuh tanpa terpotong tipis di bawah layar serta dapat di-scroll lancar dengan gestur swipe-down terkendali sama seperti modal `Ganti Personil`.
- **Fokus Input Pencarian Ganti Personil**: Menghilangkan garis/kotak putih pada `:focus` / `:focus-visible` `.text-input` (`#modal-person-search` & `#onboarding-search`) dan menggantinya dengan ring fokus emerald selaras tema.
- **Aturan Cold Start Tegas**: Memastikan cold start setelah force close wajib membuka `Setup Wizard` dari langkah 1 dengan membersihkan draft parsial jika setup belum selesai, dan wajib membuka beranda `Shift Bulanan` jika setup sudah selesai.

## [0.4.7] - 2026-12-05

### Fixed
- **Jarak Bawah Nyaman `14px` (`.bottom-nav` & `.wizard-footer`)**: Menaikkan `--bottom-nav-safe-pad` dari `8px` menjadi `14px` (tanpa `env(safe-area-inset-bottom, ...)`) serta menaikkan padding bawah `.wizard-footer` (`padding: 12px 18px 14px;`) sambil menjaga `.wizard-footer-inner` bersih (`padding: 0; margin: 0 auto;`) dan kompensasi `.main-content` proporsional agar lebih nyaman untuk gestur bawah iPhone 13 maupun Android.
- **Penghapusan Total Balok Hitam Bawah di `Shift Bulanan` & `Setup Wizard` (iPhone 13 Standalone)**: Menghapus `min-height: -webkit-fill-available` pada `html, body, .app-root` dan `height: 100%` pada `.wizard-screen` yang di mode standalone iOS WebKit membuat viewport halaman 1-layar berhenti lebih pendek dari `100lvh`; menggantinya dengan `min-height: 100lvh` serta menambahkan *bottom bleed guard* nol-tata-letak `::after` berwarna `var(--bg-nav)` di bawah `.bottom-nav` dan `.wizard-footer` agar tidak muncul celah atau balok hitam baik saat diam maupun saat layar digeser.

### Changed
- **Versi, Cache & Migrasi (`v0.4.7`)**: Memperbarui `APP_VERSION` ke `v0.4.7`, cache Service Worker menjadi `myshift-urea1b-v0.4.7` (query favicon `?v=0.4.3` tetap utuh), dan migrasi `localStorage` dari `v0_4_6` ke `v0_4_7`.

## [0.4.6] - 2026-12-05

### Fixed
- **Jarak Bawah Konsisten 8px Murni (`.bottom-nav` & `.wizard-footer`)**: Mengatur `--bottom-nav-safe-pad: 8px` tanpa perhitungan `env(safe-area-inset-bottom, ...)` agar jarak bawah di iPhone 13 maupun Android konsisten tepat `8px`, serta menyelaraskan `.wizard-footer` (`padding: 8px 18px 8px`) dan `.wizard-footer-inner` (`padding: 0; margin: 0 auto;`) tanpa celah gelap tambahan di bawah.
- **Penjajaran Batas Atas `.wizard-topbar` dengan `.top-header`**: Menyamakan `min-height: calc(var(--header-height) + max(6px, env(safe-area-inset-top, 0px)))` dan padding atas `.wizard-topbar` dengan `.top-header` halaman utama sambil mempertahankan scroll lock `is-wizard-page` + `.wizard-screen` (`position: fixed; inset: 0`).
- **Penyeragaman Tinggi & Scroll Internal Semua Modal**: Menyeragamkan seluruh `.modal-panel` (`height: min(68dvh, 520px); max-height: 100%; display: flex; flex-direction: column; overflow: hidden`) yang terpusat vertikal melalui `.modal-backdrop` (`align-items: center`) di portal `#modal-root`, dengan `.modal-body` scrollable independen (`flex: 1 1 0; min-height: 0; overflow-y: auto`) agar seluruh modal memiliki standar dimensi sama dan bebas terpotong.

### Changed
- **Versi, Cache & Migrasi (`v0.4.6`)**: Memperbarui `APP_VERSION` ke `v0.4.6`, cache Service Worker menjadi `myshift-urea1b-v0.4.6` (query favicon `?v=0.4.3` tetap utuh), dan migrasi `localStorage` dari `v0_4_5` ke `v0_4_6`.

## [0.4.5] - 2026-12-05

### Fixed
- **Setup Wizard Anti-Melorot & Bebas Celah Bawah di iPhone 13 Standalone**: Mengubah `.wizard-screen` dari tinggi in-flow `100dvh` menjadi `position: fixed; inset: 0; height: 100%;` disertai kunci scroll dokumen (`html.is-wizard-page, body.is-wizard-page { overflow: hidden; height: 100%; }`), scroll internal terkendali di `.wizard-body` (`overscroll-behavior-y: contain`), dan kontainer `.wizard-footer` / `.wizard-footer-inner` berlatar `--bg-nav` rata ke tepi bawah (`max(12px, calc(env(safe-area-inset-bottom, 0px) - 6px))`) agar tombol `"Mulai Pengaturan →"` terkunci stabil tanpa ikut bergeser atau menyisakan ruang gelap di bawahnya.
- **Safe-Area Atas & Bawah iPhone 13 Standalone (`.bottom-nav`, `.top-header`, `.app-root`)**: Menambahkan fallback `min-height: -webkit-fill-available` pada `html, body, .app-root`, mengoptimalkan `--bottom-nav-safe-pad` (`max(8px, calc(env(safe-area-inset-bottom, 0px) - 6px))`) agar celah bawah di iPhone 13 tidak terlalu tebal (`28px` di iPhone 13 dengan tetap menjaga `8px` simetris di Android), menyelaraskan `padding-bottom` `.main-content` & `scroll-padding-bottom`, serta merapikan jarak atas `.top-header` dan `.wizard-topbar` agar lebih proporsional terhadap notch/status bar iPhone 13.
- **Guard Modal Saat Personil Kosong / Wizard**: Menambahkan reset `activeModal = null` dan guard `!person` di `renderModal()` untuk mencegah potensi error jika modal aktif tersisa saat masuk Setup Wizard.

### Changed
- **Versi, Cache & Migrasi (`v0.4.5`)**: Memperbarui `APP_VERSION` ke `v0.4.5`, cache Service Worker menjadi `myshift-urea1b-v0.4.5` (query favicon `?v=0.4.3` tetap utuh), dan migrasi `localStorage` dari `v0_4_4` ke `v0_4_5`.

## [0.4.4] - 2026-12-05

### Fixed
- **Bebas Ruang Gelap Bawah & Simetri Atas-Bawah Bottom Nav (iPhone 13 & Android)**: Menyelaraskan tinggi penuh `min-height: 100dvh` dan warna latar kanvas solid pada seluruh rantai `html` → `body` → `.app-root` / `.wizard-screen` / `.install-gate-wrap`, menyeimbangkan `.bottom-nav` (`padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px))` dengan `8px` ruang atas di atas ikon dan `8px` ruang bawah di bawah label), serta menyesuaikan `padding-bottom` dan `scroll-padding-bottom` `.main-content` agar bebas ruang gelap kosong berlebih di bawah.
- **Penyempurnaan Batas Safe Area Atas & Modal Bebas Blur**: Mengatur jarak aman atas `.top-header`, `.wizard-topbar`, dan `.modal-backdrop` di bawah notch iPhone 13 agar tidak terlalu turun, serta menjaga seluruh modal tetap terpusat vertikal melalui portal `#modal-root` langsung di bawah `document.body` tanpa efek blur.

### Changed
- **Urutan Keterangan Kode Shift**: Menata ulang urutan legenda di `Shift Bulanan` menjadi `P` (Pagi), `S` (Sore), `M` (Malam), `OFF` (Libur), `I` (Lembur Pagi), `II` (Lembur Malam), dan indikator perubahan belum dibaca dengan jarak baris kompak.
- **Ikon Logo Apple di Panduan iPhone**: Mengganti ikon ponsel generik pada bagian panduan iPhone (Safari) dengan ikon SVG logo Apple (`currentColor`) yang proporsional dan sejajar dengan baris judul.
- **Versi, Cache & Migrasi (`v0.4.4`)**: Memperbarui `APP_VERSION` ke `v0.4.4`, cache Service Worker menjadi `myshift-urea1b-v0.4.4` (tetap mempertahankan query favicon `?v=0.4.3`), serta migrasi `localStorage` dari `v0_4_3` ke `v0_4_4`.

## [0.4.3] - 2026-12-05

### Fixed
- **Penguncian Layout iOS PWA & Bottom Navigation Flush**: Merapikan tinggi kontainer akar (`min-height: 100dvh`), menghilangkan double padding bawah pada `.main-content` dan `.year-grid`, serta mengunci `.bottom-nav` rata ke dasar layar menyatu penuh dengan `env(safe-area-inset-bottom)` tanpa celah kosong berlebih di atas home indicator iPhone 13+.
- **Transisi Splash Screen Bersih (Tanpa Splash Ganda)**: Menjadikan `#app-splash` full-screen solid gelap (`#090a0b`, `100dvh`, `z-index: 9999`) dengan transisi `opacity` murni langsung di atas `.app-root` yang sudah ter-render bertema tepat sejak *pre-paint*, menghilangkan jeda splash kedua maupun celah putih di tepi bawah iPhone.
- **Portal & Posisi Tengah Modal**: Memastikan seluruh modal/dialog dirender lewat portal `#modal-root` langsung di bawah `document.body` (`z-index: 9990`, bebas `backdrop-filter`) dan terpusat vertikal secara nyaman di dalam batas safe-area atas & bawah (termasuk selama Wizard Setup Awal).
- **Navigasi Tombol Back Single-Level ke Beranda**: Menyelaraskan tombol Back kiri atas dan gestur/tombol Back perangkat agar menutup modal terlebih dahulu, dan dari halaman sekunder mana pun (`Shift Tahunan`, `Pengaturan`, `Riwayat Perubahan`) selalu kembali langsung ke beranda `Shift Bulanan` tanpa memantul antar-tab sekunder.

### Changed
- **Header Simetris Halaman Sekunder**: Menambahkan header atas seimbang (`1fr auto 1fr`) dengan tombol Back kiri atas pada `Pengaturan` (judul `Pengaturan` terpusat tanpa subjudul duplikat) serta pada `Shift Tahunan` (pemilih tahun `< 2027 >` terpusat di tengah dan dropdown `Grup` di kanan).
- **Revisi Redaksi & Bahasa Antarmuka**: Memperbarui deskripsi utama (`Cek jadwal shift bulanan, tahunan, dan riwayat perubahan`), mengganti istilah `data pusat` menjadi `spreadsheet schedule shift`, `Pola tetap ...` menjadi `Jadwal shift tahunan beserta tanggal merah`, `pengingat shift`/`pengingat masuk` menjadi `pengingat jadwal shift`/`pengingat jadwal`, menyederhanakan label `Personil TKO Shift` menjadi `Personil`, memendekkan label tema menjadi `Tema` tanpa keterangan tambahan, serta membersihkan judul `Pratinjau Langsung` tanpa `— JANUARI` maupun pil `Urea 1B`.
- **Pembersihan Aset & Dead Code (`v0.4.3`)**: Menghapus sisa berkas ikon unggahan lama di `public/assets/aistudio/`, menambahkan query cache-busting `?v=0.4.3` pada seluruh ikon/favicon/manifest, menghapus kelas CSS, ikon SVG, dan state `previousView` yang tidak lagi terpakai, serta memperbarui cache Service Worker menjadi `myshift-urea1b-v0.4.3` dengan migrasi `localStorage` dari `v0_4_2` ke `v0_4_3`.

## [0.4.2] - 2026-12-04

### Fixed
- **Stabilitas Ketikan Pencarian Personil (Anti-Reset Keyboard Mobile)**: Memisahkan render wadah daftar personil (`#wizard-personnel-list` dan `#modal-personnel-list`) agar elemen `<input>` (`#onboarding-search` dan `#modal-person-search`) tetap terpasang di DOM tanpa *remount* maupun pemanggilan `.focus()`/`.setSelectionRange()` paksa setiap ketikan, mencegah keyboard angka/huruf di Android dan iOS melompat atau ter-reset saat mencari NIK/nama.
- **Viewport Safe-Area & Bottom Bar iPhone**: Menetapkan `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`, menambahkan `scroll-padding-bottom` pada `html`, serta menaikkan ukuran font `.text-input` ke `16px` agar kolom pencarian tidak memicu *auto-zoom* di iOS Safari.

### Changed
- **Kerapatan Sel Shift Bulanan & Outline Kotak Shift Tahunan**: Merapatkan tinggi sel kalender bulanan (`58px` mobile / `68px` desktop) dengan jarak angka tanggal dan pil shift lebih proporsional tanpa mengecilkan font `Shift Bulanan`, serta memberi *outline* `1px solid` dan peningkatan skala font pada seluruh kartu `Shift Tahunan` (termasuk judul bulan `15.5px`, kode tanggal/shift, dan daftar tanggal merah).
- **Skala Readability Label Mobile & Ikon Legenda Baru**: Memperbesar label tab bawah (`12px`), legenda (`13px`), banner cache (`12.5px`), footer kalender (`13px`), riwayat, dan detail modal agar lebih nyaman dibaca di layar HP, serta memperbarui ikon `Keterangan Kode Shift` menjadi swatch tag biru-zamrud dua nada berkontras tinggi untuk Light & Dark Mode.
- **Panduan Install HP Bahasa Indonesia Penuh**: Menyusun ulang panduan pemasangan khusus HP (iPhone Safari 4 langkah & Android Chrome 3 langkah) dengan nomor urut `1`–`4`/`1`–`3`, ikon header iPhone perak dan Android hijau, serta ikon SVG inline `currentColor` tepat di depan kata kunci berhuruf tebal.
- **Versi & Service Worker (`v0.4.2`)**: Memperbarui `APP_VERSION` ke `v0.4.2`, cache Service Worker `./sw.js` ke `myshift-urea1b-v0.4.2`, dan migrasi kunci `localStorage` dari `v0_4_1` ke `v0_4_2`.

## [0.4.1] - 2026-12-04

### Fixed
- **Freeze Tab Navigasi Bawah di iOS & Android**: Memindahkan elemen `.bottom-nav` ke kontainer sibling independen (`#bottom-nav-root`) di luar `#app` dan menghapus properti `transform` dari animasi `appFadeIn` sehingga `position: fixed; bottom: 0; left: 0; right: 0; z-index: 40` mengacu langsung ke viewport utama tanpa gangguan ancestor `overflow`, `transform`, `filter`, atau `backdrop-filter`.
- **Padding Konten Bawah & Ruang Modal Mobile**: Menambah bottom clearance `.main-content` dan `.year-grid` (`Shift Tahunan`) agar baris/kartu terbawah tidak tertutup bottom bar, menghapus `backdrop-filter` blur bertumpuk, serta merapatkan seluruh modal mobile tepat ke dasar layar tanpa ruang kosong berlebih (tetap mempertahankan tinggi stabil modal pencarian personil).

### Changed
- **Penyederhanaan Ikon Aplikasi & Swatch Coklat Kayu**: Mengembalikan komposisi ikon garis terbuka kalender + jam yang lega dengan 4 pil warna shift berbeda (`#10b981`, `#f59e0b`, `#8b5cf6`, `#f43f5e`) dan nada monokrom bervariasi yang jelas terlihat pada Light Mode maupun Dark Mode; menghilangkan bingkai tebal pada ikon dan wadahnya, membiarkan masking iOS/Android bekerja alami, memperbarui seluruh `./assets/icons/`, `./assets/splash/`, serta mengubah ikon swatch legenda menjadi coklat kayu (`#8b5a2b` / `#92400e`).
- **Ikon SVG Tombol Wizard & Panduan Install Khusus HP**: Menambahkan ikon SVG `currentColor` kontras tinggi pada seluruh tombol wizard 4 langkah (`Mulai Pengaturan`, `Kembali`, `Lanjut`, `Selesai & Masuk`) dan memfokuskan halaman panduan pemasangan khusus HP (**iPhone Safari** & **Android Chrome**) lengkap dengan ikon SVG per langkah.
- **Bahasa Operator & Penghapusan Simbol Titik (`•`)**: Menyederhanakan istilah teknis ke bahasa operator yang lugas, menghapus simbol titik (`•`) di seluruh teks/subjudul/pratinjau, menyeragamkan banner status menjadi `Menampilkan cache lokal (Sync DD/MM/YYYY HH:mm)`, serta memperbarui Service Worker `./sw.js` ke `myshift-urea1b-v0.4.1`.

## [0.4.0] - 2026-12-03

### Added
- **Gerbang Install PWA (`standalone` vs Browser Biasa)**: Saat dibuka melalui browser biasa, aplikasi menampilkan poster panduan instalasi (iOS Safari *Add to Home Screen* serta tombol install `beforeinstallprompt` untuk Android/Desktop). Splash screen kustom (`#app-splash` + `apple-touch-startup-image`) kini khusus berjalan pada PWA iOS ter-install sehingga Android/Samsung bebas *double splash*.
- **Wizard Setup Awal Layar Penuh 4 Langkah (`100dvh`)**: Menggantikan pop-up onboarding dengan alur terpadu: (1) sambutan `myShift`, (2) pilih profil personil TKO Shift dengan pencarian langsung, (3) pemilih tema (`Gelap`/`Terang`/`Otomatis`) lengkap dengan pratinjau kartu langsung, dan (4) pengaturan notifikasi perubahan jadwal + pengingat H-1 (mencoba izin notifikasi browser dengan aman serta penjelasan transparan batasan web statis tanpa push server), disertai tombol **"Buka Ulang Setup Awal"** di tab `Pengaturan`.
- **Deteksi Perubahan Jadwal & Pengingat H-1**: Membandingkan snapshot GAS Hub sebelumnya vs terbaru saat sinkronisasi (`detectPersonScheduleChanges`) serta mengecek jadwal besok (`checkHMinus1Reminder`), menampilkan toast dalam aplikasi dan notifikasi sistem bila diaktifkan serta diizinkan.
- **Ikon Multi-Warna Baru & Maskable Icon**: Pembaruan `./assets/icons/` (termasuk `./assets/icons/icon-maskable-512.png`) bergaya kalender cool slate (`#cbd5e1`/`#94a3b8` + stroke `#334155`, tanpa putih `#ffffff` maupun hitam pekat), cincin metalik, jam perak, dan pil jadwal multi-warna (`#10b981`, `#38bdf8`, `#f59e0b`, `#fb7185`), serta regen set splash iOS `1170x2532`+.

### Changed
- **Penyempurnaan Layout iOS 13+**: Header diturunkan lebih aman di bawah *notch* (`env(safe-area-inset-top)` + padding tambahan), `backdrop-filter` blur bertumpuk pada header dan bottom bar dihapus agar *scrolling* mulus, serta modal pencarian ganti personil dikunci ke tinggi tetap (`height: min(72dvh, 560px)`) agar tidak menyusut saat mengetik.
- **Pembersihan Teks Deskripsi Shift & Legenda**: Menghapus seluruh karakter pemisah `"•"` dan kata `"Posisi"` berulang pada keterangan shift/riwayat (`Lembur 4 Jam ...`), menghapus duplikasi judul kode dengan deskripsi (`TRAINING`, `SPPD`), tidak menambahkan keterangan ekstra pada sel teks bebas (`LIBURAN`, `PATIGENI`, `SINERGI`), merangkum legenda `OFF` menjadi `"Libur"`, serta mengubah ikon palet legenda menjadi krem (`#f3e5ab` / `#fde68a`).
- **Service Worker & Cache Schema (`v0.4.0`)**: Pembaruan `CACHE_NAME` menjadi `myshift-urea1b-v0.4.0` dengan precache `icon-maskable-512.png` dan migrasi otomatis kunci `localStorage` ke `v0_4_0`.

## [0.3.0] - 2026-12-03

### Added
- Service Worker `./sw.js` (`CACHE_NAME = 'myshift-urea1b-v0.3.0'`) untuk precache aset statis offline, pembersihan cache lama saat `activate`, serta bypass jaringan langsung untuk endpoint Google Apps Script Hub.
- Manajemen *History Stack* (`history.replaceState`, `history.pushState`, `popstate`) agar tombol Back iOS/Android menutup modal, keluar dari halaman `Riwayat`, atau kembali ke tab awal tanpa menutup aplikasi secara mendadak.
- Parser sel shift non-templat (`parseShiftCell`): mempertahankan `rawValue`, menormalisasi tukar shift murni (`I / II` -> `I/II`), menandai lembur 4 jam (`4 jam`/`4j`, termasuk kombinasi seperti `M/II 4 JAM ASS`) dengan lencana `+` (`M+`, `P+`) dan jam spesifik (`15:00–19:00` untuk `P`, `19:00–23:00` untuk `M`), serta menandai perubahan posisi non-templat (`II DCS 2`, `M SPV`) dengan lencana `*`.
- Dukungan penuh `CUBES` (*Cuti Besar*) beserta pengelompokan warna cuti/izin (`CUTI`, `CUBES`, `SAKIT`, `IZIN`, `DISPEN`/`DISPENSASI`, `SPPD`), serta prioritas data `holidays` dari JSON GAS Hub dengan fallback bawaan mulai 2027.
- Set ikon baru berbasis garis monokrom adaptif tema dengan aksen pil hijau zamrud bersih dan set splash screen iOS khusus resolusi baseline iPhone 13 (`1170x2532` hingga `1290x2796`).

### Changed
- Pemisahan total logika **Shift Tahunan** dari jadwal GAS Hub menjadi rotasi deterministik 28 hari kontinu (`P`, `S`, `M`, `OFF` saja, tanpa `I`/`II`) berbasis `Math.floor(Date.UTC(year, monthIndex, day) / 86400000)` dengan acuan `2027-01-01`.
- Penyempurnaan layout iOS 13+ (`env(safe-area-inset-top)` pada header, bottom bar `fixed` dengan `env(safe-area-inset-bottom)`), sel kalender lebih tinggi dengan kode shift merapat di tepi bawah, tipografi lebih tegas, serta peningkatan kontras lencana shift pada Dark Mode.
- Peningkatan mekanisme sinkronisasi: tombol refresh otomatis nonaktif selama fetch (timeout 15 detik), cooldown anti-spam 5 detik, satu slot toast terpusat di bawah header dengan reset timer otomatis, fallback pencocokan nama ternormalisasi jika NIK belum cocok, serta indikator mode cache lokal saat offline/gagal fetch.
- Pembaruan footer/kredit menjadi `© 2026 — Developed by FIKRI` serta penghapusan bagian `Simulasi Tanggal Hari Ini` dan `Reset Data` dari tab `Pengaturan`.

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
