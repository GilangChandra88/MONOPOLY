// ─── Varian tambahan komentar kartu Takdir & Musibah ─────────────────────────
// Cabangnya sama dengan kartu aslinya di lines.ts (tingkat dadu & kondisi khusus).

import type { Speaker } from '../core/types';
import type { LineCtx, LineOpt } from './lines';
import { formatRupiah } from './gameContent';

const rp = (n?: number) => formatRupiah(n ?? 0);
const by = (who: Speaker, ...texts: string[]): LineOpt[] => texts.map(t => ({ t, who }));
const T = (c: LineCtx) => c.tier ?? 1;

export const CARD_EXTRA: Record<string, (c: LineCtx) => LineOpt[]> = {
  // ── Takdir ──
  't-warisan': c => c.none ? [
    `Tanah warisannya ternyata sudah jadi minimarket. ${c.n} dapat uang tunai saja.`,
    `Kakek punya tanah, tapi sekarang jadi jalan raya. ${c.n} dapat uang kerohiman.`,
    `Semua tanah sudah ada pemiliknya, ${c.n}. Warisan diganti uang. Lumayan buat bayar notaris.`,
  ] : [[
    `Warisan ${c.n} dibagi rata: rata ke semua orang, kecuali ${c.n}. Plus biaya notaris.`,
    `Rapat keluarga soal warisan berakhir ricuh. ${c.n} pulang bawa tagihan notaris dan musuh baru.`,
    `${c.n} ternyata cuma dapat warisan nasihat. Notarisnya tetap minta dibayar.`,
  ], [
    `${c.n} kebagian ${c.city}. Tanah paling murah, tapi sertifikatnya paling sedikit sengketa.`,
    `Warisan cair! ${c.city} untuk ${c.n}. Sepupu yang lain dapat cerita.`,
    `${c.city} resmi milik ${c.n}. Kakek tersenyum di alam sana, sepupu cemberut di grup WA.`,
  ], [
    `${c.n} bebas pilih tanah warisan. Pilih yang strategis, sebelum ada yang mengaku "anak angkat".`,
    `Ahli waris tunggal! ${c.n} pilih tanah mana saja. Cepat, grup keluarga mulai curiga.`,
    `Wasiatnya jelas, semua untuk ${c.n}. Silakan pilih tanah, jangan lupa salam ke notaris.`,
  ]][T(c)],
  't-cpns': c => [[
    `${c.n} transfer ke "orang dalam BKN". Nomornya sekarang tidak aktif. Uangnya juga.`,
    `Pengumuman CPNS-nya ternyata editan. ${c.n} rugi ${rp(1_000_000)} dan harga diri.`,
    `${c.n} ikut "jalur belakang". Pintunya ternyata menuju kantor polisi, sebagai pelapor.`,
  ], [
    `${c.n} lolos CPNS! Pakaian dinas sudah dijahit, gajinya masih dirapel.`,
    `Selamat, ${c.n} jadi ASN. Mertua langsung ganti status WA.`,
    `${c.n} diterima CPNS. Penempatan: daerah yang namanya harus dicari di peta dulu.`,
  ], [
    `CPNS dengan tunjangan kinerja tinggi! ${c.n} langsung jadi idola calon mertua.`,
    `${c.n} lolos di instansi favorit. Gajinya ${rp(1_500_000)}, gengsinya tidak terhingga.`,
    `${c.n} jadi ASN di pusat. Rapatnya di hotel, makannya prasmanan, pulangnya ditanggung.`,
  ]][T(c)],
  't-viral': c => [[
    `${c.n} viral karena salah ketik di story. Klarifikasi bermaterai ${rp(300_000)}.`,
    `Akun ${c.n} di-spill netizen. Minta maaf, hapus postingan, bayar materai.`,
    `${c.n} jadi bahan meme seminggu. Klarifikasinya juga jadi meme.`,
  ], [
    `${c.n} viral, langsung dapat endorse skincare ${rp(1_000_000)}. Wajahnya tidak berubah, rekeningnya iya.`,
    `Video ${c.n} FYP! Brand berdatangan. Isi kontennya: unboxing yang tidak pernah dipakai.`,
    `${c.n} dapat ${rp(1_000_000)} dari endorse. Caption-nya ditulis brand, emotikonnya dipilih sendiri.`,
  ], [
    `${c.n} viral level nasional! Semua pemain nyawer ${rp(200_000)}. Besok sudah dilupakan.`,
    `${c.n} diundang ke acara TV. Tiap pemain transfer ${rp(200_000)}, katanya "dukungan".`,
    `Live ${c.n} ditonton ribuan orang. Semua nyawer ${rp(200_000)}. Gift-nya mawar, uangnya nyata.`,
  ]][T(c)],
  't-thr': c => [[
    `THR ${c.n} habis buat salam tempel. Keponakan yang tidak pernah ketemu tiba-tiba hadir.`,
    `${c.n} bagi-bagi THR ${rp(200_000)} per pemain. Gengsi lebaran memang mahal.`,
    `THR datang, THR pergi. ${c.n} cuma sempat memotret uangnya sebelum dibagi.`,
  ], [
    `THR ${c.n} cair ${rp(1_000_000)}. Separuh untuk mudik, separuhnya untuk ditanya "kerja di mana".`,
    `${c.n} dapat THR utuh! Kejadian langka, setara gerhana.`,
    `THR masuk, ${c.n}. Langsung ditagih arisan, iuran masjid, dan tukang parkir dadakan.`,
  ], [
    `THR plus bonus ${rp(1_500_000)}! ${c.n} langsung jadi tempat curhat keuangan keluarga besar.`,
    `${c.n} dapat THR jumbo. Ditanya "kapan nikah" sekarang bisa dijawab dengan senyum.`,
    `THR ${rp(1_500_000)} untuk ${c.n}. Perusahaannya untung besar, atau sedang mau diaudit.`,
  ]][T(c)],
  't-giveaway': c => [[
    `Hadiahnya mobil, Kak, tapi harus bayar "pajak hadiah" dulu ${rp(500_000)}. Kakak sudah tahu ending-nya.`,
    `Akun giveaway-nya centang biru, Kak. Centangnya hasil edit.`,
    `Kak ${c.n} klik link "klaim hadiah". Yang diklaim ternyata saldo Kakak.`,
  ], [
    `Giveaway beneran, Kak! ${rp(700_000)}. Kakak tag tiga teman, dua di antaranya sudah ganti akun.`,
    `Kakak menang undian ${rp(700_000)}. Kami juga kaget, Kak. Biasanya undiannya cuma promosi.`,
    `Hadiah ${rp(700_000)} cair, Kak. Akun penyelenggaranya ternyata asli. Hari yang aneh.`,
  ], [
    `Hadiah utama ${rp(2_000_000)}, Kak! Penyelenggaranya crazy rich yang lagi butuh pengikut.`,
    `Kak ${c.n} menang ${rp(2_000_000)}! Dalam lima menit, tiga saudara jauh mengirim "apa kabar".`,
    `${rp(2_000_000)} masuk, Kak. Siap-siap disuruh traktir satu kantor.`,
  ]][T(c)],
  't-orang-dalam': c => [[
    `Ordal ${c.n} ternyata dipindah ke daerah. ${c.n} ikut diperiksa, satu giliran hilang.`,
    `Kenalan ${c.n} di kantor pusat kena mutasi mendadak. ${c.n} dipanggil sebagai saksi.`,
    `Orang dalamnya sudah jadi orang luar. ${c.n} terseret, giliran berikutnya absen.`,
  ], [
    `${c.n} dapat nomor HP orang penting. Simpan baik-baik, ini lebih sakti dari ijazah S2.`,
    `Kartu Orang Dalam untuk ${c.n}. Gunakan dengan bijak, atau dengan nekat.`,
    `${c.n} kini punya "jalur khusus". Antre? Itu untuk orang lain.`,
  ], [
    `${c.n} dapat ordal plus ${rp(1_000_000)} "uang perkenalan". Lingkaran dalam memang hangat.`,
    `Orang dalam dan amplop ${rp(1_000_000)}. ${c.n} resmi naik kasta sosial.`,
    `${c.n} kenal orang dalam yang royal. Kartu dapat, uang dapat, pertanyaan banyak.`,
  ]][T(c)],
  't-sarjana': c => [[
    `Anak ${c.n} wisuda cumlaude, kerjanya jaga konter pulsa. Modal usaha dari ${c.n}.`,
    `Ijazah anak ${c.n} dibingkai rapi. Lowongannya minta "pengalaman sepuluh tahun".`,
    `Anak ${c.n} buka usaha thrifting. Modalnya ${rp(800_000)}, untungnya "nanti".`,
  ], [
    `Anak ${c.n} magang di perusahaan besar. Digaji pengalaman, makan siang bawa sendiri.`,
    `Anak ${c.n} dapat uang saku magang ${rp(200_000)}. Ongkos ojolnya ${rp(300_000)}.`,
    `Magang tanpa gaji, ${c.n}. Kata HRD, "kamu belajar banyak". Belajar sabar, terutama.`,
  ], [
    `Anak ${c.n} langsung kerja di BUMN! Gaji pertama dikirim pulang. Tetangga mulai iri.`,
    `Anak ${c.n} diterima kerja tanpa ordal. Kejadian ini akan diceritakan tujuh turunan.`,
    `Gaji pertama anak ${c.n} ${rp(1_500_000)}. Langsung dibelikan HP baru untuk orang tua.`,
  ]][T(c)],
  't-mudik': c => [[
    `${c.n} terjebak one way yang berubah jadi no way. Satu giliran hilang di tol.`,
    `Mudik ${c.n} gagal, mobil mogok di jalur Pantura. Absen satu giliran.`,
    `${c.n} kena macet di gerbang tol, dua puluh jam. Giliran berikutnya habis di jalan.`,
  ], [
    `${c.n} mudik lancar ke Hari Gajian. Bawa oleh-oleh dan cerita "kerja di kota enak kok".`,
    `Pulang kampung, ${c.n}! Dandan rapi, pinjam mobil teman, pura-pura sukses.`,
    `${c.n} mudik lewat jalur alternatif. Sampai di Hari Gajian dengan selamat.`,
  ], [
    `Mudik dan gaji dobel! ${c.n} pulang kampung bak artis, tetangga antre minta THR.`,
    `${c.n} gajian dua kali sambil mudik. Saatnya jadi donatur arisan keluarga.`,
    `Mudik ${c.n} sukses besar. Dompet tebal, pertanyaan keluarga juga tebal.`,
  ]][T(c)],
  't-csr': c => T(c) === 0 ? [
    `CSR datang, Kak: satu spanduk, satu tumpeng, dua puluh fotografer. Untuk Kakak ${rp(100_000)}.`,
    `Bantuan CSR untuk Kakak ${rp(100_000)}. Acara peresmiannya menghabiskan sepuluh kali lipat.`,
    `Kakak dapat ${rp(100_000)} dan kaus bergambar logo perusahaan. Wajib dipakai saat difoto.`,
  ] : c.none ? [
    `Kakak belum punya tanah, jadi CSR-nya tunai ${rp(500_000)}. Tetap foto bersama, ya Kak.`,
    `CSR tanpa lahan, Kak. Kami beri ${rp(500_000)}. Laporan tahunan kami tetap mencatat "membangun".`,
    `Bantuan tunai ${rp(500_000)}, Kak. Programnya "pembangunan", tapi bangunannya imajiner.`,
  ] : [
    `CSR cair, Kak ${c.n}! Pilih properti untuk dibangun gratis. Spanduk logo kami dipasang permanen.`,
    `Program sosial perusahaan, Kak. Bangun gratis, asal fotonya bisa masuk laporan keberlanjutan.`,
    `Kakak dapat bangunan gratis. Kami dapat citra baik. Sama-sama untung, Kak.`,
  ],
  't-pemutihan': c => T(c) === 0 ? [
    `${c.n} taat pajak, malah didenda ${rp(500_000)}. Yang menunggak sepuluh tahun dapat karpet merah.`,
    `Denda telat lapor untuk ${c.n}. Sistem pajak memang lebih galak ke yang mau bayar.`,
    `${c.n} kena denda ${rp(500_000)}, sementara pengemplang besar dapat amnesti. Keadilan fiskal, katanya.`,
  ] : c.none ? [
    `Kas Negara kosong. Pemutihannya cuma di atas kertas, ${c.n}.`,
    `Mau diputihkan, tapi kasnya sudah habis buat seminar "efisiensi anggaran", ${c.n}.`,
    `Tidak ada uang di Kas Negara, ${c.n}. Yang tersisa cuma laporan pertanggungjawaban.`,
  ] : T(c) === 1 ? [
    `${c.n} dapat pemutihan ${rp(c.amt)}. Yang taat bayar pajak, terima kasih sudah membiayai ini.`,
    `Amnesti cair, ${c.n} ambil ${rp(c.amt)} dari Kas Negara. Kebijakan memang lebih sayang yang nakal.`,
    `${rp(c.amt)} untuk ${c.n}. Sumber dananya? Dari warga yang patuh.`,
  ] : [
    `Separuh Kas Negara, ${rp(c.amt)}, pindah ke ${c.n}. Konferensi persnya pakai kata "stimulus".`,
    `${c.n} dapat ${rp(c.amt)}. Kebijakan diteken tengah malam, uang cair pagi hari.`,
    `Pemutihan jumbo! ${c.n} ambil ${rp(c.amt)}. Warga lain baru tahu dari berita.`,
  ],
  't-saham': c => [[
    `${c.n} beli saham rekomendasi influencer. Sahamnya turun, influencernya liburan.`,
    `Saham ${c.n} nyangkut di pucuk. Grup Telegram-nya mendadak sepi.`,
    `${c.n} rugi ${rp(1_000_000)}. Katanya "investasi jangka panjang". Sangat panjang.`,
  ], [
    `Saham ${c.n} hijau tipis. Untung ${rp(500_000)}, pamernya satu minggu.`,
    `${c.n} cuan sedikit. Sudah merasa jadi fund manager.`,
    `Untung ${rp(500_000)}, ${c.n}. Belum dipotong pajak dan rasa sesal kenapa tidak beli lebih banyak.`,
  ], [
    `Saham ${c.n} terbang! Cuan ${rp(2_500_000)}. Langsung bikin kelas "Cara Kaya dari Saham", berbayar.`,
    `${c.n} jual di puncak. Langka. Cuan ${rp(2_500_000)}.`,
    `Portofolio ${c.n} hijau semua. Grup keluarga mendadak minta "kode saham".`,
  ]][T(c)],
  't-komisaris': c => [[
    `${c.n} diangkat komisaris, langsung di-spill riwayat kuliahnya. Klarifikasi ${rp(500_000)}.`,
    `Jabatan komisaris ${c.n} dicabut setelah ramai di media sosial. Biaya klarifikasi ${rp(500_000)}.`,
    `${c.n} jadi komisaris seminggu, viral sebulan, malu setahun.`,
  ], [
    `${c.n} jadi komisaris. Tugasnya hadir rapat, gajinya ${rp(300_000)} dari tiap pemain.`,
    `Komisaris ${c.n} dilantik. Kualifikasi: pernah foto bareng orang penting.`,
    `${c.n} duduk di kursi komisaris. Warga patungan ${rp(300_000)}, ${c.n} patungan senyum.`,
  ], [
    `${c.n} komisaris di tiga perusahaan. Tiap pemain bayar ${rp(600_000)}. Rapatnya? Lewat Zoom, kamera mati.`,
    `Komisaris utama ${c.n}! Gaji ${rp(600_000)} dari tiap pemain, tugasnya menandatangani.`,
    `${c.n} panen jabatan. Kalian semua ikut menggaji, terima kasih atas gotong royongnya.`,
  ]][T(c)],
  't-proyek': c => T(c) === 0 ? (c.none ? [
    `Isu proyek datang, ${c.n} tidak punya tanah. Tidak kena pajak, tidak kena untung.`,
    `Harga tanah naik karena proyek. ${c.n} cuma bisa melihat dari jendela kontrakan.`,
    `${c.n} tidak punya lahan, jadi aman dari pajak kenaikan harga. Satu-satunya keuntungan miskin.`,
  ] : [
    `Tanah ${c.n} dekat rencana proyek. Pajaknya naik ${rp(c.amt)}, proyeknya masih rencana.`,
    `Nilai tanah ${c.n} naik di atas kertas. Pajaknya naik di dunia nyata: ${rp(c.amt)}.`,
    `${c.n} bayar ${rp(c.amt)} gara-gara isu proyek. Proyeknya batal, pajaknya tidak.`,
  ]) : c.none ? [
    `Investor datang, ${c.n} tidak punya lahan. Cuma bisa jualan es teh di depan lokasi proyek.`,
    `Proyek strategis lewat, ${c.n} tidak kebagian. Tanah saja tidak punya.`,
    `Makelar kecewa, ${c.n}. Tidak ada tanah untuk digoreng.`,
  ] : by('bank',
    `Tanah Kakak dilirik proyek, Kak. Tawaran ${c.mult}× harga. Biasanya yang menolak tiba-tiba ada patok.`,
    `Kak ${c.n}, investor menawar ${c.mult}× harga. Ini rezeki, atau jebakan, tergantung siapa yang ditanya.`,
    `Ada tawaran ${c.mult}× harga, Kak. Kalau diterima, Kakak kaya. Kalau ditolak, Kakak berani.`,
  ),
  't-jalur-tikus': c => [[
    `Calo minta ${rp(1_000_000)} untuk "jalur cepat". ${c.n} bayar, giliran berikutnya bebas muncul.`,
    `${c.n} masuk Jalur Tikus. Mahal, ${rp(1_000_000)}, tapi antrean resmi lebih menyakitkan.`,
    `Jalur belakang ${rp(1_000_000)}, ${c.n}. Harga yang pantas untuk tidak antre.`,
  ], [
    `${c.n} lewat jalan tikus. ${rp(500_000)}, dan tidak ada yang bertanya.`,
    `Uang rokok ${rp(500_000)}, ${c.n} masuk Jalur Tikus. Satpamnya pura-pura tidur.`,
    `Ssst, ${c.n} masuk jalur belakang. Murah meriah, ${rp(500_000)}.`,
  ], [
    `${c.n} kenal penjaga Jalur Tikus. Gratis, langsung masuk. Koneksi lebih kuat dari aturan.`,
    `Jalur Tikus terbuka gratis untuk ${c.n}. Orang lain antre, ${c.n} menghilang.`,
    `Tanpa bayar, ${c.n} masuk Jalur Tikus. Kalau ditanya, jawab saja "saya sudah terdaftar".`,
  ]][T(c)],
  't-mobil-dinas': c => [[
    `${c.n} ketahuan pakai mobil dinas ke mal. Netizen lebih cepat dari inspektorat. Denda ${rp(500_000)}.`,
    `Pelat merah ${c.n} difoto di tempat wisata. Klarifikasi plus denda ${rp(500_000)}.`,
    `Mobil dinas dipakai antar anak sekolah, ${c.n}. Viral, denda ${rp(500_000)}.`,
  ], [
    `${c.n} dapat kartu Gratis Tol. Pelat merah memang jalurnya beda.`,
    `Fasilitas negara untuk ${c.n}: kartu Gratis Tol. Bensinnya juga, tapi itu rahasia.`,
    `${c.n} simpan kartu Gratis Tol. Rakyat bayar tol, pejabat bayar senyum.`,
  ], [
    `Sirene meraung, ${c.n} melaju lewat dua tol gratis. Warga lain minggir ke bahu jalan.`,
    `${c.n} dikawal voorijder. Macet? Itu untuk rakyat.`,
    `Mobil dinas plus pengawalan, ${c.n} sampai lebih cepat dari ambulans.`,
  ]][T(c)],
  't-aparat': c => [[
    `Kenalan aparat ${c.n} ternyata cuma jual stiker kesatuan. Rugi ${rp(300_000)}.`,
    `${c.n} kasih uang rokok ke "sepupu jenderal". Sepupunya jenderal di game online.`,
    `"Kenal orang dalam kesatuan," katanya. ${c.n} rugi ${rp(300_000)}, dia hilang.`,
  ], [
    `${c.n} dapat kartu Kebal Razia. Tilang? Cukup sebut nama, petugas langsung ramah.`,
    `Stiker kesatuan di kaca mobil ${c.n}. Razia langsung pura-pura tidak lihat.`,
    `Kenalan aparat beneran! ${c.n} sekarang bebas razia, aturan lalu lintas jadi saran.`,
  ], [
    `Kebal Hukum untuk ${c.n}. Hukum masih berlaku, cuma ke orang lain.`,
    `${c.n} punya kartu Kebal Hukum. Sidang? Razia? Itu urusan rakyat biasa.`,
    `Saudara ${c.n} ternyata pejabat tinggi. Kartu Kebal Hukum di tangan, masalah hilang di tangan lain.`,
  ]][T(c)],

  // ── Musibah ──
  'm-phk': c => [[
    `${c.n} di-PHK lewat Zoom. Kameranya mati, nasibnya juga.`,
    `"Kami restrukturisasi," kata kantor ${c.n}. Gaji berikutnya ikut direstrukturisasi jadi nol.`,
    `${c.n} kena layoff. Atasannya pamit sambil posting "proud of my team" di LinkedIn.`,
  ], [
    `${c.n} dirumahkan. Biaya hidup tidak ikut dirumahkan. ${rp(1_000_000)} keluar.`,
    `Pesangon ${c.n} dicicil, tagihan tidak. Habis ${rp(1_000_000)}.`,
    `${c.n} kena PHK, langsung daftar ojol. Jaket, helm, dan HP baru: ${rp(1_000_000)}.`,
  ], [
    `${c.n} selamat dari PHK, tapi kerjaannya merangkap tiga orang. Gaji dipotong ${rp(300_000)}.`,
    `Lolos PHK, ${c.n}. Bonus tahun ini diganti "ucapan terima kasih atas loyalitas".`,
    `${c.n} aman, cuma kena potong ${rp(300_000)}. Bos bilang "kita keluarga". Keluarga yang potong gaji.`,
  ]][T(c)],
  'm-pinjol': c => [[
    `Debt collector pinjol telepon ibu ${c.n}, mantan ${c.n}, dan guru SD ${c.n}. Bayar ${rp(1_500_000)} plus uang malu.`,
    `Foto KTP ${c.n} tersebar di grup alumni. Pinjolnya lunas ${rp(1_500_000)}, malunya belum.`,
    `${c.n} gali lubang tutup lubang, sekarang lubangnya ${rp(1_500_000)}. Semua pemain dapat uang malu.`,
  ], [
    `Bunga pinjol ${c.n} ${rp(1_000_000)}. Bunganya mekar lebih cepat dari bunga di taman.`,
    `${c.n} bayar pinjol ${rp(1_000_000)}. Aplikasinya langsung menawarkan limit baru. Jebakan klasik.`,
    `Cicilan paylater dan pinjol ${c.n} jatuh tempo bareng. ${rp(1_000_000)} melayang.`,
  ], [
    `${c.n} lunas pinjol, cuma kena ${rp(300_000)} "biaya admin". Selamat, hapus aplikasinya.`,
    `Pinjol ${c.n} beres dengan ${rp(300_000)}. Debt collector-nya kecewa, kehilangan pelanggan.`,
    `${c.n} lolos jerat pinjol. ${rp(300_000)} dan pelajaran seumur hidup.`,
  ]][T(c)],
  'm-slot': c => [[
    `${c.n} rungkad ${rp(2_000_000)}. Kata admin, "pola gacornya jam tiga pagi". Jam tiga pagi ${c.n} menangis.`,
    `Deposit terus, WD tidak pernah. ${c.n} kehilangan ${rp(2_000_000)} ke bandar.`,
    `${c.n} kalah ${rp(2_000_000)}. Bandarnya beli rumah, ${c.n} jual motor.`,
  ], [
    `${c.n} rugi ${rp(1_000_000)} di slot. "Sekali lagi pasti balik," katanya, untuk kesekian kali.`,
    `Iklan slot di situs streaming bajakan menjebak ${c.n}. ${rp(1_000_000)} hilang.`,
    `${c.n} kalah ${rp(1_000_000)}. Yang menang cuma bandar dan influencer yang promosi.`,
  ], [
    `${c.n} cuma rugi ${rp(300_000)} lalu sadar. Langka. Tolong beri tahu warga lain.`,
    `Kalah ${rp(300_000)}, ${c.n} langsung blokir situsnya. Investasi terbaik hari ini.`,
    `${c.n} rugi ${rp(300_000)}. Pelajaran murah, dibanding yang lain.`,
  ]][T(c)],
  'm-banjir': c => T(c) === 0 ? (c.none ? [
    `Banjir datang, ${c.n} tidak punya bangunan. Yang hanyut cuma jemuran.`,
    `${c.n} aman dari banjir. Bukan karena drainase bagus, tapi karena tidak punya apa-apa.`,
    `Air setinggi lutut, ${c.n} tidak rugi. Rumah kontrakan bukan tanggung jawabnya.`,
  ] : [
    `Banjir menghantam ${c.city}. Bangunan ${c.n} roboh, pejabat datang pakai sepatu boot baru.`,
    `${c.city} terendam, bangunan ${c.n} hanyut. Normalisasi sungai masih tahap rapat.`,
    `Bangunan ${c.n} di ${c.city} ambruk. Kata pejabat, "ini banjir siklus". Siklusnya tiap tahun.`,
  ]) : T(c) === 1 ? (c.none ? [
    `Banjir datang, tapi ${c.n} tidak punya bangunan. Biaya perbaikan: nol, rasa cemas: banyak.`,
    `${c.n} tidak bayar perbaikan banjir. Keuntungan jadi orang yang belum punya apa-apa.`,
    `Tidak ada bangunan, tidak ada kerusakan. ${c.n} cuma bantu tetangga angkat kasur.`,
  ] : [
    `Perbaikan pasca banjir ${rp(c.amt)}, ${c.n}. Bantuan pemerintah masih "dalam pendataan".`,
    `${c.n} keluar ${rp(c.amt)} untuk renovasi. Banjirnya tahunan, bantuannya entah kapan.`,
    `Lumpur setinggi betis, tagihan setinggi ${rp(c.amt)}. Sabar, ${c.n}.`,
  ]) : [
    `Banjir kecil, ${c.n} keluar ${rp(500_000)} buat sewa pompa air.`,
    `${c.n} bayar ${rp(500_000)} untuk bersih-bersih. Petugas datang setelah semuanya kering.`,
    `Banjirnya cuma lewat, ${c.n}. ${rp(500_000)} untuk lumpur dan kesabaran.`,
  ],
  'm-gas-melon': c => [[
    `${c.n} antre gas dari subuh, dapat nomor 213. Satu giliran habis di pangkalan.`,
    `Gas melon langka, ${c.n} keliling tiga kecamatan. Absen satu giliran.`,
    `${c.n} antre gas sambil bawa KTP, KK, dan sabar. Gasnya habis tepat di depan ${c.n}.`,
  ], [
    `${c.n} beli gas eceran ${rp(500_000)}. Subsidinya tepat sasaran, sasaran pengecer.`,
    `Pangkalan kosong, ${c.n} beli di warung ${rp(500_000)}. Harga naik, isi sama.`,
    `${c.n} bayar ${rp(500_000)} untuk gas melon. Melon di pasar lebih murah.`,
  ], [
    `Gas aman, ${c.n} cuma bayar ${rp(200_000)}. Pemilik pangkalan teman SMA.`,
    `${c.n} dapat gas tanpa antre panjang. ${rp(200_000)}. Hari baik.`,
    `Gas melon ada! ${c.n} bayar ${rp(200_000)} dan pulang dengan senyum.`,
  ]][T(c)],
  'm-ott': c => [[
    `OTT! ${c.n} diborgol, rompi oranye dipakaikan, denda ${rp(1_000_000)}. Langsung ke Hotel Prodeo.`,
    `${c.n} kena tangkap tangan saat "transaksi". Denda ${rp(1_000_000)}, kamar Hotel Prodeo siap.`,
    `Penyidik menyita amplop, ${c.n} disita kebebasannya. Denda ${rp(1_000_000)} dan menginap.`,
  ], [
    `${c.n} kena OTT dan digiring. Di depan kamera melambai, seolah habis menang lomba.`,
    `OTT malam hari, ${c.n} masuk Hotel Prodeo. Pengacaranya sudah siapkan surat "sakit".`,
    `${c.n} ditangkap tangan. Rompi oranye, senyum lebar, kamar Hotel Prodeo.`,
  ], [
    `${c.n} lolos OTT. Bayar pengacara ${rp(1_000_000)}, statusnya tetap saksi.`,
    `Penyidik datang, ${c.n} sudah pergi. Biaya "konsultasi hukum" ${rp(1_000_000)}.`,
    `${c.n} bayar ${rp(1_000_000)} untuk konferensi pers. Temanya: "saya korban fitnah".`,
  ]][T(c)],
  'm-data-bocor': c => [[
    `Data ${c.n} bocor dari aplikasi resmi. Rekening terkuras ${rp(c.amt)}. Kata pihak terkait, "data aman".`,
    `${c.n} buka file "undangan.apk". Saldonya diundang pergi, ${rp(c.amt)}.`,
    `Data KTP ${c.n} dipakai daftar pinjol orang lain. Rugi ${rp(c.amt)}.`,
  ], [
    `${c.n} kena tipu "kurir paket". Paketnya fiktif, kerugiannya ${rp(c.amt)}.`,
    `Nomor ${c.n} dikloning. Rugi ${rp(c.amt)}, pulsanya juga habis.`,
    `${c.n} ditelepon "petugas bank" minta kode OTP. Tentu bukan kami, Kak. Rugi ${rp(c.amt)}.`,
  ], [
    `Data ${c.n} bocor, tapi rekening aman. ${rp(300_000)} untuk ganti kartu dan kata sandi.`,
    `${c.n} cepat blokir kartu. Cuma rugi ${rp(300_000)} dan satu siang di kantor cabang.`,
    `Data bocor lagi, ${c.n}. Kali ini cuma ${rp(300_000)}. Kebocoran sudah jadi tradisi.`,
  ]][T(c)],
  'm-jalan-berlubang': c => [[
    `${c.n} masuk lubang sebesar kolam ikan. Mundur 3 petak. Warga sudah tanam pisang di sana.`,
    `Jalan rusak parah, ${c.n} mundur 3. Diperbaiki kalau ada pejabat yang lewat.`,
    `Lubang jalan menelan ban ${c.n}. Mundur 3 petak, velg penyok.`,
  ], [
    `${c.n} mundur 2 petak. Jalannya ditambal tahun lalu, berlubang lagi bulan lalu.`,
    `Lubang jalan lagi, ${c.n} mundur 2. Anggarannya ada, aspalnya entah ke mana.`,
    `${c.n} menghindari lubang, malah mundur 2 petak. Jalan kita memang penuh kejutan.`,
  ], [
    `Lubang kecil, ${c.n} mundur 1 petak. Masih untung, bukan galian kabel optik.`,
    `${c.n} mundur 1 petak. Lubangnya baru, belum sempat viral.`,
    `Polisi tidur tanpa tanda, ${c.n} mundur 1 petak.`,
  ]][T(c)],
  'm-macet': c => [[
    `${c.n} terjebak macet karena jalan ditutup acara. Giliran berikutnya masih di jalan.`,
    `Macet total, ada pengalihan arus karena rombongan lewat. ${c.n} absen satu giliran.`,
    `${c.n} terjebak macet di flyover yang belum jadi. Satu giliran hilang.`,
  ], [
    `${c.n} putar balik, mundur 3 petak. Aplikasi peta menyerah, Pak Ogah tersenyum.`,
    `Jalan ditutup karena hajatan warga. ${c.n} mundur 3 petak.`,
    `${c.n} mundur 3 petak karena konvoi sound horeg. Telinga masih berdenging.`,
  ], [
    `${c.n} naik ojek ${rp(200_000)}, tembus gang tikus. Sopirnya pahlawan tanpa tanda jasa.`,
    `Macet, ${c.n} pilih ojol. ${rp(200_000)} termasuk tarif "jam sibuk" dan "hujan".`,
    `${c.n} lolos macet pakai ojek ${rp(200_000)}. Helm pinjaman, doa sendiri.`,
  ]][T(c)],
  'm-kondangan': c => [[
    `Bulan baik untuk menikah, bulan buruk untuk dompet ${c.n}. Amplop ${rp(c.amt)} per pemain.`,
    `${c.n} dapat lima undangan sekaligus. Amplop ${rp(c.amt)} per orang, makanannya prasmanan habis.`,
    `Amplop ${rp(c.amt)} per pemain, ${c.n}. Kalau tipis, nanti dibicarakan di arisan.`,
  ], [
    `${c.n} kondangan, ${rp(c.amt)} per pemain. Pulang bawa suvenir sabun mini.`,
    `Amplop ${rp(c.amt)}, ${c.n}. Ditanya "kapan menyusul" tiga kali di meja yang sama.`,
    `Kondangan ${c.n}: amplop ${rp(c.amt)}, foto di pelaminan, kabur sebelum doa.`,
  ], [
    `${c.n} transfer ${rp(c.amt)} lewat QRIS di pelaminan. Kondangan zaman now.`,
    `Amplop tipis ${rp(c.amt)}, ${c.n} titip lewat teman. Datangnya cuma di story.`,
    `${c.n} kirim ${rp(c.amt)} per pemain plus doa. Doanya gratis.`,
  ]][T(c)],
  'm-mafia-tanah': c => T(c) === 0 ? (c.none ? [
    `Mafia tanah datang, tanah kosong ${c.n} tidak ada. Bayar ${rp(500_000)} untuk cek sertifikat saja.`,
    `${c.n} aman dari mafia tanah karena semua tanahnya sudah dibangun. Tetap ${rp(500_000)} biaya urus.`,
    `Mafia tanah pulang kecewa. ${c.n} bayar ${rp(500_000)} supaya tenang.`,
  ] : [
    `${c.city} milik ${c.n} tiba-tiba punya sertifikat kembar. Yang menang yang punya kenalan.`,
    `Tanah ${c.city} dipagari orang tak dikenal. ${c.n} cuma bisa lapor, lalu menunggu.`,
    `Sertifikat ${c.city} punya ${c.n} kalah sakti dengan sertifikat "yang lebih baru".`,
  ]) : T(c) === 1 ? [
    `Sengketa tanah ${c.n} ke pengadilan. Biaya ${rp(1_500_000)}, sidangnya ditunda terus.`,
    `${c.n} digugat ahli waris palsu. Biaya pengacara ${rp(1_500_000)}.`,
    `Mafia tanah mengklaim lahan ${c.n}. ${rp(1_500_000)} untuk mempertahankan yang sudah dimiliki.`,
  ] : [
    `${c.n} menang sengketa cepat. Cukup ${rp(500_000)} untuk patok dan saksi.`,
    `Mafia tanah mundur. ${c.n} bayar ${rp(500_000)} untuk memperkuat dokumen.`,
    `${c.n} lolos dari mafia tanah. ${rp(500_000)} dan satu pelajaran: jangan titip sertifikat.`,
  ],
  'm-kena-gusur': c => c.none ? [
    `Kakak tidak punya tanah, tapi tetap kena "kontribusi proyek" ${rp(c.amt)}, Kak.`,
    `Proyek tol lewat, Kakak tidak punya lahan. Tetap bayar ${rp(c.amt)}. Pembangunan untuk semua.`,
    `Tidak ada yang digusur, Kak, tapi ada yang ditagih. ${rp(c.amt)}.`,
  ] : [[
    `${c.city} jadi jalan tol, Kak. Ganti ruginya tidak ada, tarifnya dobel. Selamat menikmati pembangunan.`,
    `Alat berat datang ke ${c.city}, Kak. Sekarang tol, dan Kakak bayar 2× untuk lewat bekas tanah sendiri.`,
    `${c.city} masuk proyek strategis, Kak. Kakak keluar dari daftar pemilik, masuk daftar pengguna tol.`,
  ], [
    `${c.city} digusur jadi tol, Kak. Tarifnya tetap dibayar, karena Kakak "pengguna jalan".`,
    `Tanah ${c.city} dialihfungsikan, Kak. Ganti untungnya untuk siapa, belum diumumkan.`,
    `${c.city} sekarang gerbang tol, Kak. Kakak bayar lewat, kenangannya gratis.`,
  ], [
    `${c.city} jadi tol, Kak, tapi Kakak gratis lewat kali ini. Anggap kompensasi.`,
    `Tanah termurah Kakak, ${c.city}, digusur. Tidak bayar tarif, tidak dapat ganti rugi. Seri.`,
    `${c.city} digusur, Kak. Ganti ruginya: piagam penghargaan "warga mendukung pembangunan".`,
  ]][T(c)],
  'm-bpjs': c => [[
    `${c.n} dirujuk tiga kali, ditolak dua kali, bayar ${rp(c.amt)}. Sehat itu mahal, birokrasinya lebih mahal.`,
    `Klaim ${c.n} ditolak karena "tidak sesuai prosedur". Prosedurnya baru diubah kemarin. ${rp(c.amt)}.`,
    `${c.n} bayar ${rp(c.amt)} karena kamar kelas penuh. Penuhnya permanen.`,
  ], [
    `${c.n} bayar selisih ${rp(c.amt)}. Obat paten tidak ditanggung, generik habis.`,
    `Antre sejak subuh, ${c.n} bayar ${rp(c.amt)}. Dokternya datang jam sebelas.`,
    `${c.n} keluar ${rp(c.amt)} untuk "biaya tambahan". Tambahan dari mana, tidak dijelaskan.`,
  ], [
    `${c.n} cuma bayar ${rp(c.amt)}. Sakit ringan, sembuh karena istirahat dan doa ibu.`,
    `${rp(c.amt)} untuk obat warung, ${c.n}. Diagnosa: masuk angin, seperti biasa.`,
    `${c.n} sembuh dengan ${rp(c.amt)}. Resepnya: minum air hangat dan kurangi pikiran.`,
  ]][T(c)],
  'm-saudara': c => c.other ? [
    `${c.other} pinjam ${rp(c.amt)} ke ${c.n}, katanya buat modal usaha. Usahanya: bertahan hidup.`,
    `${c.n} meminjamkan ${rp(c.amt)} ke ${c.other}. Ditagih nanti, kalau masih ingat. Biasanya tidak.`,
    `"Sebentar saja," kata ${c.other}. ${c.n} transfer ${rp(c.amt)}. Sebentarnya bertahun-tahun.`,
  ] : [
    `Om ${c.n} pinjam ${rp(c.amt)} buat "investasi". Investasinya dijual oleh upline-nya.`,
    `Saudara jauh ${c.n} datang lebaran, pulang bawa ${rp(c.amt)}. Statusnya pinjaman, kenyataannya hibah.`,
    `${c.n} dipinjami... maksudnya meminjamkan ${rp(c.amt)} ke sepupu. Sepupunya langsung ganti nomor.`,
  ],
  'm-ukt': c => [[
    `UKT anak ${c.n} naik lagi, ${rp(c.amt)}. Kata rektorat, "untuk peningkatan kualitas". Kualitas gedung rektorat.`,
    `${c.n} bayar UKT ${rp(c.amt)}. Kampus menawarkan cicilan pinjol. Pendidikan memang mahal, bunganya lebih mahal.`,
    `Uang kuliah ${rp(c.amt)}, ${c.n}. Anaknya kuliah, orang tuanya yang belajar mengencangkan ikat pinggang.`,
  ], [
    `UKT ${rp(c.amt)}, ${c.n}. Fasilitas: kursi patah, proyektor redup, parkir berbayar.`,
    `${c.n} bayar UKT ${rp(c.amt)}. Anaknya sibuk organisasi, skripsinya sibuk revisi.`,
    `Tagihan semester ${rp(c.amt)}, ${c.n}. Ijazahnya nanti diharapkan berguna. Semoga.`,
  ], [
    `UKT ringan ${rp(c.amt)}, ${c.n}. Syaratnya fotokopi slip gaji, foto rumah, dan rasa malu.`,
    `Anak ${c.n} dapat keringanan, cuma ${rp(c.amt)}. Berkasnya setebal skripsi.`,
    `${c.n} bayar ${rp(c.amt)}. Beasiswa cair, walau telat dua semester.`,
  ]][T(c)],
  'm-robot-trading': c => [[
    `Robot trading ${c.n} kabur bersama ${rp(2_000_000)}. Founder-nya sekarang buka kelas motivasi.`,
    `${c.n} ikut robot "profit pasti". Yang pasti cuma ruginya, ${rp(2_000_000)}.`,
    `Aplikasi trading ${c.n} menghilang. Grup Telegram dibubarkan, uang ikut dibubarkan.`,
  ], [
    `${c.n} rugi ${rp(1_000_000)}. Kata admin, "pasar sedang koreksi". Koreksinya permanen.`,
    `Passive income ${c.n} berubah jadi passive loss ${rp(1_000_000)}.`,
    `Robot ${c.n} margin call. Rugi ${rp(1_000_000)}, sisanya penyesalan.`,
  ], [
    `${c.n} tarik dana tepat waktu. Tidak untung, tidak rugi, cuma deg-degan.`,
    `Robot trading bangkrut sehari setelah ${c.n} keluar. Insting atau keberuntungan?`,
    `${c.n} selamat. Modal kembali utuh. Robotnya yang sekarang dicari polisi.`,
  ]][T(c)],
};
