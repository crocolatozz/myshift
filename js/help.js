/**
 * myShift — Schedule Shift Urea 1B
 * Isi halaman Bantuan. Setiap fitur yang berubah harus ikut diperbarui di sini.
 */

import { getShiftCategoryClass, parseShiftCell } from './data.js';
import { iconSvg } from './icons.js';

const pill = (code, extra = '') => {
  const { badge, category } = parseShiftCell(code);
  return `<span class="shift-pill ${getShiftCategoryClass(category)} ${extra}">${badge}</span>`;
};
const pic = (html, cls = '') => `<div class="help-pic ${cls}">${html}</div>`;
const steps = (...items) => `<ol class="help-steps">${items.map((item) => `<li>${item}</li>`).join('')}</ol>`;
const circle = (icon, isTarget) =>
  `<span class="icon-btn-circle ${isTarget ? 'help-target' : ''}">${iconSvg(icon, 19)}</span>`;
// Nama tab dan tombol berikon ditulis bersama ikonnya; menu HP dan tombol teks tetap polos
const ref = (icon, label) => {
  const [first, ...rest] = label.split(' ');
  return `<b class="help-ref"><span>${iconSvg(icon, '1.2em')} ${first}</span> ${rest.join(' ')}</b>`.replace(' </b>', '</b>');
};
// Tombol yang hanya berupa ikon; namanya untuk pembaca layar
const button = (icon, name) => `<b class="help-ref" role="img" aria-label="${name}">${iconSvg(icon, '1.2em')}</b>`;
const TAB = {
  mine: ref('tab-mine', 'Shift Saya'),
  people: ref('tab-monthly', 'Shift Bulanan'),
  yearly: ref('tab-yearly', 'Shift Tahunan'),
  settings: ref('tab-settings', 'Pengaturan'),
};
// Tiruan header: tombol yang dimaksud diberi cincin hijau
const header = (left, title, right, target) =>
  pic(`${circle(left, target === 'left')}<b>${title}</b>${circle(right, target === 'right')}`, 'is-header');
const day = (date, code, { dot = false, red = false, gold = false, joint = false } = {}) =>
  `<span class="help-day"><span class="${red ? 'is-red' : ''} ${joint ? 'is-joint' : ''}">${date}${dot ? '<i class="day-change-dot"></i>' : ''}</span>${pill(code, gold ? 'is-gold' : '')}</span>`;
const toggle = (label, isOn) =>
  pic(`<b>${label}</b><span class="switch-btn ${isOn ? 'is-on' : ''}"><span class="switch-knob"></span></span>`, 'is-header');

// Jam diambil dari parser yang sama dengan kalender, jadi tidak bisa berbeda
const codeRow = (codes, name, note = '') => {
  const hours = parseShiftCell(codes[0]).hours.replace(/ \(\+4 Jam\)$/, '');
  const text = note || (/^\d/.test(hours) ? hours : '');
  return `<div class="help-code"><span>${codes.map((code) => pill(code)).join('')}</span><span><b>${name}</b>${text ? `<small>${text}</small>` : ''}</span></div>`;
};
const codeGroup = (title, rows, note = '') =>
  `<h3>${title}</h3>${note ? `<p>${note}</p>` : ''}${pic(rows.map((row) => codeRow(...row)).join(''), 'is-list')}`;

// Kode yang tulisannya sudah jelas: cukup judul, tanpa keterangan satu per satu
const codeList = (title, note, codes) =>
  `<h3>${title}</h3><p>${note}</p>${pic(codes.map((code) => pill(code)).join(''), 'help-codes')}`;

