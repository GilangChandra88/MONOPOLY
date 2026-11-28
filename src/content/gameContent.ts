// ─── Konten Game "Tanah Air Mata" (judul kerja) ───────────────────────────────
// Sumber data tunggal untuk konten baru (papan heksagon, kartu, harga).
// Mengikuti docs/game-design.md. Semua angka masih usulan.

export interface Region {
  name: string;
  short: string;
  color: string;
  buildCost: number;
  cities: [name: string, priceInMillions: number][];
}

export interface Property {
  name: string;
  price: number;
  region: Region;
  index: number; // posisi petak di papan (0–47)
}

export interface Corner {
  name: string;
  index: number;
  color: string;
  short: string;
  rule: string;
  bars?: boolean;
}

export type SideKind = 'takdir' | 'musibah' | 'razia' | 'iuran' | 'tol' | 'berita';

export interface SideSpecial {
  name: string;
  color: string;
  fg: string;
  glyph: string;
  rule: string;
  desc: string;
}

export type BoardTile =
  | { kind: 'property'; property: Property }
  | { kind: 'corner'; corner: Corner }
  | { kind: 'special'; special: SideKind };

export interface FateCard {
  id: string; // kunci ilustrasi di assets2d/cardArt.ts
  title: string;
  /** Satu kalimat satir yang tampil di kartu. */
  lore: string;
  tiers: [string, string, string]; // dadu 1–2, 3–4, 5–6
}

export const BOARD_TILE_COUNT = 48;
export const STARTING_MONEY = 10_000_000;
export const SALARY = 1_500_000;

export const BUILDING_LEVELS = ['Tanah kosong', 'Kontrakan', 'Ruko', 'Rumah Sultan'] as const;
export const RENT_MULTIPLIER = [1, 3, 6, 10] as const;
/** Sewa dasar 20% harga tanah (usulan, hasil uji keseimbangan; 10% membuat game terlalu lama). */
export const BASE_RENT_RATE = 0.2;
export const RENT_PERCENT = `${Math.round(0.2 * 100)}%`;
/** Batas ronde bawaan room baru. */
export const DEFAULT_MAX_ROUNDS = 20;

export function formatRupiah(n: number): string {
  if (n === 0) return 'Rp 0';
  if (Math.abs(n) >= 1e6) {
    return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  }
  return 'Rp ' + Math.round(n / 1000) + ' rb';
}

/** Satuan uang terkecil (lembar Rp 50 rb). Semua tagihan di game adalah kelipatannya. */
export const MONEY_UNIT = 50_000;
/** Bulatkan ke kelipatan Rp 50 rb terdekat (dipakai untuk sewa). */
export const roundMoney = (n: number) => Math.round(n / MONEY_UNIT) * MONEY_UNIT;
/** Bulatkan ke atas (tagihan berbentuk persentase: Potongan Iuran, Data Bocor). */
export const roundMoneyUp = (n: number) => Math.ceil(n / MONEY_UNIT) * MONEY_UNIT;
/** Bulatkan ke bawah (pembagian dari Kas Negara). */
export const roundMoneyDown = (n: number) => Math.floor(n / MONEY_UNIT) * MONEY_UNIT;

/** Sewa = BASE_RENT_RATE × harga tanah × pengali level, dibulatkan ke kelipatan Rp 50 rb terdekat. */
export function rentFor(property: Property, level: number): number {
  return roundMoney(property.price * BASE_RENT_RATE * RENT_MULTIPLIER[level]);
}

// Urutan wilayah = urutan sisi papan searah jarum jam dari Hari Gajian.
export const REGIONS: Region[] = [
  { name: 'Sumatra', short: 'SUMATRA', color: '#D1495B', buildCost: 500_000, cities: [['Bengkulu', 1.0], ['Jambi', 1.0], ['Padang', 1.2], ['Medan', 1.2]] },
  { name: 'Kalimantan', short: 'KALIMANTAN', color: '#E39B2D', buildCost: 500_000, cities: [['Palangka Raya', 1.4], ['Banjarmasin', 1.4], ['Pontianak', 1.6], ['Balikpapan', 1.6]] },
  { name: 'Sulawesi', short: 'SULAWESI', color: '#00798C', buildCost: 1_000_000, cities: [['Kendari', 1.8], ['Palu', 1.8], ['Manado', 2.0], ['Makassar', 2.0]] },
  { name: 'Bali & Nusa Tenggara', short: 'BALI-NUSRA', color: '#30638E', buildCost: 1_000_000, cities: [['Kupang', 2.2], ['Labuan Bajo', 2.2], ['Mandalika', 2.4], ['Denpasar', 2.6]] },
  { name: 'Maluku & Papua', short: 'MALUKU-PAPUA', color: '#6A4C93', buildCost: 1_500_000, cities: [['Ternate', 2.6], ['Ambon', 2.8], ['Jayapura', 2.8], ['Raja Ampat', 3.0]] },
  { name: 'Jawa', short: 'JAWA', color: '#2B2D42', buildCost: 1_500_000, cities: [['Yogyakarta', 3.2], ['Surabaya', 3.4], ['Bandung', 3.6], ['Jakarta', 4.0]] },
];

