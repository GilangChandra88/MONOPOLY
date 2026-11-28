// ─── Buku Panduan (aturan lengkap untuk pemain) ──────────────────────────────
// Angka-angka diambil langsung dari data game, jadi buku ini selalu sesuai
// dengan aturan yang dijalankan. Penanda [usulan] = aturan belum final.

import {
  BOARD_TILES, BUILDING_LEVELS, DEFAULT_MAX_ROUNDS, CORNERS, JALUR_TIKUS, KEEP_CARDS, MUSIBAH_CARDS, PAWNS, PROPERTIES, REGIONS,
  RENT_MULTIPLIER, RENT_PERCENT, SALARY, SIDE_SPECIALS, STARTING_MONEY, TAKDIR_CARDS, formatRupiah, rentFor, tilesOfKind,
} from './gameContent';
import { CARD_MECHANICS, FATE_CARD_FLOW, MONEY_FLOW_NOTE } from './cardRules';
import { NEWS_CARDS } from './newsCards';
import { BREAK_RULES, DENOMINATIONS, STARTING_NOTES } from './money';
import type { SpeakerId } from './characters';

export type RuleBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'note'; title?: string; text: string }
  | { type: 'cards'; deck: 'takdir' | 'musibah' | 'simpan' };

export interface RuleSection {
  id: string;
  title: string;
  /** Kalimat karakter pemandu saat bab ini dibuka. */
  guide: string;
  speaker: SpeakerId;
  blocks: RuleBlock[];
}

export const RULEBOOK_VERSION = 'Draf v0.1';
export const PROPOSAL_TAG = '[usulan]';

const rp = formatRupiah;
const tileName = (i: number) => {
  const t = BOARD_TILES[i];
  if (t.kind === 'corner') return t.corner.name;
  if (t.kind === 'property') return t.property.name;
  return SIDE_SPECIALS[t.special].name;
};