const CODES_HTML = [
  codeGroup('Shift biasa', [
    [['P'], 'Pagi'],
    [['S'], 'Sore'],
    [['M'], 'Malam'],
    [['OFF'], 'Libur'],
    [['ND'], 'Normal Day'],
  ]),
  codeGroup('Lembur', [
    [['I'], 'Lembur Pagi'],
    [['II'], 'Lembur Malam'],
    [['P+'], 'Pagi, lembur 4 jam sesudahnya'],
    [['M+'], 'Malam, lembur 4 jam sebelumnya'],
  ]),
  codeGroup(
    'Tanda * (posisi lain)',
    [[['P*', 'S*', 'M*', 'I*', 'II*'], 'Bertugas di posisi lain', 'Jamnya sama dengan kode tanpa *']],
    'Umumnya sepanjang shift. Khusus S* bisa hanya 4 jam, sisanya di posisi sendiri. Ketuk tanggalnya untuk melihat rinciannya.'
  ),
  codeGroup(
    'Tanda / (tukar shift)',
    [
      [['P/S'], 'Jadwal awal Pagi, tukar ke Sore'],
      [['M/II'], 'Jadwal awal Malam, jadi Lembur Malam'],
      [['P/S*'], 'Tukar ke Sore, di posisi lain'],
    ],
    'Kiri jadwal awal, kanan yang dijalani. Jam dan warnanya mengikuti yang kanan, berlaku untuk semua pasangan kode.'
  ),
  '<h3>OFF masuk (OM)</h3><p>Yang tampil kode shiftnya. Misalnya <b>II OM</b> di file jadwal tampil sebagai <b>II</b>.</p>',
  codeList('Cuti, izin, dan sakit', 'Tidak masuk pada hari itu.', ['CUTI', 'CUBES', 'IZIN', 'SAKIT', 'OPNAME']),
  codeList('Kegiatan dan dispensasi', 'Tidak bertugas di shift pada hari itu.', [
    'TRAINING', 'SERTIFIKASI', 'WORKSHOP', 'SPPD', 'DISPEN', 'SINERGI', 'SPKG', 'PUK', 'PATIGENI',
  ]),
  '<p>Tulisan lain di file jadwal ditampilkan apa adanya.</p>',
].join('');

const REENABLE_NOTE =
  '<p>Lakukan ini hanya untuk update dari tombol di myShift, lalu <b>nyalakan lagi</b> setelah selesai.</p>';

