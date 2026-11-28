// ─── Kartu Berita Nasional ───────────────────────────────────────────────────
// Ada 2 petak Berita Nasional. Pemain yang mendarat membuka satu kartu, dan
// efeknya berlaku untuk SEMUA pemain. Pemain yang terdampak memilih sikap
// bersamaan (Pasrah / Viralkan! / Uang Pelicin), lalu hasilnya direkap.
// Teks di sini; logika efek ada di engine (src/core/engine.ts, bagian Berita).
//
// Placeholder dialog memakai LineCtx: c.n = pemain yang membuka kartu,
// c.other = pemain terkait (mis. terkaya), c.worst/c.best = paling rugi/untung
// di rekap, c.bribers = jumlah yang bayar pelicin, c.viralFail/c.viralWin.

import type { LineCtx } from './lines';
import { formatRupiah } from './gameContent';

const rp = (n?: number) => formatRupiah(n ?? 0);

export type NewsTone = 'bad' | 'good' | 'mixed';

export interface NewsCard {
  id: string;
  title: string;
  /** Kalimat satir di bawah judul. */
  lore: string;
  /** Efek mekanis, ditampilkan di kartu dan buku panduan. */
  effect: string;
  tone: NewsTone;
  /** Berlaku langsung tanpa memilih sikap (berita struktural). */
  instant?: boolean;
  /** Dialog saat kartu dibuka (≥ 5). */
  announce: (c: LineCtx) => string[];
  /** Dialog rekap setelah efek (≥ 5). */
  recap: (c: LineCtx) => string[];
}

