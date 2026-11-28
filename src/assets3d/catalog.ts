// ─── Katalog aset 3D per kategori (dipakai galeri Info) ──────────────────────

import * as THREE from 'three';
import { PORTRAITS } from '../assets2d/banknoteArt';
import { cardArt } from '../assets2d/cardArt';
import { BREAK_RULES, DENOMINATIONS, STARTING_NOTES } from '../content/money';
import { landmarkArt } from '../assets2d/landmarks';
import {
  BUILDING_LEVELS, CORNERS, JALUR_TIKUS, KEEP_CARDS, MUSIBAH_CARDS, PAWNS, PROPERTIES, SIDE_SPECIALS, STARTING_MONEY, TAKDIR_CARDS,
  RENT_PERCENT, formatRupiah, rentFor, tilesOfKind,
  type Property, type SideKind,
} from '../content/gameContent';
import type { SpeakerId } from '../content/characters';
import { deedSpec, fateCardSpec, type DeckKind } from './art';
import {
  createBankCounter, createBanknote, createBoard, createCornerTile, createMoneyBundle, createDeedCard, createDie, createFateCard, createKasNegara, createKeepCard,
  createJalurTikus, createKontrakan, createPawn, createPropertyTile, createRuko, createRumahSultan, createSpecialTile,
  createTollGate, createVacantLot,
} from './models';

export interface AssetStat {
  label: string;
  value: string;
  highlight?: boolean;
  wide?: boolean;
}

export interface AssetInfo {
  code: string;
  category: string;
  name: string;
  desc: string;
  stats: () => AssetStat[];
  /** Ilustrasi 2D (SVG) untuk ditampilkan di panel. */
  art?: () => string;
  /** Kalimat yang diucapkan karakter pemandu saat aset dipilih. */
  guide?: () => string;
  speaker?: SpeakerId;
  /** Petak properti: pasang bangunan level 0–3. */
  level?: { get: () => number; set: (level: number) => void };
  /** Kartu: ganti isi kartu yang ditampilkan. */
  cycle?: { count: number; get: () => number; set: (i: number) => void };
}

export interface CatalogEntry {
  object: THREE.Group;
  info: AssetInfo;
}

export interface AssetCategory {
  id: string;
  name: string;
  desc: string;
  guide: string;
  speaker: SpeakerId;
  cols: number;
  dx: number;
  dz: number;
  build: () => CatalogEntry[];
}

export const GALLERY_GREETING =
  'Selamat datang di Gudang Aset, Warga! Saya Pak Bowo. Klik barang mana saja, nanti saya jelaskan. Urusan duit, Mbak Sari dari Bank Patungan yang pegang.';

const s = (label: string, value: string, extra: Partial<AssetStat> = {}): AssetStat => ({ label, value, ...extra });

function propertyStats(p: Property, level?: number): AssetStat[] {
  return [
    s('Petak', `#${p.index}`),
    s('Wilayah', p.region.name),
    s('Harga tanah', formatRupiah(p.price)),
    ...BUILDING_LEVELS.map((l, i) => s(`Sewa · ${l}`, formatRupiah(rentFor(p, i)), { highlight: i === level })),
    s('Biaya bangunan', `${formatRupiah(p.region.buildCost)} / level`),
  ];
}

function fateCardEntry(kind: DeckKind): CatalogEntry {
  const deck = kind === 'takdir' ? TAKDIR_CARDS : MUSIBAH_CARDS;
  let index = 0;
  const model = createFateCard(kind, deck[0]);
  return {
    object: model.group,
    info: {
      code: kind === 'takdir' ? 'BMN-KT-01' : 'BMN-KT-02',
      category: 'Kartu',
      name: kind === 'takdir' ? 'Kartu Takdir' : 'Kartu Musibah',
      desc: kind === 'takdir'
        ? 'Umumnya menguntungkan, tapi sebagian berisiko di angka 1–2. Ambil kartu, lalu Lempar Nasib dengan 1 dadu.'
        : 'Merugikan. Angka 5–6 berarti dampak paling ringan. Kena Gusur mengubah salah satu propertimu menjadi tol permanen.',
      stats: () => {
        const c = deck[index];
        return [
          s('Judul', c.title),
          s('Dadu 1–2', c.tiers[0], { wide: true }),
          s('Dadu 3–4', c.tiers[1], { wide: true }),
          s('Dadu 5–6', c.tiers[2], { wide: true }),
        ];
      },
      art: () => cardArt(deck[index].id),
      speaker: 'rt',
      guide: () => {
        const c = deck[index];
        return `Kartu ${c.title}. Kalau dadunya 1 atau 2: ${c.tiers[0]} Kalau 5 atau 6: ${c.tiers[2]}`;
      },
      cycle: {
        count: deck.length,
        get: () => index,
        set: i => {
          index = i;
          model.setFace(fateCardSpec(kind, deck[i]));
        },
      },
    },
  };
}