/** only: 'android' atau 'ios' bila pertanyaannya tidak berlaku di HP lain */
export function getHelpGroups({ isIos = false, isApk = false } = {}) {
  const groups = [
    {
      title: 'Dasar',
      icon: 'tab-monthly',
      items: [
        { id: 'kode', words: 'singkatan warna lembur cuti izin sakit dinas training', q: 'Apa arti semua kode shift?', a: CODES_HTML },
        {
          id: 'bulan', words: 'ganti geser pilih tahun depan',
          q: 'Bagaimana pindah bulan?',
          a: `${pic(`${iconSvg('chevron-left', 18)}<b class="help-target is-text">FEBRUARI</b>${iconSvg('chevron-right', 18)}`)}
            <p>Geser kalender ke kiri atau kanan, atau ketuk panahnya. Ketuk <b>nama bulan</b> untuk memilih bulan dan tahun sekaligus.</p>
            <p>Tombol <b>Hari ini</b> muncul saat Anda berada di bulan lain.</p>`,
        },
        {
          id: 'rincian', words: 'detail posisi jabatan',
          q: 'Bagaimana melihat jam kerja satu tanggal?',
          a: `${pic(`${day(8, 'P')}${day(9, 'P+')}${day(10, 'S*')}`)}
            <p>Ketuk tanggalnya di ${TAB.mine}. Di situ ada jam kerja, posisi, riwayat perubahan tanggal itu, dan tombol ${ref('group', 'Formasi Shift')} untuk melihat siapa saja yang bertugas.</p>`,
        },
        {
          id: 'titik', words: 'bulatan notif tanda baru belum dibaca',
          q: 'Apa arti titik merah dan titik hijau?',
          a: `${pic(`${day(8, 'I', { dot: true })}<span class="icon-btn-circle">${iconSvg('expand', 19)}<i class="new-dot"></i></span>`)}
            <p><b>Merah</b>: ada perubahan jadwal yang belum dibaca. Hilang setelah tanggalnya dibuka.</p>
            <p><b>Hijau</b>: ada fitur baru. Hilang setelah tombolnya dibuka.</p>`,
        },
        {
          id: 'perbarui', words: 'refresh update sync sinkron muat ulang tarik',
          q: 'Bagaimana memperbarui jadwal?',
          a: `${header('tab-history', 'FEBRUARI', 'refresh', 'right')}
            <p>Di ${TAB.mine}, tarik kalender ke bawah atau ketuk ${button('refresh', 'Perbarui jadwal')} di kanan atas. Jadwal juga diperbarui sendiri saat aplikasi dibuka.</p>`,
        },
        {
          id: 'ganti', words: 'ubah nama nik orang akun gelap terang dark mode warna',
          q: 'Bagaimana ganti personil atau tema?',
          a: `<p>Buka ${TAB.settings}. Ketuk <b>Ganti</b> di Personil Aktif untuk memilih nama lain; kalender, notifikasi, dan pengingat ikut berganti.</p>
            <p>Tema bisa Otomatis (mengikuti HP), Terang, atau Gelap.</p>`,
        },
      ],
    },
    {
      title: 'Jadwal rekan dan grup',
      icon: 'group',
      items: [
        {
          id: 'bertugas', words: 'formasi masuk hari ini jaga teman',
          q: 'Siapa yang sedang bertugas sekarang?',
          a: `${header('group', 'FEBRUARI', 'expand', 'left')}
            ${steps(
              `Buka ${TAB.people}, ketuk ${button('group', 'Formasi Shift')} di kiri atas.`,
              'Yang tampil adalah shift yang sedang berjalan. Pilih Pagi, Sore, atau Malam untuk shift lain.',
              'Ganti tanggalnya lewat panah, atau geser daftarnya.'
            )}`,
        },
        {
          id: 'rekan', words: 'teman orang lain semua personil',
          q: 'Bagaimana melihat jadwal rekan?',
          a: `${pic(`<span class="help-name">Andi Contoh</span>${pill('P')}<span class="help-target is-text">${pill('S')}</span>${pill('M')}`)}
            <p>Buka ${TAB.people}, geser tabelnya untuk tanggal lain. Ketuk kode shift seorang rekan untuk melihat rinciannya.</p>`,
        },
        {
          id: 'penuh', words: 'fullscreen full screen landscape miring besar putar',
          q: 'Bagaimana melihat tabel layar penuh?',
          a: `${header('group', 'FEBRUARI', 'expand', 'right')}
            <p>Di ${TAB.people}, ketuk ${button('expand', 'Layar penuh')} di kanan atas lalu miringkan HP. Kunci putar layar tidak perlu dimatikan.</p>
            <p>Tombol keluar, ganti bulan, dan Hari ini ada di sisi kanan tabel.</p>`,
        },
        {
          id: 'setahun', words: 'fullscreen full screen tahunan pola rotasi 28 hari',
          q: 'Bagaimana melihat setahun untuk 4 grup?',
          a: `${pic('<b class="help-chip">Grup A</b><b>2027</b>' + circle('expand', true), 'is-header')}
            <p>Di ${TAB.yearly}, ketuk ${button('expand', 'Layar penuh')} di kanan atas lalu miringkan HP.</p>
            <p>Geser tabelnya untuk tanggal lain. Ketuk <b>A</b>, <b>B</b>, <b>C</b>, atau <b>D</b> di kiri untuk mewarnai menurut grup itu. Ketuk tanggal untuk melihat shift keempat grup di hari itu.</p>`,
        },
        {
          id: 'beda', words: 'tidak sama salah rotasi',
          q: 'Kenapa Shift Tahunan beda dengan Shift Saya?',
          a: `<p>${TAB.yearly} hanya menampilkan rotasi baku grup. Lembur, tukar shift, dan cuti tidak ada di sana.</p>
            <p>Jadwal yang berlaku untuk Anda ada di ${TAB.mine}.</p>`,
        },
      ],
    },
    {
      title: 'Fitur tambahan',
      icon: 'palette',
      items: [
        {
          id: 'riwayat', words: 'history log ubah berubah',
          q: 'Di mana riwayat perubahan jadwal saya?',
          a: `${header('tab-history', 'FEBRUARI', 'refresh', 'left')}
            <p>Di ${TAB.mine}, ketuk ${button('tab-history', 'Riwayat perubahan')} di kiri atas. Isinya perubahan pada bulan yang sedang dibuka, lengkap dengan kode lama dan barunya.</p>
            <p>Ketuk <b>Tandai Semua Dibaca</b> untuk menghilangkan semua titik merah bulan itu.</p>`,
        },
        {
          id: 'gold', words: 'kuning emas libur tanggal merah off masuk',
          q: 'Apa arti kode berwarna gold?',
          a: `${pic(`${day(17, 'M', { red: true, gold: true })}${day(18, 'P', { gold: true })}`)}
            <p>Gold menandai shift masuk di <b>tanggal merah</b> atau <b>cuti bersama yang sudah resmi</b>, juga masuk saat jadwal aslinya <b>OFF</b>.</p>
            <p>Nyalakan di ${TAB.settings}, bagian Tema, <b>Kode Shift Gold</b>.</p>`,
        },
        {
          id: 'cuti-bersama', words: 'bintang * libur tanggal merah surat keputusan resmi',
          q: 'Apa arti tanda * di tanggal?',
          a: `${pic(`${day(9, 'P', { joint: true })}${day(9, 'P', { joint: true, red: true })}`)}
            <p>Tanda * berarti <b>cuti bersama</b>.</p>
            <ul class="help-steps">
              <li><b>Warnanya sama dengan tanggal biasa</b>: masih menunggu surat keputusan perusahaan. Lemburnya dihitung seperti hari biasa.</li>
              <li><b>Merah</b>: sudah resmi diliburkan. Lemburnya dihitung seperti tanggal merah.</li>
            </ul>`,
        },
        {
          id: 'lembur', words: 'rekap upah gaji uang tarif jam hitung jg grade slip beta overtime kjk kelebihan jam kerja',
          q: 'Bagaimana Rekap Lembur & KJK dihitung?',
          a: `${pic(`${iconSvg('overtime', 24)}<b class="help-target is-text">Rekap Lembur &amp; KJK <i class="beta-tag">Beta</i></b>`)}
            <p>Ada di bawah kalender ${TAB.mine}. Jamnya diambil dari jadwal Anda:</p>
            <ul class="help-steps">
              <li><b>I, II, P+, M+</b>: 4 jam lembur.</li>
              <li><b>Tanggal merah dan cuti bersama yang sudah resmi</b>: semua jam kerja dari 00:00 sampai 24:00 hari itu, termasuk sisa shift malam sehari sebelumnya.</li>
              <li><b>Masuk saat OFF</b>: semua jam kerjanya.</li>
            </ul>
            <p>Untuk melihat estimasi uangnya, ketuk ${button('wallet', 'Data Upah')} di kanan atas lalu isi JG dan upah Anda. Untuk JG 8–11, Tunjangan Tetap terisi otomatis sebesar Upah Pokok dan bisa diubah. Data ini <b>hanya tersimpan di HP</b>, tidak dikirim ke mana pun.</p>
            <p>Tanda <i class="beta-tag">Beta</i> berarti fitur ini masih diuji. Nominal lembur dan KJK <b>hanya perkiraan, bukan patokan</b>. Cocokkan angkanya dengan slip lembur saat gajian, dan kabari <b>FIKRI</b> bila ada selisih.</p>
            <p>Ketuk tanggalnya untuk melihat uraian Jam I–IV dan pengalinya, seperti di slip lembur.</p>
            <p><b>Kelebihan jam kerja shift (KJK)</b> adalah semua jam kerja sebulan di atas 40 jam/minggu, termasuk tanggal merah dan jam lembur. Cuti tidak menguranginya.</p>
            <p>Crash program dan turn around belum termasuk. Masuk shift di cuti bersama yang sudah resmi ditambah kompensasi Rp 25.000.</p>`,
        },
        {
          id: 'widget', words: 'pasang home screen layar utama',
          only: 'android',
          q: 'Bagaimana memasang widget di layar depan?',
          a: `${pic(`${iconSvg('widget', 30)}<span>Jadwal sebulan langsung di layar depan HP, tanpa membuka aplikasi.</span>`)}
            ${steps(
              'Tekan lama bagian kosong di layar depan HP, pilih <b>Widget</b>.',
              'Cari <b>myShift</b>, lalu tekan lama dan seret ke layar depan.',
              'Ada dua ukuran, 4x4 dan 4x3, dan masih bisa diubah.'
            )}
            ${isApk ? '' : '<p>Widget hanya ada bila myShift dipasang lewat <b>APK</b>.</p>'}`,
        },
      ],
    },
    {
      title: 'Notifikasi dan kendala',
      icon: 'bell',
      items: [
        {
          id: 'notifikasi', words: 'notif tidak muncul bunyi hp',
          q: 'Kenapa notifikasi tidak masuk?',
          a: steps(
            `Buka ${TAB.settings}, pastikan <b>Info Perubahan Jadwal</b> menyala.`,
            `Izin Notifikasi HP harus <b>Diizinkan</b>. Ketuk ${ref('bell', 'Kirim Notifikasi Uji Coba')} untuk mencobanya.`,
            ...(isIos ? ['Di iPhone, buka myShift dari ikon di <b>Layar Utama</b>, bukan dari Safari.'] : []),
            ...(isApk
              ? ['Masuk hanya saat aplikasi dibuka? Lihat pertanyaan di bawah tentang baterai.']
              : []),
            'Notifikasi hanya untuk perubahan jadwal personil yang Anda pilih.'
          ),
        },
        ...(isApk
          ? [
              {
                id: 'baterai', words: 'notif telat lambat terlambat hemat daya latar belakang xiaomi oppo vivo',
                q: 'Notifikasi terlambat saat aplikasi ditutup?',
                a: `<p>Android membatasi aplikasi di latar belakang untuk menghemat baterai. Akibatnya info perubahan jadwal dan pengingat shift bisa terlambat atau tidak masuk.</p>
                  ${pic('<b>Baterai Latar Belakang</b><span class="about-source-pill is-live">Tanpa Pembatasan</span>', 'is-header')}
                  ${steps(
                    `Buka ${TAB.settings}, lihat <b>Baterai Latar Belakang</b>. Bila tertulis Perlu Dicek, ketuk <b>Buka Info Aplikasi (Baterai)</b>.`,
                    'Pilih <b>Baterai</b>, lalu <b>Tanpa Pembatasan</b> atau <b>Tidak dibatasi</b>.',
                    'Kembali ke myShift, pastikan tulisannya sudah Tanpa Pembatasan.'
                  )}
                  <p>Masih terlambat? Sebagian HP punya pembatas sendiri. Di Samsung, keluarkan myShift dari daftar aplikasi tidur. Di Xiaomi, Oppo, dan Vivo, izinkan myShift mulai otomatis.</p>
                  <p>Nama menunya bisa berbeda di tiap HP.</p>`,
              },
            ]
          : []),
        {
          id: 'pengingat', words: 'alarm notif besok malam jam',
          q: 'Kapan pengingat jadwal shift muncul?',
          a: isApk
            ? `<p><b>12 jam</b> sebelum jam masuk, atau <b>8 jam</b> untuk shift Sore. Muncul walau aplikasi ditutup.</p>
              <p>Contoh: shift Pagi mulai 07:00, pengingatnya pukul 19:00 malam sebelumnya.</p>`
            : `<p>Muncul saat aplikasi <b>dibuka</b> sehari sebelum Anda masuk. Selama aplikasi ditutup, pengingat ini tidak bisa muncul sendiri.</p>
              <p>${isIos ? 'Ini batasan iPhone.' : 'Di APK Android, pengingatnya muncul walau aplikasi ditutup.'} Info perubahan jadwal tetap masuk seperti biasa.</p>`,
        },
        {
          id: 'berbeda', words: 'salah tidak sama excel spreadsheet lapor',
          q: 'Kenapa jadwal di aplikasi beda dengan file asli?',
          a: `<p>File jadwal dibaca <b>setiap jam</b>, jadi perubahan baru bisa terlambat sampai sekitar 1 jam. Setelah itu, tarik kalender ke bawah untuk memperbarui.</p>
            <p>Bila tetap berbeda, kabari <b>FIKRI</b> dengan menyebut nama dan tanggalnya.</p>`,
        },
        {
          id: 'offline', words: 'sinyal kuota mode pesawat data',
          q: 'Bisa dibuka tanpa internet?',
          a: `<p>Bisa. Yang tampil adalah jadwal terakhir yang tersimpan di HP.</p>
            <p>Internet hanya perlu untuk pemasangan pertama, memperbarui jadwal, dan menerima notifikasi.</p>`,
        },
        {
          id: 'update', words: 'versi baru upgrade',
          q: 'Bagaimana memperbarui aplikasinya?',
          a: `<p>Sebagian besar update terpasang <b>sendiri</b>. Bila muncul pesan "Versi baru siap dipakai", ketuk <b>Muat ulang</b>.</p>
            ${
              isIos
                ? ''
                : `<p>Di APK, sesekali ada update yang perlu dipasang. Ketuk <b>Update Sekarang</b> saat muncul, atau <b>Cek Update Aplikasi</b> di ${TAB.settings}.</p>`
            }`,
        },
        {
          id: 'apk', words: 'install instal pasang error play protect',
          only: 'android',
          q: 'Update APK diblokir atau gagal dipasang?',
          a: `<p>HP memeriksa setiap aplikasi dari luar Play Store, jadi peringatan ini wajar. Nama tombolnya bisa sedikit berbeda di tiap HP.</p>
            <h3>1. Izinkan sumbernya</h3>
            ${toggle('Izinkan dari sumber ini', true)}
            <p>Bila diminta, ketuk <b>Buka Setelan Izin</b>, nyalakan untuk myShift, lalu kembali dan coba lagi.</p>
            <h3>2. Peringatan Play Protect</h3>
            <p>Ketuk <b>Detail selengkapnya</b>, lalu <b>Tetap instal</b>. Bila HP menawarkan pemindaian, pilih <b>Pindai aplikasi</b> dan tunggu sampai selesai.</p>
            <p>Bila masih ditolak: buka <b>Play Store</b>, ketuk foto profil, <b>Play Protect</b>, ikon gerigi, lalu matikan pemindaian untuk sementara.</p>
            <h3>3. Proteksi bawaan HP</h3>
            <p>Samsung punya <b>Pemblokir Otomatis</b>, lihat pertanyaan di bawah. Merek lain bisa menampilkan hitungan mundur atau meminta sandi; ikuti sampai selesai.</p>
            <h3>4. Masih gagal</h3>
            <p>Pastikan memori HP cukup, mulai ulang HP, lalu unduh lagi.</p>
            ${REENABLE_NOTE}`,
        },
        {
          id: 'samsung', words: 'install instal auto blocker pemblokir',
          only: 'android',
          q: 'HP Samsung menolak memasang update?',
          a: `<p>Penyebabnya biasanya <b>Pemblokir Otomatis</b> (Auto Blocker), proteksi Samsung yang hanya mengizinkan aplikasi dari Play Store atau Galaxy Store.</p>
            ${toggle('Pemblokir Otomatis', false)}
            ${steps(
              'Buka <b>Pengaturan</b> HP, lalu <b>Keamanan dan privasi</b>.',
              'Di bagian Pengaturan keamanan tambahan, matikan <b>Pemblokir Otomatis</b>.',
              'Kembali ke myShift, ketuk <b>Update Sekarang</b>.',
              'Setelah terpasang, nyalakan lagi Pemblokir Otomatis.'
            )}
            <p>Bila <b>Aktifkan secara otomatis</b> menyala, proteksi ini hidup lagi 30 menit setelah dimatikan. Jadi bila update ditolak lagi, cek dulu bagian ini.</p>
            ${REENABLE_NOTE}`,
        },
      ],
    },
  ];
  const platform = isIos ? 'ios' : 'android';
  return groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.only || item.only === platform),
  }));
}