export const PROPERTIES: Property[] = REGIONS.flatMap((region, ri) =>
  region.cities.map(([name, price], ci) => ({ name, price: price * 1e6, region, index: ri * 8 + 1 + ci * 2 })),
);

export const CORNERS: Corner[] = [
  { name: 'Hari Gajian', index: 0, color: '#3E9B5F', short: 'Gaji Rp 1,5 jt + Izin Bangun', rule: 'Lewat atau berhenti di sini: terima gaji Rp 1,5 jt dan dapat Izin Bangun. Membangun hanya boleh saat gajian, tanpa syarat menguasai wilayah.' },
  { name: 'Hotel Prodeo', index: 8, color: '#4B5563', bars: true, short: 'Ditahan = properti dibekukan', rule: 'Sekadar mampir aman. Kalau ditahan, semua propertimu dibekukan dan tidak menerima sewa. Keluar dengan dadu kembar, bayar Rp 1 jt, atau kartu Orang Dalam. Usulan: Sel Mewah Rp 500 rb per giliran agar sewa tetap mengalir.' },
  { name: 'Kantor Kelurahan', index: 16, color: '#A86B1C', short: 'Uang pelicin Rp 500 rb', rule: 'Bayar uang pelicin Rp 500 rb ke Kas Negara. Urusan lancar, asal ada pengertian.' },
  { name: 'Meja Hijau', index: 24, color: '#2F6D4F', short: '1–2 ditahan · 3–4 denda · 5–6 bebas', rule: 'Lempar Nasib. 1–2: masuk Hotel Prodeo dan denda Rp 1 jt. 3–4: denda Rp 1 jt. 5–6: bebas, malah dapat uang terima kasih Rp 500 rb.' },
  { name: 'Posko Bansos', index: 32, color: '#C2392C', short: '1–2 salah sasaran · 5–6 Kas Negara', rule: 'Lempar Nasib. 1–2: salah sasaran, pemain terkaya yang dapat Rp 1 jt. 3–4: sembako Rp 500 rb. 5–6: ambil 50% Kas Negara (minimal Rp 1 jt).' },
  { name: 'Lapor SPT', index: 40, color: '#2B4C7E', short: 'Rp 200 rb/properti + Rp 100 rb/bangunan', rule: 'Bayar Rp 200 rb per properti dan Rp 100 rb per bangunan, minimal Rp 300 rb. Rakyat kecil tetap ditagih.' },
];

export const SIDE_SPECIALS: Record<SideKind, SideSpecial> = {
  takdir: { name: 'Takdir', color: '#2F6FB0', fg: '#FFFFFF', glyph: '?', rule: 'Ambil kartu Takdir, lalu Lempar Nasib', desc: 'Ada 5 petak Takdir di papan. Ambil kartu teratas, baca ancamannya, lalu lempar 1 dadu untuk menentukan tingkat efeknya.' },
  musibah: { name: 'Musibah', color: '#D9572B', fg: '#FFFFFF', glyph: '!', rule: 'Ambil kartu Musibah, lalu Lempar Nasib', desc: 'Ada 5 petak Musibah. Kartu Kena Gusur dari dek ini mengubah salah satu propertimu menjadi Tol sampai permainan selesai, tanpa ganti rugi.' },
  razia: { name: 'Razia', color: '#F2C14E', fg: '#1E2B30', glyph: 'STOP', rule: 'Sidang, tilang, atau damai', desc: 'Lempar Nasib. 1–2: ikut sidang, bayar Rp 1 jt. 3–4: tilang Rp 500 rb. 5–6: damai di tempat Rp 250 rb.' },
  iuran: { name: 'Potongan Iuran', color: '#E7E0CE', fg: '#1E2B30', glyph: '5%', rule: 'Potong 5% uang tunai', desc: 'Potong 5% uang tunai (minimal Rp 200 rb) untuk iuran wajib yang manfaatnya entah kapan.' },
  berita: { name: 'Berita Nasional', color: '#B3261E', fg: '#FFFFFF', glyph: 'TV', rule: 'Ambil kartu berita: efeknya ke SEMUA pemain', desc: 'Ada 2 petak Berita Nasional. Kartunya berlaku untuk semua pemain sekaligus. Yang terdampak memilih sikap bersamaan: Pasrah, Viralkan!, atau Uang Pelicin. Setelah itu hasilnya direkap.' },
  tol: { name: 'Gerbang Tol', color: '#1F6F50', fg: '#FFFFFF', glyph: 'TOL', rule: 'Bayar ke bank, teleport ke tol berikutnya', desc: 'Dua tol permanen ada sejak awal (petak 12 dan 36). Mendarat di tol: bayar tarif ke bank, lalu teleport ke tol terdekat di depan.' },
};