function deedEntry(): CatalogEntry {
  let index = PROPERTIES.length - 1;
  const model = createDeedCard(PROPERTIES[index]);
  return {
    object: model.group,
    info: {
      code: 'BMN-KT-03',
      category: 'Kartu',
      name: 'Sertifikat Tanah',
      desc: 'Bukti kepemilikan properti, satu untuk tiap kota. Berlaku sampai digusur.',
      stats: () => propertyStats(PROPERTIES[index]),
      art: () => landmarkArt(PROPERTIES[index].name),
      speaker: 'bank',
      guide: () => {
        const p = PROPERTIES[index];
        return `Sertifikat ${p.name}, Kak. Harga tanahnya ${formatRupiah(p.price)}. Kalau sudah jadi Rumah Sultan, sewanya ${formatRupiah(rentFor(p, 3))}. Simpan baik-baik, berlaku sampai digusur.`;
      },
      cycle: {
        count: PROPERTIES.length,
        get: () => index,
        set: i => {
          index = i;
          model.setFace(deedSpec(PROPERTIES[i]));
        },
      },
    },
  };
}

const PAWN_QUIPS: Record<string, string> = {
  ojol: 'Pak Ojol ini hafal semua jalan pintas. Sayang, jalan menuju tarif yang adil belum ketemu.',
  pns: 'Ini Pak PNS. Datang tepat waktu, stempelnya selalu bilang besok saja. Warga teladan.',
  mahasiswa: 'Mahasiswa Abadi, semester empat belas. Skripsinya revisi terus, semangatnya juga terus.',
  emak: 'Emak-emak Matic. Sein kiri, belok kanan. Jangan dibantah, emak selalu benar.',
  buzzer: 'Ini Buzzer. Satu orang, seribu akun. Siap membela siapa saja, asal ada transferan.',
  sultan: 'Sultan Medsos. Pamer tiap hari, ring light tidak pernah mati. Sumber dananya? Rahasia.',
};

const CORNER_QUIPS: Record<string, string> = {
  'Hari Gajian': 'Hari Gajian! Terima satu setengah juta, sekalian izin bangun. Nikmati selagi belum dipotong.',
  'Hotel Prodeo': 'Hotel Prodeo. Menginap gratis, tapi propertimu dibekukan. Kecuali sanggup bayar Sel Mewah.',
  'Kantor Kelurahan': 'Kantor Kelurahan, kantor saya juga. Uang pelicin lima ratus ribu. Itu bukan pungli, itu uang terima kasih.',
  'Meja Hijau': 'Meja Hijau. Lempar dadu, vonis ditentukan nasib. Angka besar? Bebas, malah dapat uang terima kasih.',
  'Posko Bansos': 'Posko Bansos. Kalau apes, bansosnya malah nyasar ke pemain paling kaya. Sudah biasa, Warga.',
  'Lapor SPT': 'Lapor SPT. Makin banyak properti, makin besar pajaknya. Yang tidak punya apa-apa juga tetap ditagih.',
};

const KEEP_QUIPS: Record<string, string> = {
  'BMN-KS-01': 'Kartu Orang Dalam. Masuk Hotel Prodeo? Tenang, kenal orang dalam, langsung keluar.',
  'BMN-KS-02': 'Kartu Kebal Hukum. Razia lewat, Meja Hijau lewat. Hukum memang tajam ke bawah.',
  'BMN-KS-03': 'Kartu Gratis Tol. Lewat tol sekali tanpa bayar. Mbak Sari pasti kecewa.',
};

