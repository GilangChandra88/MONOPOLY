import { NEWS_CARDS } from './newsCards';
// ─── Penjelasan mekanisme kartu ──────────────────────────────────────────────
// Kunci = id kartu (Takdir/Musibah) atau kode kartu simpan.
// Ditampilkan di Info → Daftar Kartu, dan menjadi acuan saat engine ditulis.

export const FATE_CARD_FLOW = [
  'Mendarat di petak Takdir atau Musibah, lalu ambil kartu teratas dari dek.',
  'Kartu dibuka untuk semua pemain. Ancaman atau hadiahnya terlihat dulu.',
  'Lempar 1 dadu (Lempar Nasib). Angka 1–2, 3–4, atau 5–6 menentukan tingkat efek.',
  'Efek dijalankan. Makin tinggi angka, makin beruntung bagi yang melempar.',
  'Kartu kembali ke bawah dek. Kartu simpan dipegang pemain sampai dipakai.',
];

export const MONEY_FLOW_NOTE =
  'Hadiah dibayar oleh bank. Denda dan biaya dari kartu masuk Kas Negara. Uang "dari/ke tiap pemain" berpindah langsung antarpemain. Kalau uang tunai kurang, bank otomatis menjual bangunan lalu tanah pemain itu; kalau tetap kurang, ia bangkrut.';