export const RULEBOOK: RuleSection[] = [
  {
    id: 'selamat-datang',
    title: 'Selamat Datang',
    speaker: 'rt',
    guide: 'Selamat datang di Tanah Air Mata, Warga! Ini buku panduannya. Baca pelan-pelan, jangan seperti baca syarat dan ketentuan.',
    blocks: [
      { type: 'p', text: 'Tanah Air Mata adalah permainan papan online untuk 2–6 pemain. Kamu berkeliling papan berbentuk segi enam yang berisi 24 kota dari 6 wilayah Indonesia, membeli tanah, membangun, menagih sewa, dan bertahan dari nasib yang ditentukan dadu.' },
      { type: 'p', text: 'Tujuannya sederhana: jadilah pemain terakhir yang belum bangkrut, atau pemain terkaya saat batas ronde habis.' },
      { type: 'note', title: 'Tentang satire', text: 'Semua tokoh, kartu, dan kejadian di game ini fiktif dan bersifat satir. Yang disindir adalah sistem dan kebiasaan, bukan orang, suku, atau daerah tertentu.' },
      { type: 'note', title: RULEBOOK_VERSION, text: `Buku ini masih draf. Aturan yang ditandai ${PROPOSAL_TAG} masih usulan dan bisa berubah.` },
    ],
  },
  {
    id: 'isi-permainan',
    title: 'Isi Permainan',
    speaker: 'rt',
    guide: 'Ini daftar barang-barang di permainan. Semuanya bisa Warga lihat dalam 3D di Gudang Aset.',
    blocks: [
      { type: 'table', head: ['Komponen', 'Jumlah', 'Keterangan'], rows: [
        ['Papan heksagon', '1', '48 petak di lintasan, Kas Negara dan Jalur Tikus di tengah'],
        ['Pion', `${PAWNS.length}`, PAWNS.map(p => p.name).join(', ')],
        ['Dadu Jalan', '2', 'Untuk bergerak'],
        ['Dadu Nasib', '1', `Untuk Lempar Nasib; warna titik menunjukkan tingkat ${PROPOSAL_TAG}`],
        ['Kartu Takdir', `${TAKDIR_CARDS.length}`, 'Nasib yang belum tentu baik: dadu rendah sering berujung pahit'],
        ['Kartu Musibah', `${MUSIBAH_CARDS.length}`, 'Merugikan'],
        ['Kartu Berita Nasional', `${NEWS_CARDS.length}`, 'Efeknya ke semua pemain sekaligus; baik atau buruk'],
        ['Kartu simpan', `${KEEP_CARDS.length} jenis`, KEEP_CARDS.map(k => k.name).join(', ')],
        ['Sertifikat tanah', `${PROPERTIES.length}`, 'Satu untuk tiap kota'],
        ['Bangunan', '3 level', BUILDING_LEVELS.slice(1).join(' → ')],
        ['Uang kertas', `${DENOMINATIONS.length} pecahan`, `${rp(DENOMINATIONS[0].value)} sampai ${rp(DENOMINATIONS[DENOMINATIONS.length - 1].value)}`],
        ['Gerbang Tol', '2 + tambahan', 'Dua permanen, sisanya dari kartu Kena Gusur'],
      ] },
    ],
  },
  {
    id: 'persiapan',
    title: 'Persiapan',
    speaker: 'rt',
    guide: 'Sebelum main, siapkan room, pilih pion, dan terima modal. Modalnya dari bank, bukan dari pinjol.',
    blocks: [
      { type: 'list', ordered: true, items: [
        'Satu pemain membuat room dan menjadi host. Pemain lain bergabung dengan satu kode room.',
        `Host memilih batas ronde (bawaan ${DEFAULT_MAX_ROUNDS}; bisa 15, 30, atau tanpa batas ${PROPOSAL_TAG}) dan lama waktu berpikir per keputusan.`,
        'Setiap pemain memilih satu pion. Warna alas pion menjadi warna pemain.',
        `Setiap pemain menerima modal ${rp(STARTING_MONEY)} dalam bentuk uang kertas (lihat tabel).`,
        'Dek Takdir, Musibah, dan Berita Nasional dikocok. Semua pion mulai di Hari Gajian.',
        'Urutan giliran diacak oleh sistem.',
      ] },
      { type: 'table', head: ['Pecahan', 'Jumlah lembar', 'Subtotal'], rows: DENOMINATIONS.filter(d => STARTING_NOTES[d.value]).reverse().map(d => [rp(d.value), `${STARTING_NOTES[d.value]}`, rp(d.value * STARTING_NOTES[d.value])]) },
    ],
  },
  {
    id: 'giliran',
    title: 'Jalannya Giliran',
    speaker: 'rt',
    guide: 'Satu giliran itu begini urutannya. Kalau bingung, ikuti saja tombol yang menyala.',
    blocks: [
      { type: 'list', ordered: true, items: [
        'Cek keadaanmu. Di Hotel Prodeo: pilih cara keluar (lihat bab Hotel Prodeo). Di Jalur Tikus: pilih petak tujuan tanpa mengocok dadu. Kena "kehilangan giliran": giliranmu dilewati.',
        'Kocok 2 Dadu Jalan di nampan dadu: tahan, goyangkan, lalu lepas. Fisika yang menentukan angkanya. Pion berjalan searah jarum jam sebanyak jumlah kedua dadu.',
        `Lewat atau berhenti di Hari Gajian: terima gaji ${rp(SALARY)} dan Izin Bangun.`,
        'Jalankan efek petak tempat pion berhenti: beli tanah, bayar sewa, ambil kartu, bayar tol, dan seterusnya.',
        'Kapan saja di giliranmu, kamu boleh menjual aset ke bank atau menukar uang ke pecahan kecil.',
        'Kalau punya Izin Bangun, kamu boleh membangun sebelum giliran berakhir.',
        'Dapat dadu kembar? Kamu main lagi dari langkah 2. Kembar tiga kali berturut-turut: kamu dicurigai main curang dan langsung masuk Hotel Prodeo.',
        'Akhiri giliran.',
      ] },
      { type: 'note', title: 'Pindah karena kartu', text: 'Kalau kartu Takdir/Musibah memindahkan pionmu, efek petak tujuan tetap berlaku (termasuk sewa dan tol). Maju melewati Hari Gajian memberi gaji; mundur melewatinya tidak. Pengecualian: gerak akibat Berita Nasional tidak memicu efek petak tujuan.' },
    ],
  },
  {
    id: 'papan',
    title: 'Papan & Petak',
    speaker: 'rt',
    guide: 'Papannya segi enam: enam wilayah, enam sudut. Harga naik terus sampai Jakarta. Begitulah, Warga.',
    blocks: [
      { type: 'p', text: 'Lintasan berisi 48 petak, berjalan searah jarum jam dari Hari Gajian. Setiap sisi adalah satu wilayah dengan 4 kota dan 3 petak khusus (Takdir, Musibah, Razia, Tol, Potongan Iuran, atau Berita Nasional; lihat tabel). Setiap ujung segi enam adalah petak sudut.' },
      { type: 'table', head: ['Sisi', 'Wilayah', 'Isi sisi (urut)'], rows: REGIONS.map((r, s) => [
        `${s + 1}`, r.name, Array.from({ length: 7 }, (_, k) => tileName(s * 8 + 1 + k)).join(' · '),
      ]) },
      { type: 'table', head: ['Jenis petak', 'Jumlah', 'Posisi'], rows: [
        ['Properti (kota)', `${PROPERTIES.length}`, 'empat di tiap sisi'],
        ['Petak sudut', `${CORNERS.length}`, CORNERS.map(c => `${c.name} (${c.index})`).join(', ')],
        ...(Object.keys(SIDE_SPECIALS) as (keyof typeof SIDE_SPECIALS)[]).map(k => [SIDE_SPECIALS[k].name, `${tilesOfKind(k).length}`, `petak ${tilesOfKind(k).join(', ')}`]),
      ] },
      { type: 'p', text: `Di tengah papan ada Kas Negara (tempat semua denda menumpuk) dan ${JALUR_TIKUS.name} (hanya bisa dimasuki lewat kartu).` },
    ],
  },
  {
    id: 'properti',
    title: 'Properti, Sewa & Bangunan',
    speaker: 'bank',
    guide: 'Bagian favorit saya, Kak: beli tanah, bangun, tagih sewa. Semua pembayaran tanah dan bangunan masuk ke Bank Patungan.',
    blocks: [
      { type: 'p', text: 'Berhenti di kota yang belum dimiliki? Kamu boleh membelinya dari bank seharga harga tanah, atau melewatinya. Tanah yang dilewati tidak dilelang.' },
      { type: 'p', text: 'Berhenti di kota milik pemain lain? Bayar sewa kepada pemiliknya. Berhenti di kota milikmu sendiri tidak terjadi apa-apa.' },
      { type: 'note', title: 'Rumus sewa', text: `Sewa dasar = ${RENT_PERCENT} harga tanah. Pengali per level: ${BUILDING_LEVELS.map((l, i) => `${l} ${RENT_MULTIPLIER[i]}×`).join(', ')}. Hasilnya dibulatkan ke kelipatan Rp 50 rb terdekat.` },
      { type: 'table', head: ['Kota', 'Wilayah', 'Harga', ...BUILDING_LEVELS, 'Bangun/level'], rows: PROPERTIES.map(p => [
        p.name, p.region.name, rp(p.price), ...BUILDING_LEVELS.map((_, i) => rp(rentFor(p, i))), rp(p.region.buildCost),
      ]) },
      { type: 'note', title: 'Bonus Dinasti ' + PROPOSAL_TAG, text: 'Kalau satu pemain memiliki semua kota (yang belum jadi tol) di satu wilayah, sewa tanah kosong di wilayah itu jadi 2×.' },
      { type: 'note', title: 'Pemilik di Hotel Prodeo', text: 'Selama pemiliknya ditahan di Hotel Prodeo, propertinya dibekukan: tidak ada sewa yang dibayar, kecuali ia membayar Sel Mewah. ' + PROPOSAL_TAG },
      { type: 'p', text: 'Membangun:' },
      { type: 'list', items: [
        'Kamu hanya boleh membangun kalau punya Izin Bangun, yang didapat saat lewat atau berhenti di Hari Gajian.',
        'Tidak perlu menguasai satu wilayah. Bangun di kota mana pun milikmu.',
        `Setiap kota naik paling banyak 1 level per Izin Bangun ${PROPOSAL_TAG}. Level tertinggi adalah Rumah Sultan (level 3).`,
        'Biaya bangun dibayar ke bank, besarnya sama untuk setiap level dalam satu wilayah.',
        'Izin Bangun dipakai di akhir giliran itu dan hangus kalau tidak dipakai.',
      ] },
      { type: 'p', text: 'Menjual aset ke bank (boleh kapan saja di giliranmu, atau saat kamu harus membayar):' },
      { type: 'list', items: [
        'Bangunan dijual satu level demi satu level, seharga 50% biaya bangun.',
        'Tanah dijual seharga 50% harga tanah, setelah semua bangunannya dijual.',
      ] },
    ],
  },
  {
    id: 'sudut',
    title: 'Petak Sudut',
    speaker: 'rt',
    guide: 'Enam petak sudut, enam cara negara menyapa warganya. Ada yang memberi, lebih banyak yang meminta.',
    blocks: CORNERS.map((c): RuleBlock => ({ type: 'note', title: `${c.name} · petak ${c.index}`, text: c.rule })),
  },
  {
    id: 'petak-khusus',
    title: 'Petak Khusus & Jalur Tikus',
    speaker: 'rt',
    guide: 'Petak-petak kecil di sisi papan. Kecil-kecil begini, dompet bisa langsung tipis.',
    blocks: [
      ...(Object.keys(SIDE_SPECIALS) as (keyof typeof SIDE_SPECIALS)[]).map((k): RuleBlock => ({ type: 'note', title: `${SIDE_SPECIALS[k].name} · petak ${tilesOfKind(k).join(', ')}`, text: SIDE_SPECIALS[k].desc })),
      { type: 'note', title: JALUR_TIKUS.name, text: `${JALUR_TIKUS.rule} Selama di Jalur Tikus kamu tidak bisa ditagih sewa dan tidak terkena efek petak mana pun. ${PROPOSAL_TAG}` },
    ],
  },
  {
    id: 'penjara',
    title: 'Hotel Prodeo',
    speaker: 'rt',
    guide: 'Hotel Prodeo. Menginap gratis, makan disediakan, tapi bisnis Warga ikut dibekukan.',
    blocks: [
      { type: 'p', text: 'Berhenti di Hotel Prodeo karena lemparan dadu biasa artinya hanya mampir; tidak terjadi apa-apa. Kamu ditahan kalau:' },
      { type: 'list', items: ['divonis di Meja Hijau (dadu 1–2),', 'terkena kartu yang memasukkanmu ke Hotel Prodeo (misalnya Kena OTT),', 'mendapat dadu kembar tiga kali berturut-turut.'] },
      { type: 'p', text: 'Pion yang ditahan dipindahkan langsung ke Hotel Prodeo tanpa melewati Hari Gajian. Di awal giliran berikutnya, pilih salah satu cara keluar:' },
      { type: 'list', items: [
        'Lempar dadu kembar. Kalau berhasil, jalan sesuai jumlah dadu (tanpa giliran tambahan). Paling banyak 3 kali percobaan.',
        `Bayar denda ${rp(1_000_000)} ke Kas Negara, lalu lempar dadu dan jalan seperti biasa.`,
        'Pakai kartu simpan Orang Dalam.',
      ] },
      { type: 'p', text: 'Gagal di percobaan ketiga: kamu wajib membayar denda, lalu jalan sesuai lemparan terakhir.' },
      { type: 'note', title: 'Sel Mewah ' + PROPOSAL_TAG, text: `Bayar ${rp(500_000)} per giliran ke Kas Negara supaya propertimu tetap menerima sewa selama ditahan.` },
    ],
  },
  {
    id: 'tol',
    title: 'Jalan Tol',
    speaker: 'bank',
    guide: 'Jalan tol, Kak. Cepat sampai, tapi bayar dulu ke bank. Makin banyak tol, makin mahal tarifnya.',
    blocks: [
      { type: 'list', items: [
        `Ada 2 Gerbang Tol permanen sejak awal, di petak ${tilesOfKind('tol').join(' dan ')}.`,
        'Berhenti di Gerbang Tol: bayar tarif ke bank, lalu pion langsung pindah (teleport) ke gerbang tol terdekat di depan.',
        `Tarif = ${rp(300_000)} × jumlah tol yang ada di papan ${PROPOSAL_TAG}.`,
        `Kalau teleport melewati Hari Gajian, kamu tetap menerima gaji dan Izin Bangun ${PROPOSAL_TAG}.`,
        'Gerbang tol tujuan tidak memicu efek lagi. Melewati gerbang tol tanpa berhenti tidak terjadi apa-apa.',
        'Kartu simpan Gratis Tol membebaskanmu dari tarif satu kali.',
      ] },
      { type: 'note', title: 'Tol baru dari kartu Kena Gusur', text: CARD_MECHANICS['m-kena-gusur'] + ' Petak yang sudah jadi tol tidak bisa dibeli lagi sampai permainan selesai.' },
    ],
  },
  {
    id: 'kartu',
    title: 'Kartu Takdir, Musibah & Kartu Simpan',
    speaker: 'rt',
    guide: 'Kartu-kartu nasib. Ambil, baca, lempar satu dadu. Namanya juga nasib, Warga, kadang manis kadang pahit.',
    blocks: [
      { type: 'list', ordered: true, items: FATE_CARD_FLOW },
      { type: 'note', title: 'Aliran uang', text: MONEY_FLOW_NOTE },
      { type: 'p', text: 'Kartu Takdir:' },
      { type: 'cards', deck: 'takdir' },
      { type: 'p', text: 'Kartu Musibah:' },
      { type: 'cards', deck: 'musibah' },
      { type: 'p', text: 'Kartu simpan (didapat dari kartu Takdir, dipegang sampai dipakai, lalu dibuang):' },
      { type: 'cards', deck: 'simpan' },
    ],
  },
  {
    id: 'berita',
    title: 'Berita Nasional',
    speaker: 'rt',
    guide: 'Berita Nasional, Warga! Satu kartu, semua kena. Ada yang untung, ada yang buntung, dan ada yang main pelicin.',
    blocks: [
      { type: 'p', text: `Ada 2 petak Berita Nasional (petak ${tilesOfKind('berita').join(' dan ')}). Pemain yang berhenti di sana membuka satu kartu berita, dan efeknya berlaku untuk SEMUA pemain, bukan hanya yang membuka.` },
      { type: 'list', ordered: true, items: [
        'Kartu dibuka dan tampil di layar semua pemain, lengkap dengan dampaknya untuk tiap pemain.',
        'Pemain yang terdampak memilih sikap bersamaan dalam 2 menit. Pilihan dirahasiakan sampai rekap. Pemain yang tidak terdampak cukup menonton.',
        'Kalau semua sudah memilih (atau waktu habis), efek dijalankan untuk semua pemain, mulai dari yang membuka kartu lalu searah giliran.',
        'Muncul Rekap Berita: sikap tiap pemain, hasil dadu viral, dan untung-ruginya. Pak Bowo atau Mbak Sari menutup dengan komentar.',
        'Giliran pemain yang membuka kartu dilanjutkan seperti biasa.',
      ] },
      { type: 'table', head: ['Sikap', 'Kalau dampaknya buruk', 'Kalau dampaknya baik'], rows: [
        ['Pasrah / Terima', 'Kena dampak apa adanya.', 'Dapat hasil apa adanya.'],
        ['Viralkan!', `Lempar dadu. 1–2: kena dampak DAN denda UU ITE ${rp(500_000)} ke Kas Negara. 3–4: kena dampak. 5–6: lolos.`, 'Lempar dadu. 1–2: dihujat netizen, hasil hangus. 3–4: hasil biasa. 5–6: FYP, hasil dobel.'],
        ['Uang Pelicin', 'Bayar sejumlah tertentu ke Kas Negara (selalu lebih murah dari kerugiannya), lolos dari dampak.', 'Tidak tersedia.'],
      ] },
      { type: 'list', items: [
        'Tidak memilih sampai waktu habis dianggap Pasrah.',
        'Gerak akibat berita (maju/mundur) tidak memicu efek petak tujuan. Maju melewati Hari Gajian tetap memberi gaji.',
        'Pemain di Hotel Prodeo tidak ikut berjalan dan tidak bisa merantau, tapi tetap terkena dampak uang dan properti.',
        `Berita struktural (Gempa, Kabut Asap) berlaku langsung tanpa memilih sikap. ${PROPOSAL_TAG}`,
      ] },
      { type: 'table', head: ['Berita', 'Dampak'], rows: NEWS_CARDS.map(n => [n.title, n.effect]) },
    ],
  },
  {
    id: 'uang',
    title: 'Uang & Transaksi',
    speaker: 'bank',
    guide: 'Semua transaksi pakai uang kertas Bank Patungan, Kak. Tidak ada uang pas? Tenang, ada kembalian. Tidak ada kembalian? Tukar di loket saya.',
    blocks: [
      { type: 'table', head: ['Pecahan', 'Tokoh', 'Ditukar di bank menjadi'], rows: DENOMINATIONS.map(d => [rp(d.value), d.figure, BREAK_RULES[d.value] ? BREAK_RULES[d.value].map(rp).join(' + ') : 'pecahan terkecil']) },
      { type: 'list', ordered: true, items: [
        'Pembayar memakai uang pas dengan lembar sesedikit mungkin.',
        'Tidak punya uang pas: bayar dengan total terkecil yang cukup, lalu penerima memberi kembalian.',
        'Penerima tidak punya uang kecil untuk kembalian: penerima menukar uangnya di bank dulu.',
        'Kamu boleh menukar uang ke pecahan kecil di bank kapan saja di giliranmu, tanpa biaya.',
      ] },
      { type: 'note', title: 'Bank vs Kas Negara', text: 'Bank Patungan menjual tanah dan bangunan, menerima tarif tol, membayar gaji dan hadiah, serta membeli aset yang kamu jual. Persediaan uangnya tak terbatas. Kas Negara adalah tumpukan denda, pajak, dan pungutan di tengah papan; isinya hanya bisa diambil lewat Posko Bansos dan kartu Pemutihan Pajak.' },
      { type: 'note', title: 'Pembulatan', text: 'Semua nominal di game adalah kelipatan Rp 50 rb. Sewa dibulatkan ke kelipatan terdekat. Tagihan persentase (Potongan Iuran, Data Bocor) dibulatkan ke atas. Bagian dari Kas Negara dibulatkan ke bawah, sisanya tetap di Kas Negara.' },
    ],
  },
  {
    id: 'bangkrut',
    title: 'Utang & Bangkrut',
    speaker: 'bank',
    guide: 'Kalau uang tunai kurang, jual aset dulu, Kak. Kalau masih kurang juga... ya sudah, kita selesaikan baik-baik.',
    blocks: [
      { type: 'list', ordered: true, items: [
        'Kalau tagihan lebih besar dari uang tunaimu, bank otomatis menjual asetmu sampai cukup: bangunan dulu (mulai dari kota termurah), lalu tanah termurah. Kamu juga boleh menjual sendiri lebih dulu di giliranmu.',
        'Kalau semua aset sudah dijual dan uangnya tetap kurang, kamu bangkrut dan keluar dari permainan.',
        `Utang ke pemain lain: semua sisa uangmu dan propertimu (beserta bangunannya) pindah ke pemain itu ${PROPOSAL_TAG}.`,
        'Utang ke bank atau Kas Negara: sisa uangmu masuk ke tujuan utang, propertimu kembali ke bank dan bangunannya hilang.',
        'Kartu simpan milik pemain yang bangkrut dibuang.',
      ] },
    ],
  },
  {
    id: 'menang',
    title: 'Cara Menang',
    speaker: 'rt',
    guide: 'Menang itu ada dua jalan: jadi yang terakhir bertahan, atau jadi yang paling kaya saat waktunya habis.',
    blocks: [
      { type: 'list', items: [
        'Pemain terakhir yang belum bangkrut langsung menang.',
        'Kalau host memasang batas ronde: saat ronde terakhir selesai, pemenangnya adalah pemain dengan kekayaan bersih tertinggi.',
      ] },
      { type: 'note', title: 'Kekayaan bersih', text: 'Uang tunai + harga tanah semua kota yang dimiliki + biaya bangun semua bangunan. Kalau sama, pemain dengan uang tunai lebih banyak menang. Satu ronde selesai setelah setiap pemain aktif mendapat satu giliran.' },
    ],
  },
  {
    id: 'online',
    title: 'Aturan Main Online',
    speaker: 'rt',
    guide: 'Main online ada aturannya juga, Warga. Jangan ditinggal ngopi kelamaan, nanti sistem yang main buat Warga.',
    blocks: [
      { type: 'list', items: [
        `Setiap keputusan punya batas waktu (bawaan 45 detik) ${PROPOSAL_TAG}.`,
        'Kalau waktu habis, sistem memilih tindakan aman: tidak membeli tanah, membayar tagihan (menjual aset termurah dulu bila perlu), melempar dadu yang wajib dilempar, lalu mengakhiri giliran.',
        'Pemain yang terputus koneksinya bisa masuk lagi ke kursinya. Selama terputus, gilirannya dijalankan otomatis dengan aturan di atas.',
        'Waktu berpikir baru mulai dihitung setelah animasi kejadian sebelumnya selesai diputar, jadi tidak ada yang rugi waktu karena menonton.',
        'Dadu dikocok sendiri oleh pemain di nampan dadu (fisika). Bot dan pemain yang kehabisan waktu memakai pengacak sistem. Kartu selalu dikocok oleh sistem.',
        'Hasil dadu, kartu, dan semua kejadian tampil sama di layar semua pemain, lengkap dengan penjelasan dari Pak Bowo dan Mbak Sari.',
        'Mau belajar dulu? Ada mode latihan offline lawan bot, tanpa akun dan tanpa internet.',
      ] },
    ],
  },
  {
    id: 'ringkasan',
    title: 'Ringkasan Angka',
    speaker: 'bank',
    guide: 'Ini contekan resminya, Kak. Boleh dibuka kapan saja, tidak dihitung curang.',
    blocks: [
      { type: 'table', head: ['Hal', 'Nilai'], rows: [
        ['Modal awal', rp(STARTING_MONEY)],
        ['Gaji (Hari Gajian)', rp(SALARY)],
        ['Denda keluar Hotel Prodeo', rp(1_000_000)],
        ['Sel Mewah ' + PROPOSAL_TAG, `${rp(500_000)} / giliran`],
        ['Uang pelicin (Kantor Kelurahan)', rp(500_000)],
        ['Lapor SPT', `${rp(200_000)}/properti + ${rp(100_000)}/bangunan, minimal ${rp(300_000)}`],
        ['Potongan Iuran', `5% uang tunai, minimal ${rp(200_000)}`],
        ['Razia', `${rp(1_000_000)} / ${rp(500_000)} / ${rp(250_000)} (dadu 1–2 / 3–4 / 5–6)`],
        ['Tarif tol ' + PROPOSAL_TAG, `${rp(300_000)} × jumlah tol`],
        ['Sewa dasar', `${RENT_PERCENT} harga tanah`],
        ['Jual bangunan / tanah ke bank', '50% dari harga beli'],
        ['Pecahan uang terkecil', rp(DENOMINATIONS[0].value)],
      ] },
    ],
  },
];
