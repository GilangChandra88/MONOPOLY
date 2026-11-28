// ─── Komentar Pak Bowo & Mbak Sari ───────────────────────────────────────
// Setiap kejadian punya minimal 3 varian kalimat. Varian "kontekstual" (dibuat
// dengan `when`) diprioritaskan bila kondisinya cocok: kejadian berulang, pemain
// terkaya/termiskin, ronde terakhir, dan seterusnya.
//
// Engine memilih kalimat dengan pengacak deterministik dan mengingat kalimat yang
// baru dipakai, jadi semua pemain melihat kalimat yang sama dan jarang berulang.
// Satire menyasar sistem dan fenomena, bukan orang, partai, suku, atau daerah.

import type { Mood, Speaker } from '../core/types';
import { PROPERTIES, REGIONS, formatRupiah } from './gameContent';
import { EXTRA } from './linesExtra';
import { CARD_EXTRA } from './linesCardsExtra';
import { FREQUENT_EXTRA } from './linesFrequent';
import { CITY_SCENE_OF, cityOptions } from './cityLines';
import { NEWS_BY_ID, NEWS_CARDS } from './newsCards';

/** Konteks yang tersedia untuk setiap kalimat. */
export interface LineCtx {
  n: string;                 // nama pemain yang sedang dibicarakan
  times: number;             // kejadian ke-berapa ini untuk pemain tersebut (≥ 1)
  rank: 'top' | 'bottom' | 'mid'; // posisi kekayaan bersih di antara pemain aktif
  cash: number;
  round: number;
  lastRounds: boolean;       // sisa ≤ 1 ronde
  kas: number;               // isi Kas Negara
  tolls: number;             // jumlah gerbang tol
  owned: number;             // jumlah properti pemain
  built: number;             // jumlah level bangunan pemain
  tier?: 0 | 1 | 2;          // tingkat hasil Dadu Nasib
  amt?: number;
  price?: number;
  left?: number;
  city?: string;
  region?: string;
  other?: string;            // pemain lain yang terlibat
  otherTop?: boolean;        // pemain lain itu adalah warga terkaya
  title?: string;            // judul kartu
  deck?: 'takdir' | 'musibah';
  mult?: number;
  none?: boolean;            // efek tidak berlaku (mis. tidak punya tanah)
  flag?: boolean;            // penanda khusus per kejadian
  // Rekap Berita Nasional
  worst?: string;            // pemain paling rugi
  best?: string;             // pemain paling untung
  bribers?: number;          // jumlah pemain yang bayar uang pelicin
  viralFail?: number;        // jumlah yang viralkan tapi malah kena (1–2)
  viralWin?: number;         // jumlah yang viralkan dan berhasil (5–6)
}

export type LineOpt = string | { t: string; hot?: boolean; who?: Speaker };

export interface LineEntry {
  who: Speaker;
  /** Satu topik hanya dikomentari sekali per aksi (per pemain). */
  topic: string;
  /** Topik lain yang ikut dianggap sudah dibahas (mis. vonis → 'jail'). */
  marks?: string[];
  /** Kunci hitungan "kejadian ke-berapa" (bawaan: kunci kalimat). */
  tally?: string;
  pool: (c: LineCtx) => LineOpt[];
}

const rp = (n?: number) => formatRupiah(n ?? 0);
/** Varian kontekstual: hanya ikut bila kondisinya benar, dan diprioritaskan. */
const when = (cond: unknown, ...texts: string[]): LineOpt[] => (cond ? texts.map(t => ({ t, hot: true })) : []);
/** Varian kontekstual yang diucapkan pembicara lain. */
const whenBy = (cond: unknown, who: Speaker, ...texts: string[]): LineOpt[] => (cond ? texts.map(t => ({ t, hot: true, who })) : []);
/** Varian yang diucapkan pembicara lain. */
const by = (who: Speaker, ...texts: string[]): LineOpt[] => texts.map(t => ({ t, who }));
const tierOf = (c: LineCtx) => c.tier ?? 1;