const SIDE_LAYOUT: Record<number, SideKind> = {
  2: 'takdir', 4: 'razia', 6: 'musibah',
  10: 'musibah', 12: 'tol', 14: 'berita',
  18: 'takdir', 20: 'iuran', 22: 'musibah',
  26: 'musibah', 28: 'razia', 30: 'takdir',
  34: 'takdir', 36: 'tol', 38: 'berita',
  42: 'takdir', 44: 'iuran', 46: 'musibah',
};

export const BOARD_TILES: BoardTile[] = Array.from({ length: BOARD_TILE_COUNT }, (_, i): BoardTile => {
  const corner = CORNERS.find(c => c.index === i);
  if (corner) return { kind: 'corner', corner };
  const special = SIDE_LAYOUT[i];
  if (special) return { kind: 'special', special };
  const property = PROPERTIES.find(p => p.index === i);
  if (!property) throw new Error(`Petak ${i} belum didefinisikan`);
  return { kind: 'property', property };
});

/**
 * Jalur Tikus: tempat di tengah papan (di luar lintasan), hanya dicapai lewat
 * kartu Takdir "Ditawari Jalur Tikus". Giliran berikutnya pemain bebas turun
 * di petak mana pun tanpa mengocok dadu.
 */
export const JALUR_TIKUS = {
  name: 'Jalur Tikus',
  short: 'Giliran berikutnya bebas turun di petak mana saja',
  rule: 'Hanya bisa dicapai lewat kartu Takdir "Ditawari Jalur Tikus". Giliran berikutnya, pemain tidak mengocok dadu: pilih petak mana pun di papan, lalu efek petak itu berlaku. Kalau tujuannya di belakang petak asal (berarti melewati Hari Gajian), tetap dapat gaji.',
} as const;

export function tilesOfKind(kind: SideKind): number[] {
  return BOARD_TILES.flatMap((t, i) => (t.kind === 'special' && t.special === kind ? [i] : []));
}

const card = (id: string, title: string, lore: string, a: string, b: string, c: string): FateCard => ({ id, title, lore, tiers: [a, b, c] });

