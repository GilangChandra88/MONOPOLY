// ─── Varian tambahan dialog Pak Bowo & Mbak Sari (umum) ───────────────────────
// Digabung ke LINES di lines.ts. Setiap kejadian mendapat varian baru sebanyak
// (atau lebih dari) varian awalnya, supaya dialog makin dinamis.
// Satire menyasar sistem & fenomena sehari-hari WNI, bukan orang/suku/daerah.

import type { Speaker } from '../core/types';
import type { LineCtx, LineOpt } from './lines';
import { formatRupiah } from './gameContent';

const rp = (n?: number) => formatRupiah(n ?? 0);
const by = (who: Speaker, ...texts: string[]): LineOpt[] => texts.map(t => ({ t, who }));

export const EXTRA: Record<string, (c: LineCtx) => LineOpt[]> = {
  // ── Pembukaan & penutupan ──
  start: c => [
    `Rapat warga dimulai tanpa snack, mohon maklum, anggarannya kena efisiensi. ${c.n} jalan duluan.`,
    `Semua warga mulai dari Rp 10 jt. Nikmati momen ini, jarang-jarang negara adil ke semua orang. ${c.n}, silakan.`,
    `Dadu sudah dikocok, nasib sudah ditulis, pajak sudah menunggu. ${c.n} duluan, Warga.`,
    `Selamat datang di negeri tanah mahal dan nasib murah. ${c.n}, buka permainan!`,
  ],
  'win.last': c => [
    `${c.n} menang! Semua lawan bangkrut. Kalau ini dunia nyata, ${c.n} sudah dapat undangan jadi pembicara seminar.`,
    `Tinggal ${c.n} yang berdiri. Sisanya sudah pindah ke grup WA "Alumni Bangkrut".`,
    `Juara bertahan: ${c.n}. Bukan karena paling jujur, tapi paling tahan banting. Seperti harga cabai.`,
  ],
  'win.rounds': c => [
    `Ronde habis! ${c.n} paling kaya. Yang lain silakan bikin thread "Pelajaran Hidup dari Kekalahan".`,
    `${c.n} jadi warga terkaya. Hadiahnya: dicurigai semua tetangga. Selamat!`,
    `Hitungan akhir: ${c.n} di puncak. Warga lain silakan pulang dan bilang "yang penting pengalaman".`,
  ],
  resign: c => [
    `${c.n} menyerah. Kata HRD, ini namanya "resign baik-baik". Pesangon? Tidak ada.`,
    `${c.n} mundur dari permainan. Langkah yang jarang dilakukan pejabat, jadi kami beri tepuk tangan.`,
    `${c.n} lempar handuk. Hidup ini keras, Warga. Tanah Air Mata lebih keras lagi.`,
  ],
  bankrupt: c => [
    `Mohon maaf, Kak ${c.n}. Status rekening: tutup. Status hati: semoga tetap terbuka.`,
    `${c.n} bangkrut. Debt collector kami mengucapkan terima kasih atas kerja samanya.`,
    `Aset ${c.n} sudah dilikuidasi semua, Kak. Tinggal kenangan dan beberapa notifikasi paylater.`,
  ],
  timeout: c => [
    `${c.n} kelamaan, sistem ambil alih. Mirip rapat yang keputusannya sudah diambil sebelum rapat dimulai.`,
    `Waktu habis, ${c.n}. Kami jalankan otomatis, seperti potongan iuran: tanpa tanya, tanpa permisi.`,
    `${c.n} diam terlalu lama. Kata aturan, diam itu emas. Kata sistem, diam itu otomatis.`,
  ],

  // ── Giliran ──
  'turn.lastRound': () => [
    'Ronde terakhir, Warga! Mirip akhir tahun anggaran: semua mendadak ngebut menghabiskan dana.',
    'Ini ronde pamungkas. Yang kaya tolong jangan pamer, yang miskin tolong jangan menyerah dulu.',
    'Ronde terakhir! Saatnya warga mengeluarkan jurus pamungkas: doa ibu dan sisa saldo.',
  ],
  'turn.leader': c => [
    `Giliran ${c.n}, si paling kaya. Kalau ini dunia nyata, sudah ditawari jadi komisaris.`,
    `${c.n} sedang di atas angin. Hati-hati, Warga, angin di atas biasanya disertai pemeriksaan.`,
    `Giliran crazy rich kita, ${c.n}. Kekayaannya ${rp(c.amt)}. Konten "a day in my life" segera tayang.`,
    `${c.n} memimpin. Warga lain mulai sok akrab, siapa tahu kecipratan.`,
  ],
  'turn.poorest': c => [
    `Giliran ${c.n}. Tenang, kata motivator, setiap orang sukses pernah miskin. Banyak juga yang tetap miskin.`,
    `${c.n} paling bawah klasemen. Jangan sedih, di negeri ini yang di bawah justru paling banyak temannya.`,
    `Giliran ${c.n}. Kalau ada program bansos, harusnya nama ${c.n} sudah masuk daftar. Harusnya.`,
    `${c.n}, semangat. Roda berputar, walau kadang rodanya kempes dan bengkelnya tutup.`,
  ],
  'turn.start': c => [
    `Giliran ${c.n}. Kocok dadunya, jangan cuma dikocok hatinya.`,
    `${c.n}, silakan maju. Ingat, langkah kecil hari ini, tagihan besar besok.`,
    `Giliran ${c.n}. Warga lain sudah siap-siap menagih sewa.`,
    `Ayo, ${c.n}. Waktu adalah uang, dan uangmu tidak banyak.`,
    `${c.n}, giliranmu. Semoga dadunya lebih berpihak dari kebijakan.`,
    `Silakan, ${c.n}. Kalau ragu, kocok saja. Hidup memang lebih banyak ditentukan dadu daripada rencana.`,
    `Giliran ${c.n}. Lempar dadunya, jangan lempar tanggung jawab.`,
    `${c.n}, maju. Tanah orang menunggu, Kas Negara juga.`,
    `Giliran ${c.n}. Jangan lupa doa, karena asuransi di sini tidak ada.`,
    `${c.n}, silakan kocok. Kalau dapat enam, jangan sombong. Kalau dapat dua, jangan nyalahin pemerintah dulu.`,
    `Giliran ${c.n}. Sudah siap? Kalau belum, ya tetap harus siap. Begitulah hidup di sini.`,
    `${c.n}, ayo. Satu lemparan bisa mengubah nasib, atau minimal mengubah saldo.`,
    ...by('bank', `Giliran Kak ${c.n}. Kami di loket sudah siap. Siap menerima pembayaran, maksudnya.`),
  ],
  'turn.skip': c => [
    `${c.n} absen. Alasannya sakit, padahal fotonya ada di story lagi liburan.`,
    `Giliran ${c.n} kosong. Sedang sibuk urusan yang tidak bisa diceritakan.`,
    `${c.n} izin dulu. Suratnya ditandatangani sendiri, stempelnya pinjam tetangga.`,
  ],
  'turn.extra': c => [
    `Kembar! ${c.n} jalan lagi. Kalau di jalan raya, ini namanya nyalip dari kiri.`,
    `${c.n} dapat bonus giliran. Jarang-jarang bonus datang tanpa dipotong pajak.`,
    `Dadu kembar untuk ${c.n}! Warga lain silakan menunggu, seperti antre di kantor pelayanan.`,
    `${c.n} main lagi. Kembar memang berkah, kecuali kalau tiga kali.`,
    `Giliran tambahan, ${c.n}. Manfaatkan, sebelum aturannya diubah tengah malam.`,
  ],
  'turn.jailed': c => [
    `${c.n} masih di Hotel Prodeo. Kalau bosan, bisa ikut pelatihan menjahit dari lapas.`,
    `Selamat pagi, ${c.n}. Hari ini kamar masih sama, menu masih sama, harapan masih ada.`,
    `${c.n} masih ditahan. Pengacaranya bilang "sedang diupayakan". Sudah tiga hari bilang begitu.`,
    `${c.n}, mau keluar? Bisa dadu kembar, bisa bayar. Yang kedua biasanya lebih manjur.`,
  ],
  'turn.tikus': c => [
    `${c.n} keluar dari Jalur Tikus. Pilih petak, Warga. Pintu belakang selalu terbuka untuk yang kenal.`,
    `Ssst, ${c.n} sudah di ujung jalur. Mau muncul di mana? Tidak ada yang akan bertanya.`,
    `${c.n} siap muncul. Jalur resmi antre, jalur tikus langsung sampai. Selamat datang di realita.`,
  ],

  // ── Hotel Prodeo ──
  'jail.enter': c => [
    `${c.n} masuk Hotel Prodeo. Jangan khawatir, makan tiga kali sehari. Lebih teratur dari di luar.`,
    `${c.n} resmi ditahan. Netizen sudah siapkan thread kronologinya.`,
    `Hotel Prodeo kedatangan ${c.n}. Kamar standar, kecuali sanggup bayar Sel Mewah.`,
  ],
  'dice.triple': c => [
    `Kembar tiga kali, ${c.n}! Hoki berlebihan juga bisa jadi barang bukti. Ke Hotel Prodeo!`,
    `${c.n} kembar tiga kali berturut-turut. Statistik bilang mustahil, petugas bilang mencurigakan.`,
    `Tiga kali kembar? ${c.n} terlalu beruntung untuk ukuran warga biasa. Diamankan dulu ke Hotel Prodeo.`,
  ],
  'jail.visit': c => [
    `${c.n} lewat depan Hotel Prodeo. Lambaikan tangan, siapa tahu ada kenalan lama.`,
    `Cuma mampir, ${c.n}. Jangan foto-foto, nanti dikira kunjungan kerja.`,
    `${c.n} survei Hotel Prodeo. Fasilitasnya lumayan, apalagi yang kamar mewah.`,
  ],
  'jail.free': c => [
    `Kembar! ${c.n} bebas. Sujud syukur boleh, konferensi pers jangan dulu.`,
    `${c.n} keluar dari Hotel Prodeo! Langsung ganti foto profil dengan kutipan bijak.`,
    `Bebas, ${c.n}! Hukum memang buta, kadang dadunya yang melihat.`,
  ],
  'jail.fail': c => [
    `Belum kembar, ${c.n}. Percobaan ${c.amt} dari 3. Sabar, sipirnya juga belum gajian.`,
    `Gagal, ${c.n}. Percobaan ${c.amt}/3. Banding ditolak oleh dadu.`,
    `${c.n} belum beruntung. Percobaan ${c.amt} dari 3. Di luar, hidup jalan terus tanpamu.`,
    `Dadu tidak kembar. Percobaan ${c.amt}/3, ${c.n}. Kata orang, kesabaran berbuah manis. Di sini berbuah denda.`,
  ],
  'jail.forced': c => [
    `Tiga kali gagal, ${c.n}. Bayar ${rp(c.amt)} lalu pulang. Kebebasan ada harganya, dan harganya pas segini.`,
    `Habis kesempatan, ${c.n}. Denda ${rp(c.amt)}, kunci dibuka. Tidak perlu terima kasih.`,
    `${c.n} wajib tebus ${rp(c.amt)}. Setelah itu bebas, minimal sampai kesialan berikutnya.`,
  ],
  'jail.pay': c => [
    `${c.n} bayar ${rp(c.amt)}, pintu langsung terbuka. Keadilan versi kasir.`,
    `Lunas ${rp(c.amt)}, ${c.n} bebas. Yang tidak punya uang? Silakan berdoa minta kembar.`,
    `${c.n} keluar setelah bayar. Tidak ada antre, tidak ada sidang. Uang memang bahasa universal.`,
  ],
  'jail.card': c => [
    `${c.n} keluar lewat Orang Dalam. Tidak ada aturan yang dilanggar, cuma dibengkokkan sedikit.`,
    `Satu telepon dari ordal, ${c.n} langsung bebas. Warga biasa silakan coba dadu.`,
    `Kartu Orang Dalam dipakai, ${c.n} pulang. Sistem kita memang ramah pada yang punya kenalan.`,
  ],
  'jail.selMewah': c => [
    `${c.n} pindah Sel Mewah. Ada AC, televisi, dan jam besuk fleksibel. Lebih nyaman dari kontrakan.`,
    `Sel Mewah untuk ${c.n}. Bisnis jalan, sewa jalan, cuma badannya yang tidak jalan.`,
    `${c.n} upgrade kamar. Hotel Prodeo memang punya kelas, seperti kereta: ada ekonomi, ada eksekutif.`,
  ],

  // ── Gajian & izin ──
  'salary.skipped': c => [
    `Gaji Kak ${c.n} tertunda, Kak. Kata kantor, "cash flow sedang tidak sehat". Kantornya, bukan Kakak.`,
    `Maaf, Kak ${c.n}. Gaji bulan ini kena "penyesuaian". Bahasa halus dari tidak dibayar.`,
    `Gaji ${c.n} hangus, Kak. Perusahaan sedang efisiensi. Mobil dinas direktur tetap baru.`,
  ],
  'salary.poor': c => [
    `Gaji masuk, ${c.n}. Langsung habis buat bayar utang ke teman. Teman yang sama yang kemarin minjem.`,
    `${c.n} gajian. Uangnya mampir sebentar, terus pamit ke cicilan.`,
    `Gaji ${c.n} cair. Tanggal muda terasa sebentar, seperti liburan panjang yang cuma tiga hari.`,
    `${c.n} dapat gaji. Separuh buat makan, separuh buat bayar yang kemarin dimakan.`,
  ],
  'salary.rich': c => [
    `${c.n} gajian Rp 1,5 jt. Buat orang kaya, ini cuma uang kopi seminggu.`,
    `Gaji masuk ke rekening ${c.n}. Kalah besar dari bunga depositonya, tapi tetap diterima.`,
    `${c.n} gajian. Yang kaya tetap dapat gaji, yang miskin tetap dapat nasihat.`,
  ],
  'salary.normal': c => [
    `Gaji cair, Kak ${c.n}. Jangan lupa: gaji itu titipan, terutama titipan untuk cicilan.`,
    `Gajian, Kak. Dompet penuh sebentar, notifikasi tagihan datang selamanya.`,
    `Gaji Kak ${c.n} sudah masuk. Kalau mau investasi, hindari yang dijanjikan di grup Telegram.`,
    `Gajian, Kak! Silakan menikmati status "orang kaya" sampai tanggal sepuluh.`,
    `Gaji masuk, Kak ${c.n}. Pajak penghasilan sudah dipotong, iuran sudah dipotong, kesabaran belum.`,
  ],
  'permit.noLand': c => [
    `${c.n} punya Izin Bangun tanpa tanah. Seperti punya undangan nikahan tapi belum punya pasangan.`,
    `Izin sudah ada, ${c.n}, tanahnya masih di angan. Beli dulu, baru bangun.`,
    `Izin Bangun ${c.n} keluar cepat sekali. Sayang, lahannya belum ada. Prioritas birokrasi memang unik.`,
    `${c.n} dapat izin membangun. Membangun apa? Membangun harapan dulu, katanya.`,
  ],
  'permit.noMoney': c => [
    `Izin ada, ${c.n}, uang tidak. Seperti proyek infrastruktur: groundbreaking dulu, dananya belakangan.`,
    `${c.n}, izinnya lengkap, dompetnya kosong. Mau bangun pakai doa?`,
    `Izin Bangun ${c.n} menganggur. Mirip lulusan sarjana yang belum dapat kerja.`,
    `Uangnya kurang buat bangun, ${c.n}. Mau tunggu bantuan CSR? Bisa lama.`,
  ],
  'permit.ready': c => [
    `Izin Bangun siap, Kak ${c.n}. Bangun sekarang sebelum harga semen naik lagi.`,
    `Kak ${c.n}, izinnya aktif. Mau kontrakan, ruko, atau langsung jadi juragan?`,
    `Izin keluar, Kak. Silakan buka menu Aset. Tidak perlu "uang koordinasi". Untuk kali ini.`,
    `Kak ${c.n}, Izin Bangun berlaku sekarang. Tukangnya ada, semennya ada, tinggal uangnya.`,
  ],

  // ── Tol ──
  'toll.free': c => [
    `Gratis Tol, Kak ${c.n}. Silakan lewat. Rakyat biasa bayar, Kakak tidak. Begitulah sistem.`,
    `Kartu sakti Gratis Tol, Kak. Palang naik sendiri. Kami cuma bisa tersenyum pahit.`,
    `Silakan lewat gratis, Kak ${c.n}. Kalau semua orang begini, jalan tolnya bangkrut.`,
  ],
  'toll.pay': c => [
    `Tarif tol ${rp(c.amt)}, Kak. Saldo kartu masih cukup? Jangan sampai antrean di belakang mengamuk.`,
    `${rp(c.amt)} untuk lewat, Kak ${c.n}. Jalan bebas hambatan, kecuali hambatan di dompet.`,
    `Tol, Kak. ${rp(c.amt)}. Kalau mau gratis, lewat jalan biasa. Tapi berlubang dan ada pasar tumpah.`,
    `Bayar tol ${rp(c.amt)}, Kak. Tarifnya naik tiap tahun, kecepatan di dalamnya tetap merayap.`,
    `Kak ${c.n}, gerbang tol. ${rp(c.amt)}. Semoga rest area-nya tidak penuh.`,
    `${rp(c.amt)}, Kak. Uang tol Kakak membantu pembangunan. Pembangunan tol berikutnya.`,
  ],
  'toll.pricey': c => [
    `Tarif tol sudah ${rp(c.amt)}, Kak. Lebih mahal dari makan siang seminggu.`,
    `${c.tolls} gerbang, tarif ${rp(c.amt)}. Negara kita memang cepat membangun tol, lambat menurunkan tarif.`,
    `Tol makin banyak, tarifnya ${rp(c.amt)}. Yang untung? Ya bukan Kakak.`,
  ],

  // ── Tanah kosong ──
  'land.cannotAfford': c => [
    `Saldo Kakak ${rp(c.cash)}, tanahnya ${rp(c.price)}. Selisihnya bisa buat beli motor bekas, Kak.`,
    `Belum cukup, Kak ${c.n}. Tenang, Kakak tidak sendiri. Satu generasi juga belum cukup.`,
    `Mau ${c.city}? Nabung dulu, Kak. Atau tunggu warisan, kalau saudara tidak duluan.`,
    `Kurang ${rp((c.price ?? 0) - c.cash)}, Kak. Kalau di dunia nyata, ini saatnya pinjam ke mertua.`,
    `${c.city} terlalu mahal untuk saldo Kakak. Jangan khawatir, harga tanah memang dibuat untuk bikin putus asa.`,
    `Kak ${c.n}, tanahnya menolak dengan halus. Bukan Kakak yang kurang, uangnya yang kurang.`,
  ],
  'land.tight': c => [
    `Bisa beli, Kak, tapi sisa ${rp(c.left)}. Mirip orang beli iPhone pakai uang kontrakan.`,
    `${c.city} terjangkau, tapi tipis sekali. Habis ini Kakak puasa senin-kamis, ya.`,
    `Kak ${c.n}, beli ${c.city} bisa. Tapi kalau besok kena musibah, jangan salahkan bank.`,
    `Sisa ${rp(c.left)} setelah beli, Kak. Aset naik, tabungan turun. Klasik kelas menengah.`,
    `Mau tetap beli? Boleh, Kak. Tanah tidak lari, tapi uang Kakak yang lari.`,
  ],
  'land.dinastiChance': c => [
    `Satu langkah lagi, Kak, ${c.region} bisa jadi milik satu keluarga. Pilkada saja kalah praktis.`,
    `Beli ${c.city}, Kak, dan ${c.region} resmi jadi kerajaan kecil Kakak.`,
    `${c.region} tinggal ${c.city}, Kak. Sekali beli, sewa tanah kosongnya dobel. Kuasa memang manis.`,
  ],
  'land.sultan': c => [
    `${c.city} cuma ${rp(c.price)}, Kak. Untuk Kakak itu harga sepatu, kan?`,
    `Beli saja, Kak. Saldo Kakak bahkan tidak akan terasa berkurang.`,
    `${c.city}, Kak? Ambil. Orang kaya memang tidak pernah bertanya "cukup tidak".`,
  ],
  'land.normal': c => [
    `${c.city} masih kosong, Kak. ${rp(c.price)}. Mau ambil sebelum ada yang tiba-tiba pasang pagar?`,
    `Kak ${c.n}, ${c.city} dijual ${rp(c.price)}. Tanah tidak pernah ikut resesi.`,
    `${c.city}, ${rp(c.price)}. Sertifikat asli, bukan hasil scan. Mau, Kak?`,
    `Tanah ${c.city} siap dibeli, Kak. Harganya ${rp(c.price)}, naiknya tidak bisa diprediksi.`,
    `Kak, ${c.city} kosong. ${rp(c.price)}. Daripada uangnya habis buat flash sale tengah malam.`,
    `Beli ${c.city}, Kak? ${rp(c.price)}. Investasi yang tidak bisa dibawa kabur admin grup.`,
    `${c.city} menunggu pemilik baru, Kak. ${rp(c.price)}, tanpa biaya admin. Hari ini saja.`,
    `Kak ${c.n}, kalau tidak beli ${c.city} sekarang, nanti dibeli orang lalu disewakan ke Kakak.`,
  ],
  'land.own': c => [
    `${c.n} pulang ke ${c.city}. Tanah sendiri, tidak perlu izin siapa-siapa. Kecuali RT.`,
    `${c.city} milik ${c.n}. Aman, Warga. Satu-satunya tempat yang tidak menagih.`,
    `${c.n} mampir ke tanahnya. Patok masih di tempat, sertifikat masih atas namanya. Alhamdulillah.`,
    `Di ${c.city}, ${c.n} jadi tuan. Di petak lain, tetap jadi penyewa.`,
    `${c.n} istirahat di ${c.city}. Gratis, tanpa sewa. Kemewahan langka di negeri ini.`,
    `${c.city}, tanah ${c.n} sendiri. Cek pagar, Warga, jangan sampai ada yang "salah ukur".`,
  ],

  // ── Sewa ──
  'rent.frozen': c => [
    `${c.other} sedang ditahan, ${c.city} tidak bisa menagih. ${c.n} lewat gratis. Hukum kadang ada untungnya.`,
    `Pemilik ${c.city} di Hotel Prodeo, ${c.n}. Sewanya dibekukan. Nikmati, ini jarang.`,
    `${c.n} lewat ${c.city} gratis. Pemiliknya, ${c.other}, sedang menjalani "masa refleksi".`,
  ],
  'rent.normal': c => [
    `Sewa ${c.city} ${rp(c.amt)} ke ${c.other}, Kak. Begitulah, yang punya tanah tidur, yang lewat bayar.`,
    `Kak ${c.n}, ${rp(c.amt)} untuk ${c.other}. Tidak bisa ditawar, ini bukan pasar.`,
    `${c.city} milik ${c.other}. Bayar ${rp(c.amt)}, Kak. Anggap saja sedekah ke yang lebih mampu.`,
    `Tagihan sewa ${rp(c.amt)}, Kak. Pemiliknya ${c.other}. Kami cuma perantara, jangan marah ke saya.`,
    `${rp(c.amt)} ke ${c.other}, Kak ${c.n}. Uang mengalir dari bawah ke atas, seperti biasa.`,
    `Kak, lewat ${c.city} ada tarifnya. ${rp(c.amt)} untuk ${c.other}. Bukan pungli, ini sewa resmi.`,
  ],
  'rent.big': c => [
    `${rp(c.amt)}, Kak. Saya sarankan duduk dulu sebelum lihat saldo.`,
    `Sewanya ${rp(c.amt)} ke ${c.other}, Kak. Kalau dompet bisa protes, sekarang sudah demo.`,
    `Kak ${c.n}, ${rp(c.amt)}. Ini bukan sewa, ini setoran.`,
    `${rp(c.amt)} untuk ${c.other}, Kak. Kami doakan Kakak segera punya properti sendiri.`,
    `Sewanya ${rp(c.amt)}, Kak. Kalau kurang, aset Kakak kami bantu jual. Dengan senang hati.`,
  ],
  'rent.selMewah': c => [
    `${c.other} di Sel Mewah, tapi tetap terima sewa. Penjara cuma alamat, bisnis jalan terus.`,
    `Pemiliknya, ${c.other}, sedang di balik jeruji ber-AC. Rekeningnya tetap aktif.`,
    `${c.other} memang ditahan, tapi kasir sewanya buka 24 jam.`,
  ],

  // ── Petak sudut & khusus ──
  'corner.kelurahan': c => [
    `Kelurahan, ${c.n}. Urus surat pindah, surat domisili, atau surat "tolong dipercepat". Yang terakhir ${rp(c.amt)}.`,
    `${c.n} di Kantor Kelurahan. Petugasnya sedang "dinas luar". Bisa dipanggilkan, asal ada ${rp(c.amt)}.`,
    `Pelayanan terpadu satu pintu, ${c.n}. Pintunya satu, pungutannya ${rp(c.amt)}.`,
    `Berkas ${c.n} kurang satu: amplop. Isinya ${rp(c.amt)}, Warga.`,
    `Kelurahan buka jam delapan, petugasnya datang jam sepuluh. Biar cepat, ${rp(c.amt)}, ${c.n}.`,
  ],
  'corner.mejaHijau': c => [
    `${c.n} disidang! Saksi meringankan: tidak ada. Saksi memberatkan: semua mantan teman.`,
    `Meja Hijau, ${c.n}. Hakimnya sudah baca berkas, katanya. Kita lihat dari dadu.`,
    `${c.n} jadi terdakwa. Pakaian rapi, wajah menunduk, dan doa sudah dikirim ke grup keluarga.`,
    `Sidang dibuka, ${c.n}. Kalau viral, biasanya putusannya lebih cepat. Lempar dadunya!`,
  ],
  'corner.bansos': c => [
    `Antre bansos, ${c.n}. Kalau beruntung dapat sembako, kalau sial dapat foto bareng pejabat.`,
    `${c.n} di Posko Bansos. Datanya sudah dicek, setidaknya oleh satu orang. Lempar dadu!`,
    `Bansos datang, ${c.n}! Biasanya datangnya pas mau ada acara besar. Kebetulan saja, katanya.`,
    `Posko Bansos, ${c.n}. Bawa KTP, KK, dan mental kalau ternyata nama tidak terdaftar.`,
  ],
  'corner.spt': c => c.owned === 0 ? [
    `${c.n} tidak punya properti, tapi negara punya data. Pajak minimal ${rp(c.amt)}.`,
    `Lapor SPT nihil, ${c.n}, tapi tagihan tidak nihil: ${rp(c.amt)}.`,
    `Miskin bukan alasan tidak bayar pajak, ${c.n}. ${rp(c.amt)}, terima kasih atas partisipasinya.`,
  ] : [
    `Lapor SPT, ${c.n}. ${c.owned} properti, pajaknya ${rp(c.amt)}. Lebih teliti dari audit perusahaan besar.`,
    `${c.n} lapor pajak ${rp(c.amt)}. Di negeri ini, yang jujur lapor justru yang paling sering ditagih.`,
    `Pajak tahunan ${c.n}: ${rp(c.amt)}. Kami doakan dipakai untuk jalan mulus, bukan rapat di hotel.`,
  ],
  iuran: c => [
    `Iuran wajib ${rp(c.amt)}, Kak. Manfaatnya dijanjikan, waktunya dirahasiakan.`,
    `Potongan ${rp(c.amt)}, Kak ${c.n}. Tidak bisa menolak, tidak bisa protes, tidak bisa refund.`,
    `Kak, iuran ${rp(c.amt)}. Uangnya dikelola profesional, katanya. Laporannya? Menyusul.`,
    `${rp(c.amt)} dipotong untuk iuran, Kak. Anggap tabungan yang tidak bisa diambil.`,
  ],
  'razia.start': c => [
    `Razia! ${c.n}, helm ada? Spion ada? Mental ada?`,
    `Priiit! ${c.n} disuruh menepi. Petugas sudah siap dengan buku tilang dan senyum.`,
    `Operasi rutin, ${c.n}. Rutin muncul tiap ada target. Lempar dadunya.`,
    `${c.n} kena razia. Surat lengkap pun belum tentu aman. Lempar dadu!`,
    `Stop dulu, ${c.n}! Pemeriksaan kendaraan. Lampu belakang? Pajak? Kenalan?`,
  ],
  'card.draw': c => c.deck === 'takdir' ? [
    `Takdir datang: "${c.title}". ${c.n}, lempar dadu. Manis atau pahit, tetap ditelan.`,
    `${c.n} dapat kartu Takdir "${c.title}". Mirip lamaran kerja: belum tentu diterima.`,
    `"${c.title}", ${c.n}. Takdir di negeri ini sering pakai syarat dan ketentuan.`,
    `Kartu Takdir dibuka: "${c.title}". Semoga bukan takdir yang kena revisi.`,
    `${c.n}, Takdir bicara: "${c.title}". Dadu yang menentukan endingnya.`,
  ] : [
    `Musibah: "${c.title}". ${c.n}, tarik napas, lempar dadu, terima kenyataan.`,
    `${c.n} kena kartu Musibah "${c.title}". Ujian hidup tidak pernah kasih kisi-kisi.`,
    `"${c.title}"! Sabar, ${c.n}. Kalau beruntung, cuma sial sedikit.`,
    `Kartu Musibah: "${c.title}". Asuransi tidak menanggung, ${c.n}. Lempar dadunya.`,
    `${c.n}, musibah datang: "${c.title}". Tenang, minimal ada bahan cerita di tongkrongan.`,
  ],

  // ── Hasil Lempar Nasib ──
  'vonis.0': c => [
    `Bersalah! ${c.n} ke Hotel Prodeo, denda ${rp(c.amt)}. Banding boleh, uangnya ada?`,
    `Vonis berat untuk ${c.n}: denda ${rp(c.amt)} dan menginap. Rakyat kecil memang jarang dapat diskon hukuman.`,
    `Palu diketok, ${c.n} digiring ke Hotel Prodeo. Denda ${rp(c.amt)}. Ruang sidang hening, netizen ramai.`,
  ],
  'vonis.1': c => [
    `${c.n} didenda ${rp(c.amt)}. Tidak perlu menginap. Pengacaranya pantas dapat bonus.`,
    `Hukuman ringan: ${rp(c.amt)}, ${c.n}. Hakim bilang terdakwa "menyesali perbuatannya". Sangat menyesal, katanya.`,
    `Denda ${rp(c.amt)} untuk ${c.n}. Murah, kalau dibandingkan biaya viral.`,
    `${c.n} bayar ${rp(c.amt)} dan pulang. Di negeri ini, denda sering lebih murah dari biaya urus izin.`,
  ],
  'vonis.2': c => [
    `${c.n} bebas! Malah dapat ${rp(c.amt)}. Keadilan kadang datang membawa amplop.`,
    `Tidak bersalah! ${c.n} pulang plus ${rp(c.amt)}. Pelapornya sekarang yang deg-degan.`,
    `Bebas murni, ${c.n}. Uang terima kasih ${rp(c.amt)} sudah ditransfer. Dari siapa, rahasia.`,
    `${c.n} lolos dari Meja Hijau dan dapat ${rp(c.amt)}. Sidang singkat, hasil manis, pertanyaan banyak.`,
  ],
  'bansos.0': c => c.other === c.n ? [
    `Bansos ${rp(c.amt)} malah masuk ke ${c.n}, warga terkaya. Data kita memang sayang orang kaya.`,
    `${c.n} yang paling kaya dapat bansos ${rp(c.amt)}. Verifikasinya lewat feeling, sepertinya.`,
    `Salah sasaran tapi kena ke ${c.n} sendiri. Kebetulan yang menguntungkan, khas data negeri ini.`,
  ] : [
    `Bansos ${rp(c.amt)} meleset ke ${c.other}, yang paling kaya. ${c.n} cuma dapat antrean dan panas.`,
    `${c.other} dapat bansos ${rp(c.amt)}. Mobilnya parkir di depan posko. ${c.n} pulang jalan kaki.`,
    `Data tertukar lagi, ${c.n}. Bansos jatuh ke ${c.other}. Yang butuh tidak kebagian, yang kaya kebagian.`,
  ],
  'bansos.1': c => [
    `${c.n} dapat sembako ${rp(c.amt)}. Berasnya cukup seminggu, fotonya dipakai setahun.`,
    `Paket bansos ${rp(c.amt)} untuk ${c.n}. Kemasannya lebih besar dari isinya.`,
    `${c.n} kebagian ${rp(c.amt)}. Antre empat jam, terima lima menit, foto sepuluh kali.`,
    `Sembako ${rp(c.amt)}, ${c.n}. Jangan lupa ucapkan terima kasih ke spanduk.`,
  ],
  'bansos.2': c => [
    `Bansos besar, ${c.n} dapat ${rp(c.amt)} dari Kas Negara! Momennya pas sekali, seperti diatur.`,
    `${c.n} panen bansos ${rp(c.amt)}. Kas Negara menipis, senyum warga menebal.`,
    `${rp(c.amt)} untuk ${c.n}. Anggaran lain dipangkas, bansos selalu aman. Kebijakan favorit.`,
  ],
  'razia.0': c => [
    `Sidang tilang, ${c.n}. Denda penuh ${rp(c.amt)}. Antreannya lebih lama dari kesalahannya.`,
    `${c.n} kena tilang berat, ${rp(c.amt)}. Kesalahannya? Lupa pasang muka memelas.`,
    `Denda ${rp(c.amt)}, ${c.n}. Surat lengkap, tapi tetap salah. Itulah seni razia.`,
  ],
  'razia.1': c => [
    `Tilang ${rp(c.amt)}, ${c.n}. Alasannya: plat nomor kurang ceria.`,
    `${c.n} ditilang ${rp(c.amt)}. Bayar sekarang atau ikut sidang minggu depan, pilih kesabaran mana.`,
    `${rp(c.amt)}, ${c.n}. Kalau protes, nanti dicek ulang. Dan ulang. Dan ulang.`,
    `Tilang biasa, ${c.n}. ${rp(c.amt)}. Anggap saja sumbangan untuk target bulan ini.`,
  ],
  'razia.2': c => [
    `Damai ${rp(c.amt)}, ${c.n}. "Uang rokok", katanya. Rokoknya mahal sekali.`,
    `${c.n} selamat dengan ${rp(c.amt)}. Tidak ada kuitansi, tidak ada cerita.`,
    `Salam tempel ${rp(c.amt)}, ${c.n}. Urusan selesai di tempat. Efisien, sayangnya ilegal.`,
  ],
  kebal: c => [
    `${c.n} keluarkan kartu Kebal Hukum. Petugas langsung hormat, perkara langsung hilang.`,
    `Kebal hukum aktif! ${c.n} melenggang. Warga lain silakan iri dalam diam.`,
    `Kartu sakti dipakai, ${c.n} lolos. Hukum di negeri ini memang punya jalur VIP.`,
  ],

  // ── Beli, bangun, jual ──
  'buy.done': c => [
    `Sertifikat ${c.city} jadi, Kak ${c.n}. Simpan baik-baik, jangan difotokopi sembarangan.`,
    `${c.city} resmi milik Kakak. Mulai hari ini, Kakak bagian dari kaum yang menagih, bukan ditagih.`,
    `Transaksi ${c.city} selesai, Kak. Tidak perlu KPR, tidak perlu BI checking. Andai dunia nyata semudah ini.`,
    `Selamat, Kak ${c.n}! ${c.city} sekarang aset Kakak. Pajaknya juga aset negara.`,
    `${c.city} milik Kak ${c.n}. Kalau nanti ada yang ngaku ahli waris, hubungi kami. Atau pengacara.`,
    `Beres, Kak. ${c.city} atas nama ${c.n}. Jangan lupa pasang plang "Tanah Ini Milik ${c.n}, Tidak Dijual".`,
    `${c.city} terbeli, Kak. Sekarang Kakak punya alasan sah untuk ikut grup investor properti.`,
    `Lunas! ${c.city} untuk Kak ${c.n}. Tidak ada uang pelicin, tidak ada calo. Hari yang aneh.`,
    `${c.city} sah jadi milik Kakak. Silakan mulai berlagak seperti tuan tanah, Kak.`,
  ],
  'buy.skippedPoor': c => [
    `Belum mampu beli ${c.city}, Kak. Tidak apa, harga tanah memang dirancang untuk generasi sebelumnya.`,
    `${c.city} dilewati, Kak. Nanti kalau sudah kaya, kami tunggu di loket.`,
    `Tidak beli, Kak ${c.n}? Bijak. Utang untuk tanah lebih berat dari utang perasaan.`,
    ...by('rt', `${c.n} cuma lewat ${c.city}. Lihat-lihat dulu, Warga. Melihat itu gratis, membeli itu mimpi.`),
  ],
  'buy.dinasti': c => [
    `${c.n} menguasai ${c.region}. Selamat, sekarang kursi kepala dinas sampai ketua RT bisa diisi keluarga.`,
    `Dinasti ${c.n} di ${c.region} resmi berdiri. Kalau ada yang kritik, tinggal bilang "ini demokrasi".`,
    `Seluruh ${c.region} milik ${c.n}. Sewa tanah kosong dobel. Rakyat ${c.region} mulai rajin berdoa.`,
  ],
  'buy.skipped': c => [
    `${c.n} tidak beli ${c.city}. Uangnya disimpan, katanya buat "kesempatan yang lebih baik".`,
    `Lewat saja, ${c.n}? Ya sudah. Semoga tidak menyesal waktu dibeli tetangga.`,
    `${c.n} melepas ${c.city}. Hemat itu bijak, sampai harga tanah naik dua kali lipat.`,
    `Tidak jadi beli, ${c.n}? Mungkin mau beli emas saja. Atau mau healing.`,
    `${c.n} skip ${c.city}. Investor sejati menunggu momen. Investor gagal juga menunggu momen.`,
    `${c.n} pilih tidak beli. Kata financial planner di media sosial, "jangan FOMO". Semoga benar.`,
    `${c.city} dilewati ${c.n}. Tanah ini akan diingat sebagai "yang dulu bisa kubeli".`,
  ],
  'build.1': c => [
    `${c.n} bangun kontrakan di ${c.city}. Aturan rumah: tamu lawan jenis wajib lapor RT sebelum jam sembilan.`,
    `Kontrakan baru di ${c.city}! Petaknya sempit, harganya lapang.`,
    `${c.n} resmi jadi juragan kontrakan. Penyewa pertama: mahasiswa yang janji bayar "awal bulan".`,
    `Kontrakan ${c.n} berdiri. Fasilitas: kamar mandi dalam, wifi tetangga, dan meteran listrik prabayar.`,
    `${c.city} punya kontrakan baru. Iklannya "dekat ke mana-mana", padahal dekat ke kuburan.`,
    ...by('bank', `Kontrakan tercatat, Kak ${c.n}. Biaya ${rp(c.amt)}. Kalau penyewa telat bayar, itu bukan urusan bank.`),
  ],
  'build.2': c => [
    `Ruko ${c.n} di ${c.city} jadi! Lantai satu toko, lantai dua tempat tidur, trotoar tempat parkir.`,
    `${c.n} punya ruko. Sebentar lagi jual kopi susu gula aren, ikut tren seperti seribu ruko lainnya.`,
    `Ruko berdiri di ${c.city}. Penyewa datang, penyewa pergi, spanduk "disewakan" abadi.`,
    `${c.city} naik kelas, ada ruko ${c.n}. Tukang parkirnya sudah datang duluan sebelum tokonya buka.`,
    `${c.n} bangun ruko. Kalau tokonya sepi, bisa dijadikan tempat les atau laundry kiloan.`,
    ...by('bank', `Ruko tercatat, Kak ${c.n}. Biaya ${rp(c.amt)}. Kalau perlu kredit usaha, kami punya. Bunganya juga punya.`),
  ],
  'build.sultan': c => [
    `Rumah Sultan ${c.n} jadi! Pagarnya tinggi, CCTV-nya delapan, tetangganya penasaran.`,
    `${c.n} bangun istana di ${c.city}. Kalau ditanya sumber dananya, jawabnya "usaha keluarga".`,
    `Rumah Sultan berdiri. ${c.n} siap syuting konten "rumah baru, rezeki baru".`,
    `${c.city} punya Rumah Sultan. Jalan depannya tetap sempit, mobilnya tetap lima.`,
    `Rumah Sultan ${c.n}: kolam renang, lift, dan pos satpam lebih besar dari rumah warga.`,
    `${c.n} punya Rumah Sultan. Laporan harta kekayaan? Sedang dalam pengisian. Sejak lama.`,
    ...by('bank', `Rumah Sultan tercatat, Kak ${c.n}. Biaya ${rp(c.amt)}. Kakak resmi masuk daftar nasabah yang kami sapa duluan.`),
  ],
  'sell.building': c => [
    `Bangunan di ${c.city} kami beli ${rp(c.amt)}, Kak. Separuh harga. Kenangannya tidak kami beli.`,
    `Bangunannya terjual, Kak. Nilai yang hilang anggap saja biaya pelajaran.`,
    `${rp(c.amt)} untuk bangunan Kakak. Murah? Itu namanya harga pasar versi bank.`,
  ],
  'sell.land': c => [
    `${c.city} kembali ke bank, Kak. Harga ${rp(c.amt)}. Semoga uangnya tidak cepat habis.`,
    `Tanah ${c.city} kami ambil, Kak. Setengah harga. Bank selalu untung, itu hukum alam.`,
    `Jual ${c.city}, Kak? Baik. Pembeli berikutnya akan berterima kasih pada Kakak.`,
  ],
  'sell.forced': c => [
    `Saldo Kak ${c.n} kurang, aset dijual otomatis. Tidak perlu tanda tangan, sudah disetujui di awal.`,
    `Likuidasi berjalan, Kak. Seperti diet ketat, aset Kakak dipangkas tanpa ampun.`,
    `Aset Kak ${c.n} kami jual demi pelunasan. Prosedurnya cepat, sedihnya lama.`,
  ],
  exchange: () => [
    'Pecahan kecil siap, Kak. Buat bayar parkir yang tiba-tiba ada di mana-mana.',
    'Uangnya sudah kami pecah, Kak. Hati Kakak juga, kalau lihat saldo.',
    'Tukar uang beres, Kak. Siap untuk amplop kondangan dan salam tempel keponakan.',
  ],

  // ── Dompet & Kas ──
  'money.low': c => [
    `${c.n} tinggal ${rp(c.cash)}. Mode bertahan hidup aktif: makan mi, jalan kaki, hindari petak orang.`,
    `Saldo ${c.n} ${rp(c.cash)}. Sudah masuk kategori "kaum mendang-mending".`,
    `${c.n}, uangmu ${rp(c.cash)}. Hati-hati, satu sewa lagi bisa jadi kisah sedih.`,
    `Tinggal ${rp(c.cash)}, ${c.n}. Di titik ini, notifikasi pinjol terdengar seperti panggilan sayang.`,
  ],
  'money.fatKas': c => [
    `Kas Negara ${rp(c.kas)}. Banyak sekali, Warga. Pasti segera ada studi banding ke luar negeri.`,
    `Kas Negara menggemuk: ${rp(c.kas)}. Kalau tidak dipakai, nanti diambil "kebijakan".`,
    `${rp(c.kas)} di Kas Negara. Uang rakyat, untuk rakyat. Rakyat yang mana, belum ditentukan.`,
    `Kas Negara tembus ${rp(c.kas)}. Pak Bowo sarankan: Posko Bansos, segera.`,
  ],

  // ── Pilihan kartu ──
  'choice.warisan': c => [
    `${c.city} jadi warisan ${c.n}. Sepupu-sepupu mulai rajin silaturahmi.`,
    `${c.n} pilih ${c.city}. Pilihan bagus, sebelum saudara lain bikin surat wasiat tandingan.`,
    `Warisan ${c.city} sah untuk ${c.n}. Simpan sertifikatnya, jangan dititip ke paman.`,
  ],
  'choice.csr': c => [
    `CSR membangun di ${c.city}! Peresmiannya pakai gunting pita dan tiga fotografer.`,
    `Bangunan gratis di ${c.city}, Kak. Syarat: logo kami di depan, foto kami di koran.`,
    `Dana CSR mengalir ke ${c.city}. Laporan keberlanjutan kami jadi lebih tebal, terima kasih, Kak.`,
  ],
  'choice.ibukota': c => [
    `${c.city} dilepas ${rp(c.amt)}, Kak. Proyeknya mungkin jalan, mungkin jadi baliho saja.`,
    `Terjual! ${c.city} ${rp(c.amt)}. Untung besar, Kak. Spekulan sejati memang tahu kapan melepas.`,
    `${c.city} dibeli proyek ${rp(c.amt)}, Kak. Warga sekitar baru tahu setelah alat berat datang.`,
  ],
  'choice.decline': () => [
    'Tawaran ditolak, Kak. Semoga tanahnya tidak tiba-tiba masuk peta "kawasan strategis".',
    'Kakak memilih bertahan. Berani, Kak. Biasanya yang bertahan didatangi orang berseragam.',
    'Tidak dijual, Kak? Baik. Kami catat sebagai "warga yang belum paham pembangunan".',
  ],
};