export const LINES: Record<string, LineEntry> = {
  // ══ Pembukaan & penutupan ═══════════════════════════════════════════════════
  start: { who: 'rt', topic: 'start', pool: c => [
    `Selamat datang di Tanah Air Mata, Warga! Urutan main diundi adil, transparan, dan tanpa orang dalam. ${c.n} jalan duluan.`,
    `Modal Rp 10 jt sudah dibagi rata. Nikmati, Warga, ini satu-satunya momen semua orang setara. ${c.n} duluan.`,
    `Rapat warga dibuka! ${c.n} dapat giliran pertama. Yang protes urutan, silakan isi formulir keberatan rangkap tiga.`,
    `Tanah terbatas, nasib tidak pasti, pajak pasti. ${c.n}, silakan kocok dadu duluan.`,
  ] },
  'win.last': { who: 'rt', topic: 'win', pool: c => [
    `Selamat, ${c.n}! Pemain terakhir yang bertahan di Tanah Air Mata. Sisanya, sabar ya, Warga.`,
    `${c.n} juara! Satu-satunya yang tidak bangkrut. Ekonomi kerakyatan versi kita memang begini.`,
    `Tinggal ${c.n} seorang. Semua tanah, semua sewa, semua kuasa. Selamat atas monopolinya, eh, keberhasilannya.`,
  ] },
  'win.rounds': { who: 'rt', topic: 'win', pool: c => [
    `Waktu habis! ${c.n} jadi warga terkaya. Yang lain silakan antre bansos.`,
    `Permainan selesai. ${c.n} keluar sebagai sultan. Laporan harta kekayaannya menyusul, setelah lebaran.`,
    `Ronde habis, ${c.n} paling kaya. Yang kalah jangan sedih, pinjol masih menerima Warga apa adanya.`,
  ] },
  resign: { who: 'rt', topic: 'resign', pool: c => [
    `${c.n} menyerah. Hidup memang berat, Warga.`,
    `${c.n} angkat bendera putih. Kata orang, mundur itu tanda kedewasaan. Kata orang yang sudah kaya.`,
    `${c.n} pamit dari Tanah Air Mata. Mungkin #KaburAjaDulu, cari nasib di negeri sebelah.`,
  ] },
  bankrupt: { who: 'bank', topic: 'bankrupt', pool: c => [
    `Turut berduka, ${c.n}. Semua aset sudah kami proses. Terima kasih telah menjadi nasabah Bank Patungan.`,
    `Rekening ${c.n} kami tutup, Kak. Bisa dibuka lagi... di permainan berikutnya.`,
    `${c.n} resmi bangkrut. Kami doakan cepat bangkit, atau minimal viral dulu biar ada yang bantu.`,
    ...when(c.other, `Semua aset ${c.n} kini milik ${c.other}. Yang kaya tambah tanah, yang bangkrut tambah pengalaman.`,
      `${c.n} bangkrut, ${c.other} panen aset. Begitulah, Kak: kesialan seseorang adalah portofolio orang lain.`),
  ] },
  timeout: { who: 'rt', topic: 'timeout', pool: c => [
    `Waktu ${c.n} habis! Sistem jalan otomatis dulu. Seperti birokrasi: tetap jalan walau tidak ada yang mikir.`,
    `${c.n} kelamaan mikir. Sistem ambil alih. Tenang, sistemnya juga tidak mikir.`,
    `Waktunya habis, ${c.n}. Diam berarti setuju, kata aturan yang disahkan tengah malam.`,
    ...when(c.times > 2, `${c.n} AFK lagi. Sinyalnya hilang, atau ketiduran kayak peserta rapat paripurna?`,
      `Sudah ${c.times} kali ${c.n} kehabisan waktu. Kalau ini kantor, sudah dapat SP.`),
  ] },

  // ══ Giliran ═════════════════════════════════════════════════════════════════
  'turn.lastRound': { who: 'rt', topic: 'turn', pool: () => [
    'Ronde terakhir, Warga! Yang mau berbuat sesuatu, sekarang atau tidak sama sekali.',
    'Ronde pamungkas. Seperti akhir masa jabatan: semua mendadak rajin dan dermawan.',
    'Ronde terakhir! Yang ketinggalan jangan putus asa. Keajaiban dan bansos datang di saat-saat terakhir.',
  ] },
  'turn.leader': { who: 'rt', topic: 'turn', pool: c => [
    `Giliran ${c.n}, warga terkaya dengan kekayaan ${rp(c.amt)}. Semua mata tertuju padamu, termasuk mata petugas pajak.`,
    `${c.n} memimpin klasemen. Hati-hati, Warga, yang di atas biasanya diaudit duluan. Biasanya.`,
    `Giliran sang sultan, ${c.n}. Tolong flexing-nya dikurangi, warga lain sedang bayar cicilan.`,
    `${c.n} paling kaya sekarang. Biasanya sebentar lagi mulai muncul di podcast "rahasia sukses".`,
    ...when(c.times > 3, `${c.n} masih di puncak. Sebentar lagi dapat gelar kehormatan dari kampus entah mana.`),
  ] },
  'turn.poorest': { who: 'rt', topic: 'turn', pool: c => [
    `Giliran ${c.n}. Sabar, roda berputar. Kadang di bawah, kadang di bawah banget.`,
    `${c.n} sedang di dasar klasemen. Tenang, kartu Takdir kadang baik hati. Kadang.`,
    `Giliran ${c.n}. Kata seminar motivasi, miskin itu pilihan. Tiket seminarnya Rp 2 jt.`,
    `Giliran ${c.n}. Kalau ditanya kabar, jawab saja "alhamdulillah, masih bertahan".`,
    ...when(c.cash < 1_000_000, `${c.n} tinggal ${rp(c.cash)}. Di titik ini, biasanya orang mulai serius riset #KaburAjaDulu.`),
  ] },
  'turn.start': { who: 'rt', topic: 'turn', tally: 'turn', pool: c => [
    `Giliran ${c.n}. Kocok dadunya, Warga. Nasib tidak menunggu, tagihan apalagi.`,
    `Silakan, ${c.n}. Semoga yang keluar angka bagus, bukan surat tagihan.`,
    `${c.n}, giliranmu. Lempar dadu dengan doa, mendarat dengan pasrah.`,
    `Giliran ${c.n}. Petak orang di mana-mana, hati-hati melangkah.`,
    `Ayo, ${c.n}. Kata orang tua, rezeki tidak ke mana. Kata Pak Bowo, sewa juga tidak ke mana.`,
    `Giliran ${c.n}. Bismillah dulu, baru kocok. Kalau sial, minimal sudah usaha.`,
    `${c.n}, dadu menunggu. Jangan kelamaan, Warga, ini bukan antre di kantor pelayanan.`,
    `Maju, ${c.n}. Ingat: hidup itu seperti dadu. Kadang enam, kadang satu, sering kena pajak.`,
    `Giliranmu, ${c.n}. Semoga mendarat di tanah kosong, bukan di tanah orang yang sedang butuh uang.`,
    `${c.n}, silakan. Warga lain menahan napas, Kas Negara menahan senyum.`,
    `Ayo, ${c.n}! Kocok yang mantap. Yang lemas cuma boleh dompet, bukan semangat.`,
    ...by('bank', `Giliran Kak ${c.n}. Saldo ${rp(c.cash)}, siap dipakai atau siap dipotong. Silakan kocok.`),
    ...when(c.cash < 1_500_000, `Giliran ${c.n}, saldo tinggal ${rp(c.cash)}. Melangkah pelan-pelan, Warga, siapa tahu dapat bansos.`),
    ...when(c.owned === 0 && c.round > 3, `${c.n} sudah ronde ${c.round} belum punya tanah. Masih betah jadi kaum kontrak, ya?`),
    ...when(c.built >= 4, `Giliran juragan properti, ${c.n}. ${c.built} bangunan berdiri, penyewa siap disetor.`),
  ] },
  'turn.skip': { who: 'rt', topic: 'turn', pool: c => [
    `${c.n} absen giliran ini. Masih urusan yang kemarin.`,
    `Giliran ${c.n} dilewati. Katanya sedang "dalam proses". Proses apa, tidak ada yang tahu.`,
    `${c.n} tidak main dulu. Kalau ditanya, jawabnya "lagi healing".`,
  ] },
  'turn.extra': { who: 'rt', topic: 'turn', tally: 'extra', pool: c => [
    `Dadu kembar! ${c.n} dapat giliran tambahan. Rezeki memang suka datang dobel, kayak tagihan.`,
    `${c.n} kembar. Masih aman, asal jangan tiga kali. Yang ketiga biasanya dijemput.`,
    `Giliran bonus buat ${c.n}. Hidup memang tidak adil, Warga, tapi kali ini menguntungkan dia.`,
    `Kembar! ${c.n} main lagi. Hoki memang tidak bisa diatur, kecuali oleh bandar.`,
    `${c.n} dapat giliran tambahan. Yang lain sabar dulu. Antre memang budaya kita.`,
    ...when(c.times > 2, `${c.n} sering banget dapat kembar. Bukan menuduh, tapi dadunya beli di mana?`),
  ] },
  'turn.jailed': { who: 'rt', topic: 'jail.turn', pool: c => [
    `${c.n} masih di Hotel Prodeo. Pilihannya: coba dadu kembar, bayar denda, atau cari orang dalam.`,
    `Pagi, ${c.n}. Sudah sarapan nasi cadong? Silakan pilih: kocok kembar, bayar denda, atau Sel Mewah.`,
    `${c.n} masih menginap. Kata sipir, yang punya uang biasanya keluarnya lebih cepat. Cuma pengamatan.`,
    `${c.n} bangun di Hotel Prodeo. Jam besuk dibuka. Mau kocok kembar, bayar, atau "telepon teman"?`,
  ] },
  'turn.tikus': { who: 'rt', topic: 'tikus', pool: c => [
    `${c.n} keluar dari Jalur Tikus. Pilih petak mana saja, tanpa antre, tanpa dadu.`,
    `Ssst, ${c.n} muncul lagi. Mau nongol di mana? Semua pintu terbuka buat yang tahu jalan belakang.`,
    `Jalur Tikus selesai. ${c.n}, pilih tujuan. Warga lain tetap lewat jalur resmi, ya. Yang lama itu.`,
  ] },

  // ══ Hotel Prodeo ════════════════════════════════════════════════════════════
  'jail.enter': { who: 'rt', topic: 'jail', tally: 'jail', pool: c => [
    `Waduh, ${c.n} menginap di Hotel Prodeo. Propertinya dibekukan dulu, Warga.`,
    `${c.n} resmi jadi tamu Hotel Prodeo. Makan dijamin, wifi tidak.`,
    `${c.n} digiring ke Hotel Prodeo. Senyum ke kamera, nanti juga viral.`,
    ...when(c.times > 1, `Lagi, ${c.n}? Ini kunjungan ke-${c.times}. Kamar langganannya masih kosong kok.`),
    ...when(c.rank === 'top', `Orang terkaya masuk Hotel Prodeo? Tenang, Warga. Biasanya cuma sebentar, lalu dapat remisi.`),
  ] },
  'dice.triple': { who: 'rt', topic: 'jail', tally: 'jail', pool: c => [
    `Kembar tiga kali berturut-turut? Mencurigakan! ${c.n} langsung diamankan ke Hotel Prodeo.`,
    `Tiga kali kembar, ${c.n}. Hoki seperti ini biasanya ada yang atur. Ikut kami dulu ke Hotel Prodeo.`,
    `${c.n} kembar tiga kali. Di dunia nyata ini sudah dipanggil klarifikasi. Ke Hotel Prodeo!`,
    ...when(c.times > 1, `Kembar tiga kali, dan ini kali ke-${c.times} ${c.n} masuk Hotel Prodeo. Sipirnya sudah hafal nama.`),
  ] },
  'jail.visit': { who: 'rt', topic: 'corner', pool: c => [
    `${c.n} cuma mampir ke Hotel Prodeo. Lihat-lihat saja, jangan betah.`,
    `${c.n} berkunjung ke Hotel Prodeo. Survei lokasi, katanya. Buat jaga-jaga.`,
    `Cuma lewat, ${c.n}. Lambaikan tangan ke penghuninya. Siapa tahu nanti jadi tetangga.`,
    ...when(c.rank === 'top', `${c.n} mampir ke Hotel Prodeo. Sudah lihat Sel Mewahnya? Siapa tahu nanti perlu.`),
  ] },
  'jail.free': { who: 'rt', topic: 'jail', pool: c => [
    `Dadu kembar! ${c.n} bebas dari Hotel Prodeo. Keadilan kadang memang ditentukan dadu.`,
    `Kembar! ${c.n} keluar dengan kepala tegak. Siap bikin podcast "Hikmah di Balik Jeruji".`,
    `${c.n} bebas! Bukan karena orang dalam, murni hoki. Jarang-jarang.`,
  ] },
  'jail.fail': { who: 'rt', topic: 'jail', pool: c => [
    `Gagal kembar. Percobaan ${c.amt} dari 3. Sabar, Warga.`,
    `Belum kembar, ${c.n}. Percobaan ${c.amt} dari 3. Pengacaranya masih ngopi.`,
    `Dadu tidak berpihak. Percobaan ${c.amt}/3. Berkasnya masih di meja, belum dibaca.`,
    `Gagal lagi, ${c.n}. Percobaan ${c.amt} dari 3. Pintu sel tertutup, pintu "damai" masih terbuka.`,
    ...when(c.amt === 2, `Percobaan kedua gagal, ${c.n}. Sekali lagi gagal, bayar denda. Hukum di sini fleksibel, asal ada uang.`),
  ] },
  'jail.forced': { who: 'rt', topic: 'jail', pool: c => [
    `Tiga kali gagal. ${c.n} wajib bayar denda ${rp(c.amt)}, lalu jalan.`,
    `Masa tahanan habis, ${c.n}. Tebus ${rp(c.amt)}, lalu pulang. Jangan lupa video permintaan maaf.`,
    `Tiga kali gagal, ${c.n}. Bayar ${rp(c.amt)}. Kebebasan memang tidak gratis, apalagi administrasinya.`,
  ] },
  'jail.pay': { who: 'rt', topic: 'jail', pool: c => [
    `${c.n} bayar denda ${rp(c.amt)} dan langsung bebas. Uang memang kunci, Warga. Kunci sel juga.`,
    `Denda lunas, ${c.n} keluar. Yang tidak punya uang? Ya tunggu dadu kembar.`,
    `${c.n} menebus diri ${rp(c.amt)}. Cepat, transparan, ada kuitansinya. Kali ini.`,
  ] },
  'jail.card': { who: 'rt', topic: 'jail', pool: c => [
    `Kenal orang dalam memang beda. Silakan lewat pintu belakang, ${c.n}.`,
    `${c.n} keluar pakai Orang Dalam. Tidak ada yang melanggar, cuma ada yang dipermudah.`,
    `Ordal bekerja! ${c.n} bebas tanpa antre. Warga lain silakan tetap percaya pada sistem.`,
  ] },
  'jail.selMewah': { who: 'rt', topic: 'jail', pool: c => [
    `${c.n} pindah ke Sel Mewah. Ada AC, ada kulkas, sewa properti tetap jalan.`,
    `Sel Mewah untuk ${c.n}: kasur empuk, karaoke, dan izin berobat ke luar kalau perlu.`,
    `${c.n} upgrade ke Sel Mewah. Bisnis jalan terus dari balik jeruji. Produktif sekali.`,
  ] },

  // ══ Hari Gajian & Izin Bangun ═══════════════════════════════════════════════
  'salary.skipped': { who: 'bank', topic: 'salary', pool: c => [
    `Maaf, Kak, gaji bulan ini tidak cair. Efisiensi perusahaan. Izin Bangun tetap aktif kok.`,
    `Gaji ${c.n} ditahan dulu, Kak. Kata HRD ini "penyesuaian". Kami juga tidak paham.`,
    `Gajinya hangus, Kak ${c.n}. Perusahaan sedang restrukturisasi. Bonus direksinya sih aman.`,
  ] },
  'salary.poor': { who: 'rt', topic: 'salary', pool: c => [
    `Gajian! Tapi buat ${c.n}, Rp 1,5 jt ini langsung habis bayar utang warung.`,
    `${c.n} gajian. Uangnya cuma mampir, Warga. Nanti juga pergi lagi.`,
    `Gaji masuk, ${c.n}. Langsung dibagi: cicilan, paylater, arisan. Sisanya doa.`,
    `${c.n} gajian. Lumayan buat bertahan sampai... besok sore.`,
  ] },
  'salary.rich': { who: 'rt', topic: 'salary', pool: c => [
    `Gaji Rp 1,5 jt buat ${c.n} itu cuma uang parkir. Tapi tetap diterima, ya?`,
    `${c.n} gajian. Yang kaya makin kaya. Itu bukan konspirasi, Warga, itu bunga majemuk.`,
    `Gaji masuk ke rekening ${c.n}. Tidak terasa, rekeningnya sudah gendut duluan.`,
  ] },
  'salary.normal': { who: 'bank', topic: 'salary', pool: c => [
    `Gaji ${c.n} sudah cair, Kak. Selamat menikmati tiga hari kemakmuran.`,
    `Gajian, Kak ${c.n}! Jangan langsung checkout keranjang oranye, ya.`,
    `Gaji masuk, Kak. Ingat: gaji naik pakai tangga, harga naik pakai lift.`,
    `Gajian, Kak ${c.n}. Potong pajak, potong iuran, potong cicilan. Sisanya untuk dipandangi.`,
    `Gaji masuk, Kak. Sisihkan untuk dana darurat. Atau untuk darurat yang biasa saja.`,
    ...when(c.lastRounds, `Gajian di ronde-ronde terakhir, Kak ${c.n}. Manfaatkan sebelum semuanya tinggal kenangan.`),
  ] },
  'permit.noLand': { who: 'rt', topic: 'permit', pool: c => [
    `Izin Bangun sudah di tangan ${c.n}, tanahnya yang belum punya. Klasik.`,
    `${c.n} punya Izin Bangun tapi tidak punya tanah. Seperti punya SIM tapi tidak punya motor.`,
    `Izin keluar cepat, tanahnya nihil. Birokrasi kita memang efisien di tempat yang salah, ${c.n}.`,
    `${c.n} dapat Izin Bangun. Mau bangun di mana? Di angan-angan, sementara.`,
  ] },
  'permit.noMoney': { who: 'rt', topic: 'permit', pool: c => [
    `Izin Bangun ada, uangnya tidak ada. ${c.n}, membangun itu butuh modal, bukan cuma niat.`,
    `${c.n}, izinnya sudah, dananya belum. Mau ajukan proposal ke CSR?`,
    `Izin Bangun ${c.n} nganggur. Proyeknya mangkrak sebelum mulai. Sangat nasional.`,
    `Izin ada, ${c.n}, tapi harga semen tidak kenal kasihan. Nabung dulu.`,
  ] },
  'permit.ready': { who: 'bank', topic: 'permit', pool: c => [
    `Izin Bangun aktif, Kak ${c.n}. Mau bangun sekarang? Harga material naik terus, lho.`,
    `Kak ${c.n}, Izin Bangun sudah terbit. Silakan bangun lewat menu Aset. Tanpa uang pelicin. Kali ini.`,
    `Izinnya keluar, Kak. Mumpung tanahnya belum digusur, bangun saja.`,
    `Izin Bangun sudah di tangan, Kak ${c.n}. Bangun sekarang, sebelum aturannya berubah lagi.`,
  ] },

  // ══ Tol ═════════════════════════════════════════════════════════════════════
  'toll.free': { who: 'bank', topic: 'toll', pool: c => [
    `Kartu Gratis Tol, ya. Baik, Kak... silakan lewat. (Saya kecewa.)`,
    `Gratis Tol? Baik, Kak ${c.n}. Palang terbuka. Mobil dinas memang selalu lancar.`,
    `Kartu Gratis Tol diterima. Kakak lewat, Bank Patungan menangis dalam hati.`,
  ] },
  'toll.pay': { who: 'bank', topic: 'toll', tally: 'toll', pool: c => [
    `Gerbang tol! Tarifnya ${rp(c.amt)}, dibayar ke bank. Silakan tempel kartunya, Kak.`,
    `Tol ${rp(c.amt)}, Kak. Saldo kartunya cukup? Antrean di belakang mulai klakson.`,
    `Masuk tol ${rp(c.amt)}, Kak. Bebas hambatan, katanya. Hambatannya pindah ke dompet.`,
    `Tol ${rp(c.amt)}, Kak. Jalannya mulus, tarifnya juga mulus naik.`,
    `${rp(c.amt)} untuk lewat tol, Kak. Jalan alternatif ada, tapi berlubang dan dijaga Pak Ogah.`,
    `Gerbang tol, Kak. ${rp(c.amt)}. Tempel kartunya, jangan disodorkan uang tunai ke petugas.`,
    ...when(c.times > 2, `Kak ${c.n} sudah langganan tol. Kartunya sampai tipis, ya?`),
  ] },
  'toll.pricey': { who: 'bank', topic: 'toll', tally: 'toll', pool: c => [
    `Tarif tol sekarang ${rp(c.amt)}. Makin banyak tol, makin mahal. Itu namanya pembangunan, Kak.`,
    `${rp(c.amt)} sekali lewat, Kak. Tarif naik tiap ada ruas baru, kayak harga rokok tiap tahun.`,
    `Tarif tol ${rp(c.amt)}. Sudah ${c.tolls} gerbang berdiri. Jalan gratisnya? Sedang diperbaiki sejak dulu.`,
  ] },

  // ══ Tanah kosong ════════════════════════════════════════════════════════════
  'land.cannotAfford': { who: 'bank', topic: 'land', pool: c => [
    `Tanahnya ada, uangnya yang belum ada, Kak. ${c.city} harganya ${rp(c.price)}, saldo Kakak ${rp(c.cash)}. Lihat-lihat gratis kok.`,
    `Kurang ${rp((c.price ?? 0) - c.cash)} lagi, Kak. Jual aset dulu, atau ikhlaskan. Dua-duanya sama-sama dewasa.`,
    `Mau beli ${c.city} pakai ${rp(c.cash)}? Kakak optimis sekali. Bank menghargai semangatnya, bukan uangnya.`,
    `Kalau di luar sana, Kakak sudah ditawari pinjol. Untung ini Bank Patungan. ${c.city} tunggu Kakak kaya dulu, ya.`,
    `${c.city} ${rp(c.price)}, Kak. Saldo ${rp(c.cash)}. Mau saya cekkan limit paylater? Bercanda, Kak.`,
    `Belum cukup, Kak. Kata iklan properti, "milenial pasti bisa punya rumah". Iklannya belum diperbarui.`,
    ...when(c.times > 1, `Mampir ke tanah kosong lagi, Kak ${c.n}? Window shopping tanah memang hobi termurah.`),
    ...when(c.cash < (c.price ?? 0) * 0.3, `Uang Kakak ${rp(c.cash)}, tanahnya ${rp(c.price)}. Ini bukan kurang sedikit, Kak, ini beda kasta.`),
  ] },
  'land.tight': { who: 'bank', topic: 'land', pool: c => [
    `${c.city} bisa dibeli ${rp(c.price)}, tapi sisa uangmu tinggal ${rp(c.left)}. Habis ini makan mi instan, ya Kak.`,
    `Beli ${c.city} boleh, Kak. Tapi kalau habis ini kena sewa, jangan nangis di loket saya.`,
    `Bisa sih, Kak. Tapi sisa ${rp(c.left)} itu tipis sekali. Hidup hemat, kayak akhir bulan tapi seumur hidup.`,
    `${c.city} ${rp(c.price)}. Setelah beli, saldo tinggal ${rp(c.left)}. Mau tetap gaya, atau tetap waras?`,
    `Boleh, Kak. Tapi habis ini sisa ${rp(c.left)}. Jangan sampai mampir ke petak orang, ya.`,
  ] },
  'land.dinastiChance': { who: 'bank', topic: 'land', pool: c => [
    `Beli ${c.city}, seluruh ${c.region} jadi milik Kakak. Dinasti sudah di depan mata.`,
    `Satu tanah lagi, ${c.region} bisa jadi milik keluarga besar Kakak. Sewa tanah kosongnya langsung dobel.`,
    `${c.region} tinggal selangkah lagi jadi milik Kakak. Kekuasaan yang turun-temurun memang menggoda.`,
  ] },
  'land.sultan': { who: 'bank', topic: 'land', pool: c => [
    `Sultan datang! ${c.city} cuma ${rp(c.price)}, Kak. Mau borong satu provinsi sekalian?`,
    `Uang segini buat beli ${c.city}? Itu uang jajan, Kak. Silakan.`,
    `Tanah ${rp(c.price)} buat Kakak itu receh. Mau kami bikinkan konten "beli tanah pakai uang jajan"?`,
  ] },
  'land.normal': { who: 'bank', topic: 'land', pool: c => [
    `${c.city} masih kosong, Kak. Harganya ${rp(c.price)}. Mau dibeli?`,
    `Tanah ${c.city} menunggu pemilik, ${rp(c.price)} saja. Sertifikat langsung jadi, tanpa uang pelicin. Kali ini.`,
    `Tanah ${c.city} ${rp(c.price)}. Investasi terbaik, Kak. Tanah tidak pernah kena PHK.`,
    `${c.city}, ${rp(c.price)}. Beli sekarang, atau nyesel pas harganya naik gara-gara isu proyek.`,
    `${c.city} kosong, Kak. ${rp(c.price)} hari ini. Besok bisa naik karena "isu jalan tol".`,
    `Mau beli ${c.city}? ${rp(c.price)}, Kak. Lebih pasti dari investasi yang dijanjikan di grup Telegram.`,
    `${c.city} siap dimiliki, ${rp(c.price)}. Daripada uangnya habis buat checkout tengah malam, Kak.`,
    `${c.city} dijual ${rp(c.price)}, Kak. Tanpa DP, tanpa cicilan, tanpa ditanya "kerja di mana".`,
    ...when(c.lastRounds, `Ronde mau habis, Kak. Beli ${c.city} sekarang biar kekayaan bersihnya naik pas penghitungan.`),
  ] },
  'land.own': { who: 'rt', topic: 'land', pool: c => [
    `${c.n} pulang ke tanahnya sendiri di ${c.city}. Tidak ada yang lebih nikmat dari tidak bayar sewa.`,
    `${c.city} milik ${c.n} sendiri. Aman, Warga. Ngopi dulu.`,
    `${c.n} mampir ke ${c.city}, tanahnya sendiri. Tenang, tidak ada debt collector di sini.`,
    `${c.city} punya ${c.n}. Rebahan di tanah sendiri itu kemewahan zaman sekarang.`,
    `${c.n} mampir ke properti sendiri di ${c.city}. Cek patok, cek tembok, aman.`,
    `Di ${c.city}, ${c.n} jadi tuan tanah. Sejenak merasa jadi konglomerat.`,
  ] },

  // ══ Sewa ════════════════════════════════════════════════════════════════════
  'rent.frozen': { who: 'rt', topic: 'rent', pool: c => [
    `${c.city} milik ${c.other}, tapi pemiliknya di Hotel Prodeo. Propertinya dibekukan, gratis!`,
    `Pemilik ${c.city} sedang "berhalangan" di Hotel Prodeo. ${c.n} numpang lewat gratis.`,
    `${c.other} di penjara, jadi ${c.city} tidak bisa menagih. Satu-satunya keuntungan sistem hukum kita.`,
  ] },
  'rent.normal': { who: 'bank', topic: 'rent', pool: c => [
    `${c.city} milik ${c.other}. Sewanya ${rp(c.amt)}. Mohon dibayar, Kak.`,
    `Tagihan sewa ${c.city}: ${rp(c.amt)} ke ${c.other}. Tidak bisa dicicil, Kak. Ini bukan paylater.`,
    `Kak ${c.n}, sewa ${rp(c.amt)} untuk ${c.other}. Pemiliknya tidur, uangnya tetap jalan. Begitulah kapitalisme.`,
    `Sewa ${c.city} ${rp(c.amt)} untuk ${c.other}, Kak. Pemilik lahan memang pekerjaan paling santai sedunia.`,
    `Kak ${c.n} numpang lewat di ${c.city}. Tarif numpangnya ${rp(c.amt)}, langsung ke ${c.other}.`,
    `${rp(c.amt)} pindah dari Kakak ke ${c.other}. Mirip iuran warga, bedanya ini masuk kantong pribadi.`,
    ...when(c.times > 1, `Lagi-lagi ke tanah ${c.other}, Kak? ${rp(c.amt)} lagi. Kalian ini sudah kayak langganan.`,
      `Kunjungan ke-${c.times} ke properti ${c.other}. Sewanya tetap ${rp(c.amt)}, Kak. Kesetiaan tidak dapat diskon.`),
    ...when(c.flag, `Wilayah ini milik dinasti ${c.other}. Sewa tanah kosongnya dobel, ${rp(c.amt)}. Kekuasaan memang mahal, Kak.`),
    ...when(c.otherTop, `Sewa ${rp(c.amt)} mengalir ke ${c.other}, warga terkaya. Trickle down economy: yang menetes ke bawah cuma keringat.`),
  ] },
  'rent.big': { who: 'bank', topic: 'rent', pool: c => [
    `Sewanya ${rp(c.amt)}, lebih dari separuh isi dompetmu yang ${rp(c.cash)}. Tarik napas dulu, Kak.`,
    `${rp(c.amt)} untuk ${c.other}, Kak. Saya tahu ini menyakitkan. Saya cuma teller.`,
    `Kak, ${rp(c.amt)} itu setara gaji UMR sebulan di banyak tempat. Saya ikut sedih, tapi tetap saya tagih.`,
    `Sewanya ${rp(c.amt)}. Kalau kurang, aset Kakak kami jual otomatis. Pelayanan kami memang proaktif.`,
    `${rp(c.amt)} ke ${c.other}, Kak. Kalau dompet bisa menangis, sekarang sudah banjir.`,
  ] },
  'rent.selMewah': { who: 'rt', topic: 'rent.sm', pool: c => [
    `Pemiliknya, ${c.other}, sedang di Sel Mewah. Badannya di penjara, sewanya tetap jalan.`,
    `${c.other} di Sel Mewah, tapi bisnis sewanya jalan terus. Penjara cuma pindah kantor.`,
    `Badannya di balik jeruji, rekeningnya tetap terima transfer. ${c.other} memang multitasking.`,
  ] },

  // ══ Petak sudut & petak khusus ══════════════════════════════════════════════
  'corner.kelurahan': { who: 'rt', topic: 'corner', pool: c => [
    `Kantor Kelurahan. Uang pelicinnya ${rp(c.amt)}, Warga. Itu bukan pungli, itu uang terima kasih.`,
    `Mau urus surat, ${c.n}? Antre nomor 87, atau ${rp(c.amt)} langsung selesai. Ya sudah, bayar.`,
    `Berkas lengkap, tapi "sistemnya sedang offline". Biaya percepatan ${rp(c.amt)}, ${c.n}.`,
    `Fotokopi KTP tiga lembar, materai, dan ${rp(c.amt)} "biaya administrasi". Layanannya digital, pungutannya manual.`,
    `Surat pengantar RT sudah, tanda tangan lurah belum. Pelicinnya ${rp(c.amt)}, ${c.n}. Pak Bowo tidak kebagian, sumpah.`,
  ] },
  'corner.mejaHijau': { who: 'rt', topic: 'corner', pool: c => [
    `${c.n} dipanggil ke Meja Hijau! Lempar dadu nasib, vonisnya ditentukan sekarang.`,
    `Sidang dibuka! ${c.n} jadi terdakwa. Pasalnya? Nanti dicari yang cocok.`,
    `${c.n} ke Meja Hijau. Hakimnya sudah datang, pengacaranya masih di jalan. Lempar dadunya!`,
    `Meja Hijau memanggil, ${c.n}. Sidangnya terbuka untuk umum. Putusannya terbuka untuk ditawar.`,
    ...when(c.rank === 'top', `Orang kaya disidang? Tenang, ${c.n}. Kadang vonisnya lebih ringan dari maling ayam.`),
    ...when(c.rank === 'bottom', `${c.n} disidang tanpa pengacara mahal. Satu-satunya pembela: dadu.`),
  ] },
  'corner.bansos': { who: 'rt', topic: 'corner', pool: c => [
    `Posko Bansos! Lempar dadu nasib. Semoga bansosnya tidak salah sasaran.`,
    `${c.n} antre di Posko Bansos. Bawa KTP, KK, dan kesabaran ekstra.`,
    `Bansos dibagikan sesuai data tahun lalu. Yang sudah pindah pun masih terdaftar. Lempar dadunya, ${c.n}!`,
    `Posko Bansos dibuka! ${c.n}, lempar dadu. Pembagiannya di depan kamera, seperti biasa.`,
    ...when(c.rank === 'top', `Lho, ${c.n} ikut antre bansos? Datanya memang belum diperbarui sejak zaman dulu.`),
    ...when(c.lastRounds, `Bansos menjelang akhir! Kebetulan sekali, seperti menjelang pemilu.`),
  ] },
  'corner.spt': { who: 'rt', topic: 'corner', pool: c => c.owned === 0 ? [
    `Belum punya properti, tapi tetap kena pajak minimal ${rp(c.amt)}. Itulah keadilan, Warga.`,
    `${c.n} tidak punya apa-apa, tapi negara tetap ingat. Pajak minimal ${rp(c.amt)}, sebagai tanda cinta.`,
    `Lapor SPT: nihil. Tagihan: ${rp(c.amt)}. Matematika pajak memang berbeda, ${c.n}.`,
  ] : [
    `Lapor SPT! ${c.owned} properti dan ${c.built} bangunan. Pajaknya ${rp(c.amt)}. Rakyat kecil juga tetap ditagih.`,
    `Musim lapor pajak, ${c.n}. Tagihannya ${rp(c.amt)}. Yang taat bayar, yang besar dapat amnesti.`,
    `SPT ${c.n}: ${rp(c.amt)}. Uangnya untuk pembangunan. Pembangunan apa? Nanti diumumkan.`,
    ...when(c.owned >= 5, `${c.owned} properti! Pajakmu ${rp(c.amt)}, ${c.n}. Masih lebih murah dari konsultan pajak yang bisa bikin jadi nol.`),
  ] },
  iuran: { who: 'bank', topic: 'iuran', pool: c => [
    `Potongan iuran wajib 5%, Kak: ${rp(c.amt)}. Manfaatnya? Nanti, entah kapan.`,
    `Iuran wajib ${rp(c.amt)}, Kak. Dipotong langsung, tanpa ditanya. Namanya juga wajib.`,
    `Potongan ${rp(c.amt)} untuk iuran perumahan, Kak. Rumahnya cair saat Kakak pensiun. Atau tidak sama sekali.`,
    `Iuran wajib ${rp(c.amt)}, Kak. Sudah tercantum di slip gaji sebelum Kakak sempat protes.`,
    ...when(c.rank === 'bottom', `Uang tinggal sedikit tetap dipotong ${rp(c.amt)}, Kak. Iuran tidak kenal kasihan, kenalnya persentase.`),
  ] },
  'razia.start': { who: 'rt', topic: 'corner', tally: 'razia', pool: c => [
    `Priiit! Razia! Lempar dadu nasib. Kalau beruntung, cukup damai di tempat.`,
    `Razia kendaraan! ${c.n}, STNK ada? SIM ada? Uang "titipan" ada?`,
    `Pemeriksaan rutin, ${c.n}. Rutinnya tiap akhir bulan, pas target belum tercapai.`,
    `Razia gabungan, ${c.n}! Lempar dadu. Semoga petugasnya sedang baik hati.`,
    `Priiit! ${c.n} diminta menepi. Lempar dadu, kita lihat ini razia resmi atau "razia".`,
    ...when(c.times > 1, `Kena razia lagi, ${c.n}? Petugasnya sudah hafal mukamu.`),
  ] },
  'card.draw': { who: 'rt', topic: 'card.draw', pool: c => c.deck === 'takdir' ? [
    `Kartu Takdir: "${c.title}". Lempar dadu nasibnya, ${c.n}! Takdir di sini tidak selalu manis.`,
    `${c.n} membuka Takdir: "${c.title}". Hasilnya tergantung dadu, mirip kebijakan: tergantung siapa yang menjabat.`,
    `"${c.title}"! Takdir sudah tertulis, ${c.n}. Dadu tinggal menentukan tintanya hitam atau merah.`,
    `${c.n} dapat Takdir: "${c.title}". Hidup di negeri ini memang soal dadu, Warga.`,
    `Takdir terbuka: "${c.title}". Baik atau buruk, tetap harus dijalani, ${c.n}. Lempar dadunya.`,
    ...when(c.times > 2, `${c.n} sering dapat Takdir. Ingat, takdir di negeri ini kadang lebih kejam dari musibah.`),
  ] : [
    `Kartu Musibah: "${c.title}". Lempar dadu, ${c.n}. Semoga dampaknya ringan.`,
    `Aduh, Musibah: "${c.title}". ${c.n}, berdoa dulu, baru lempar dadu.`,
    `"${c.title}"! ${c.n}, ini musibah. Kalau beruntung, cuma setengah sial.`,
    `Musibah datang tanpa permisi: "${c.title}". ${c.n}, kuatkan dompet, lempar dadu.`,
    `"${c.title}". Sabar, ${c.n}. Ujian hidup memang tidak pakai kisi-kisi.`,
    ...when(c.times > 2, `Musibah lagi, ${c.n}? Ini sudah yang ke-${c.times}. Habis ini ruwatan dulu.`),
    ...when(c.rank === 'top', `Musibah buat warga terkaya, "${c.title}". Tenang, ${c.n}, orang kaya punya bantalan.`),
  ] },

  // ══ Hasil Lempar Nasib: Meja Hijau, Bansos, Razia ═══════════════════════════
  'vonis.0': { who: 'rt', topic: 'jail', tally: 'jail', pool: c => [
    `Vonis jatuh! ${c.n} masuk Hotel Prodeo dan didenda ${rp(c.amt)}. Hukum tajam ke bawah, Warga.`,
    `Bersalah! ${c.n} didenda ${rp(c.amt)} plus menginap di Hotel Prodeo. Sidangnya kilat, maklum bukan pejabat.`,
    `Palu diketok: ${c.n} ke Hotel Prodeo, denda ${rp(c.amt)}. Banding? Silakan, kalau punya uang.`,
    ...when(c.times > 1, `Vonis lagi untuk ${c.n}, ini masuk Hotel Prodeo ke-${c.times}. Residivis, kata jaksa. Pelanggan setia, kata sipir.`),
    ...when(c.rank === 'top', `Orang kaya divonis penjara? Langka! ${c.n} masuk Hotel Prodeo, denda ${rp(c.amt)}. Pasti nanti banding.`),
  ] },
  'vonis.1': { who: 'rt', topic: 'vonis', pool: c => [
    `Divonis bersalah, tapi cukup bayar denda ${rp(c.amt)}. Lumayan, Warga.`,
    `Hukuman percobaan untuk ${c.n}. Denda ${rp(c.amt)}, tidak perlu menginap. Pengacaranya pintar.`,
    `${c.n} didenda ${rp(c.amt)}. Kata hakim, "terdakwa sopan selama persidangan". Itu meringankan.`,
    `Denda ${rp(c.amt)} untuk ${c.n}. Hakim mempertimbangkan "jasa-jasa terdakwa". Jasanya apa, tidak disebutkan.`,
  ] },
  'vonis.2': { who: 'rt', topic: 'vonis', pool: c => [
    `Bebas! Malah dapat uang terima kasih ${rp(c.amt)}. Hukum memang penuh kejutan.`,
    `${c.n} bebas murni, plus ${rp(c.amt)} uang terima kasih. Terima kasih dari siapa, jangan ditanya.`,
    `Tidak terbukti bersalah! ${c.n} pulang bawa ${rp(c.amt)}. Sidang berikutnya, pelapornya yang diperiksa.`,
    `Bebas, ${c.n}! Biasanya no viral no justice. Kali ini tanpa viral pun beres. Langka.`,
  ] },
  'bansos.0': { who: 'rt', topic: 'bansos', pool: c => c.other === c.n ? [
    `Bansos salah sasaran... ke ${c.n} sendiri, warga terkaya. Datanya keliru, hasilnya kebetulan menguntungkan.`,
    `${c.n} dapat ${rp(c.amt)} sebagai "warga kurang mampu". Padahal paling kaya. Verifikasi data kita memang unik.`,
    `Datanya tertukar, bansos ${rp(c.amt)} jatuh ke yang paling kaya: ${c.n} sendiri. Sudah biasa, Warga.`,
  ] : [
    `Bansos salah sasaran! ${rp(c.amt)} malah masuk ke ${c.other}, warga terkaya. Sudah biasa.`,
    `Datanya tertukar, ${c.n}. Bansosnya nyasar ke ${c.other}. Yang kaya memang lebih mudah ditemukan sistem.`,
    `${c.other} dapat bansos ${rp(c.amt)}. Padahal rumahnya tiga lantai. ${c.n} cuma dapat antrean.`,
  ] },
  'bansos.1': { who: 'rt', topic: 'bansos', pool: c => [
    `${c.n} dapat paket sembako senilai ${rp(c.amt)}. Alhamdulillah, Warga.`,
    `Sembako ${rp(c.amt)} untuk ${c.n}. Isinya beras, minyak, dan stiker wajah yang membagikan.`,
    `${c.n} dapat bansos ${rp(c.amt)}. Fotonya sudah diambil dua belas kali dari berbagai sudut.`,
    `${c.n} dapat sembako ${rp(c.amt)}. Berasnya ada, minyaknya ada, kardusnya ada logo besar.`,
  ] },
  'bansos.2': { who: 'rt', topic: 'bansos', pool: c => [
    `Bansos jumbo! ${c.n} dapat ${rp(c.amt)} dari Kas Negara. Waktunya kebetulan pas sekali.`,
    `Bansos besar-besaran! ${c.n} kebagian ${rp(c.amt)}. Anggaran lain? Kena efisiensi.`,
    `Kas Negara dibuka, ${c.n} kebagian ${rp(c.amt)}. Uang rakyat kembali ke rakyat. Salah satunya.`,
  ] },
  'razia.0': { who: 'rt', topic: 'razia', pool: c => [
    `Ikut sidang tilang. Bayar denda penuh ${rp(c.amt)}, Warga.`,
    `Surat lengkap, tapi tetap salah. Denda ${rp(c.amt)}, ${c.n}. Pasalnya dicari sambil jalan.`,
    `Tilang elektronik! ${rp(c.amt)}, ${c.n}. Kameranya canggih, jalannya tetap berlubang.`,
  ] },
  'razia.1': { who: 'rt', topic: 'razia', pool: c => [
    `Tilang biasa. Bayar dendanya ${rp(c.amt)}.`,
    `Ditilang ${rp(c.amt)}, ${c.n}. Lampu belakang mati, katanya. Padahal nyala.`,
    `${c.n} kena tilang ${rp(c.amt)}. Ikut sidang antre setengah hari, bayar di tempat selesai. Pilih sendiri.`,
    `Tilang ${rp(c.amt)}, ${c.n}. Pelanggarannya: kurang beruntung.`,
  ] },
  'razia.2': { who: 'rt', topic: 'razia', pool: c => [
    `Damai di tempat, ${rp(c.amt)}. Murah, tapi jangan dibiasakan.`,
    `"Bisa dibantu, Pak?" ${rp(c.amt)} berpindah tangan. Tidak ada kuitansi, tidak ada saksi.`,
    `${c.n} cukup bayar ${rp(c.amt)} "uang rokok". Damai itu indah, katanya.`,
  ] },
  kebal: { who: 'rt', topic: 'kebal', pool: c => [
    `Kebal hukum! Hukum memang tajam ke bawah, tumpul ke yang punya kartu.`,
    `${c.n} mengeluarkan kartu sakti. Petugas langsung hormat. Kasus ditutup, dokumen hilang.`,
    `Kartu Kebal Hukum dipakai. ${c.n} lolos. Warga lain silakan tetap taat aturan, ya.`,
  ] },

  // ══ Beli, bangun, jual, tukar ═══════════════════════════════════════════════
  'buy.done': { who: 'bank', topic: 'buy', pool: c => [
    `Selamat, Kak! Sertifikat ${c.city} resmi atas nama ${c.n}. Berlaku sampai digusur.`,
    `${c.city} resmi milik Kak ${c.n}. Sertifikatnya asli, kami jamin. Kalau nanti ada yang ganda, itu urusan lain.`,
    `Transaksi berhasil! ${c.city} milik ${c.n}. Mohon isi survei kepuasan, bintang lima ya, Kak.`,
    `${c.city} sah milik ${c.n}. Selamat bergabung dengan kaum pemilik lahan, Kak. Kaum yang jarang ikut demo.`,
    `Akad beres, Kak ${c.n}. Patok batas ${c.city} dijaga baik-baik dari tetangga yang "khilaf".`,
    `${c.city} terjual ke Kak ${c.n}. Pajak bumi dan bangunannya akan menyapa setiap tahun, ya.`,
    `Lunas, Kak. ${c.city} sekarang milik Kakak. Tanpa KPR tiga puluh tahun, tanpa bunga floating. Kemewahan langka.`,
    ...by('rt',
      `${c.n} resmi punya tanah di ${c.city}. Jangan lupa lapor ke RT, dan siapkan iuran keamanan bulanan.`,
      `Selamat, ${c.n}! Tanah ${c.city} sudah atas namamu. Tetangga baru, gosip baru.`,
    ),
    // Konteks: properti pertama, termahal, sisa uang tipis, nyaris dinasti, sudah banyak, pembeli terkaya, ronde akhir
    ...when(c.owned === 1, `Properti pertama, Kak ${c.n}! Di dunia nyata, generasi Kakak biasanya baru bisa beli tanah di aplikasi game. Ini salah satunya.`,
      `Selamat atas tanah pertamanya, Kak ${c.n}. Foto sertifikatnya boleh diunggah, tapi tutupi nomornya. Mafia tanah juga main media sosial.`),
    ...when((c.price ?? 0) >= 3_500_000, `${c.city}, ${rp(c.price)} lunas! Tanah termahal di negeri ini, Kak. Harga per meternya bisa bikin karyawan UMR pingsan.`),
    ...when((c.left ?? Infinity) < 1_000_000, `${c.city} milik Kakak, sisa saldo ${rp(c.left)}. Kaya aset, miskin tunai. Kalangan menengah sejati, Kak.`),
    ...when(c.flag, `${c.city} milik Kakak. Tinggal satu tanah lagi, ${c.region} jadi milik keluarga besar Kakak. Pelan-pelan, Kak, nanti dibilang dinasti.`),
    ...when(c.owned >= 5, `Properti ke-${c.owned}, Kak ${c.n}! Sebentar lagi bisa buka agen properti sendiri.`,
      `Sudah ${c.owned} properti, Kak. Kalau Kakak pejabat, laporan hartanya mulai menarik perhatian netizen.`),
    ...whenBy(c.rank === 'top', 'rt', `Yang paling kaya beli tanah lagi. ${c.n} borong, warga lain cuma bisa nonton dari kontrakan.`),
    ...when(c.lastRounds, `Beli tanah di ronde terakhir, Kak? Strategi klasik: tambah aset sebelum audit akhir.`),
  ] },
  'buy.skippedPoor': { who: 'bank', topic: 'buy', pool: c => [
    `Tidak jadi beli ${c.city}, Kak? Wajar, uangnya memang belum cukup. Tanahnya sabar kok, harganya yang tidak.`,
    `Lewat dulu, Kak. ${c.city} bukan untuk hari ini. Mungkin untuk kehidupan berikutnya.`,
    `Belum rezeki, Kak ${c.n}. Kata motivator, "mimpi saja dulu". Mimpi gratis, tanah tidak.`,
    ...by('rt', `${c.n} cuma bisa memandangi ${c.city} sambil menghela napas. Itulah perasaan generasi kita lihat harga rumah, Warga.`),
  ] },
  'buy.dinasti': { who: 'rt', topic: 'buy', pool: c => [
    `Dinasti terbentuk! Seluruh ${c.region} dikuasai ${c.n}. Demokrasi? Nanti dulu, Warga.`,
    `${c.n} sekarang menguasai seluruh ${c.region}. Sewa tanah kosongnya dua kali lipat. Rakyat ${c.region} mohon bersabar.`,
    `Dinasti ${c.n} berdiri di ${c.region}. Kalau ada yang protes, jawab saja: "ini sudah sesuai aturan".`,
  ] },
  'buy.skipped': { who: 'rt', topic: 'buy', pool: c => [
    `${c.n} melewatkan tanah itu. Ya sudah, nanti jangan menyesal kalau dibeli tetangga.`,
    `Tidak jadi beli? Hemat itu baik, Warga. Tapi harga tanah tidak pernah turun.`,
    `${c.n} pilih tidak beli. Uangnya mau buat healing, katanya.`,
    `${c.n} melewatkan ${c.city}. Investasi terbaik memang yang tidak pernah dilakukan, kata orang yang menyesal.`,
    `Tidak jadi, ${c.n}? Mungkin menunggu harga turun. Tanah turun harga itu langka, seperti gaji naik tanpa diminta.`,
    `${c.n} lewat saja. Uangnya disimpan buat jaga-jaga. Jaga-jaga dari sewa tanah orang, tentu saja.`,
    ...by('bank', `Tidak beli ${c.city}, Kak? Baik. Bank Patungan tetap setia menunggu, seperti debt collector.`),
  ] },
  // ── Membangun: setiap bangunan selalu dikomentari, per jenis bangunan ──
  // c.amt = biaya bangun, c.left = sisa uang tunai, c.flag = wilayah dinasti, c.times = bangunan ke-berapa
  'build.1': { who: 'rt', topic: 'build', tally: 'build', pool: c => [
    `Kontrakan berdiri di ${c.city}! ${c.n} resmi jadi juragan kos. Aturan pertama: air dan listrik bayar sendiri.`,
    `${c.n} bangun kontrakan di ${c.city}. Tiga petak, satu kamar mandi, harga sewa bintang lima.`,
    `Kontrakan ${c.n} jadi. Penghuninya nanti disuruh lapor ke RT, dan jangan jemur pakaian di pagar.`,
    `${c.city} kedatangan kontrakan baru. Calon penyewa: mahasiswa, pasangan muda, dan orang yang "sementara saja" selama sepuluh tahun.`,
    ...by('bank',
      `Pembangunan kontrakan di ${c.city} tercatat, Kak. Biaya ${rp(c.amt)}. Persetujuan bangunannya keluar cepat, entah kenapa.`,
      `Kontrakan sudah berdiri, Kak ${c.n}. Investasi favorit orang tua kita: kalah inflasi, menang gengsi.`,
    ),
    ...when(c.times > 2, `${c.n} bangun lagi? Lama-lama satu kampung isinya kontrakan ${c.n} semua.`),
    ...when((c.left ?? 0) < 1_000_000, `Kontrakan jadi, dompet ${c.n} kosong. Sekarang ${c.n} sendiri yang butuh ngontrak.`),
    ...when(c.flag, `Kontrakan di wilayah dinasti ${c.n}. Penyewanya bayar ke keluarga yang sama, turun-temurun.`),
  ] },
  'build.2': { who: 'rt', topic: 'build', tally: 'build', pool: c => [
    `Ruko berdiri di ${c.city}! Lantai bawah jualan, lantai atas gudang, trotoarnya ikut dipakai parkir.`,
    `${c.n} naikkan ${c.city} jadi ruko. Sebentar lagi buka gerai kopi susu kekinian, persis sebelahan dengan gerai kopi susu lainnya.`,
    `Ruko ${c.n} di ${c.city} sudah jadi. Spanduk "Disewakan, hubungi pemilik" langsung terpasang. Berbulan-bulan.`,
    `${c.city} sekarang punya ruko. Parkirannya dijaga tukang parkir yang tiba-tiba muncul dari udara.`,
    ...by('bank',
      `Ruko ${c.city} tercatat, Kak. Biaya ${rp(c.amt)}. Kalau butuh kredit modal kerja, syaratnya cuma agunan, slip gaji, dan kesabaran.`,
      `Selamat, Kak ${c.n}. Ruko adalah investasi untuk yang sudah lewat fase kontrakan dan belum siap fase rumah sultan.`,
    ),
    ...when(c.times > 2, `${c.n} membangun terus. Kalau begini, ${c.city} bisa jadi kawasan bisnis. Tanpa amdal, tentu saja.`),
    ...when((c.left ?? 0) < 1_000_000, `Ruko jadi, kas ${c.n} tinggal ${rp(c.left)}. Gedungnya megah, dompetnya merintih.`),
    ...when(c.flag, `Ruko di wilayah dinasti ${c.n}. Monopoli sewa sudah, monopoli parkir tinggal tunggu.`),
  ] },
  'build.sultan': { who: 'rt', topic: 'build', tally: 'build', pool: c => [
    `Rumah Sultan berdiri di ${c.city}. Tetangga mulai bertanya: ${c.n} itu kerjanya apa, sih?`,
    `${c.city} sekarang punya Rumah Sultan milik ${c.n}. Laporan harta kekayaannya menyusul, katanya.`,
    `Rumah Sultan ${c.n} sudah jadi. Pagarnya tinggi, temboknya tebal, nilai pajaknya dirahasiakan.`,
    `Rumah Sultan berdiri! ${c.n} siap bikin konten house tour. Pajaknya? Nanti dulu.`,
    `Rumah Sultan ${c.n} di ${c.city} punya kolam renang, lift, dan garasi lima mobil. Jalan depan rumahnya? Tetap berlubang.`,
    ...by('bank',
      `Rumah Sultan tercatat, Kak ${c.n}. Biaya ${rp(c.amt)}, lunas tunai. Tim kami ingin tahu sumber dananya, untuk keperluan... kekaguman.`,
      `Selamat, Kak. Nasabah prioritas Bank Patungan bertambah satu. Kami siapkan ruang tunggu ber-AC khusus untuk Kakak.`,
    ),
    ...when(c.rank === 'top', `Warga terkaya membangun Rumah Sultan. Kesenjangan sosial di Tanah Air Mata naik satu tingkat lagi.`),
    ...when((c.left ?? 0) < 1_000_000, `Rumah Sultan jadi, uang tunai ${c.n} tinggal ${rp(c.left)}. Sultan di luar, ngos-ngosan di dalam.`),
    ...when(c.flag, `Rumah Sultan di tengah wilayah dinasti ${c.n}. Istana sudah, tinggal bikin baliho ucapan selamat sendiri.`),
    ...when(c.lastRounds, `Rumah Sultan di ronde-ronde terakhir! ${c.n} ngebut membangun, persis proyek akhir tahun anggaran.`),
  ] },
  'sell.building': { who: 'bank', topic: 'sell', pool: c => [
    `Bangunannya kami beli setengah harga, Kak. Puing-puingnya gratis.`,
    `Bangunan dibeli bank ${rp(c.amt)}. Sisa nilainya hangus, Kak, kayak janji manis saat kampanye.`,
    `Jual bangunan? Siap, Kak. Harga taksiran kami selalu realistis. Realistis buat bank.`,
  ] },
  'sell.land': { who: 'bank', topic: 'sell', pool: c => [
    `Tanahnya kami beli setengah harga, Kak. Bisnis adalah bisnis.`,
    `${c.city} kembali ke bank, Kak. Harganya setengah, kenangannya utuh.`,
    `Kakak jual ${c.city} ${rp(c.amt)}. Dua tahun lagi harganya dua kali lipat. Bukan menakuti, cuma statistik.`,
  ] },
  'sell.forced': { who: 'bank', topic: 'sell', pool: c => [
    `${c.n} kekurangan uang tunai, jadi asetnya kami jual otomatis. Prosedur, Kak.`,
    `Saldo tidak cukup, Kak ${c.n}. Aset dilikuidasi otomatis. Sudah setuju di syarat dan ketentuan halaman 47.`,
    `Aset ${c.n} kami jual paksa. Debt collector kami sopan kok, Kak. Cuma datang bawa truk.`,
    ...when(c.times > 1, `Likuidasi lagi, Kak ${c.n}. Asetnya makin tipis, kayak kesabaran kami.`),
  ] },
  exchange: { who: 'bank', topic: 'exchange', pool: () => [
    'Tukar uang kecil? Siap, Kak. Biaya admin gratis... untuk sementara.',
    'Uang receh sudah siap. Buat amplop kondangan atau buat Pak Ogah di perempatan, Kak?',
    'Pecahan kecil siap, Kak. Bank Patungan tidak pernah kehabisan receh. Beda sama warung sebelah.',
  ] },

  // ══ Dompet & Kas Negara ═════════════════════════════════════════════════════
  'money.low': { who: 'rt', topic: 'money', pool: c => [
    `Dompet ${c.n} tinggal ${rp(c.cash)}. Posko Bansos ada di ujung sana, kalau nasib sedang baik.`,
    `${c.n}, uangmu tinggal ${rp(c.cash)}. Hati-hati melangkah, Warga. Tanah orang di mana-mana.`,
    `Saldo ${c.n} tinggal ${rp(c.cash)}. Di titik ini biasanya orang mulai rajin ikut giveaway.`,
    `${c.n} tinggal ${rp(c.cash)}. Tolong jangan klik iklan "pinjaman cair 5 menit", Warga.`,
    ...when(c.owned === 0, `${c.n} tinggal ${rp(c.cash)} dan tidak punya tanah. Mulai kepikiran jual ginjal? Jangan, Warga.`),
  ] },
  'money.fatKas': { who: 'rt', topic: 'kas', pool: c => [
    `Kas Negara sudah gemuk, ${rp(c.kas)}. Yang gemuk biasanya jadi incaran, Warga.`,
    `Isi Kas Negara ${rp(c.kas)}. Uang rakyat terkumpul rapi. Rapinya sampai kapan, belum tahu.`,
    `Kas Negara tembus ${rp(c.kas)}. Saatnya rapat anggaran di hotel bintang lima.`,
    `Kas Negara ${rp(c.kas)}. Hati-hati, Warga, uang sebanyak ini biasanya tiba-tiba kena "efisiensi".`,
  ] },

  // ══ Pilihan setelah kartu ═══════════════════════════════════════════════════
  'choice.warisan': { who: 'rt', topic: 'choice', pool: c => [
    `${c.n} mewarisi ${c.city}. Selamat, sebelum sepupu-sepupu datang menuntut.`,
    `${c.city} resmi warisan ${c.n}. Grup WA keluarga langsung ramai.`,
    `Tanah ${c.city} jatuh ke ${c.n}. Sertifikatnya simpan baik-baik, jangan dititipkan ke saudara.`,
  ] },
  'choice.csr': { who: 'bank', topic: 'choice', pool: c => [
    `Bangunan CSR berdiri di ${c.city}! Plakat peresmiannya lebih besar dari bangunannya.`,
    `${c.city} dibangun pakai dana CSR, Kak. Foto serah terimanya sudah tayang di empat akun media sosial.`,
    `Bantuan CSR terealisasi di ${c.city}. Spanduk 3×1 meter wajib dipasang, Kak.`,
  ] },
  'choice.ibukota': { who: 'bank', topic: 'choice', pool: c => [
    `${c.city} terjual ${rp(c.amt)} ke proyek baru. Untung besar, Kak. Proyeknya jalan atau tidak, bukan urusan kita.`,
    `Deal! ${c.city} dibeli ${rp(c.amt)}. Makelar di sana sudah mencium baunya sejak dua tahun lalu.`,
    `${c.city} lepas ${rp(c.amt)}, Kak. Kata orang, jual tanah warisan itu pamali. Kata rekening, itu rezeki.`,
  ] },
  'choice.decline': { who: 'bank', topic: 'choice', pool: () => [
    'Tawaran ditolak. Kakak percaya tanah lebih berharga dari janji proyek. Bijak.',
    'Tidak dijual, Kak? Baik. Sertifikatnya simpan baik-baik, jangan sampai tiba-tiba ada pagar.',
    'Tolak tawaran proyek? Berani, Kak. Biasanya yang menolak tiba-tiba kena "penertiban".',
  ] },
};