// Takdir: nasib yang belum tentu baik. Angka kecil sering berarti "takdir" yang pahit.
export const TAKDIR_CARDS: FateCard[] = [
  card('t-warisan', 'Warisan Tanah Kakek',
    'Kakek meninggalkan sebidang tanah. Sepupu yang tidak pernah datang lebaran mendadak rajin menelepon.',
    'Sertifikat sudah dibalik nama sepupu. Bayar notaris Rp 500 rb, dapat nol.',
    'Dapat tanah kosong termurah, gratis. Grup WA keluarga langsung panas.',
    'Pilih tanah kosong mana saja, gratis. Saudara yang lain tidak diajak bicara.'),
  card('t-cpns', 'Lolos CPNS',
    'Akhirnya orang tua bisa bilang ke tetangga: anaknya kerja di kantor pemerintah.',
    'Ternyata lewat calo palsu. Uang "jalur khusus" Rp 1 jt hangus.',
    'Lolos, tapi gaji pertama dirapel tiga bulan lagi. +Rp 500 rb.',
    'Lolos murni! SK keluar, gaji ke-13 menanti. +Rp 1,5 jt.'),
  card('t-viral', 'Viral di Medsos',
    'Satu video 15 detik mengubah hidupmu. Belum jelas ke arah mana.',
    'Viral karena dihujat. Video klarifikasi plus materai, Rp 300 rb.',
    'Banjir endorse teh pelangsing. +Rp 1 jt.',
    'Diundang podcast. Tiap pemain nyawer Rp 200 rb.'),
  card('t-thr', 'THR Cair',
    'THR baru masuk rekening, daftar keponakan langsung bertambah.',
    'Habis untuk salam tempel. Bayar tiap pemain Rp 200 rb.',
    'Separuhnya selamat. +Rp 1 jt.',
    'Utuh, plus bonus akhir tahun. +Rp 1,5 jt.'),
  card('t-giveaway', 'Menang Giveaway',
    '"Selamat! Anda terpilih. Silakan transfer biaya admin dulu ya, Kak."',
    'Giveaway palsu. "Biaya admin" Rp 500 rb melayang.',
    'Hadiahnya asli: voucher belanja. +Rp 700 rb.',
    'Hadiah utama motor, langsung dijual. +Rp 2 jt.'),
  card('t-orang-dalam', 'Kenal Orang Dalam',
    'Tidak ada yang tidak bisa, asal tahu harus menelepon siapa.',
    'Orang dalamnya kena OTT. Kamu ikut diperiksa, kehilangan 1 giliran.',
    'Dapat kartu simpan Orang Dalam.',
    'Orang Dalam plus "uang terima kasih" Rp 1 jt.'),
  card('t-sarjana', 'Anak Wisuda Sarjana',
    'Foto wisuda sudah dibingkai di ruang tamu. Lowongan kerjanya belum ketemu.',
    'Nganggur, minta modal jualan online. Bayar Rp 800 rb.',
    'Magang tidak dibayar, "demi pengalaman". +Rp 200 rb uang transport.',
    'Langsung diterima kerja (berkat koneksi Pakde). +Rp 1,5 jt.'),
  card('t-mudik', 'Mudik Gratis',
    'Bus mudik gratis dari sponsor. Logo sponsornya lebih besar dari jendelanya.',
    'Terjebak macet 20 jam. Kehilangan 1 giliran.',
    'Sampai kampung: pergi ke Hari Gajian.',
    'Pulang bawa amplop dari Pakde: ke Hari Gajian, gaji dibayar 2×.'),
  card('t-csr', 'Bantuan CSR',
    'Bantuan dari perusahaan tambang sebelah. Spanduknya lebih besar dari bantuannya.',
    'Cuma dapat spanduk dan foto bersama. +Rp 100 rb.',
    '1 bangunan gratis di properti pilihanmu.',
    '2 bangunan gratis (boleh di properti berbeda).'),
  card('t-pemutihan', 'Pemutihan Pajak',
    'Yang taat bayar pajak gigit jari, yang menunggak dapat ampunan.',
    'Kamu yang taat malah kena denda telat lapor. Bayar Rp 500 rb.',
    'Ikut diputihkan: ambil 25% Kas Negara.',
    'Diputihkan besar-besaran: ambil 50% Kas Negara.'),
  card('t-saham', 'Ikut Saran Influencer Saham',
    '"Pasti naik, Kak! Percaya deh." Kata akun yang baru dibuat minggu lalu.',
    'Nyangkut di pucuk. Rugi Rp 1 jt.',
    'Untung tipis sebelum digoreng lagi. +Rp 500 rb.',
    'Terbang ke bulan! +Rp 2,5 jt.'),
  card('t-komisaris', 'Jadi Komisaris',
    'Tidak perlu pengalaman. Yang penting dulu ikut bantu kampanye.',
    'Baru seminggu sudah viral, langsung dicopot. Klarifikasi Rp 500 rb.',
    'Gaji dari uang rakyat: tiap pemain bayar kamu Rp 300 rb.',
    'Rangkap jabatan! Tiap pemain bayar kamu Rp 600 rb.'),
  card('t-proyek', 'Tanahmu Dilirik Proyek',
    'Makelar tanah mendadak ramah. Tiap hari mampir bawa gorengan.',
    'Harga naik, pajaknya ikut naik. Bayar Rp 200 rb per propertimu.',
    'Boleh jual 1 propertimu ke bank seharga 1,5× harga.',
    'Boleh jual 1 propertimu ke bank seharga 2× harga.'),
  card('t-jalur-tikus', 'Ditawari Jalur Tikus',
    '"Bisa diatur, Bang." Tiga kata paling sakti se-Nusantara.',
    'Calonya minta lebih: bayar Rp 1 jt, lalu masuk Jalur Tikus.',
    'Bayar calo Rp 500 rb, lalu masuk Jalur Tikus.',
    'Calonya saudara sendiri. Masuk Jalur Tikus gratis.'),
  card('t-mobil-dinas', 'Pinjam Mobil Dinas',
    'Pelat merah di hari libur. Ke mal, katanya rapat koordinasi.',
    'Ketahuan dipakai liburan, fotonya viral. Denda Rp 500 rb.',
    'Dapat kartu simpan Gratis Tol.',
    'Ngebut lewat tol: pindah ke tol terdekat, teleport gratis.'),
  card('t-aparat', 'Punya Kenalan Aparat',
    '"Bilang saja kenal sama saya." Kalimat yang lebih sakti dari SIM.',
    'Kenalannya dimutasi. Uang rokok Rp 300 rb sia-sia.',
    'Dapat kartu Kebal Hukum (Razia).',
    'Dapat kartu Kebal Hukum (Razia atau Meja Hijau).'),
];