// Kata yang hampir selalu ada di pertanyaan, jadi tidak membantu menyaring
const STOP_WORDS = new Set('apa apakah bagaimana gimana cara kenapa mengapa kok di ke dari yang untuk dan itu ini ya saya bisa'.split(' '));
const toWords = (text) => text.toLowerCase().split(/[^a-z0-9+*]+/).filter(Boolean);

// Yang memuat kata terbanyak, dengan kecocokan di pertanyaannya lebih dulu. Tanpa kata pencarian hasilnya null
export function searchHelp(groups, query) {
  const wanted = toWords(query).filter((word) => !STOP_WORDS.has(word));
  if (wanted.length === 0) return null;
  const found = groups
    .flatMap(({ items }) => items)
    .map((item) => {
      const question = toWords(item.q);
      const title = [...question, ...toWords(item.words)];
      const body = toWords(item.a.replace(/<[^>]*>/g, ' '));
      const count = (words) => wanted.filter((want) => words.some((word) => word.startsWith(want))).length;
      return { item, rank: count(title) * 10 + count(question), total: count([...title, ...body]) };
    });
  const best = Math.max(...found.map(({ total }) => total));
  if (best === 0) return [];
  return found.filter(({ total }) => total === best).sort((a, b) => b.rank - a.rank).map(({ item }) => item);
}

const renderCard = ({ id, q, a }, openId) => `
  <div class="help-card">
    <button type="button" class="help-question" data-help="${id}" aria-expanded="${id === openId}" aria-controls="help-${id}">
      <span>${q}</span>${iconSvg('chevron-down', 18)}
    </button>
    <div id="help-${id}" class="help-answer" ${id === openId ? '' : 'hidden'}>${id === openId ? a : ''}</div>
  </div>
`;

export function renderHelpHtml(groups, openId, query = '') {
  const results = searchHelp(groups, query);
  if (results) {
    return `
      <p class="help-count" role="status">${results.length > 0 ? `${results.length} hasil` : 'Tidak ada yang cocok. Coba kata lain, misalnya notifikasi atau lembur.'}</p>
      ${results.map((item) => renderCard(item, openId)).join('')}
    `;
  }
  return groups
    .map(
      ({ title, icon, items }) => `
        <section class="help-group">
          <h2 class="help-group-title">${iconSvg(icon, 16)}<span>${title}</span></h2>
          ${items.map((item) => renderCard(item, openId)).join('')}
        </section>
      `
    )
    .join('');
}