// ══ Komentar hasil kartu Takdir & Musibah (per tingkat dadu) ═══════════════════
// Kunci: `card:<id>`. `c.tier` = 0 (1–2), 1 (3–4), 2 (5–6).
const CARD: Record<string, { who?: Speaker; marks?: (c: LineCtx) => string[]; pool: (c: LineCtx) => LineOpt[] }> = {
  // ── Takdir ──
  't-warisan': { pool: c => c.none ? [
    `Tanahnya sudah habis dikapling orang. Diganti uang duka ${rp(1_000_000)} saja.`,
    `Mau warisan tanah? Semua sudah bersertifikat, ${c.n}. Sebagian bersertifikat ganda. Terima tunai saja.`,
    `Tanah kakek ternyata sudah jadi perumahan. ${c.n} dapat uang kerohiman.`,
  ] : [[
    `Sertifikatnya sudah atas nama sepupu. Darah lebih kental dari air, tapi notaris lebih kental dari darah.`,
    `Warisan kakek ternyata sudah dijual om, sejak kakek masih hidup. ${c.n} kebagian bayar notaris.`,
    `${c.n} datang ke pembagian warisan, pulang bawa tagihan notaris. Keluarga memang tempat pulang. Pulang dengan tangan kosong.`,
  ], [
    `${c.n} kebagian ${c.city}, tanah paling murah. Yang strategis sudah diamankan sepupu.`,
    `Warisan cair! ${c.city} untuk ${c.n}. Grup WA keluarga mendadak sunyi.`,
    `${c.city} jatuh ke ${c.n}. Kecil, tapi bebas sengketa. Untuk sekarang.`,
  ], [
    `Warisan jatuh ke tanganmu seorang. Pilih tanah kosong mana saja, sebelum sepupu tahu.`,
    `${c.n} ahli waris tunggal! Pilih tanahnya, cepat, sebelum ada yang datang bawa surat wasiat versi lain.`,
    `Semua saudara sedang sibuk. ${c.n} bebas pilih tanah warisan. Jangan cerita di grup keluarga.`,
  ]][tierOf(c)] },
  't-cpns': { pool: c => [[
    `Jalur khusus ternyata jalur penipuan. Calonya sudah ganti nomor, Warga.`,
    `${c.n} bayar calo ${rp(1_000_000)}. SK-nya ternyata hasil editan. Fontnya saja beda.`,
    `Lolos CPNS lewat "kenalan"? Kenalannya kenalan penipu. Uangnya hilang, ${c.n}.`,
  ], [
    `${c.n} lolos CPNS! Gaji pertama ${rp(500_000)}, dirapel empat bulan lagi.`,
    `Diterima CPNS, ${c.n}. Selamat, tiap lebaran sekarang ditanya "kapan naik golongan".`,
    `${c.n} jadi abdi negara. Gajinya kecil, tunjangannya tergantung posisi duduk.`,
  ], [
    `Lolos CPNS formasi basah! ${c.n} dapat ${rp(1_500_000)}. Jangan tanya basahnya dari mana.`,
    `${c.n} dapat posisi strategis. Calon mertua langsung setuju.`,
    `CPNS dengan tunjangan besar! ${c.n} langsung kredit mobil, tentu saja.`,
  ]][tierOf(c)] },
  't-viral': { pool: c => [[
    `${c.n} viral karena salah ngomong. Klarifikasi bermaterai ${rp(300_000)}. Netizen belum memaafkan.`,
    `Video ${c.n} dipotong, konteksnya hilang. Bikin video klarifikasi pakai baju putih dan materai.`,
    `${c.n} trending! Sayang, trending karena dihujat. Materainya dibeli tiga puluh lembar.`,
  ], [
    `${c.n} viral dan dapat endorse ${rp(1_000_000)}. Produk pemutih, tentu saja.`,
    `Kontennya FYP! ${c.n} di-endorse teh pelangsing, padahal sendirinya ragu.`,
    `Viral membawa rezeki. ${c.n} dapat ${rp(1_000_000)}. Skripnya dari brand, ekspresinya dari hati.`,
  ], [
    `${c.n} diundang ke semua podcast! Tiap pemain nyawer ${rp(200_000)}. Judul episodenya: "Dari Nol".`,
    `Viral level dewa! Semua warga transfer ${rp(200_000)} ke ${c.n}. Kontennya tentang... tidak ada yang ingat.`,
    `${c.n} jadi seleb dadakan. Semua nyawer. Minggu depan sudah dilupakan, nikmati selagi bisa.`,
  ]][tierOf(c)] },
  't-thr': { pool: c => [[
    `THR-nya habis di tangan keponakan. Begitulah lebaran, Warga.`,
    `${c.n} dapat THR, langsung jadi salam tempel. Tiap pemain kebagian ${rp(200_000)}.`,
    `"Om, THR-nya mana?" ${c.n} tidak bisa menolak. Lebaran ini dompet ikut puasa.`,
  ], [
    `THR cair ${rp(1_000_000)}! Ormas setempat langsung datang minta "uang keamanan".`,
    `THR ${c.n} masuk. Separuh buat mudik, separuh buat baju baru yang dipakai sekali.`,
    `${c.n} terima THR tepat waktu! Biasanya baru cair setelah ditagih ramai-ramai di medsos.`,
  ], [
    `THR plus bonus, ${rp(1_500_000)}! ${c.n} karyawan teladan, atau anak direktur. Tidak jelas yang mana.`,
    `THR jumbo buat ${c.n}! Siap-siap ditanya "kapan nikah" dengan nada lebih ramah.`,
    `${c.n} dapat THR ${rp(1_500_000)}. Selamat, Anda resmi jadi incaran pinjaman saudara.`,
  ]][tierOf(c)] },
  't-giveaway': { who: 'bank', pool: c => [[
    `Bank Patungan tidak pernah minta biaya admin lewat DM, Kak. Kecuali yang resmi.`,
    `"Selamat, Anda pemenang!" Kak ${c.n} transfer ${rp(500_000)} ongkos kirim. Hadiahnya dikirim ke dimensi lain.`,
    `Kak ${c.n} klik link giveaway. Hadiahnya tidak ada, data KTP-nya sekarang ada di mana-mana.`,
  ], [
    `Kak ${c.n} menang giveaway ${rp(700_000)}! Syaratnya tag tiga teman dan follow dua belas akun. Sepadan.`,
    `Giveaway beneran! ${rp(700_000)} untuk Kakak. Langka, seperti jalan mulus di musim hujan.`,
    `Kakak menang undian. Hadiahnya dipotong pajak, tapi masih ada. Bersyukur, Kak.`,
  ], [
    `Giveaway sultan! Kak ${c.n} dapat ${rp(2_000_000)}. Pemberinya flexing, penerimanya senang, semua menang.`,
    `Hadiah utama ${rp(2_000_000)}, Kak! Jangan diumumkan, nanti saudara jauh mendadak dekat.`,
    `Rezeki nomplok! ${rp(2_000_000)} untuk Kakak. Video unboxing-nya kami tunggu.`,
  ]][tierOf(c)] },
  't-orang-dalam': { pool: c => [[
    `Orang dalamnya kena OTT. ${c.n} ikut diperiksa, giliran berikutnya absen.`,
    `${c.n} sempat kenal orang dalam. Sayangnya orang dalamnya sekarang di dalam. Dalam sel.`,
    `Koneksi ${c.n} terseret kasus. Dipanggil jadi saksi, giliran berikutnya hilang.`,
  ], [
    `${c.n} punya kenalan orang dalam. Simpan kartunya, siapa tahu perlu keluar dari Hotel Prodeo.`,
    `Ordal didapat! ${c.n} sekarang punya nomor WA orang penting. Jangan di-spam.`,
    `${c.n} dapat kartu Orang Dalam. Di negeri ini, kartu ini lebih sakti dari ijazah.`,
  ], [
    `Orang dalam plus uang terima kasih ${rp(1_000_000)}. ${c.n} paham cara kerja negeri ini.`,
    `${c.n} dapat ordal dan amplop ${rp(1_000_000)}. Prestasi? Tidak perlu. Relasi? Ini dia.`,
    `Lengkap! Kartu Orang Dalam plus ${rp(1_000_000)}. ${c.n} resmi masuk lingkaran.`,
  ]][tierOf(c)] },
  't-sarjana': { pool: c => [[
    `Anak ${c.n} sarjana, melamar ke dua ratus perusahaan belum dipanggil. Akhirnya jualan, modal ${rp(800_000)} dari orang tua.`,
    `Lowongan: fresh graduate, pengalaman lima tahun, gaji UMR. Anak ${c.n} pilih buka usaha. Modalnya dari ${c.n}.`,
    `Toga sudah dipakai, kerjaan belum ada. Anak ${c.n} minta modal ${rp(800_000)} buat jualan online.`,
  ], [
    `Anak ${c.n} magang. Gajinya "pengalaman", plus uang transport ${rp(200_000)}.`,
    `Anak ${c.n} magang tanpa digaji. Kata HRD, ini investasi masa depan. Masa depan siapa?`,
    `Kerja dibayar exposure. Anak ${c.n} dapat uang transport ${rp(200_000)} dan sertifikat.`,
  ], [
    `Anak ${c.n} langsung kerja! Gaji pertama ${rp(1_500_000)} dikirim ke orang tua. Langka, foto dan bingkai.`,
    `Anak ${c.n} diterima kerja tanpa orang dalam! Dunia belum sepenuhnya rusak.`,
    `${c.n} dapat kiriman gaji pertama anak. Air mata haru, dan sedikit tidak percaya.`,
  ]][tierOf(c)] },
  't-mudik': { marks: c => (tierOf(c) > 0 ? ['salary'] : []), pool: c => [[
    `${c.n} terjebak macet mudik dua puluh jam. Giliran berikutnya habis di rest area.`,
    `Mudik ${c.n} gagal total: mogok di tol, rest area penuh, toilet antre. Absen satu giliran.`,
    `${c.n} mudik naik motor, kehujanan dan kena macet. Sampai kampung langsung tepar, giliran berikutnya istirahat.`,
  ], [
    `${c.n} mudik ke Hari Gajian. Pulang kampung bawa oleh-oleh dan cerita sukses yang dibesar-besarkan.`,
    `Mudik lancar! ${c.n} langsung ke Hari Gajian. Tetangga kampung pasti tanya, "kerja di mana sekarang?"`,
    `${c.n} pulang kampung. Jangan lupa bagi-bagi uang, biar dianggap sukses di kota.`,
  ], [
    `Mudik lancar plus bonus! ${c.n} gajian dobel. Tetangga kampung langsung minta pinjam.`,
    `${c.n} mudik pakai mobil sewaan, pura-pura punya. Gajinya dobel, gengsinya tiga kali lipat.`,
    `Pulang kampung, gaji dobel! ${c.n} disambut seperti pahlawan. Pahlawan yang ditunggu angpaonya.`,
  ]][tierOf(c)] },
  't-csr': { who: 'bank', pool: c => tierOf(c) === 0 ? [
    `Bantuannya berupa spanduk, Kak. Fotonya sudah diunggah ke laporan tahunan.`,
    `Dana CSR untuk Kakak: ${rp(100_000)} dan satu baliho bergambar direksi.`,
    `CSR cair, Kak. ${rp(100_000)}. Sisanya habis untuk acara seremonial dan tumpeng.`,
  ] : c.none ? [
    `Belum punya properti, jadi bantuan CSR dicairkan tunai ${rp(500_000)} saja, Kak.`,
    `Mau dibangun apa, Kak? Tanahnya belum ada. Kami kasih ${rp(500_000)}, foto bersamanya tetap wajib.`,
    `CSR tanpa tanah, Kak. Diganti ${rp(500_000)}. Dokumentasinya sudah kami ambil, terima kasih.`,
  ] : [
    `Bantuan CSR cair! Pilih properti yang mau dibangun gratis. Jangan lupa foto bersama.`,
    `Kak ${c.n}, CSR membangunkan ${tierOf(c) === 2 ? 'dua' : 'satu'} level gratis. Syaratnya cuma pasang logo kami sebesar pintu.`,
    `Program tanggung jawab sosial, Kak! Bangun gratis, asal kami boleh klaim di laporan keberlanjutan.`,
  ] },
  't-pemutihan': { pool: c => tierOf(c) === 0 ? [
    `Kamu yang taat malah kena denda telat lapor ${rp(500_000)}. Yang nunggak? Diputihkan.`,
    `Pemutihan untuk penunggak, denda untuk ${c.n}. Keadilan pajak memang sulit dijelaskan.`,
    `${c.n} telat lapor sehari, langsung didenda. Yang telat sepuluh tahun dapat amnesti. Selamat datang di sistem.`,
  ] : c.none ? [
    `Kas Negara kosong melompong. Tidak ada yang bisa diputihkan.`,
    `Mau ambil Kas Negara? Isinya sudah habis buat rapat koordinasi, ${c.n}.`,
    `Pemutihan disetujui, tapi kasnya nol. ${c.n} dapat surat keputusan bermaterai saja.`,
  ] : tierOf(c) === 1 ? [
    `${c.n} ikut diputihkan! Dapat ${rp(c.amt)} dari Kas Negara. Taat pajak memang untuk orang lain.`,
    `Amnesti untuk ${c.n}: ambil ${rp(c.amt)}. Yang selama ini bayar tepat waktu, terima kasih atas kontribusinya.`,
    `${c.n} dapat pemutihan ${rp(c.amt)}. Uang rakyat kembali ke... salah satu rakyat.`,
  ] : [
    `Pemutihan besar-besaran! ${c.n} ambil ${rp(c.amt)}, separuh Kas Negara. Konferensi persnya besok.`,
    `${c.n} dapat setengah Kas Negara, ${rp(c.amt)}. Ini bukan korupsi, ini kebijakan.`,
    `${rp(c.amt)} pindah dari Kas Negara ke ${c.n}. Dasar hukumnya ada, ditandatangani tengah malam.`,
  ] },
  't-saham': { pool: c => [[
    `Sahamnya nyangkut di pucuk. ${c.n} rugi ${rp(1_000_000)}. Kata grup Telegram, "hold aja, Bos".`,
    `${c.n} ikut saham gorengan. Bandarnya kabur, ${c.n} nyangkut ${rp(1_000_000)}.`,
    `To the moon? Ke dasar laut, ${c.n}. Rugi ${rp(1_000_000)}. Influencer sahamnya sudah hapus postingan.`,
  ], [
    `Saham ${c.n} naik tipis. Untung ${rp(500_000)}, langsung pamer di story.`,
    `Cuan ${rp(500_000)}! ${c.n} sekarang merasa analis saham. Tunggu koreksi berikutnya.`,
    `${c.n} untung sedikit. Kata teman, "harusnya beli lebih banyak". Teman itu tidak pernah beli.`,
  ], [
    `Sahamnya meroket! ${c.n} cuan ${rp(2_500_000)}. Jangan lupa zakat dan pajaknya.`,
    `${c.n} beli di bawah, jual di atas. Cuan ${rp(2_500_000)}, langsung buka kelas trading berbayar.`,
    `Saham meroket, ${c.n} untung ${rp(2_500_000)}. Grup WA keluarga mendadak tanya "beli saham di mana".`,
  ]][tierOf(c)] },
  't-komisaris': { pool: c => [[
    `Diangkat komisaris, langsung viral karena tidak paham bidangnya. Klarifikasi ${rp(500_000)}.`,
    `${c.n} jadi komisaris, netizen protes, jabatannya dicabut. Biaya klarifikasi ${rp(500_000)}.`,
    `Komisaris ${c.n} cuma bertahan seminggu. Rekam jejaknya keburu diunggah warganet.`,
  ], [
    `${c.n} jadi komisaris! Tiap pemain urunan ${rp(300_000)} untuk gajinya. Tugasnya? Hadir rapat, kadang.`,
    `Selamat, ${c.n} komisaris BUMN Patungan! Kualifikasinya: kenal yang mengangkat.`,
    `Jabatan komisaris untuk ${c.n}. Semua pemain ikut menggaji. Itulah gotong royong versi atas.`,
  ], [
    `Komisaris rangkap tiga! Tiap pemain bayar ${rp(600_000)} ke ${c.n}. Kerjanya rangkap? Tidak, gajinya saja.`,
    `${c.n} komisaris utama. Rapat sebulan sekali, gajinya tiap bulan dari kalian semua.`,
    `${c.n} dapat kursi komisaris empuk. Warga patungan ${rp(600_000)}. Terima kasih atas dukungannya.`,
  ]][tierOf(c)] },
  't-proyek': { pool: c => tierOf(c) === 0 ? (c.none ? [
    `Isu proyek bikin harga tanah naik. ${c.n} tidak punya tanah, jadi pajaknya nol. Miskin juga ada untungnya.`,
    `Harga tanah naik gara-gara isu proyek. ${c.n} cuma bisa menonton dari kontrakan.`,
    `Isu proyek datang, ${c.n} tidak punya lahan. Tidak rugi, tidak untung, cuma iri.`,
  ] : [
    `Isu proyek bikin harga tanah naik. Yang naik duluan? Pajaknya. ${c.n} bayar ${rp(c.amt)}.`,
    `Proyeknya batal, tapi nilai pajak tanah terlanjur naik. ${c.n} bayar ${rp(c.amt)}.`,
    `Tanah ${c.n} masuk zona "strategis". Artinya: pajak ${rp(c.amt)}, proyeknya belum tentu.`,
  ]) : c.none ? [
    `Makelarnya kecewa: kamu belum punya tanah. Gorengannya dibawa pulang lagi.`,
    `Ada proyek besar, ${c.n}, tapi kamu tidak punya tanah untuk dijual. Cuma bisa jadi penonton.`,
    `Proyek datang, ${c.n} tidak punya lahan. Paling kebagian jadi tukang parkir di lokasinya.`,
  ] : by('bank',
    `Ada proyek yang melirik tanahmu, Kak. Bank mau beli ${c.mult}× harga. Boleh juga ditolak.`,
    `Investor proyek datang, Kak ${c.n}. Tawarannya ${c.mult}× harga. Biasanya yang menolak, tanahnya tiba-tiba dipagari.`,
    `Tanah Kakak masuk peta proyek strategis. Mau dijual ${c.mult}× harga? Ini bukan paksaan, Kak. Belum.`,
  ) },
  't-jalur-tikus': { marks: () => ['tikus'], pool: c => [[
    `Calo jalur tikus minta ${rp(1_000_000)}. Mahal, tapi ${c.n} tetap masuk. Giliran berikutnya bebas muncul di mana saja.`,
    `${c.n} bayar ${rp(1_000_000)} ke "orang yang paham jalur". Ssst, giliran berikutnya bebas pilih petak.`,
    `Jalur belakang memang tidak murah. ${rp(1_000_000)} melayang, ${c.n} masuk Jalur Tikus.`,
  ], [
    `Ssst! ${c.n} masuk Jalur Tikus, cukup ${rp(500_000)} uang rokok. Giliran berikutnya muncul di mana saja.`,
    `${c.n} lewat jalan belakang. Bayar ${rp(500_000)}, tanpa antre, tanpa ditanya.`,
    `Jalur Tikus dibuka untuk ${c.n}. Murah meriah, ${rp(500_000)}. Jangan bilang-bilang warga lain.`,
  ], [
    `Gratis lewat Jalur Tikus! ${c.n} kenal yang jaga. Giliran berikutnya bebas pilih petak.`,
    `${c.n} masuk Jalur Tikus tanpa bayar. Koneksi memang mata uang paling kuat.`,
    `Ssst! ${c.n} menghilang ke Jalur Tikus. Tidak bayar, tidak antre, tidak ada yang lihat.`,
  ]][tierOf(c)] },
  't-mobil-dinas': { pool: c => [[
    `Pakai mobil dinas buat mudik, ketahuan warganet. Denda ${rp(500_000)}, ${c.n}.`,
    `Pelat merahnya difoto dan viral. ${c.n} didenda ${rp(500_000)} dan wajib minta maaf.`,
    `${c.n} pinjam mobil dinas buat kondangan. Netizen lebih cepat dari inspektorat. Denda ${rp(500_000)}.`,
  ], [
    `${c.n} dapat kartu Gratis Tol. Pelat merah memang sakti.`,
    `Mobil dinas dengan kartu tol tanpa batas. ${c.n} simpan kartunya, sopirnya disediakan negara.`,
    `Gratis tol untuk ${c.n}! Bensinnya juga ditanggung. Dari mana? Dari kalian.`,
  ], [
    `Mobil dinas plus voorijder! ${c.n} melaju lewat tol, gratis, bebas macet. Warga lain silakan minggir.`,
    `Ngiung ngiung! ${c.n} lewat tol dengan pengawalan. Rakyat di bahu jalan cuma bisa melongo.`,
    `${c.n} pakai mobil dinas lewat dua gerbang tol sekaligus. Strobo dan sirene, tentu saja.`,
  ]][tierOf(c)] },
  't-aparat': { pool: c => [[
    `Kenalan aparatnya ternyata satpam kompleks. Uang rokok ${rp(300_000)} melayang.`,
    `${c.n} kasih uang rokok ke "kenalan aparat". Kenalannya sudah pensiun lima tahun lalu.`,
    `Ngaku saudaranya jenderal, ternyata jenderal kantin. ${c.n} rugi ${rp(300_000)}.`,
  ], [
    `${c.n} punya kenalan di kesatuan. Simpan kartu Kebal Razia. Ditilang? Cukup sebut nama.`,
    `Stiker kesatuan tertempel di motor ${c.n}. Razia langsung minggir.`,
    `Kenalan aparat beneran! ${c.n} dapat kartu Kebal Razia. Aturan lalu lintas jadi opsional.`,
  ], [
    `${c.n} dapat kartu Kebal Hukum. Razia, sidang, semua bisa diatur.`,
    `Saudara ${c.n} ternyata pejabat tinggi. Kartu Kebal Hukum di tangan. Hukum tunduk pada kartu nama.`,
    `Kebal Hukum! ${c.n} sekarang di atas hukum. Atau di samping hukum, sambil ngopi bareng.`,
  ]][tierOf(c)] },

  // ── Musibah ──
  'm-phk': { pool: c => [[
    `${c.n} kena PHK. Gaji berikutnya hangus, tapi semangat jangan.`,
    `Perusahaan ${c.n} sedang "efisiensi". Gaji berikutnya hangus. Direksinya tetap dapat bonus.`,
    `${c.n} di-PHK lewat email jam sebelas malam. Pesangon? Sedang "diproses".`,
  ], [
    `Dirumahkan sementara, ${c.n} keluar ${rp(1_000_000)} buat bertahan. Sementaranya entah sampai kapan.`,
    `${c.n} kena PHK, pesangonnya dicicil. Biaya hidup tidak bisa dicicil, ${rp(1_000_000)} keluar.`,
    `Gelombang PHK menghantam. ${c.n} habis ${rp(1_000_000)} buat daftar ojol dan beli jaket.`,
  ], [
    `Hampir kena PHK, ${c.n} cuma dipotong gaji ${rp(300_000)}. Atasannya bilang "bersyukurlah".`,
    `${c.n} selamat dari PHK, tapi kerjaannya jadi dobel dan gajinya dipotong ${rp(300_000)}. Loyalitas memang mahal.`,
    `Lolos PHK! ${c.n} bayar ${rp(300_000)} untuk seminar wajib kantor: "Mindset Bersyukur".`,
  ]][tierOf(c)] },
  'm-pinjol': { pool: c => [[
    `Pinjol ${c.n} menagih ${rp(1_500_000)}. Semua kontak dihubungi. Tiap pemain dapat uang malu ${rp(100_000)}.`,
    `Debt collector pinjol menyebar foto KTP ${c.n} ke grup keluarga. Bayar ${rp(1_500_000)}, plus uang malu ke semua.`,
    `${c.n} pinjam lima ratus ribu, tagihannya ${rp(1_500_000)}. Bunganya tumbuh lebih cepat dari karier.`,
  ], [
    `Bunga pinjol ${rp(1_000_000)}, ${c.n}. Pinjamnya sekali, nyesalnya dicicil.`,
    `${c.n} gali lubang tutup lubang. Lubangnya sekarang ${rp(1_000_000)}.`,
    `Pinjol cair lima menit, tagihannya seumur hidup. ${c.n} bayar ${rp(1_000_000)}.`,
  ], [
    `${c.n} melunasi pinjol tepat waktu. Masih kena ${rp(300_000)} "biaya layanan". Untung saja.`,
    `Pinjol ${c.n} beres, cuma ${rp(300_000)}. Tapi aplikasinya masih kirim notifikasi "limit naik!" tiap hari.`,
    `Lolos dari jerat pinjol dengan ${rp(300_000)}. ${c.n}, hapus aplikasinya sekarang.`,
  ]][tierOf(c)] },
  'm-slot': { pool: c => [[
    `${c.n} rungkad di slot. ${rp(2_000_000)} hilang. Katanya "sebentar lagi gacor".`,
    `Maxwin cuma mimpi. ${c.n} kalah ${rp(2_000_000)}. Bandarnya beli mobil baru.`,
    `Judi online menelan ${rp(2_000_000)} milik ${c.n}. Ingat, Warga: yang menang cuma bandar.`,
  ], [
    `${c.n} kalah ${rp(1_000_000)} di slot. "Balik modal dulu, baru berhenti." Kalimat terakhir sebelum bangkrut.`,
    `Depo ${rp(1_000_000)}, WD nol. ${c.n} belajar statistika dengan cara mahal.`,
    `${c.n} tergoda iklan slot di situs film bajakan. ${rp(1_000_000)} lenyap.`,
  ], [
    `${c.n} cuma rugi ${rp(300_000)} lalu berhenti. Keajaiban! Ceritakan caranya ke warga lain.`,
    `Kalah ${rp(300_000)}, ${c.n} langsung hapus aplikasinya. Langkah paling cuan hari ini.`,
    `${c.n} rugi ${rp(300_000)}. Kecil, tapi tetap saja: jangan main judol, Warga.`,
  ]][tierOf(c)] },
  'm-banjir': { pool: c => tierOf(c) === 0 ? (c.none ? [
    `Banjir lewat, untung belum punya bangunan. Hikmah jadi orang susah.`,
    `Banjir datang, ${c.n} tidak punya bangunan untuk roboh. Miskin ternyata ada asuransinya.`,
    `${c.n} memang tidak punya bangunan. Yang hanyut cuma sandal.`,
  ] : [
    `Banjir kiriman merobohkan bangunan di ${c.city}. Drainasenya dibangun tahun depan, katanya.`,
    `${c.city} terendam, satu bangunan ${c.n} roboh. Pejabat datang, berfoto, lalu pulang.`,
    `Banjir lagi! Bangunan ${c.n} di ${c.city} hanyut. Tanggulnya masih tahap studi kelayakan.`,
  ]) : tierOf(c) === 1 ? (c.none ? [
    `Banjir, tapi ${c.n} tidak punya bangunan. Tidak ada yang perlu diperbaiki, selain nasib.`,
    `Perbaikan gratis, ${c.n}: tidak ada bangunan yang rusak. Hikmah tidak punya apa-apa.`,
    `${c.n} lolos biaya perbaikan banjir. Tanahnya kosong, yang basah cuma rumput.`,
  ] : [
    `Banjir lagi. Perbaikan bangunan ${c.n}: ${rp(c.amt)}. Bantuan pemerintah? Sedang didata.`,
    `${c.n} bayar ${rp(c.amt)} buat perbaikan. Banjirnya rutin, anggaran pencegahannya tidak.`,
    `Air surut, tagihan datang. ${rp(c.amt)} untuk renovasi, ${c.n}.`,
  ]) : [
    `Banjir sedikit, ${c.n} keluar ${rp(500_000)} buat bersih-bersih. Lumpurnya gratis.`,
    `Bersih-bersih sisa banjir ${rp(500_000)}. Gotong royong cuma muncul pas ada kamera.`,
    `Banjirnya cuma semata kaki. ${c.n} bayar ${rp(500_000)} buat sewa pompa. Untung, Warga.`,
  ] },
  'm-gas-melon': { pool: c => [[
    `${c.n} seharian antre gas melon. Giliran berikutnya habis di pangkalan.`,
    `Gas melon langka lagi! ${c.n} keliling tujuh warung dan antre seharian. Absen satu giliran.`,
    `Antre gas bawa KTP, fotokopi KK, dan kesabaran. ${c.n} kehabisan ketiganya, absen satu giliran.`,
  ], [
    `Gas langka, harga eceran ${rp(500_000)}. ${c.n} terpaksa beli. Subsidi tepat sasaran, katanya.`,
    `${c.n} beli gas di pengecer ${rp(500_000)}. Pangkalan resmi? Habis sejak subuh.`,
    `Gas melon naik pangkat jadi barang mewah. ${c.n} bayar ${rp(500_000)}.`,
  ], [
    `${c.n} dapat gas melon cuma antre sebentar. Bayar ${rp(200_000)}. Hari keberuntungan!`,
    `Gasnya ada! ${c.n} bayar ${rp(200_000)} dan pulang tersenyum. Layak diunggah.`,
    `${c.n} kenal pemilik pangkalan. Gas aman, cuma ${rp(200_000)}. Ordal level RT.`,
  ]][tierOf(c)] },
  'm-ott': { marks: c => (tierOf(c) < 2 ? ['jail'] : []), pool: c => [[
    `OTT! ${c.n} digiring pakai rompi oranye, denda ${rp(1_000_000)}, langsung ke Hotel Prodeo.`,
    `Tertangkap tangan! ${c.n} didenda ${rp(1_000_000)} lalu menginap di Hotel Prodeo. Senyum ke kamera, ${c.n}.`,
    `${c.n} kena OTT. Barang bukti disita, denda ${rp(1_000_000)}, kamar Hotel Prodeo sudah siap.`,
    ...when(c.times > 1, `OTT lagi, ${c.n}? Ini masuk Hotel Prodeo ke-${c.times}. Rompi oranyenya sudah ada namanya.`),
  ], [
    `${c.n} kena OTT dan digiring ke Hotel Prodeo. Rompinya oranye, senyumnya tetap lebar.`,
    `OTT! ${c.n} masuk Hotel Prodeo. Di depan kamera melambai, seperti selebriti.`,
    `Tertangkap tangan, ${c.n}. Hotel Prodeo menanti. Pengacaranya sudah siapkan alasan sakit.`,
    ...when(c.times > 1, `${c.n} kena OTT lagi. Masuk Hotel Prodeo ke-${c.times}. Kartu membernya sudah gold.`),
  ], [
    `${c.n} nyaris kena OTT. Sewa pengacara ${rp(1_000_000)}, kasusnya menguap.`,
    `Pengacara ${c.n} jago. Bayar ${rp(1_000_000)}, statusnya "saksi" selamanya.`,
    `OTT gagal. ${c.n} keluar ${rp(1_000_000)} untuk pengacara dan konferensi pers bertema "dizalimi".`,
  ]][tierOf(c)] },
  'm-data-bocor': { pool: c => [[
    `Data ${c.n} bocor, rekening dikuras ${rp(c.amt)}. Kata pihak terkait, "datanya aman". Aman di tangan orang lain.`,
    `${c.n} klik APK undangan nikah. Saldo hilang ${rp(c.amt)}. Pengantinnya fiktif, kerugiannya nyata.`,
    `Data KTP ${c.n} dijual di forum gelap. Rugi ${rp(c.amt)}. Penjelasan resmi: "sedang diinvestigasi".`,
  ], [
    `Nomor ${c.n} dibobol. Rugi ${rp(c.amt)}. Kurir paket palsu memang kreatif.`,
    `${c.n} ditelepon "dari bank". Bukan dari Bank Patungan, tentu. Rugi ${rp(c.amt)}.`,
    `Data bocor lagi. ${c.n} rugi ${rp(c.amt)}. Sistemnya diretas, laporannya juga.`,
  ], [
    `Data ${c.n} bocor, tapi kartunya cepat diblokir. Cuma rugi ${rp(300_000)} biaya ganti kartu.`,
    `${c.n} ganti semua kata sandi. Biaya ${rp(300_000)} dan tiga jam hidup yang hilang.`,
    `Data bocor, saldo selamat. ${c.n} cuma bayar ${rp(300_000)}. Kata sandi "123456" sudah diganti, semoga.`,
  ]][tierOf(c)] },
  'm-jalan-berlubang': { pool: c => [[
    `Jalan berlubang sedalam kolam! ${c.n} mundur 3 petak. Diperbaiki kalau sudah viral.`,
    `${c.n} masuk lubang jalan, mundur 3 petak. Lubangnya sudah ada sejak tiga periode lalu.`,
    `Motor ${c.n} terperosok, mundur 3 petak. Warga sudah tanam pohon pisang di situ sebagai protes.`,
  ], [
    `Jalan rusak, ${c.n} mundur 2 petak. Anggaran perbaikannya sudah cair. Jalannya belum.`,
    `${c.n} menghindari lubang, malah mundur 2 petak. Tambal sulam tahunan baru mulai bulan depan.`,
    `Lubang lagi! ${c.n} mundur 2 petak. Jalannya dibangun dengan standar "yang penting jadi".`,
  ], [
    `Cuma lubang kecil. ${c.n} mundur 1 petak. Velgnya selamat.`,
    `${c.n} mundur 1 petak karena lubang. Masih untung, bukan lubang galian kabel.`,
    `Lubang kecil, kerugian kecil. ${c.n} mundur 1 petak saja.`,
  ]][tierOf(c)] },
  'm-macet': { pool: c => [[
    `${c.n} terjebak macet horor. Giliran berikutnya habis di jalan.`,
    `Macet total delapan jam. ${c.n} absen giliran. Ada rombongan pejabat lewat, katanya.`,
    `${c.n} terjebak macet karena galian proyek. Giliran berikutnya, maaf, masih di jalan.`,
  ], [
    `Macet, ${c.n} putar balik dan mundur 3 petak. Aplikasi peta juga menyerah.`,
    `Jalan ditutup karena ada hajatan. ${c.n} mundur 3 petak.`,
    `${c.n} kena macet karena sound horeg lewat. Mundur 3 petak, telinga masih berdengung.`,
  ], [
    `${c.n} naik ojek ${rp(200_000)} biar tembus macet. Bonusnya cerita hidup abang ojeknya.`,
    `Macet, tapi ${c.n} lolos pakai ojek. ${rp(200_000)}, sudah termasuk tarif "hujan dan jam sibuk".`,
    `${c.n} bayar ojek ${rp(200_000)}. Di perempatan masih kasih Pak Ogah. Itu sudah termasuk.`,
  ]][tierOf(c)] },
  'm-kondangan': { pool: c => [[
    `Musim kondangan! ${c.n} kasih amplop ${rp(c.amt)} ke tiap pemain. Makannya cuma kerupuk.`,
    `Undangan datang bertubi-tubi. ${c.n} amplop ${rp(c.amt)} per orang. Gaji habis buat pesta orang lain.`,
    `${c.n} kondangan, amplop ${rp(c.amt)} per pemain. Takut digunjing kalau tipis.`,
  ], [
    `${c.n} kondangan, amplop ${rp(c.amt)} per pemain. Pulang bawa suvenir kipas plastik.`,
    `Amplop ${rp(c.amt)} ke tiap pemain. ${c.n} juga ditanya "kapan nyusul?". Dua kali.`,
    `Kondangan wajib, ${c.n}. ${rp(c.amt)} per orang. Undangan lewat WA juga dihitung.`,
  ], [
    `${c.n} cukup transfer ${rp(c.amt)} per pemain. Kondangan digital, hemat bensin.`,
    `Amplop tipis ${rp(c.amt)}. ${c.n} titip lewat teman dan tidak datang. Strategi klasik.`,
    `${c.n} hemat: amplop ${rp(c.amt)} per pemain, tanpa nama. Biar tidak ketahuan.`,
  ]][tierOf(c)] },
  'm-mafia-tanah': { pool: c => tierOf(c) === 0 ? (c.none ? [
    `Mafia tanah datang, tapi ${c.n} tidak punya tanah kosong. Bayar ${rp(500_000)} urus sertifikat saja.`,
    `${c.n} aman dari mafia tanah, semua tanahnya ada bangunan. Tetap bayar ${rp(500_000)} urus surat.`,
    `Mafia tanah kecewa: tidak ada tanah kosong. ${c.n} bayar ${rp(500_000)} biaya cek sertifikat.`,
  ] : [
    `Mafia tanah menang! Sertifikat ${c.city} milik ${c.n} tiba-tiba ganda. Tanahnya kembali ke bank.`,
    `${c.city} punya ${c.n} sudah dipagari orang, lengkap dengan sertifikat yang "lebih asli".`,
    `Sertifikat ${c.city} terbit atas nama orang lain. Laut saja bisa bersertifikat, apalagi tanah ${c.n}.`,
  ]) : tierOf(c) === 1 ? [
    `Sengketa tanah ${c.n} sampai pengadilan. Biaya ${rp(1_500_000)}. Yang menang? Pengacaranya.`,
    `${c.n} digugat atas tanahnya. Sidang berlarut, biaya ${rp(1_500_000)}. Mafianya santai.`,
    `Ada yang mengaku ahli waris tanah ${c.n}. Urusan hukumnya ${rp(1_500_000)}.`,
  ] : [
    `Sengketa beres cepat. ${c.n} bayar ${rp(500_000)} untuk cek ke kantor pertanahan. Antre panjang, tapi menang.`,
    `${c.n} lolos dari mafia tanah, keluar ${rp(500_000)}. Sertifikatnya sekarang disimpan di brankas.`,
    `Mafia tanah mundur. ${c.n} cuma bayar ${rp(500_000)} untuk patok baru.`,
  ] },
  'm-kena-gusur': { who: 'bank', pool: c => c.none ? [
    `Belum punya tanah, tapi tetap kena dampak proyek. Bayar tarif tol ${rp(c.amt)} ya, Kak.`,
    `Kakak tidak punya tanah untuk digusur, jadi kena "kontribusi pembangunan" ${rp(c.amt)}.`,
    `Tanah tidak ada, gusuran tetap jalan. Kakak bayar ${rp(c.amt)}. Pembangunan butuh pengorbanan, terutama dari Kakak.`,
  ] : [[
    `${c.city} jadi jalan tol, Kak. Tanpa ganti rugi. Malah bayar tarif 2× karena terpaksa lewat.`,
    `Tanah ${c.city} kena proyek strategis. Ganti rugi? Ganti untung, katanya, untuk siapa belum jelas. Kakak bayar tol 2×.`,
    `${c.city} digusur jadi tol, Kak. Kakak jadi pengguna pertama, bayar 2×. Kehormatan, katanya.`,
  ], [
    `${c.city} jadi jalan tol, Kak. Tanpa ganti rugi. Bayar tarifnya juga karena terpaksa lewat.`,
    `Patok proyek tiba-tiba muncul di ${c.city}. Sekarang jadi tol, Kak, dan Kakak harus bayar untuk lewat.`,
    `${c.city} dialihfungsikan untuk kepentingan umum, Kak. Kepentingan umum yang bertarif.`,
  ], [
    `${c.city} jadi jalan tol, tanpa ganti rugi. Untungnya kali ini tidak bayar tarif.`,
    `Tanah termurah Kakak di ${c.city} digusur. Masih untung, Kak, gratis lewat sekali.`,
    `${c.city} jadi tol. Ganti ruginya berupa ucapan terima kasih saat peresmian.`,
  ]][tierOf(c)] },
  'm-bpjs': { pool: c => [[
    `Berobat, tapi obatnya "tidak ditanggung". ${c.n} bayar ${rp(c.amt)}. Iurannya tetap jalan.`,
    `${c.n} sakit, antre enam jam, lalu dirujuk ke rumah sakit lain. Total ${rp(c.amt)}.`,
    `Kamarnya penuh, ${c.n} terpaksa naik kelas. Bayar ${rp(c.amt)}. Sehat itu mahal, sakit lebih mahal.`,
  ], [
    `${c.n} bayar selisih ${rp(c.amt)}. Katanya kelas standar, kenyataannya standar ganda.`,
    `Obatnya ada, tapi merek lain. ${c.n} tebus sendiri ${rp(c.amt)}.`,
    `${c.n} berobat. Kartunya aktif, tapi tetap keluar ${rp(c.amt)} untuk "administrasi".`,
  ], [
    `${c.n} cuma bayar ${rp(c.amt)}. Kartunya aktif, antreannya sabar. Lumayan.`,
    `Sakit ringan, ${c.n} keluar ${rp(c.amt)} untuk obat warung. Parasetamol, solusi segala penyakit.`,
    `${c.n} sembuh dengan ${rp(c.amt)} dan nasihat "banyakin minum air putih".`,
  ]][tierOf(c)] },
  'm-saudara': { pool: c => c.other ? [
    `${c.other} datang ke rumah ${c.n}, mau pinjam ${rp(c.amt)}. Ditolak tidak enak, dikasih ya hilang.`,
    `${c.n} meminjamkan ${rp(c.amt)} ke ${c.other}. Statusnya pinjaman, kenyataannya sedekah.`,
    `"Cuma sampai gajian." ${c.other} pinjam ${rp(c.amt)} ke ${c.n}. Gajiannya entah gajian siapa.`,
  ] : [
    `Saudara pinjam ${rp(c.amt)}, ${c.n}. Katanya buat bisnis. Bisnisnya MLM.`,
    `Sepupu ${c.n} pinjam ${rp(c.amt)} buat "modal usaha". Usahanya: menghilang.`,
    `${c.n} jadi ATM keluarga. ${rp(c.amt)} keluar, kabar tidak pernah kembali.`,
  ] },
  'm-ukt': { pool: c => [[
    `UKT anak naik lagi. ${c.n} bayar ${rp(c.amt)}. Kata kampus "penyesuaian", kata dompet "penganiayaan".`,
    `${c.n} bayar UKT ${rp(c.amt)}. Kampus menawarkan cicilan lewat pinjol. Inovasi pendidikan.`,
    `Uang pangkal plus UKT ${rp(c.amt)}. Pendidikan itu hak semua warga. Yang mampu bayar.`,
  ], [
    `UKT golongan tengah ${rp(c.amt)}. ${c.n} bayar sambil merenung: dulu kuliah semurah apa, ya?`,
    `${c.n} bayar UKT ${rp(c.amt)}. Fasilitasnya? AC rusak, wifi lemot, parkir bayar.`,
    `Semester baru, tagihan baru. ${c.n} keluar ${rp(c.amt)}.`,
  ], [
    `Anak ${c.n} dapat keringanan. UKT cuma ${rp(c.amt)}, berkasnya setebal skripsi.`,
    `${c.n} bayar UKT ${rp(c.amt)}. Anaknya dapat beasiswa, walau cairnya di akhir semester.`,
    `UKT ringan ${rp(c.amt)}. Syaratnya foto rumah dari depan, samping, dan dapur. Kemiskinan harus dibuktikan.`,
  ]][tierOf(c)] },
  'm-robot-trading': { pool: c => [[
    `Robot trading "profit 10% per hari" kabur. ${c.n} rugi ${rp(2_000_000)}. Pendirinya flexing di luar negeri.`,
    `${c.n} ikut robot trading rekomendasi crazy rich. Rugi ${rp(2_000_000)}. Crazy rich-nya sekarang disidang.`,
    `Aplikasinya hilang dari toko aplikasi, uang ${c.n} ikut hilang ${rp(2_000_000)}.`,
  ], [
    `Robot trading ${c.n} margin call. Rugi ${rp(1_000_000)}. Grup Telegram-nya mendadak bubar.`,
    `${c.n} rugi ${rp(1_000_000)}. "Ini cuma koreksi," kata admin, sebelum memblokir semua member.`,
    `Passive income ternyata passive loss. ${c.n} rugi ${rp(1_000_000)}.`,
  ], [
    `Balik modal! Robotnya bodong, tapi ${c.n} lebih cepat kabur. Kali ini.`,
    `${c.n} tarik dana tepat sebelum aplikasinya tutup. Tidak untung, tidak rugi. Insting bertahan hidup.`,
    `${c.n} lolos dari robot trading tanpa rugi. Jarang. Simpan ceritanya buat konten.`,
  ]][tierOf(c)] },
};