// Musibah: pasti jelek. Angka besar cuma berarti "jeleknya tidak terlalu".
export const MUSIBAH_CARDS: FateCard[] = [
  card('m-phk', 'Efisiensi Karyawan',
    'Perusahaan cetak rekor untung, tapi tetap perlu "efisiensi". Kamu yang diefisienkan.',
    'Kena PHK. Gaji berikutnya hangus.',
    'Pesangon dicicil sampai lebaran kuda. Bayar Rp 1 jt.',
    'Cuma dirumahkan sementara. Bayar Rp 300 rb.'),
  card('m-pinjol', 'Terjerat Pinjol',
    'Cair lima menit, bunganya seumur hidup.',
    'Debt collector menelepon semua kontakmu. Bayar Rp 1,5 jt, plus Rp 100 rb "uang malu" ke tiap pemain.',
    'Bayar bunga Rp 1 jt.',
    'Bayar denda telat Rp 300 rb.'),
  card('m-slot', 'Iseng Main Slot',
    'Katanya cuma iseng. Iklannya muncul di mana-mana, bahkan nyasar di situs pemerintah.',
    'Rungkad! Rugi Rp 2 jt.',
    'Rugi Rp 1 jt. "Besok pasti balik modal."',
    'Sempat menang, lalu kalah lagi. Rugi Rp 300 rb.'),
  card('m-banjir', 'Banjir Kiriman',
    'Banjirnya datang tiap tahun. Rapat koordinasinya juga.',
    'Hapus 1 bangunan di properti termahalmu.',
    'Bayar Rp 300 rb per bangunan milikmu.',
    'Cuma bersih-bersih lumpur. Bayar Rp 500 rb.'),
  card('m-gas-melon', 'Gas Melon Langka',
    'Tabung hijau 3 kg: subsidi untuk rakyat kecil, antrenya untuk semua.',
    'Antre seharian di pangkalan. Kehilangan 1 giliran.',
    'Beli eceran harga sultan. Bayar Rp 500 rb.',
    'Dapat, tapi ongkos ojek Rp 200 rb.'),
  card('m-ott', 'Kena OTT',
    'Malam Jumat, pintu diketuk. Bukan tetangga minta garam.',
    'Masuk Hotel Prodeo dan bayar Rp 1 jt.',
    'Masuk Hotel Prodeo.',
    'Lolos lewat praperadilan. Bayar pengacara Rp 1 jt.'),
  card('m-data-bocor', 'Data Bocor Lagi',
    'Datamu dijual murah di forum gelap. Pusat datanya? "Sedang dalam penanganan."',
    'Rekening dibobol. Kehilangan 20% uang tunai.',
    'Kena tipu pakai datamu sendiri. Kehilangan 10% uang tunai.',
    'Cuma ganti password semua akun. Bayar Rp 300 rb.'),
  card('m-jalan-berlubang', 'Jalan Berlubang',
    'Lubangnya sudah setahun. Ditambal sehari sebelum pejabat lewat.',
    'Masuk lubang, motor ringsek. Mundur 3 petak.',
    'Ban bocor. Mundur 2 petak.',
    'Cuma kaget. Mundur 1 petak.'),
  card('m-macet', 'Macet Horor',
    'Jalan tol baru dibuka. Macetnya ikut pindah ke sana.',
    'Terjebak 12 jam. Kehilangan 1 giliran.',
    'Putar balik cari jalan tikus, malah nyasar. Mundur 3 petak.',
    'Turun, naik ojek. Bayar Rp 200 rb.'),
  card('m-kondangan', 'Musim Kondangan',
    'Undangan datang bertubi-tubi. Amplopnya tidak boleh tipis, nanti diomongin.',
    'Kondangan nikahan anak bos. Bayar tiap pemain Rp 500 rb.',
    'Kondangan teman SMA. Bayar tiap pemain Rp 300 rb.',
    'Kondangan tetangga, numpang makan. Bayar tiap pemain Rp 100 rb.'),
  card('m-mafia-tanah', 'Mafia Tanah',
    'Rumahmu sudah 20 tahun ditempati. Ternyata sertifikatnya ada dua.',
    'Kalah di pengadilan. Properti termurahmu yang belum dibangun kembali ke bank.',
    'Urus sengketa, bayar Rp 1,5 jt.',
    'Damai di luar pengadilan. Bayar Rp 500 rb.'),
  card('m-kena-gusur', 'Kena Gusur',
    'Demi kepentingan umum. Umumnya siapa, tidak dijelaskan.',
    'Properti termahalmu jadi jalan tol. Bayar tarif tol 2× karena terpaksa lewat.',
    'Satu propertimu (acak) jadi jalan tol. Bayar tarif tol.',
    'Properti termurahmu jadi jalan tol. Setidaknya tidak bayar.'),
  card('m-bpjs', 'Klaim BPJS Ditolak',
    'Iuran lancar tiap bulan. Pas sakit, katanya "tidak ditanggung".',
    'Operasi bayar sendiri. Rp 1,5 jt.',
    'Obatnya "sedang kosong", beli di luar. Rp 800 rb.',
    'Cuma antre dari subuh. Rp 200 rb.'),
  card('m-saudara', 'Saudara Jauh Pinjam Uang',
    'Muncul setahun sekali, selalu tepat setelah kamu gajian.',
    'Pinjam Rp 1 jt, "nanti dibalikin". Uangnya ke pemain termiskin.',
    'Pinjam Rp 500 rb.',
    'Pinjam Rp 200 rb.'),
  card('m-ukt', 'UKT Anak Naik',
    'Kampus negeri, harga swasta. Katanya demi "kualitas".',
    'Naik golongan tertinggi. Bayar Rp 1,5 jt.',
    'Ajukan banding, cuma turun sedikit. Bayar Rp 1 jt.',
    'Dapat keringanan. Bayar Rp 400 rb.'),
  card('m-robot-trading', 'Ikut Robot Trading',
    'Profit 30% per bulan, kata crazy rich yang sekarang sedang ditahan.',
    'Robotnya kabur bersama uangmu. Rugi Rp 2 jt.',
    'Dananya "dibekukan". Rugi Rp 1 jt.',
    'Sempat tarik modal sebelum ambruk. Balik modal.'),
];