export const ASSET_CATEGORIES: AssetCategory[] = [
  {
    id: 'bangunan',
    name: 'Bangunan',
    desc: 'Tiga level bangunan, tanah kosong, gerbang tol, dan Kas Negara. Contoh angka memakai Jakarta (harga tanah Rp 4 jt).',
    guide: 'Di rak ini ada tanah dan bangunan, Kak. Semua bisa dibeli, asal saldo cukup. Biaya admin? Nanti kita bicarakan.',
    speaker: 'bank',
    cols: 3, dx: 3.3, dz: 3.2,
    build: () => [
      { object: createVacantLot(), info: { code: 'BMN-BG-00', category: 'Bangunan', name: 'Tanah Kosong', desc: 'Properti yang sudah dibeli tapi belum dibangun. Sewa dasar = ' + RENT_PERCENT + ' harga tanah.', stats: () => [s('Sewa', '1× sewa dasar'), s('Contoh Jakarta', formatRupiah(rentFor(PROPERTIES.find(p => p.name === 'Jakarta')!, 0))), s('Bonus Dinasti', '2× jika satu wilayah dikuasai')], speaker: 'bank', guide: () => 'Tanah kosong, Kak. Sewanya dua puluh persen dari harga tanah. Kuasai satu wilayah penuh, sewanya dobel. Namanya Bonus Dinasti.' } },
      { object: createKontrakan(), info: { code: 'BMN-BG-01', category: 'Bangunan · Level 1', name: 'Kontrakan', desc: 'Bangunan level 1. Hanya bisa dibangun saat lewat atau berhenti di Hari Gajian.', stats: () => [s('Sewa', '3× sewa dasar'), s('Contoh Jakarta', formatRupiah(rentFor(PROPERTIES.find(p => p.name === 'Jakarta')!, 1))), s('Biaya', 'Rp 500 rb – 1,5 jt per wilayah')], speaker: 'bank', guide: () => 'Kontrakan, level satu. Sewanya tiga kali lipat. Ingat ya Kak, bangun cuma boleh pas Hari Gajian.' } },
      { object: createRuko(), info: { code: 'BMN-BG-02', category: 'Bangunan · Level 2', name: 'Ruko', desc: 'Bangunan level 2. Maksimal naik 1 level per properti setiap gajian (usulan).', stats: () => [s('Sewa', '6× sewa dasar'), s('Contoh Jakarta', formatRupiah(rentFor(PROPERTIES.find(p => p.name === 'Jakarta')!, 2))), s('Biaya', 'sama dengan level sebelumnya')], speaker: 'bank', guide: () => 'Ruko, level dua. Sewanya enam kali lipat. Tokonya buka tutup sesuka hati, tapi sewanya jalan terus.' } },
      { object: createRumahSultan(), info: { code: 'BMN-BG-03', category: 'Bangunan · Level 3', name: 'Rumah Sultan', desc: 'Level tertinggi. Sumber dana jangan ditanya.', stats: () => [s('Sewa', '10× sewa dasar'), s('Contoh Jakarta', formatRupiah(rentFor(PROPERTIES.find(p => p.name === 'Jakarta')!, 3))), s('Jual ke bank', '50% biaya bangunan')], speaker: 'bank', guide: () => 'Rumah Sultan, level tertinggi! Sewanya sepuluh kali lipat. Asal-usul dananya tidak perlu dijelaskan ke bank. Kami percaya kok, Kak.' } },
      { object: createTollGate(), info: { code: 'BMN-BG-04', category: 'Infrastruktur', name: 'Gerbang Tol', desc: 'Dua tol permanen sejak awal. Tol baru muncul dari kartu Musibah Kena Gusur: salah satu properti milik pemain jadi tol sampai permainan selesai, tanpa ganti rugi.', stats: () => [s('Tarif', 'Rp 300 rb × tol aktif'), s('Uang tol', 'masuk bank'), s('Efek', 'teleport ke tol berikutnya'), s('Korban gusur', 'tidak dapat apa-apa')], speaker: 'bank', guide: () => 'Gerbang tol. Mendarat di sini bayar tarif ke bank, lalu langsung teleport ke tol berikutnya. Makin banyak tol, makin mahal tarifnya. Terima kasih atas kontribusinya, Kak.' } },
      { object: createKasNegara(), info: { code: 'BMN-BG-05', category: 'Fasilitas', name: 'Kas Negara', desc: 'Semua denda, pajak, dan pungutan menumpuk di sini, di tengah papan.', stats: () => [s('Diisi dari', 'denda, pajak, pungutan'), s('Diambil lewat', 'Posko Bansos 5–6, Pemutihan Pajak')], speaker: 'rt', guide: () => 'Ini Kas Negara. Semua denda dan pungutan masuk sini. Isinya tidak dijamin utuh. Kadang bocor sedikit.' } },
    ],
  },
  {
    id: 'pion',
    name: 'Pion',
    desc: 'Enam karakter pemain. Warna alas = warna pemain di papan dan di panel.',
    guide: 'Ini warga-warga kita. Ada Ojol, PNS, Mahasiswa Abadi, sampai Sultan Medsos. Kalau pindah domisili, jangan lupa lapor RT.',
    speaker: 'rt',
    cols: 3, dx: 2.1, dz: 2.4,
    build: () => PAWNS.map((p, i) => {
      const object = createPawn(p.id);
      object.scale.setScalar(1.6);
      return { object, info: { code: `BMN-PN-0${i + 1}`, category: 'Pion', name: p.name, desc: p.bio, stats: () => [s('Warna pemain', p.color.toUpperCase()), s('Modal awal', formatRupiah(STARTING_MONEY))], speaker: 'rt' as const, guide: () => PAWN_QUIPS[p.id] } };
    }),
  },
  {
    id: 'kartu',
    name: 'Kartu & Dadu',
    desc: 'Dek Takdir dan Musibah (16 + 16), sertifikat tanah, kartu simpan, dan dadu. Pilih kartu lalu ganti isinya dengan tombol panah.',
    guide: 'Kartu Takdir dan Musibah. Ambil kartunya, lempar satu dadu. Makin besar angkanya, makin beruntung. Namanya juga nasib, Warga.',
    speaker: 'rt',
    cols: 3, dx: 2.1, dz: 2.5,
    build: () => [
      fateCardEntry('takdir'),
      fateCardEntry('musibah'),
      deedEntry(),
      ...KEEP_CARDS.map(k => ({
        object: createKeepCard(k.code, k.name, k.effect).group,
        info: { code: k.code, category: 'Kartu simpan', name: k.name, desc: `${k.effect} Didapat dari kartu Takdir.`, stats: () => [s('Dipakai', 'sekali, lalu dibuang'), s('Bisa ditukar', 'belum (fase berikutnya)')], art: () => cardArt(k.code), speaker: 'rt' as const, guide: () => KEEP_QUIPS[k.code] },
      })),
      { object: createDie('jalan'), info: { code: 'BMN-DD-01', category: 'Dadu', name: 'Dadu Jalan A', desc: 'Dua dadu untuk bergerak. Kembar = giliran lagi, kembar 3× masuk Hotel Prodeo.', stats: () => [s('Jumlah', '2 dadu'), s('Dipakai untuk', 'gerak & keluar penjara')], speaker: 'rt', guide: () => 'Dadu jalan. Kembar dapat giliran lagi. Tapi kalau kembar tiga kali, dicurigai main curang. Langsung ke Hotel Prodeo.' } },
      { object: createDie('jalan'), info: { code: 'BMN-DD-02', category: 'Dadu', name: 'Dadu Jalan B', desc: 'Pasangan Dadu Jalan A.', stats: () => [s('Jumlah', '2 dadu'), s('Dipakai untuk', 'gerak & keluar penjara')], speaker: 'rt', guide: () => 'Ini pasangannya. Dadu juga butuh teman, Warga.' } },
      { object: createDie('nasib'), info: { code: 'BMN-DD-03', category: 'Dadu · usulan', name: 'Dadu Nasib', desc: 'Satu dadu khusus untuk Lempar Nasib. Warna titik = tingkat dampak, jadi pemain langsung paham hasilnya.', stats: () => [s('Merah', '1–2'), s('Kuning', '3–4'), s('Hijau', '5–6')], speaker: 'rt', guide: () => 'Dadu Nasib. Merah berarti apes, kuning lumayan, hijau beruntung. Hidup memang soal warna.' } },
    ],
  },
  {
    id: 'uang',
    name: 'Uang',
    desc: 'Tujuh pecahan uang kertas Bank Patungan, segepok uang, dan loket bank. Makin besar nominalnya, makin elite tokohnya. Coba tab Simulasi Uang untuk melihat uangnya berpindah tangan.',
    guide: 'Ini uang kertas Bank Patungan, Kak. Dari Tukang Parkir sampai Konglomerat. Mau tukar uang kecil? Silakan ke loket saya.',
    speaker: 'bank',
    cols: 4, dx: 2.0, dz: 1.5,
    build: () => {
      const notes: CatalogEntry[] = DENOMINATIONS.map((d, i) => {
        const g = new THREE.Group();
        g.add(createBanknote(d.value));
        return {
          object: g,
          info: {
            code: `BMN-UK-0${i + 1}`,
            category: 'Uang kertas',
            name: formatRupiah(d.value),
            desc: `Bergambar ${d.figure}. ${d.quip}`,
            stats: () => [
              s('Nilai', formatRupiah(d.value)),
              s('Tokoh', d.figure),
              s('Tukar ke', BREAK_RULES[d.value] ? BREAK_RULES[d.value].map(formatRupiah).join(' + ') : 'pecahan terkecil'),
              s('Di dompet awal', `${STARTING_NOTES[d.value] ?? 0} lembar`),
            ],
            art: () => PORTRAITS[d.portrait],
            speaker: 'bank' as const,
            guide: () => `Uang ${formatRupiah(d.value)}, gambarnya ${d.figure}. ${d.quip}`,
          },
        };
      });
      const bundles: CatalogEntry[] = [50_000, 500_000, 5_000_000].map((v, i) => ({
        object: createMoneyBundle(v, 20),
        info: {
          code: `BMN-UG-0${i + 1}`, category: 'Segepok uang', name: `Segepok ${formatRupiah(v)}`,
          desc: `Dua puluh lembar ${formatRupiah(v)} diikat kertas. Total ${formatRupiah(v * 20)}.`,
          stats: () => [s('Isi', '20 lembar'), s('Total', formatRupiah(v * 20))],
          speaker: 'bank' as const,
          guide: () => `Segepok ${formatRupiah(v * 20)}. Kalau Kakak bawa segini ke loket, saya tidak akan tanya dari mana.`,
        },
      }));
      return [...notes, ...bundles, {
        object: createBankCounter(),
        info: {
          code: 'BMN-UB-01', category: 'Fasilitas', name: 'Loket Bank Patungan',
          desc: 'Tempat membayar ke bank (beli tanah, bangun, tarif tol) dan menukar uang ke pecahan kecil. Bank selalu punya uang pas.',
          stats: () => [s('Melayani', 'bayar, tukar, gaji'), s('Persediaan', 'tak terbatas'), s('Biaya admin', 'menyusul')],
          speaker: 'bank' as const,
          guide: () => 'Selamat datang di loket Bank Patungan. Bayar, tukar uang, terima gaji, semua di sini. Biaya admin? Menyusul, Kak.',
        },
      }];
    },
  },
  {
    id: 'petak',
    name: 'Petak Properti',
    desc: '24 kota di 6 wilayah (kolom = wilayah). Pilih petak lalu coba pasang bangunan untuk melihat sewanya.',
    guide: 'Dua puluh empat kota siap dijual, Kak. Harganya makin mahal menuju Jakarta. Pilih petaknya, coba pasang bangunan, nanti saya hitungkan sewanya.',
    speaker: 'bank',
    cols: 6, dx: 1.4, dz: 2.0,
    build: () => {
      const out: CatalogEntry[] = [];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          const pi = col * 4 + row;
          const p = PROPERTIES[pi];
          const tile = createPropertyTile(p);
          out.push({
            object: tile.group,
            info: {
              code: `BMN-PP-${String(pi + 1).padStart(2, '0')}`,
              category: `Petak properti · ${p.region.name}`,
              name: p.name,
              desc: `Properti di wilayah ${p.region.name}. Kuasai keempat kota di wilayah ini untuk Bonus Dinasti.`,
              stats: () => propertyStats(p, tile.level),
              art: () => landmarkArt(p.name),
              speaker: 'bank',
              guide: () => {
                const lv = tile.level;
                const rent = lv > 0 ? `Dengan ${BUILDING_LEVELS[lv]}, sewanya ${formatRupiah(rentFor(p, lv))}.` : `Sewa tanah kosongnya ${formatRupiah(rentFor(p, 0))}.`;
                return `${p.name}, ${p.region.name}. Harga tanahnya ${formatRupiah(p.price)}. ${rent} Mau saya proseskan, Kak?`;
              },
              level: { get: () => tile.level, set: l => tile.setLevel(l) },
            },
          });
        }
      }
      return out;
    },
  },
  {
    id: 'spesial',
    name: 'Petak Spesial',
    desc: 'Enam petak sudut di tiap ujung heksagon, Jalur Tikus di tengah papan, dan lima jenis petak khusus di sisi papan.',
    guide: 'Petak-petak spesial. Ada Hari Gajian, Hotel Prodeo, Meja Hijau, dan Kantor Kelurahan. Tenang, urusan lancar asal ada pengertian.',
    speaker: 'rt',
    cols: 6, dx: 2.35, dz: 2.6,
    build: () => [
      ...CORNERS.map((c, i) => ({
        object: createCornerTile(c),
        info: { code: `BMN-PS-0${i + 1}`, category: `Petak sudut · #${c.index}`, name: c.name, desc: c.rule, stats: () => [s('Posisi', `petak ${c.index}`), s('Ringkas', c.short, { wide: true })], speaker: 'rt' as const, guide: () => CORNER_QUIPS[c.name] ?? c.rule },
      })),
      {
        object: createJalurTikus(),
        info: {
          code: 'BMN-PS-07', category: 'Tengah papan', name: JALUR_TIKUS.name, desc: JALUR_TIKUS.rule,
          stats: () => [s('Posisi', 'tengah papan, di luar lintasan'), s('Cara masuk', 'kartu Takdir Ditawari Jalur Tikus'), s('Efek', 'giliran berikutnya pilih petak bebas')],
          art: () => cardArt('jalur-tikus'),
          speaker: 'rt' as const,
          guide: () => 'Jalur Tikus. Ssst, jangan bilang-bilang. Masuk lewat sini, giliran berikutnya bebas muncul di petak mana saja. Tanpa antre, tanpa kocok dadu.',
        },
      },
      ...(Object.keys(SIDE_SPECIALS) as SideKind[]).map((k, i) => {
        const sp = SIDE_SPECIALS[k];
        const idx = tilesOfKind(k);
        return {
          object: createSpecialTile(k),
          info: { code: `BMN-PK-0${i + 1}`, category: 'Petak khusus', name: sp.name, desc: sp.desc, stats: () => [s('Jumlah di papan', String(idx.length)), s('Posisi', `petak ${idx.join(', ')}`)], speaker: (k === 'tol' ? 'bank' : 'rt') as SpeakerId, guide: () => sp.desc },
        };
      }),
    ],
  },
  {
    id: 'papan',
    name: 'Papan',
    desc: 'Susunan papan heksagon 48 petak, lengkap dengan 2 tol permanen, Kas Negara di tengah, dan pion antre di depan Hari Gajian.',
    guide: 'Inilah papan kita, Warga! Enam wilayah, empat puluh delapan petak, satu nasib. Mulai dari Hari Gajian, jalan searah jarum jam.',
    speaker: 'rt',
    cols: 1, dx: 0, dz: 0,
    build: () => [{
      object: createBoard({ withPawns: true }).group,
      info: {
        code: 'BMN-PB-01',
        category: 'Papan',
        name: 'Papan Heksagon',
        desc: 'Searah jarum jam dari Hari Gajian: Sumatra, Kalimantan, Sulawesi, Bali & Nusa Tenggara, Maluku & Papua, lalu Jawa. Harga naik sampai Jakarta.',
        stats: () => [s('Total petak', '48'), s('Properti', '24'), s('Takdir / Musibah', '6 / 6'), s('Razia', '2'), s('Potongan Iuran', '2'), s('Tol permanen', '2 (petak 12 & 36)'), s('Sudut', '6')],
        speaker: 'rt',
        guide: () => 'Sumatra, Kalimantan, Sulawesi, Bali dan Nusa Tenggara, Maluku dan Papua, lalu Jawa. Makin dekat ke Jakarta, makin mahal. Begitulah, Warga.',
      },
    }],
  },
];