for (const [id, spec] of Object.entries(CARD)) {
  LINES[`card:${id}`] = { who: spec.who ?? 'rt', topic: 'card', tally: `card:${id}`, pool: spec.pool };
}

// ══ Sapaan nama ═══════════════════════════════════════════════════════════════
// Supaya jelas lewat suara saja siapa yang diajak bicara, setiap kalimat yang
// ditujukan ke pemain menyebut namanya:
// - Mbak Sari: sapaan "Kak" diisi nama ("…, Kak." → "…, Kak Budi."), "Kakak" di
//   awal → "Kak Budi", atau kalimat diawali "Kak Budi, …".
// - Pak Bowo: sapaan "Warga" diganti nama ("Sabar, Warga." → "Sabar, Budi."), atau
//   kalimat diawali "Budi, …".
// "Warga"/"Kak" yang diikuti kata (mis. "Warga lain") adalah subjek, tidak diganti.

/** Kata pembuka yang tetap berhuruf kapital walau didahului sapaan. */
const KEEP_CAPITAL = new Set([
  'Rp', 'Kas', 'Bank', 'Hotel', 'Kartu', 'Takdir', 'Musibah', 'Meja', 'Posko', 'Lapor', 'Kantor', 'Jalur', 'Rumah', 'Sel',
  'Pak', 'Mbak', 'Kak', 'Hari', 'Gerbang', 'Ruko', 'Bansos', 'Dinasti', 'Tuhan', 'Allah',
  ...PROPERTIES.map(p => p.name.split(' ')[0]),
  ...REGIONS.map(r => r.name.split(' ')[0]),
]);