export interface KeepCard {
  code: string;
  name: string;
  effect: string;
}

export const KEEP_CARDS: KeepCard[] = [
  { code: 'BMN-KS-01', name: 'Orang Dalam', effect: 'Keluar dari Hotel Prodeo gratis.' },
  { code: 'BMN-KS-02', name: 'Kebal Hukum', effect: 'Batalkan 1× efek Razia atau Meja Hijau.' },
  { code: 'BMN-KS-03', name: 'Gratis Tol', effect: 'Lewat 1× tol tanpa bayar.' },
];

export interface PawnInfo {
  id: 'ojol' | 'pns' | 'mahasiswa' | 'emak' | 'buzzer' | 'sultan';
  name: string;
  color: string;
  bio: string;
}

export const PAWNS: PawnInfo[] = [
  { id: 'ojol', name: 'Ojol', color: '#1F8A70', bio: 'Tahu semua jalan pintas, kecuali jalan menuju tarif yang adil.' },
  { id: 'pns', name: 'PNS', color: '#B08D57', bio: 'Seragam rapi, map biru, dan stempel yang selalu bilang "besok saja".' },
  { id: 'mahasiswa', name: 'Mahasiswa Abadi', color: '#E3B23C', bio: 'Semester 14. Skripsi revisi ke-27, masih semangat.' },
  { id: 'emak', name: 'Emak-emak Matic', color: '#C2185B', bio: 'Sein kiri menyala, belok kanan. Selalu benar di jalan.' },
  { id: 'buzzer', name: 'Buzzer', color: '#4C5BD4', bio: 'Satu orang, seribu akun. Siap membela siapa pun yang bayar.' },
  { id: 'sultan', name: 'Sultan Medsos', color: '#D4AF37', bio: 'Pamer tiap hari, ring light selalu menyala.' },
];