export const NEWS_CARDS: NewsCard[] = [
  {
    id: 'n-aspal', tone: 'good',
    title: 'Jalan Baru Diaspal Seminggu Sebelum Kunjungan Pejabat',
    lore: 'Lubang yang dilaporkan tiga tahun mendadak hilang dalam satu malam. Pejabatnya lewat lima menit.',
    effect: 'Semua pemain maju 3 petak (tanpa efek petak; lewat Hari Gajian tetap gajian).',
    announce: c => [
      `Berita terkini, Warga! Jalan diaspal kilat karena ada kunjungan pejabat. Semua maju tiga petak. ${c.n} yang bawa kabarnya.`,
      'Breaking news: aspal mulus muncul dalam semalam! Rahasianya sederhana, Warga: ada pejabat mau lewat.',
      'Kabar gembira! Lubang jalan tambal sempurna. Jangan tanya kenapa baru sekarang, nikmati saja. Semua maju tiga!',
      `${c.n} membuka berita: jalan baru diaspal. Kualitasnya bertahan sampai mobil pejabat lewat. Ayo maju selagi mulus!`,
      'Warga, jalan kita mulus mendadak. Kalau mau jalan bagus, ternyata cukup undang pejabat. Semua maju tiga petak.',
    ],
    recap: c => [
      `Semua sudah melaju di jalan mulus. Minggu depan, setelah pejabatnya pulang, lubangnya kembali. ${c.best ? `Paling jauh: ${c.best}.` : ''}`,
      'Rekap: aspal tipis, perjalanan lancar, foto peresmian lengkap. Pembangunan memang paling cepat menjelang kunjungan.',
      'Semua maju, Warga. Nikmati, ini satu-satunya proyek jalan yang selesai tepat waktu tahun ini.',
      `Jalannya mulus, laporannya lebih mulus lagi. ${c.viralWin ? 'Ada yang viralkan jalan mulus dan malah dapat bonus, hebat.' : 'Terima kasih, pejabat yang lewat.'}`,
      'Selesai. Aspalnya akan mengelupas di musim hujan pertama, tapi itu berita untuk lain hari.',
    ],
  },
  {
    id: 'n-kabel', tone: 'bad',
    title: 'Jalan Baru Dibongkar Lagi untuk Pasang Kabel',
    lore: 'Diaspal Senin, digali Selasa, ditambal asal-asalan Rabu. Siklus abadi pembangunan.',
    effect: 'Semua pemain mundur 3 petak (tanpa efek petak).',
    announce: c => [
      `Berita buruk, Warga! Jalan yang baru diaspal dibongkar lagi buat pasang kabel. Semua mundur tiga petak. ${c.n} yang bawa kabarnya.`,
      'Breaking news: galian kabel muncul di jalan mulus kemarin. Koordinasi antardinas? Belum terdengar kabarnya.',
      'Warga, jalan kita digali lagi. Kemarin aspal, hari ini lubang, besok mungkin aspal lagi. Semua mundur tiga!',
      'Kabar terbaru: proyek galian dimulai tepat seminggu setelah peresmian jalan. Rekor nasional, Warga.',
      'Jalan dibongkar, Warga. Kabel optiknya untuk internet cepat, katanya. Jalannya jadi lambat, pasti.',
    ],
    recap: c => [
      `Semua mundur gara-gara galian. ${c.worst ? `${c.worst} paling apes.` : ''} Lubangnya akan ditambal... kapan-kapan.`,
      'Rekap: aspal baru jadi korban, kabel baru jadi alasan. Pola yang sama, tahun yang berbeda.',
      `Ada ${c.bribers ?? 0} warga yang pakai uang pelicin biar jalannya tidak digali depan rumah. Efektif, sayangnya.`,
      'Jalan kembali berlubang, Warga. Satu-satunya yang konsisten di negeri ini adalah galiannya.',
      `Selesai. ${c.viralFail ? 'Ada yang viralkan galian dan malah kena pasal. Hati-hati, Warga.' : 'Pasang rambu sendiri ya, Warga. Kontraktornya lupa.'}`,
    ],
  },
  {
    id: 'n-ott', tone: 'bad',
    title: 'OTT Lagi! KPK Panen Raya',
    lore: 'Musim panen tiba. Bukan padi, tapi tersangka.',
    effect: 'Pemain terkaya masuk Hotel Prodeo.',
    announce: c => [
      `Breaking news! Operasi tangkap tangan besar-besaran. Sasarannya warga terkaya: ${c.other}.`,
      `Warga, KPK sedang panen raya! ${c.other}, sebagai yang paling kaya, silakan bersiap-siap.`,
      `Kabar terkini: penyidik bergerak malam ini. Yang paling banyak hartanya biasanya dicek duluan, ${c.other}.`,
      `${c.n} membuka berita OTT. ${c.other}, rompi oranyenya sudah disiapkan ukuran pas.`,
      `Berita hangat, Warga! Rekening gendut sedang diawasi. ${c.other}, mau pasrah, viralkan, atau... ada cara lain?`,
    ],
    recap: c => [
      `${c.worst ? `${c.worst} sekarang menginap di Hotel Prodeo.` : 'Yang dicari berhasil lolos.'} Warga lain menonton sambil makan kacang.`,
      `Rekap OTT: ${c.bribers ? 'ada amplop yang berpindah tangan, dan kasusnya menguap. Biasa.' : 'penyidik bekerja, kamera menyala, rompi oranye terpakai.'}`,
      'Panen raya selesai, Warga. Tahun depan panen lagi, tersangkanya beda, polanya sama.',
      `${c.viralWin ? 'Tersangka memviralkan kasusnya dan lolos. No viral no justice, versi terbalik.' : 'Kasus ditangani profesional, katanya. Kita lihat vonisnya nanti.'}`,
      'Selesai. Yang kaya bisa jatuh juga, Warga. Biasanya cuma sebentar.',
    ],
  },
  {
    id: 'n-diskon-vonis', tone: 'mixed',
    title: 'Vonis Koruptor Diskon karena Berkelakuan Baik',
    lore: 'Hakim mempertimbangkan sopan santun terdakwa. Kerugian negara tidak ikut dipertimbangkan.',
    effect: 'Pemain terkaya dapat kartu Orang Dalam (kalau sedang ditahan, langsung bebas). Pemain lain bayar Rp 100 rb "biaya sidang" ke Kas Negara.',
    announce: c => [
      `Berita terkini: vonis koruptor didiskon! ${c.other}, sebagai warga terkaya, ikut kebagian kartu sakti. Yang lain bayar biaya sidang.`,
      `Warga, keadilan sedang promo. ${c.other} dapat Orang Dalam, rakyat dapat tagihan seratus ribu.`,
      'Kabar hangat: hukuman dipotong karena terdakwa sopan. Yang tidak sopan? Tetap bayar, Warga.',
      `${c.n} membuka berita diskon vonis. Diskonnya untuk yang kaya, biayanya untuk semua.`,
      'Breaking news: pengadilan mempertimbangkan "jasa-jasa terdakwa". Jasa apa, tidak disebut. Biaya sidang ditanggung warga.',
    ],
    recap: c => [
      `${c.best ?? 'Yang kaya'} pegang kartu sakti, warga lain patungan biaya sidang. Begitulah keadilan versi diskon.`,
      'Rekap: koruptor tersenyum, rakyat membayar. Tidak ada yang baru, Warga.',
      `${c.bribers ? `${c.bribers} warga bayar pelicin supaya tidak ikut patungan. Pelicinnya lebih murah dari biaya sidang. Ironis.` : 'Semua warga patuh membayar. Warga teladan, sistem tidak.'}`,
      'Selesai. Pesan moralnya: berkelakuan baiklah, setelah ketahuan.',
      'Vonis sudah didiskon, Warga. Kerugian negaranya tidak ada yang mendiskon.',
    ],
  },
  {
    id: 'n-kampanye', tone: 'good',
    title: 'Musim Kampanye: Semua Calon Mendadak Suka Makan di Warung',
    lore: 'Empat tahun tidak terlihat, mendadak hafal harga cabai dan nama pemilik warung.',
    effect: 'Setiap pemain terima Rp 100 rb per pemain aktif ("uang amplop") dari bank.',
    announce: c => [
      `Berita gembira, Warga! Musim kampanye tiba. Amplop beredar, ${rp(c.amt)} untuk setiap warga.`,
      'Kabar terkini: semua calon mendadak makan di warung dan foto bareng tukang parkir. Bonusnya, amplop untuk semua!',
      `${c.n} membuka berita kampanye. Ambil amplopnya, Warga. Pilihannya tetap rahasia, katanya.`,
      'Breaking news: baliho di mana-mana, janji di mana-mana, amplop di mana-mana. Terima dulu, pikir nanti.',
      'Warga, ini musim paling dermawan dalam lima tahun. Setelah pemilu, warungnya kembali sepi.',
    ],
    recap: c => [
      `Semua dapat amplop. ${c.viralWin ? 'Ada yang memviralkan dan dapat dobel, calonnya panik.' : 'Calon senang, warga senang, demokrasi... ya begitulah.'}`,
      'Rekap kampanye: amplop habis, baliho masih menempel tiga tahun ke depan.',
      `${c.viralFail ? 'Ada yang viralkan amplopnya dan malah dihujat. Amplopnya ditarik lagi.' : 'Uang amplop sudah cair. Jangan lupa, Warga, suara tidak bisa dibeli. Katanya.'}`,
      'Selesai. Musim kampanye singkat, janji kampanye abadi, ditagih pun tidak.',
      'Warga sudah kenyang amplop. Lima tahun lagi kita ketemu di warung yang sama.',
    ],
  },
  {
    id: 'n-kurikulum', tone: 'bad',
    title: 'Kurikulum Ganti Lagi, Buku Tahun Lalu Tak Berlaku',
    lore: 'Ganti menteri, ganti kurikulum, ganti buku. Yang tidak ganti cuma tagihannya.',
    effect: 'Semua pemain bayar Rp 300 rb untuk buku baru (ke Kas Negara).',
    announce: c => [
      `Berita pendidikan, Warga: kurikulum baru lagi! Semua bayar ${rp(c.amt)} untuk buku baru.`,
      'Breaking news: buku kakak tidak bisa diwariskan ke adik. Kurikulumnya sudah ganti tiga kali.',
      `${c.n} membuka berita kurikulum. Siapkan dompet, Warga. Ilmu itu mahal, apalagi bukunya.`,
      'Kabar terkini: istilah baru, singkatan baru, harga buku baru. Yang lama? Jadi bungkus gorengan.',
      'Warga, kurikulum diperbarui demi masa depan. Masa depan penerbit buku, terutama.',
    ],
    recap: c => [
      `Semua sudah beli buku baru. ${c.bribers ? 'Ada yang pakai pelicin dan dapat buku "bekas tapi resmi".' : 'Penerbit tersenyum lebar.'}`,
      'Rekap: buku baru dibeli, tahun depan kurikulumnya ganti lagi. Simpan struknya, Warga.',
      `${c.worst ?? 'Warga'} paling terasa bebannya. Pendidikan memang investasi, sayangnya tanpa jaminan.`,
      'Selesai. Anak-anak belajar hal baru, orang tua belajar ikhlas.',
      'Buku baru sudah di tangan, Warga. Isinya mirip yang lama, sampulnya yang beda.',
    ],
  },
  {
    id: 'n-wisuda-tk', tone: 'bad',
    title: 'Wisuda TK Pakai Toga dan Sewa Gedung',
    lore: 'Lulus dari mewarnai, langsung pakai toga. Sarjana Crayon, katanya.',
    effect: 'Semua pemain bayar Rp 500 rb (ke Kas Negara).',
    announce: c => [
      `Berita terkini: wisuda TK pakai toga, sewa gedung, dan fotografer profesional. Semua bayar ${rp(c.amt)}.`,
      'Breaking news, Warga! Anak lima tahun diwisuda lebih megah dari wisuda sarjana. Siapkan amplop.',
      `${c.n} membuka berita wisuda TK. Sumbangan wajib yang tidak wajib, tapi kalau tidak bayar, dibicarakan grup WA.`,
      'Kabar hangat: toga mini, gedung megah, iuran besar. Pendidikan usia dini memang mahal, Warga.',
      'Warga, wisuda TK sudah seperti nikahan. Kurang pelaminan saja.',
    ],
    recap: c => [
      `Wisuda selesai, foto sudah dicetak ukuran besar. ${c.worst ? `${c.worst} paling banyak keluar uang.` : ''}`,
      'Rekap: anak-anak senang, orang tua pusing, panitia sukses besar.',
      `${c.bribers ? 'Ada yang bayar pelicin supaya tidak ikut iuran. Pelicin ke panitia, tentu.' : 'Semua orang tua patuh membayar. Gengsi memang mahal.'}`,
      'Selesai. Tahun depan wisuda SD, lalu SMP. Toganya disimpan saja, Warga.',
      'Warga, kalau wisuda TK sudah begini, wisuda sarjana nanti mungkin pakai karpet merah.',
    ],
  },
  {
    id: 'n-gempa', tone: 'bad', instant: true,
    title: 'Gempa Lagi, Warga Sudah Hafal Prosedur',
    lore: 'Getaran terasa, warga langsung keluar rumah dengan tertib. Latihan bertahun-tahun membuahkan hasil.',
    effect: 'Semua pemain mundur 1 petak. Tidak ada denda. Berlaku langsung.',
    announce: c => [
      'Berita terkini: gempa terasa, Warga! Tenang, kita sudah hafal prosedurnya. Semua mundur satu petak.',
      `${c.n} membuka berita gempa. Lindungi kepala, jauhi kaca, lalu mundur satu langkah dengan tertib.`,
      'Breaking news: getaran ringan. Warga keluar rumah, berkumpul di lapangan, lalu saling tanya "terasa juga?".',
      'Warga, gempa lagi. Tidak ada denda, tidak ada pungutan. Cuma mundur satu petak dan deg-degan sedikit.',
      'Kabar terkini: semua aman, Warga. Satu langkah mundur demi keselamatan. Prosedurnya sudah dihafal sejak SD.',
    ],
    recap: () => [
      'Semua mundur satu petak dengan tertib. Tidak ada yang panik. Warga kita memang tangguh.',
      'Rekap: getaran berlalu, warga kembali ke rumah. Grup WA penuh pesan "aman, kan?".',
      'Selesai. Untuk kali ini tidak ada denda, tidak ada pungutan. Catat sebagai keajaiban kecil.',
      'Warga sudah kembali beraktivitas. Pak Bowo cuma pesan: cek retakan rumah, jangan cek saldo dulu.',
      'Semua selamat, Warga. Itu yang penting. Sisanya urusan dadu.',
    ],
  },
  {
    id: 'n-kabut-asap', tone: 'bad', instant: true,
    title: 'Kabut Asap Kiriman Musim Kemarau',
    lore: 'Lahan terbakar, pembakarnya tidak pernah ketemu. Asapnya ketemu semua orang.',
    effect: 'Tanah kosong di Sumatra dan Kalimantan tidak bisa dibeli selama 1 putaran. Berlaku langsung.',
    announce: c => [
      'Berita terkini: kabut asap menyelimuti Sumatra dan Kalimantan! Selama satu putaran, tanah di sana tidak bisa dibeli.',
      `${c.n} membuka berita karhutla. Lahan terbakar lagi, pembakarnya entah siapa. Jual-beli tanah di sana ditutup sementara.`,
      'Breaking news: jarak pandang lima meter, bandara tutup, transaksi tanah ikut tutup. Pakai masker, Warga.',
      'Warga, asap kiriman datang tanpa undangan. Sumatra dan Kalimantan tidak bisa dibeli sampai udaranya bersih.',
      'Kabar hangat, terlalu hangat: hutan terbakar lagi. Satu putaran tanpa jual-beli tanah di dua pulau itu.',
    ],
    recap: () => [
      'Asap masih tebal, Warga. Tanah Sumatra dan Kalimantan dibekukan satu putaran.',
      'Rekap: lahan terbakar, pelaku tidak ditemukan, warga batuk berjamaah. Siklus tahunan.',
      'Selesai diumumkan. Jangan beli tanah di sana dulu, Warga. Tunggu hujan, atau tunggu keajaiban.',
      'Warga, kabut asap akan hilang sendiri. Penyebabnya mungkin tidak.',
      'Asapnya kiriman, Warga. Pengirimnya tidak pernah mencantumkan alamat.',
    ],
  },
  {
    id: 'n-mudik', tone: 'mixed',
    title: 'Mudik Lebaran: Macet 30 Jam, Tetap Bahagia',
    lore: 'Pantat pegal, bensin habis, tetap tersenyum. Kampung halaman memang tidak ada gantinya.',
    effect: 'Semua pemain mundur 2 petak, tapi terima Rp 500 rb "THR" dari bank.',
    announce: c => [
      `Berita terkini: arus mudik padat, macet tiga puluh jam! Semua mundur dua petak, tapi dapat THR ${rp(c.amt)}.`,
      `${c.n} membuka berita mudik. Macetnya parah, Warga, tapi THR-nya cair. Bahagia dengan syarat.`,
      'Breaking news: rest area penuh, toilet antre, tapi semua tetap tersenyum. Itulah mudik, Warga.',
      'Warga, mudik lebaran! Mundur dua petak karena macet, maju dua langkah dalam kebahagiaan.',
      'Kabar hangat: one way berubah jadi no way. Untung ada THR untuk mengobati pegal.',
    ],
    recap: c => [
      `Semua sudah mudik dan dapat THR. ${c.viralWin ? 'Ada yang dapat THR dobel, keponakannya pasti senang.' : 'Keponakan di kampung sudah antre salam tempel.'}`,
      'Rekap mudik: macet, pegal, bahagia. Urutan yang sama setiap tahun.',
      `${c.viralFail ? 'Ada yang viralkan macetnya dan THR-nya hangus dipakai bayar klarifikasi.' : 'THR cair semua. Hati-hati, Warga, separuhnya untuk salam tempel.'}`,
      'Selesai. Arus balik minggu depan, macetnya edisi kedua.',
      'Warga, pulang kampung itu mahal, tapi rindu lebih mahal.',
    ],
  },
  {
    id: 'n-loker-wa', tone: 'bad',
    title: 'Jutaan Lowongan Diumumkan, Mayoritas di Grup WhatsApp Penipuan',
    lore: 'Gaji dua digit, kerja dari rumah, cukup like video. Syarat: transfer biaya pendaftaran.',
    effect: 'Semua pemain bayar Rp 100 rb "biaya administrasi" (ke bank).',
    announce: c => [
      `Berita terkini: jutaan lowongan diumumkan! Sayangnya, kebanyakan di grup WA penipu. Semua bayar ${rp(c.amt)} biaya administrasi.`,
      'Breaking news: lowongan "kerja santai gaji besar" beredar. Syaratnya cuma transfer dulu. Klasik, Warga.',
      `${c.n} membuka berita lowongan kerja. Hati-hati, Warga, yang minta transfer duluan itu bukan HRD.`,
      'Kabar terkini: pengangguran berkurang di atas kertas, korban penipuan bertambah di kenyataan.',
      'Warga, lowongan kerja memang banyak. Di grup yang adminnya ganti nama tiap minggu.',
    ],
    recap: c => [
      `Semua sudah "mendaftar". Admin grupnya sudah keluar grup. ${c.bribers ? 'Yang bayar pelicin ternyata kenal admin aslinya.' : ''}`,
      'Rekap: biaya administrasi lunas, lowongannya fiktif. Pelajaran mahal, untungnya cuma seratus ribu.',
      'Selesai. Laporkan ke polisi? Bisa, Warga. Uangnya kembali? Belum pernah terdengar.',
      `${c.viralFail ? 'Ada yang memviralkan penipuannya dan malah dilaporkan balik. Hati-hati.' : 'Lain kali, Warga, cek dulu sebelum transfer.'}`,
      'Warga, kerja dari rumah gaji dua digit itu ada. Dua digitnya di depan koma.',
    ],
  },
  {
    id: 'n-s1-admin', tone: 'good',
    title: 'Lulusan S1 Diterima Kerja, Posisi Admin Merangkap Desain Merangkap Ngepel',
    lore: 'Kualifikasi: S1 semua jurusan, menguasai semua aplikasi, siap lembur, gaji UMR.',
    effect: 'Semua pemain terima Rp 1 jt gaji, lalu bayar Rp 900 rb untuk "healing" (biaya stres).',
    announce: c => [
      'Berita gembira, Warga! Semua diterima kerja! Posisinya admin, desainer, dan tukang pel sekaligus.',
      `${c.n} membuka berita lowongan multitalenta. Gaji sejuta, biaya healing sembilan ratus ribu. Untung tipis.`,
      'Breaking news: lapangan kerja terbuka! Satu orang mengerjakan tiga pekerjaan, gajinya untuk satu.',
      'Kabar terkini: fresh graduate diterima kerja. Job description-nya sepanjang skripsi.',
      'Warga, kerja keras pasti dihargai. Dihargai UMR, tepatnya.',
    ],
    recap: c => [
      `Semua dapat gaji, semua butuh healing. ${c.viralWin ? 'Ada yang viralkan beban kerjanya dan dapat kenaikan gaji. Langka!' : 'Sisa seratus ribu, cukup buat beli kopi.'}`,
      'Rekap: gaji masuk, healing keluar. Neraca hidup yang sangat seimbang.',
      `${c.viralFail ? 'Ada yang curhat soal kantor di media sosial, langsung batal diterima.' : 'Selamat bekerja, Warga. Jangan lupa izin kalau mau sakit.'}`,
      'Selesai. Karier dimulai dari bawah. Bawahnya dalam sekali.',
      'Warga, multitalenta itu kata halus dari "kerja sendirian".',
    ],
  },
  {
    id: 'n-kabur', tone: 'mixed',
    title: '#KaburAjaDulu Trending, Kursus Bahasa Jepang dan Jerman Mendadak Penuh',
    lore: 'Gaji kecil, harga tanah besar, jalan keluarnya ternyata bandara.',
    effect: 'Semua pemain bayar Rp 100 rb kursus, lalu "merantau": masuk Jalur Tikus, giliran berikutnya muncul di petak mana saja. Pemain di Hotel Prodeo tidak ikut.',
    announce: c => [
      'Berita terkini: tagar kabur aja dulu trending! Semua ikut kursus bahasa, lalu merantau lewat jalur khusus.',
      `${c.n} membuka berita merantau. Bayar kursus seratus ribu, giliran berikutnya bebas muncul di mana saja.`,
      'Breaking news: antrean kursus bahasa Jepang lebih panjang dari antrean gas melon. Ayo merantau, Warga!',
      'Kabar hangat: anak muda ramai-ramai mau ke luar negeri. Di game ini, cukup ke petak mana saja.',
      'Warga, kalau di sini susah, merantau dulu. Pulangnya kalau sudah sukses, atau kalau visa habis.',
    ],
    recap: c => [
      `Semua siap merantau. ${c.viralFail ? 'Ada yang visanya ditolak karena terlalu sering curhat di media sosial.' : 'Giliran berikutnya, pilih tempat baru, Warga.'}`,
      'Rekap: kursus terbayar, koper siap, tujuan bebas. Sayonara, auf Wiedersehen, sampai jumpa di petak lain.',
      'Selesai. Merantau itu berani, Warga. Pulang membawa cerita, kadang juga utang.',
      `${c.viralWin ? 'Ada yang dapat beasiswa kursus gratis karena viral. Selamat!' : 'Jangan lupa kabari keluarga, Warga. Mereka akan tanya kapan pulang.'}`,
      'Warga, kabur dulu boleh. Rindunya jangan dikabur-kaburkan.',
    ],
  },
  {
    id: 'n-reshuffle', tone: 'bad',
    title: 'Reshuffle Kabinet',
    lore: 'Kursi berpindah, wajah berganti, masalah tetap duduk di tempat yang sama.',
    effect: 'Semua pemilik properti menyerahkan SELURUH propertinya (beserta bangunan) ke pemain berikutnya dalam urutan giliran. Kartu paling kacau di dek.',
    announce: c => [
      'BREAKING NEWS! Reshuffle kabinet! Semua properti berpindah ke pemain di sebelah. Kartu paling kacau, Warga!',
      `${c.n} membuka berita reshuffle. Kursi diputar, aset diputar, persahabatan mungkin juga ikut diputar.`,
      'Berita terkini: semua jabatan dirombak. Yang tadinya juragan, sekarang penonton. Pegang erat sertifikatnya, kalau bisa.',
      'Warga, ini bukan latihan! Seluruh properti pindah tangan. Yang mau lobi, sekarang saatnya.',
      'Kabar besar: reshuffle! Yang punya banyak tanah, silakan berdoa. Atau bayar pelicin.',
    ],
    recap: c => [
      `Reshuffle selesai! ${c.best ? `${c.best} paling diuntungkan,` : ''} ${c.worst ? `${c.worst} paling dirugikan.` : ''} Wajah baru, masalah lama.`,
      `Rekap: ${c.bribers ? `${c.bribers} warga berhasil melobi dan mempertahankan asetnya. Lobi memang ampuh.` : 'semua aset berpindah tanpa kecuali. Adil, kacau, dan sangat politis.'}`,
      'Selesai. Kursi sudah diisi orang baru, rapat pertama dimulai dengan foto bersama.',
      `${c.viralWin ? 'Ada yang memviralkan dan asetnya selamat. Netizen memang punya kuasa.' : 'Semua menerima keputusan. Prerogatif, katanya.'}`,
      'Warga, reshuffle mengubah segalanya. Kecuali harga cabai.',
    ],
  },
  {
    id: 'n-gusur-psn', tone: 'bad',
    title: 'Penggusuran demi Proyek Strategis Nasional',
    lore: 'Patok datang tanpa permisi. Ganti rugi datang tanpa nilai.',
    effect: 'Properti termahal milik setiap pemain diambil bank. Ganti rugi hanya 25% harga tanah; bangunan hangus.',
    announce: c => [
      'Berita terkini: proyek strategis nasional datang! Properti termahal setiap warga digusur, ganti rugi seperempat harga.',
      `${c.n} membuka berita penggusuran. Patok merah sudah dipasang di tanah terbaik kalian, Warga.`,
      'Breaking news: alat berat bergerak! Tanah terbaik diambil demi kepentingan umum. Umum yang mana, belum jelas.',
      'Warga, ganti rugi atau ganti untung? Kali ini ganti rugi, dan ruginya banyak.',
      'Kabar terkini: proyek nasional butuh lahan. Lahan kalian, tepatnya. Mau pasrah, viralkan, atau lobi?',
    ],
    recap: c => [
      `Penggusuran selesai. ${c.worst ? `${c.worst} kehilangan paling banyak.` : ''} Proyeknya? Masih di tahap baliho.`,
      `Rekap: ${c.bribers ? `${c.bribers} warga berhasil "berkoordinasi" dan tanahnya tidak jadi digusur.` : 'tanah terbaik berpindah ke negara, ganti ruginya cukup buat beli kontrakan.'}`,
      'Selesai. Demi kepentingan umum, Warga. Umumnya kadang cuma segelintir.',
      `${c.viralWin ? 'Ada yang memviralkan penggusurannya dan proyek mundur. Kekuatan rakyat!' : 'Warga menerima dengan lapang dada. Lapang karena tanahnya sudah diambil.'}`,
      'Warga, pembangunan itu penting. Sayangnya, yang dibangun bukan untuk yang digusur.',
    ],
  },
  {
    id: 'n-kasus-lama', tone: 'bad',
    title: 'Kasus Lama Dibuka Kembali',
    lore: 'Berkas berdebu ditemukan di lemari. Kebetulan, menjelang tahun politik.',
    effect: 'Pemain yang pernah keluar dari Hotel Prodeo (dan sedang tidak ditahan) masuk lagi.',
    announce: c => [
      `Berita terkini: kasus lama dibuka kembali! Yang pernah menginap di Hotel Prodeo, siap-siap kembali. ${c.other ? `${c.other}, kamu salah satunya.` : ''}`,
      `${c.n} membuka berita kasus lama. Berkasnya ditemukan, entah kenapa, tepat sekarang.`,
      'Breaking news: penyidik menemukan bukti baru di kasus lama. Waktunya sangat kebetulan, Warga.',
      'Warga, masa lalu itu tidak pernah benar-benar pergi. Apalagi kalau ada berkasnya.',
      'Kabar hangat: kasus yang sudah ditutup dibuka lagi. Yang pernah masuk Hotel Prodeo, jangan kemana-mana.',
    ],
    recap: c => [
      `${c.worst ? `${c.worst} kembali ke Hotel Prodeo.` : 'Tidak ada yang tertangkap kali ini.'} Kasus lama memang tidak pernah benar-benar selesai.`,
      `Rekap: ${c.bribers ? 'ada yang berkasnya hilang lagi setelah pelicin. Lemari arsip kita memang ajaib.' : 'berkas dibuka, tersangka dijemput, kamera menyala.'}`,
      'Selesai. Pelajaran hari ini: bersihkan berkas lama sebelum tahun politik.',
      `${c.viralWin ? 'Ada yang memviralkan kasusnya dan lolos dengan status saksi.' : 'Hotel Prodeo kedatangan tamu lama. Kamarnya masih ingat.'}`,
      'Warga, kalau belum pernah masuk Hotel Prodeo, hari ini kalian aman. Syukuri.',
    ],
  },
  {
    id: 'n-krismon', tone: 'mixed',
    title: 'Krisis Moneter Jilid Dua',
    lore: 'Semua orang panik, uang dikumpulkan, lalu dibagi rata. Yang kaya mendadak sosialis.',
    effect: 'Uang tunai semua pemain dikumpulkan bank lalu dibagi rata (dibulatkan ke Rp 50 rb). Yang uangnya di atas rata-rata rugi, yang di bawah untung.',
    announce: c => [
      'BREAKING NEWS: krisis moneter jilid dua! Semua uang tunai dikumpulkan lalu dibagi rata. Yang kaya pasti kesal!',
      `${c.n} membuka berita krismon. Rupiah anjlok, panik massal, dan uang semua warga dipukul rata.`,
      'Berita terkini: bank kumpulkan semua uang tunai, lalu bagi sama rata. Sosialisme dadakan, Warga.',
      'Warga, yang kaya boleh parkir dana di luar negeri. Yang miskin, ini saatnya tersenyum.',
      `Kabar besar: krisis! ${c.other ? `${c.other} paling ketar-ketir,` : 'Yang kaya ketar-ketir,'} yang miskin mendadak optimis.`,
    ],
    recap: c => [
      `Uang sudah dibagi rata. ${c.best ? `${c.best} paling diuntungkan,` : ''} ${c.worst ? `${c.worst} paling buntung.` : ''} Krisis memang tidak adil, kadang terbalik.`,
      `Rekap: ${c.bribers ? `${c.bribers} warga sempat memarkir dananya di luar negeri. Krisis untuk rakyat, bukan untuk semua.` : 'semua uang dipukul rata. Untuk sementara, semua warga setara.'}`,
      'Selesai. Kesetaraan ekonomi tercapai dalam satu kartu. Pemerintah mana pun belum bisa secepat ini.',
      `${c.viralFail ? 'Ada yang panik memviralkan krisis dan kena pasal penyebaran berita bohong.' : 'Warga, simpan baik-baik uang yang tersisa.'}`,
      'Warga, setelah krisis, biasanya yang kaya kembali kaya duluan. Kita lihat saja.',
    ],
  },
  {
    id: 'n-bbm', tone: 'bad',
    title: 'Krisis BBM, Antre Bensin Sampai Subuh',
    lore: 'SPBU kosong, pengecer berjaya. Harga bensin eceran setara parfum.',
    effect: 'Uang tunai semua pemain dipotong setengah untuk beli bensin (ke bank). Properti tidak terpengaruh.',
    announce: c => [
      'Berita terkini: krisis BBM! Semua uang tunai dipotong setengah buat beli bensin. Yang simpan uang di properti, aman.',
      `${c.n} membuka berita BBM langka. Antre sampai subuh, Warga, dan dompet tinggal setengah.`,
      'Breaking news: SPBU kosong, pengecer pasang harga sesuka hati. Uang tunai kalian tinggal separuh.',
      'Warga, ini saatnya menyesal menyimpan uang tunai. Bensin mahal, harga diri lebih mahal.',
      'Kabar terkini: antrean bensin mengular. Yang punya kenalan di SPBU, silakan "koordinasi".',
    ],
    recap: c => [
      `Uang tunai semua warga terpangkas. ${c.worst ? `${c.worst} paling banyak kehilangan.` : ''} Pengecer bensin panen raya.`,
      `Rekap: ${c.bribers ? `${c.bribers} warga punya kenalan di SPBU. Krisis memang ramah untuk yang punya koneksi.` : 'semua antre, semua bayar mahal. Krisis yang sangat demokratis.'}`,
      'Selesai. Pelajarannya: simpan kekayaan di tanah, jangan di dompet.',
      `${c.viralWin ? 'Ada yang memviralkan antrean dan dapat bensin gratis dari sponsor.' : 'Warga, kendaraan sudah terisi. Dompet kosong, tangki penuh.'}`,
      'Warga, BBM langka itu musiman. Musimnya sering sekali.',
    ],
  },
  {
    id: 'n-rupiah', tone: 'mixed',
    title: 'Rupiah Melemah, Harga Gorengan Ikut Naik',
    lore: 'Dolar naik, gorengan mengecil. Hanya turis asing yang tersenyum.',
    effect: 'Semua pemain bayar 5% uang tunai (minimal Rp 100 rb) ke bank. Pemilik properti di Bali & Nusa Tenggara atau Maluku & Papua malah terima Rp 300 rb per properti di sana (turis asing makin banyak).',
    announce: c => [
      'Berita ekonomi: rupiah melemah! Semua bayar lima persen uang tunai. Pemilik properti wisata justru untung.',
      `${c.n} membuka berita rupiah. Gorengan makin kecil, harga makin besar, Warga.`,
      'Breaking news: dolar menguat, impor mahal, tapi turis asing berdatangan. Ada yang rugi, ada yang tertawa.',
      'Warga, kalau tanahmu di Bali atau Papua, hari ini hari baikmu. Yang lain, kencangkan ikat pinggang.',
      'Kabar terkini: rupiah lemah lagi. Kata pejabat, "fundamental kita kuat". Gorengan kita yang lemah.',
    ],
    recap: c => [
      `Rupiah melemah, warga membayar. ${c.best ? `${c.best} untung dari turis asing.` : ''} Ekonomi memang soal posisi.`,
      'Rekap: dompet menipis, pemilik properti wisata menebal. Begitulah nilai tukar bekerja.',
      `${c.bribers ? 'Ada yang lindung nilai pakai pelicin. Sangat profesional.' : 'Semua menanggung pelemahan dengan sabar.'}`,
      'Selesai. Kata pengamat, "jangan panik". Kata gorengan, "aku makin kecil".',
      'Warga, rupiah naik-turun itu biasa. Yang tidak biasa, harga yang tidak pernah turun lagi.',
    ],
  },
  {
    id: 'n-bansos-pemilu', tone: 'good',
    title: 'Bansos Cair Menjelang Pemilu',
    lore: 'Kebetulan sekali waktunya pas. Sangat kebetulan.',
    effect: 'Semua pemain terima Rp 500 rb dari Kas Negara (kalau Kas kurang, sisanya ditalangi bank).',
    announce: c => [
      `Berita gembira: bansos cair! Semua warga dapat ${rp(c.amt)}. Waktunya kebetulan menjelang pemilu.`,
      `${c.n} membuka berita bansos. Ambil, Warga. Kas Negara sedang dermawan, entah kenapa.`,
      'Breaking news: bantuan sosial dibagikan serentak. Ada stikernya, ada fotonya, ada baliho di sebelahnya.',
      'Warga, bansos cair tepat waktu! Tepat waktu menjelang pemilihan, maksudnya.',
      'Kabar hangat: semua warga kebagian bansos. Kali ini tidak salah sasaran, karena sasarannya semua orang.',
    ],
    recap: c => [
      `Bansos sudah cair untuk semua. ${c.viralWin ? 'Ada yang memviralkan dan dapat dobel. Panitianya panik.' : 'Kas Negara menipis, senyum warga menebal.'}`,
      'Rekap: bansos dibagikan, foto dicetak, baliho dipasang. Semua pihak puas.',
      `${c.viralFail ? 'Ada yang viralkan bansosnya, ternyata dicoret dari daftar penerima.' : 'Terima kasih kepada Kas Negara, yang isinya dari kalian juga.'}`,
      'Selesai. Bansos berikutnya kemungkinan lima tahun lagi. Atau menjelang pemilu berikutnya.',
      'Warga, bansos itu bantuan. Jangan dianggap janji, apalagi pilihan.',
    ],
  },
  {
    id: 'n-ump', tone: 'bad',
    title: 'UMP Naik 6%, Harga Kebutuhan Naik 12%',
    lore: 'Gaji naik pakai tangga, harga naik pakai lift. Kali ini liftnya ekspres.',
    effect: 'Semua pemain terima Rp 300 rb kenaikan gaji, lalu bayar Rp 600 rb kenaikan harga (ke bank).',
    announce: c => [
      'Berita ekonomi: UMP naik enam persen! Harga kebutuhan naik dua belas persen. Selamat, Warga, tekor tetap.',
      `${c.n} membuka berita UMP. Gaji naik tiga ratus ribu, belanja naik enam ratus ribu. Matematika rakyat.`,
      'Breaking news: kenaikan gaji diumumkan dengan bangga. Kenaikan harga diumumkan diam-diam.',
      'Warga, gaji naik, tapi beras, minyak, dan cabai sudah lari duluan.',
      'Kabar terkini: buruh senang sebentar, pedagang menyesuaikan harga lebih cepat.',
    ],
    recap: c => [
      `Gaji naik, harga lebih naik. ${c.worst ? `${c.worst} paling terasa.` : ''} Inflasi memang selalu menang.`,
      'Rekap: kenaikan gaji habis sebelum gajian berikutnya. Seperti biasa.',
      `${c.bribers ? 'Ada yang pakai pelicin supaya harga di warungnya tidak naik. Warungnya punya ordal.' : 'Semua warga menyesuaikan diri. Makan tahu lebih sering.'}`,
      'Selesai. Tahun depan UMP naik lagi, harga sudah siap-siap naik lebih tinggi.',
      'Warga, kenaikan gaji itu nyata. Sama nyatanya dengan kenaikan harga.',
    ],
  },
  {
    id: 'n-ppn', tone: 'bad',
    title: 'PPN Naik, Katanya Cuma untuk Barang Mewah',
    lore: 'Ternyata semua barang mewah: sabun, pulsa, dan nasi bungkus.',
    effect: 'Semua pemain bayar Rp 100 rb, ditambah Rp 200 rb per bangunan yang dimiliki (ke Kas Negara).',
    announce: c => [
      'Berita pajak: PPN naik, katanya cuma untuk barang mewah. Ternyata semua barang tergolong mewah, Warga.',
      `${c.n} membuka berita PPN. Bayar seratus ribu, plus dua ratus ribu per bangunan. Bangunan memang barang mewah.`,
      'Breaking news: pajak naik! Pemerintah bilang rakyat kecil tidak terdampak. Rakyat kecil bingung kenapa struknya naik.',
      'Warga, yang punya banyak bangunan, siapkan dompet. Yang tidak punya, tetap bayar sedikit.',
      'Kabar terkini: definisi "barang mewah" diperluas sampai ke kebutuhan sehari-hari.',
    ],
    recap: c => [
      `Pajak terkumpul. ${c.worst ? `${c.worst} paling banyak menyumbang negara.` : ''} Kas Negara gemuk lagi.`,
      'Rekap: barang mewah ternyata ada di setiap rumah. Pajaknya juga.',
      `${c.bribers ? `${c.bribers} warga lolos lewat "konsultan pajak". Konsultannya berseragam.` : 'Semua warga taat pajak. Teladan, walau berat.'}`,
      'Selesai. Uangnya untuk pembangunan, Warga. Pembangunan apa, nanti diumumkan.',
      'Warga, PPN naik sedikit-sedikit. Lama-lama, dompet yang mewah.',
    ],
  },
  {
    id: 'n-harga-tanah', tone: 'mixed',
    title: 'Harga Tanah Naik Gara-gara Isu Ibu Kota Baru',
    lore: 'Belum ada gedung, belum ada jalan, tapi makelar sudah datang duluan.',
    effect: 'Pemilik properti terima Rp 200 rb per properti dari bank. Pemain tanpa properti bayar Rp 200 rb (sewa kontrakan naik).',
    announce: c => [
      'Berita properti: isu ibu kota baru bikin harga tanah naik! Pemilik tanah untung, penyewa buntung.',
      `${c.n} membuka berita harga tanah. Yang punya properti tersenyum, yang ngontrak menghela napas.`,
      'Breaking news: makelar tanah bergerak cepat. Harga naik sebelum proyeknya mulai, Warga.',
      'Warga, ini hari baik untuk tuan tanah. Untuk kaum kontrak, seperti biasa, hari tagihan.',
      'Kabar terkini: semua tanah mendadak "strategis". Kontrakan juga mendadak lebih mahal.',
    ],
    recap: c => [
      `Harga tanah naik. ${c.best ? `${c.best} paling diuntungkan.` : ''} Yang belum punya tanah, makin jauh mimpinya.`,
      'Rekap: tuan tanah makin kaya, penyewa makin sabar. Kesenjangan bekerja dengan baik.',
      `${c.viralWin ? 'Ada yang memviralkan tanahnya dan harganya dobel. Spekulan sejati.' : 'Isu ibu kota memang ampuh, bahkan sebelum ibu kotanya jadi.'}`,
      'Selesai. Kalau belum punya tanah, Warga, sekarang makin mahal. Selamat.',
      'Warga, harga tanah tidak pernah turun. Itu satu-satunya janji yang selalu ditepati.',
    ],
  },
  {
    id: 'n-subsidi', tone: 'good',
    title: 'Subsidi Tepat Sasaran: Yang Kaya Ikut Antre',
    lore: 'Kartunya untuk yang membutuhkan. Mobil yang parkir di depan posko tidak dihitung.',
    effect: 'Pemain termiskin dan pemain terkaya masing-masing terima Rp 1 jt subsidi dari bank. Pemain lain tidak dapat apa-apa.',
    announce: c => [
      `Berita terkini: subsidi tepat sasaran! Yang paling miskin dapat, yang paling kaya juga dapat. ${c.other ? `Termasuk ${c.other}.` : ''}`,
      `${c.n} membuka berita subsidi. Sasarannya tepat, Warga, tepat di kedua ujung klasemen.`,
      'Breaking news: penerima subsidi diumumkan. Ada nama yang paling butuh, ada nama yang paling tidak butuh.',
      'Warga, subsidi cair! Kalau kamu di tengah-tengah klasemen, maaf, datamu tidak terbaca.',
      'Kabar hangat: data penerima subsidi akurat sekali, dengan cara yang ajaib.',
    ],
    recap: c => [
      `Subsidi sudah cair. ${c.best ? `${c.best} ikut kebagian, walau sudah kaya.` : ''} Tepat sasaran, versi kita.`,
      'Rekap: yang miskin dapat, yang kaya dapat, yang tengah-tengah gigit jari. Kelas menengah memang selalu terlupa.',
      `${c.viralFail ? 'Ada yang viralkan subsidinya dan langsung dicoret dari daftar.' : 'Datanya akan diperbarui. Katanya sejak lima tahun lalu.'}`,
      'Selesai. Subsidi itu baik, Warga. Apalagi kalau sampai ke yang tepat.',
      'Warga, kalau tidak dapat subsidi, berarti kamu dianggap mampu. Selamat atas statusnya.',
    ],
  },
];

export const NEWS_BY_ID = new Map(NEWS_CARDS.map(n => [n.id, n]));