function lowerFirst(text: string): string {
  const word = text.match(/^[\p{L}]+/u)?.[0] ?? '';
  if (!word || KEEP_CAPITAL.has(word) || word === word.toUpperCase()) return text; // akronim (OTT, THR), nama, istilah
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** Tambahkan nama pemain yang diajak bicara bila kalimatnya belum menyebutnya. */
export function addressTo(text: string, name: string, who: Speaker): string {
  if (!name) return text;
  // Nama yang sudah bersapaan ("Pak Joko", "Bu Tejo") tidak diberi "Kak" lagi.
  const honorific = /^(Pak|Bu|Bapak|Ibu|Mas|Mbak|Kak|Bang|Om|Tante|Kang|Teh|Bos|Cak|Ning|Uda|Uni)\s/i.test(name);
  if (honorific) text = text.split(`Kak ${name}`).join(name);
  if (text.includes(name)) return text;
  if (who === 'bank') {
    if (honorific) {
      if (/^Kakak\b/.test(text)) return text.replace(/^Kakak\b/, name);
      if (/\bKak(?=[.,!?)])/.test(text)) return text.replace(/\bKak(?=[.,!?)])/, name);
      return `${name}, ${lowerFirst(text)}`;
    }
    if (/^Kakak\b/.test(text)) return text.replace(/^Kakak\b/, `Kak ${name}`);
    if (/\bKak(?=[.,!?)])/.test(text)) return text.replace(/\bKak(?=[.,!?)])/, `Kak ${name}`);
    return `Kak ${name}, ${lowerFirst(text)}`;
  }
  if (/\bWarga(?=[.,!?])/.test(text)) return text.replace(/\bWarga(?=[.,!?])/, name);
  return `${name}, ${lowerFirst(text)}`;
}