export const CARD_MECHANICS: Record<string, string> = {
  // ── Takdir (bisa pahit di angka kecil) ──
  't-warisan': '1–2: bayar Rp 500 rb ke Kas Negara, tidak dapat apa-apa. 3–4: otomatis dapat properti termurah yang belum dimiliki siapa pun, gratis. 5–6: pilih properti kosong mana saja, gratis. Kalau semua properti sudah dimiliki: diganti Rp 1 jt dari bank.',
  't-cpns': '1–2: bayar Rp 1 jt ke Kas Negara (uang calo hangus). 3–4: bank membayar Rp 500 rb. 5–6: bank membayar Rp 1,5 jt.',
  't-viral': '1–2: bayar Rp 300 rb ke Kas Negara. 3–4: bank membayar Rp 1 jt. 5–6: setiap pemain lain membayar Rp 200 rb langsung ke pemain ini.',
  't-thr': '1–2: pemain ini membayar Rp 200 rb ke setiap pemain lain (salam tempel). 3–4: bank membayar Rp 1 jt. 5–6: bank membayar Rp 1,5 jt.',
  't-giveaway': '1–2: bayar Rp 500 rb ke Kas Negara. 3–4: bank membayar Rp 700 rb. 5–6: bank membayar Rp 2 jt.',
  't-orang-dalam': '1–2: pemain ini melewatkan giliran berikutnya. 3–4: kartu simpan Orang Dalam masuk inventaris (keluar Hotel Prodeo gratis). 5–6: kartu Orang Dalam dan Rp 1 jt dari bank.',
  't-sarjana': '1–2: bayar Rp 800 rb ke Kas Negara. 3–4: bank membayar Rp 200 rb. 5–6: bank membayar Rp 1,5 jt.',
  't-mudik': '1–2: pemain ini melewatkan giliran berikutnya. 3–4: pion maju ke Hari Gajian, terima gaji dan Izin Bangun. 5–6: sama, tetapi gaji dibayar 2× (Izin Bangun tetap sekali).',
  't-csr': '1–2: bank membayar Rp 100 rb. 3–4: pilih satu properti milikmu, bangunannya naik 1 level gratis. 5–6: dua kali naik level (boleh di properti berbeda). Berlaku walau tidak sedang gajian, maksimal level 3. Belum punya properti: diganti Rp 500 rb.',
  't-pemutihan': '1–2: bayar Rp 500 rb ke Kas Negara. 3–4: ambil 25% isi Kas Negara. 5–6: ambil 50% isi Kas Negara. Bagian dibulatkan ke bawah; kalau Kas Negara kosong, tidak dapat apa-apa.',
  't-saham': '1–2: bayar Rp 1 jt ke Kas Negara. 3–4: bank membayar Rp 500 rb. 5–6: bank membayar Rp 2,5 jt.',
  't-komisaris': '1–2: bayar Rp 500 rb ke Kas Negara. 3–4: setiap pemain lain membayar Rp 300 rb langsung ke pemain ini. 5–6: setiap pemain lain membayar Rp 600 rb.',
  't-proyek': '1–2: bayar Rp 200 rb × jumlah propertimu ke Kas Negara. 3–4 / 5–6: boleh menjual satu propertimu ke bank seharga 1,5× atau 2× harga tanah (boleh ditolak). Bangunannya ikut terjual dengan harga normal (50% biaya bangun).',
  't-jalur-tikus': 'Bayar calo ke Kas Negara (1–2: Rp 1 jt, 3–4: Rp 500 rb, 5–6: gratis), lalu pion pindah ke Jalur Tikus di tengah papan. Giliran berikutnya tidak mengocok dadu: pilih petak mana pun dan efeknya berlaku. Lewat Hari Gajian tetap gajian.',
  't-mobil-dinas': '1–2: bayar Rp 500 rb ke Kas Negara. 3–4: kartu simpan Gratis Tol. 5–6: pion pindah ke tol terdekat di depan, lalu teleport ke tol berikutnya tanpa bayar. Kalau melewati Hari Gajian, tetap gajian.',
  't-aparat': '1–2: bayar Rp 300 rb ke Kas Negara. 3–4: kartu simpan Kebal Hukum yang berlaku untuk Razia. 5–6: kartu Kebal Hukum yang berlaku untuk Razia atau Meja Hijau. Tidak berlaku untuk OTT.',

  // ── Musibah ──
  'm-phk': '1–2: pemain ditandai; gaji berikutnya saat lewat Hari Gajian tidak dibayar (Izin Bangun tetap dapat). 3–4: bayar Rp 1 jt ke Kas Negara. 5–6: bayar Rp 300 rb.',
  'm-pinjol': '1–2: bayar Rp 1,5 jt ke Kas Negara, lalu bayar Rp 100 rb ke setiap pemain lain. 3–4: bayar Rp 1 jt. 5–6: bayar Rp 300 rb.',
  'm-slot': 'Bayar ke Kas Negara: 1–2 Rp 2 jt, 3–4 Rp 1 jt, 5–6 Rp 300 rb.',
  'm-banjir': '1–2: satu bangunan di properti termahal milikmu hilang (turun 1 level, tanpa uang kembali). 3–4: bayar Rp 300 rb × jumlah semua bangunanmu ke Kas Negara (Rp 0 kalau tidak punya bangunan). 5–6: bayar Rp 500 rb.',
  'm-gas-melon': '1–2: lewatkan giliran berikutnya (sewa tetap diterima). 3–4: bayar Rp 500 rb ke Kas Negara. 5–6: bayar Rp 200 rb.',
  'm-ott': '1–2: bayar Rp 1 jt ke Kas Negara, lalu pion langsung ke Hotel Prodeo tanpa lewat Hari Gajian. 3–4: langsung ke Hotel Prodeo. 5–6: tidak ditahan, tetapi bayar Rp 1 jt. Kartu Kebal Hukum tidak berlaku.',
  'm-data-bocor': 'Persentase dihitung dari uang tunai saat itu (dibulatkan ke atas ke kelipatan Rp 50 rb), dibayar ke Kas Negara. 1–2: 20%. 3–4: 10%. 5–6: Rp 300 rb. Aset tidak dihitung.',
  'm-jalan-berlubang': 'Pion mundur 3 / 2 / 1 petak dan efek petak tujuan berlaku, termasuk sewa. Mundur melewati Hari Gajian tidak memberi gaji.',
  'm-macet': '1–2: lewatkan giliran berikutnya. 3–4: mundur 3 petak, efek petak tujuan berlaku. 5–6: bayar Rp 200 rb ke Kas Negara.',
  'm-kondangan': 'Bayar langsung ke setiap pemain lain yang belum bangkrut: 1–2 Rp 500 rb, 3–4 Rp 300 rb, 5–6 Rp 100 rb.',
  'm-mafia-tanah': '1–2: properti termurah milikmu yang tidak punya bangunan kembali ke bank tanpa ganti rugi (kalau tidak ada: bayar Rp 500 rb). 3–4: bayar Rp 1,5 jt ke Kas Negara. 5–6: bayar Rp 500 rb.',
  'm-kena-gusur': 'Salah satu properti milikmu berubah jadi Gerbang Tol permanen; tanah dan bangunannya hilang tanpa ganti rugi. 1–2: properti termahal, bayar tarif tol 2× ke bank. 3–4: properti acak, bayar tarif 1×. 5–6: properti termurah, tidak bayar. Belum punya properti: tetap bayar tarif tol.',
  'm-bpjs': 'Bayar ke Kas Negara: 1–2 Rp 1,5 jt, 3–4 Rp 800 rb, 5–6 Rp 200 rb.',
  'm-saudara': 'Uang (1–2 Rp 1 jt, 3–4 Rp 500 rb, 5–6 Rp 200 rb) diberikan langsung ke pemain lain dengan uang tunai paling sedikit. Kalau kamu sendiri yang termiskin, uangnya masuk Kas Negara.',
  'm-ukt': 'Bayar ke Kas Negara: 1–2 Rp 1,5 jt, 3–4 Rp 1 jt, 5–6 Rp 400 rb.',
  'm-robot-trading': 'Bayar ke Kas Negara: 1–2 Rp 2 jt, 3–4 Rp 1 jt. 5–6: tidak terjadi apa-apa (balik modal).',

  // ── Kartu simpan ──
  'BMN-KS-01': 'Disimpan sampai dipakai. Saat di Hotel Prodeo, pakai di awal giliran untuk keluar tanpa bayar, lalu kocok dadu dan jalan seperti biasa. Setelah dipakai, kartu dibuang.',
  'BMN-KS-02': 'Disimpan sampai dipakai. Saat kena Razia, pemain boleh memakainya untuk membatalkan efek. Versi hasil 3–4 / 5–6 juga bisa membatalkan Meja Hijau. Tidak berlaku untuk OTT.',
  'BMN-KS-03': 'Disimpan sampai dipakai. Saat mendarat di tol, pakai untuk teleport tanpa membayar tarif. Setelah dipakai, kartu dibuang.',
};

/** Aturan Sikap Warga yang berlaku untuk semua kartu Berita Nasional. */
export const NEWS_REACTION_RULE = 'Semua pemain yang terdampak memilih sikap bersamaan dalam 2 menit (pilihan dirahasiakan sampai rekap). Dampak buruk: Pasrah (kena), Viralkan! (dadu 1–2 kena + denda UU ITE Rp 500 rb ke Kas Negara, 3–4 kena, 5–6 lolos), atau Uang Pelicin (bayar ke Kas Negara, lolos). Dampak baik: Terima, atau Viralkan! (1–2 hangus, 3–4 biasa, 5–6 dobel). Tidak memilih sampai waktu habis = Pasrah. Gerak akibat berita tidak memicu efek petak tujuan.';
for (const n of NEWS_CARDS) CARD_MECHANICS[n.id] = n.effect + (n.instant ? ' Berlaku langsung tanpa memilih sikap.' : ' ' + NEWS_REACTION_RULE);

export function cardMechanic(id: string): string {
  return CARD_MECHANICS[id] ?? 'Mekanisme belum ditulis.';
}