/** Topik tambahan yang dianggap sudah dibahas oleh komentar kartu ini. */
export function cardMarks(id: string, c: LineCtx): string[] {
  return CARD[id]?.marks?.(c) ?? [];
}

export const CARD_LINE_IDS = Object.keys(CARD);

// ══ Gabungkan varian tambahan ═══════════════════════════════════════════════════
// Dialog umum (linesExtra.ts) dan komentar kartu (linesCardsExtra.ts).
// Setiap lapisan ditumpuk (bukan ditimpa), termasuk lapisan ekstra untuk kejadian tersering.
const LAYERS: Record<string, (c: LineCtx) => LineOpt[]>[] = [
  EXTRA,
  Object.fromEntries(Object.entries(CARD_EXTRA).map(([id, f]) => [`card:${id}`, f])),
  FREQUENT_EXTRA,
];
for (const [key, extra] of LAYERS.flatMap(l => Object.entries(l))) {
  const entry = LINES[key];
  if (!entry) throw new Error(`Varian tambahan untuk kejadian tak dikenal: ${key}`);
  const orig = entry.pool;
  entry.pool = c => [...orig(c), ...extra(c)];
}

// Komentar khusus kota untuk kejadian properti (cityLines.ts).
for (const key of Object.keys(CITY_SCENE_OF)) {
  const entry = LINES[key];
  if (!entry) throw new Error(`Skenario kota untuk kejadian tak dikenal: ${key}`);
  const orig = entry.pool;
  entry.pool = c => [...orig(c), ...cityOptions(key, c)];
}

// ══ Suasana suara per kejadian ═════════════════════════════════════════════════
// Mengatur nada, kecepatan, dan jeda suara (lihat components/guide/voice.ts).
const MOOD: Record<string, Mood> = {
  // senang / girang
  'win.last': 'excited', 'win.rounds': 'excited', start: 'excited', 'turn.extra': 'excited', 'buy.dinasti': 'excited',
  'build.sultan': 'excited', 'jail.free': 'happy', 'vonis.2': 'happy', 'bansos.1': 'happy', 'bansos.2': 'excited',
  'salary.normal': 'happy', 'salary.rich': 'sarcastic', 'buy.done': 'happy', 'build.1': 'happy', 'build.2': 'happy',
  'land.sultan': 'happy', 'land.normal': 'neutral', 'land.own': 'happy', 'choice.warisan': 'happy', 'choice.csr': 'happy',
  'choice.ibukota': 'happy', 'permit.ready': 'happy', 'turn.start': 'neutral', 'turn.tikus': 'sarcastic',
  // sedih / prihatin
  bankrupt: 'sad', resign: 'sad', 'sell.forced': 'sympathetic', 'salary.skipped': 'sympathetic', 'salary.poor': 'sympathetic',
  'money.low': 'sympathetic', 'turn.poorest': 'sympathetic', 'land.cannotAfford': 'sympathetic', 'buy.skippedPoor': 'sympathetic',
  'jail.forced': 'sympathetic', 'rent.big': 'sympathetic', 'turn.skip': 'sympathetic', 'jail.fail': 'sympathetic',
  'permit.noLand': 'sarcastic', 'permit.noMoney': 'sympathetic',
  // tegang
  'corner.mejaHijau': 'tense', 'razia.start': 'tense', 'dice.triple': 'tense', 'vonis.0': 'tense', 'jail.enter': 'tense',
  'turn.lastRound': 'tense', 'turn.jailed': 'tense', 'vonis.1': 'tense', 'razia.0': 'tense',
  // sinis
  'turn.leader': 'sarcastic', 'corner.kelurahan': 'sarcastic', iuran: 'sarcastic', 'toll.pay': 'sarcastic', 'toll.pricey': 'sarcastic',
  'toll.free': 'sarcastic', 'corner.spt': 'sarcastic', 'rent.normal': 'sarcastic', kebal: 'sarcastic', 'jail.card': 'sarcastic',
  'jail.selMewah': 'sarcastic', 'rent.selMewah': 'sarcastic', 'money.fatKas': 'sarcastic', 'bansos.0': 'sarcastic',
  timeout: 'sarcastic', 'land.tight': 'sarcastic', 'buy.skipped': 'sarcastic', 'jail.pay': 'sarcastic', 'razia.1': 'sarcastic',
  'razia.2': 'sarcastic', 'land.dinastiChance': 'sarcastic', 'rent.frozen': 'happy', 'jail.visit': 'sarcastic',
  'corner.bansos': 'neutral', 'sell.building': 'sarcastic', 'sell.land': 'sarcastic', exchange: 'sarcastic', 'choice.decline': 'sarcastic',
};

/** Suasana kalimat untuk kejadian `key` dalam konteks `c`. */
export function moodOf(key: string, c: LineCtx): Mood {
  if (key === 'card.draw') return c.deck === 'musibah' ? 'tense' : 'neutral';
  if (key.startsWith('news:')) { const tone = NEWS_BY_ID.get(key.slice(5))?.tone; return tone === 'good' ? 'excited' : tone === 'bad' ? 'tense' : 'neutral'; }
  if (key.startsWith('newsRecap:')) return 'sarcastic';
  if (key === 'land.embargo') return 'sympathetic';
  if (key.startsWith('card:')) {
    const id = key.slice(5);
    const tier = c.tier ?? 1;
    if (id === 'm-ott' && tier < 2) return 'tense';
    if (c.none) return 'sarcastic';
    if (id.startsWith('t-')) return tier === 0 ? 'sad' : tier === 2 ? 'excited' : 'happy';
    return tier === 0 ? 'sad' : tier === 1 ? 'sympathetic' : 'happy';
  }
  return MOOD[key] ?? 'neutral';
}

// ══ Berita Nasional ════════════════════════════════════════════════════════════
// Dialog pembuka & rekap tiap kartu ada di newsCards.ts (≥ 5 per kartu).
const NEWS_MONEY_CARDS = new Set(['n-diskon-vonis', 'n-kampanye', 'n-kurikulum', 'n-wisuda-tk', 'n-loker-wa', 'n-s1-admin', 'n-krismon', 'n-bbm', 'n-rupiah', 'n-bansos-pemilu', 'n-ump', 'n-ppn', 'n-harga-tanah', 'n-subsidi']);
for (const card of NEWS_CARDS) {
  LINES[`news:${card.id}`] = { who: 'rt', topic: 'news', pool: c => card.announce(c) };
  LINES[`newsRecap:${card.id}`] = {
    who: NEWS_MONEY_CARDS.has(card.id) ? 'bank' : 'rt',
    topic: 'news.recap',
    pool: c => [
      ...card.recap(c),
      // Komentar kontekstual tambahan, diprioritaskan bila cocok.
      ...when((c.bribers ?? 0) >= 2, `Lebih dari satu warga main uang pelicin, Warga. Pak Bowo tidak lihat apa-apa, sungguh.`),
      ...when((c.viralFail ?? 0) >= 2, `Beberapa warga memviralkan berita ini dan malah kena masalah. Jempol memang lebih cepat dari otak.`),
      ...when((c.viralWin ?? 0) >= 2, `Netizen berpihak ke beberapa warga hari ini. No viral no justice masih berlaku.`),
    ],
  };
}

LINES['land.embargo'] = { who: 'bank', topic: 'land', pool: c => [
  `${c.city} tertutup kabut asap, Kak. Transaksi tanah di ${c.region} dibekukan sampai udaranya bersih.`,
  `Maaf, Kak, ${c.city} belum bisa dibeli. Notarisnya tidak bisa melihat berkas, jarak pandang lima meter.`,
  `Jual-beli tanah ${c.region} ditutup sementara, Kak. Yang terbakar lahannya, yang rugi semua orang.`,
  `${c.city} sedang berasap, Kak. Kami tidak bisa menerbitkan sertifikat untuk tanah yang tidak kelihatan.`,
  `Kabut asap, Kak. ${c.city} ditahan dulu. Pembakarnya? Masih dicari, seperti tahun lalu.`,
] };
