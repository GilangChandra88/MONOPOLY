# Game Design Document — "Tanah Air Mata" (judul kerja)

> Board game online bertema satir Indonesia. Diadaptasi dari *konsep* board game satir
> (papan per wilayah, petak satir, kartu dengan tingkat dampak dari dadu), tetapi semua
> nama, teks kartu, ilustrasi, dan susunan papan adalah buatan kita sendiri.

**Legenda status:** ✅ sudah disepakati · 🟡 usulan, menunggu konfirmasi · 🔵 fase berikutnya

---

## 0. Prinsip Desain

1. **Online saja** ✅ — 2–6 pemain per room, tanpa mode hotseat.
2. **Satu mekanik khas: "Lempar Nasib"** — banyak kejadian diselesaikan dengan **1 dadu** ✅
   yang dibagi 3 tingkat: **1–2 / 3–4 / 5–6**. Aturan baku: **makin tinggi angka, makin beruntung**
   untuk pemain yang melempar. 🟡
3. **Satir menyasar sistem & fenomena**, bukan tokoh nyata, partai, suku, atau daerah tertentu.
   Nama daerah dipakai sebagai lokasi, bukan bahan ejekan.
4. **Cepat & tidak macet** — ada timer giliran, batas ronde, dan aksi otomatis saat pemain AFK.

---

## 1. Judul & Identitas 🟡

| Opsi | Catatan |
|---|---|
| **Tanah Air Mata** | Plesetan "Tanah Air". Pilihan judul kerja. |
| Negeri Wacana | Satir janji yang tak kunjung jadi |
| Rakyat Patungan | Nyambung dengan lelucon mata uang (lihat §5) |

---

## 2. Papan (Map)

### 2.1 Bentuk ✅/🟡
- **Segi enam (heksagon)**: 6 sisi = 6 wilayah, 6 sudut = 6 petak spesial. 🟡
  (Berbeda dari referensi yang segi lima; enam wilayah juga lebih mewakili Indonesia.)
- **48 petak** total: 6 sudut + 6 sisi × 7 petak.
- Tiap sisi: **4 properti + 1 Takdir + 1 Musibah + 1 petak khusus**.
- Urutan harga naik searah jarum jam, berakhir di Jawa ("semua jalan menuju Jakarta").

### 2.2 Daftar Petak

| # | Petak | Tipe | Wilayah |
|---|---|---|---|
| 0 | **HARI GAJIAN** | Sudut (Start) | — |
| 1 | Bengkulu | Properti | Sumatra |
| 2 | Takdir | Kartu | |
| 3 | Jambi | Properti | Sumatra |
| 4 | Razia | Khusus | |
| 5 | Padang | Properti | Sumatra |
| 6 | Musibah | Kartu | |
| 7 | Medan | Properti | Sumatra |
| 8 | **HOTEL PRODEO** | Sudut (Lapas) | — |
| 9 | Palangka Raya | Properti | Kalimantan |
| 10 | Musibah | Kartu | |
| 11 | Banjarmasin | Properti | Kalimantan |
| 12 | **Gerbang Tol** (permanen) | Tol | |
| 13 | Pontianak | Properti | Kalimantan |
| 14 | Takdir | Kartu | |
| 15 | Balikpapan | Properti | Kalimantan |
| 16 | **KANTOR KELURAHAN** | Sudut | — |
| 17 | Kendari | Properti | Sulawesi |
| 18 | Takdir | Kartu | |
| 19 | Palu | Properti | Sulawesi |
| 20 | Potongan Iuran | Khusus | |
| 21 | Manado | Properti | Sulawesi |
| 22 | Musibah | Kartu | |
| 23 | Makassar | Properti | Sulawesi |
| 24 | **MEJA HIJAU** | Sudut (Pengadilan) | — |
| 25 | Kupang | Properti | Bali & Nusa Tenggara |
| 26 | Musibah | Kartu | |
| 27 | Labuan Bajo | Properti | Bali & Nusa Tenggara |
| 28 | Razia | Khusus | |
| 29 | Mandalika | Properti | Bali & Nusa Tenggara |
| 30 | Takdir | Kartu | |
| 31 | Denpasar | Properti | Bali & Nusa Tenggara |
| 32 | **POSKO BANSOS** | Sudut | — |
| 33 | Ternate | Properti | Maluku & Papua |
| 34 | Takdir | Kartu | |
| 35 | Ambon | Properti | Maluku & Papua |
| 36 | **Gerbang Tol** (permanen) | Tol | |
| 37 | Jayapura | Properti | Maluku & Papua |
| 38 | Musibah | Kartu | |
| 39 | Raja Ampat | Properti | Maluku & Papua |
| 40 | **LAPOR SPT** | Sudut (Pajak) | — |
| 41 | Yogyakarta | Properti | Jawa |
| 42 | Takdir | Kartu | |
| 43 | Surabaya | Properti | Jawa |
| 44 | Potongan Iuran | Khusus | |
| 45 | Bandung | Properti | Jawa |
| 46 | Musibah | Kartu | |
| 47 | Jakarta | Properti | Jawa |

**Rekap jumlah:** 24 properti · 5 Takdir · 5 Musibah · 2 Berita Nasional (petak 14 & 38) · 2 Razia · 2 Tol permanen · 2 Potongan Iuran · 6 sudut.

### 2.3 Petak Sudut

| Petak | Efek |
|---|---|
| **HARI GAJIAN** | Lewat/berhenti: terima **gaji Rp 1,5 jt**. Membuka **Izin Bangun** ✅ (lihat §3.3). |
| **HOTEL PRODEO** (Lapas) | Sekadar mampir = tidak terjadi apa-apa. Kalau dijebloskan, lihat §4. |
| **KANTOR KELURAHAN** | Bayar **uang pelicin Rp 500 rb** ke Kas Negara. "Urusan lancar, asal ada pengertian." |
| **MEJA HIJAU** (Pengadilan) | 🎲 **Lempar Nasib**: 1–2 → divonis, masuk Hotel Prodeo + denda Rp 1 jt · 3–4 → denda Rp 1 jt · 5–6 → bebas + "uang terima kasih" Rp 500 rb. |
| **POSKO BANSOS** | 🎲 1–2 → *salah sasaran*: **pemain terkaya** dapat Rp 1 jt dari bank · 3–4 → kamu dapat sembako Rp 500 rb · 5–6 → kamu dapat **50% Kas Negara** (minimal Rp 1 jt). |
| **LAPOR SPT** (Pajak tahunan) | Bayar **Rp 200 rb per properti + Rp 100 rb per bangunan**, minimal Rp 300 rb ("rakyat kecil tetap ditagih"). |

### 2.4 Petak Khusus (di sisi)

| Petak | Efek |
|---|---|
| **Razia** (×2) | 🎲 1–2 → ikut sidang, bayar Rp 1 jt · 3–4 → tilang Rp 500 rb · 5–6 → "damai di tempat" Rp 250 rb. |
| **Potongan Iuran** (×2) | Potong **5% uang tunai** (minimal Rp 200 rb) untuk "iuran wajib yang manfaatnya entah kapan". |
| **Gerbang Tol** (×2, permanen) | Ada sejak awal permainan ✅. Bayar tarif → teleport (lihat §6). |

---

## 3. Properti & Bangunan

### 3.1 Tingkat Bangunan ✅ (3 level) — nama 🟡

| Level | Nama | Sewa |
|---|---|---|
| 0 | Tanah Kosong | 1× sewa dasar |
| 1 | **Kontrakan** | 3× |
| 2 | **Ruko** | 6× |
| 3 | **Rumah Sultan** | 10× |

**Sewa dasar = 10% harga tanah.** Biaya setiap level sama dalam satu wilayah.

### 3.2 Daftar Harga 🟡 (angka awal, diseimbangkan lewat simulasi)

| Wilayah | Properti → harga tanah | Biaya bangunan / level |
|---|---|---|
| Sumatra | Bengkulu 1,0 · Jambi 1,0 · Padang 1,2 · Medan 1,2 jt | Rp 500 rb |
| Kalimantan | Palangka Raya 1,4 · Banjarmasin 1,4 · Pontianak 1,6 · Balikpapan 1,6 jt | Rp 500 rb |
| Sulawesi | Kendari 1,8 · Palu 1,8 · Manado 2,0 · Makassar 2,0 jt | Rp 1 jt |
| Bali & Nusa Tenggara | Kupang 2,2 · Labuan Bajo 2,2 · Mandalika 2,4 · Denpasar 2,6 jt | Rp 1 jt |
| Maluku & Papua | Ternate 2,6 · Ambon 2,8 · Jayapura 2,8 · Raja Ampat 3,0 jt | Rp 1,5 jt |
| Jawa | Yogyakarta 3,2 · Surabaya 3,4 · Bandung 3,6 · Jakarta 4,0 jt | Rp 1,5 jt |

Contoh Jakarta (Rp 4 jt): kosong 400 rb · Kontrakan 1,2 jt · Ruko 2,4 jt · Rumah Sultan 4 jt.

### 3.3 Aturan Bangun ✅
- Membangun **hanya boleh saat lewat atau berhenti di HARI GAJIAN** ✅, tanpa syarat menguasai wilayah ✅.
- Dalam satu Izin Bangun: boleh membangun di properti mana pun milikmu, **maksimal +1 level per properti**. 🟡
- Izin Bangun digunakan di akhir giliran itu (supaya animasi gerak tidak terputus), lalu hangus. 🟡

### 3.4 Bonus Dinasti 🟡
Menguasai **seluruh properti di satu wilayah** → sewa tanah kosong di wilayah itu **2×**.
Properti yang sudah menjadi Tol tidak dihitung (wilayah itu cukup dikuasai sisanya).

### 3.5 Jual Aset
- Jual bangunan ke bank: **50% biaya bangunan**, boleh kapan saja di giliran sendiri atau saat harus membayar.
- Jual tanah ke bank: **50% harga tanah** (bangunannya harus dijual dulu).
- Properti yang belum dibeli **tidak dilelang**. 🟡 (Lelang bisa ditambah di 🔵 fase berikutnya.)

---

## 4. Hotel Prodeo (Lapas)

**Cara masuk:** vonis Meja Hijau, kartu, atau **dadu kembar 3× berturut-turut** ("dicurigai main curang").

**Cara keluar:**
- Lempar **dadu kembar** (maksimal 3 percobaan), atau
- Bayar **Rp 1 jt** ke Kas Negara, atau
- Pakai kartu simpan **Orang Dalam**.
- Gagal di percobaan ke-3 → wajib bayar, lalu jalan sesuai dadu.

**Selama di dalam: semua propertimu dibekukan** — tidak menerima sewa. ✅
**Sel Mewah** 🟡: bayar **Rp 500 rb per giliran** supaya sewa tetap mengalir. Satir sel mewah napi berduit.

---

## 5. Uang & Ekonomi

| Item | Nilai 🟡 |
|---|---|
| Mata uang | Rupiah — tagline *"Rp: Rakyat Patungan"* |
| Modal awal | **Rp 10 jt** |
| Gaji (Hari Gajian) | **Rp 1,5 jt** |
| Denda keluar Lapas | Rp 1 jt |
| Sel Mewah | Rp 500 rb / giliran |
| Uang pelicin (Kelurahan) | Rp 500 rb |
| Potongan Iuran | 5% uang tunai, minimal Rp 200 rb |
| Lapor SPT | Rp 200 rb/properti + Rp 100 rb/bangunan, minimal Rp 300 rb |
| Biaya Tol | Rp 300 rb × jumlah tol aktif |
| Format tampilan | `Rp 1,5 jt` / `Rp 250 rb` |

### 5.1 Uang kertas Bank Patungan 🟡
Uang dipegang sebagai **lembaran nyata**, bukan sekadar angka. Tokohnya arketipe satir: makin besar
nominalnya, makin "elite" tokohnya.

| Pecahan | Tokoh | Tukar ke (di bank) | Dompet awal |
|---|---|---|---|
| Rp 50 rb | Tukang Parkir | (terkecil) | 8 lembar |
| Rp 100 rb | Pedagang Gorengan | 2 × 50 rb | 6 |
| Rp 200 rb | Guru Honorer | 2 × 100 rb | 5 |
| Rp 500 rb | Buruh Pabrik | 2 × 200 rb + 100 rb | 4 |
| Rp 1 jt | Selebgram | 2 × 500 rb | 4 |
| Rp 2 jt | Pejabat Daerah | 2 × 1 jt | 1 |
| Rp 5 jt | Konglomerat | 2 × 2 jt + 1 jt | 0 |

Total dompet awal = Rp 10 jt.

### 5.2 Aturan transaksi 🟡
1. Pembayar memilih lembaran **pas** dengan jumlah lembar sesedikit mungkin.
2. Kalau tidak ada uang pas: bayar dengan total terkecil yang cukup, lalu **penerima memberi kembalian**.
3. Kalau penerima tidak punya uang kecil untuk kembalian: penerima **tukar uang di bank** dulu
   (lembar terkecil yang bisa dipecah ditukar lebih dulu, supaya lembar besar tetap utuh).
4. **Bank** selalu punya uang pas (persediaan tak terbatas): membayar gaji dan hadiah, memberi kembalian.
5. Pemain boleh **tukar uang kecil** di bank kapan saja di gilirannya. Biaya admin: tidak ada (untuk sekarang).
6. Semua nominal di game adalah kelipatan Rp 50 rb. **Pembulatan** 🟡: sewa dibulatkan ke kelipatan
   terdekat (contoh: Padang 10% × 1,2 jt = 120 rb → **100 rb**); tagihan persentase (Potongan Iuran,
   Data Bocor) dibulatkan **ke atas**; bagian dari Kas Negara (Posko Bansos, Pemutihan Pajak) **ke bawah**.
   Diterapkan di `rentFor()` dan helper `roundMoney*` di `src/content/gameContent.ts`.

Buku panduan untuk pemain (16 bab) ada di game: Info → **Buku Panduan**, atau tombol **Panduan**.
Isinya dibangkitkan dari data di `src/content/rulebook.ts`, jadi angkanya selalu sama dengan aturan game.

Kode: `src/core/money.ts` (logika murni, sudah dites termasuk 500 transaksi acak) dan
`src/content/money.ts` (data pecahan). Animasi lembaran terbang: `src/components/gallery/MoneySimScene.ts`.

Penjelasan mekanisme setiap kartu ada di `src/content/cardRules.ts`, dan ditampilkan di Info → Daftar Kartu.

**Kas Negara** 🟡 — semua denda, pajak, dan pungutan masuk ke Kas Negara (ditampilkan di
tengah papan). Kas Negara bisa diambil lewat Posko Bansos (5–6) dan kartu Pemutihan Pajak.

---

## 6. Jalan Tol ✅

**Tol permanen:** sejak awal ada **2 Gerbang Tol** di petak 12 dan 36 (sisi berseberangan). ✅

**Tol baru muncul dari kartu Musibah *Kena Gusur*** ✅:
- **Salah satu properti milik pemain itu berubah menjadi Tol selama sisa permainan.** ✅
  Properti mana yang digusur ditentukan Lempar Nasib (lihat M12) 🟡.
- Pemain yang digusur **tidak mendapat apa-apa**: tanah dan semua bangunannya hilang, tanpa ganti rugi. ✅
  Dia malah **harus membayar tarif tol** karena terpaksa masuk tol. ✅
  Dia tidak ikut teleport, karena tidak sedang berdiri di petak itu. 🟡
- Kalau pemain belum punya properti: tetap bayar tarif tol ("kena dampak proyek"). 🟡
- Petak yang sudah jadi Tol tidak bisa dibeli lagi. Bonus Dinasti wilayah itu cukup dengan menguasai sisa propertinya.

**Uang tol masuk ke bank** ✅ (bukan ke Kas Negara, dan tidak ada pemegang konsesi).

**Mendarat di Tol** ✅:
1. Bayar tarif tol ke bank (Rp 300 rb × jumlah tol aktif 🟡).
2. **Teleport ke Tol terdekat di depan** (searah jarum jam). ✅
3. Kalau teleport melewati Hari Gajian → tetap dapat gaji + Izin Bangun. 🟡
4. Tol tujuan **tidak memicu efek lagi**. 🟡

Hanya **mendarat** yang memicu tol; melewatinya tidak.

---

## 6b. Jalur Tikus ✅

Adaptasi mekanik "bulatan ungu" dari game referensi, dengan nama dan konsep satir kita sendiri.

- **Letak:** di tengah papan, **di luar lintasan** (bukan salah satu dari 48 petak). ✅
- **Cara masuk:** hanya lewat kartu Takdir **Ditawari Jalur Tikus** (T14). ✅
- **Efek:** pada giliran berikutnya, pemain **tidak mengocok dadu**. Dia memilih **petak mana pun**
  di papan, lalu efek petak itu berlaku seperti biasa. ✅
- Kalau petak tujuan ada di belakang petak asal (berarti melewati Hari Gajian), tetap dapat gaji + Izin Bangun. 🟡
- Selama di Jalur Tikus, pemain tidak bisa ditagih sewa dan tidak terkena efek petak mana pun. 🟡

---

## 7. Kartu

### 7.1 Mekanik ✅
Mendarat di petak kartu → ambil kartu teratas → baca judul & ancamannya → **lempar 1 dadu** → efek sesuai tingkat.
- **Takdir** (biru): nasib yang belum tentu baik. Tingkat 5–6 menguntungkan, tetapi tingkat 1–2 sering berujung pahit (mis. warisan yang sertifikatnya sudah dibalik nama sepupu).
- **Musibah** (merah/oranye): merugikan; angka 5–6 berarti dampak paling ringan.
- Dek dikocok di awal. Setelah habis, dikocok ulang (kartu simpan yang sedang dipegang pemain tidak ikut).

### 7.2 Kartu Takdir (16) ✅
Takdir **tidak selalu baik**: angka 1–2 sering berarti takdir yang pahit. Sumber data: `src/content/gameContent.ts`.

| # | Judul & lore | 🎲 1–2 | 🎲 3–4 | 🎲 5–6 |
|---|---|---|---|---|
| T1 | **Warisan Tanah Kakek**<br>_Kakek meninggalkan sebidang tanah. Sepupu yang tidak pernah datang lebaran mendadak rajin menelepon._ | Sertifikat sudah dibalik nama sepupu. Bayar notaris Rp 500 rb, dapat nol. | Dapat tanah kosong termurah, gratis. Grup WA keluarga langsung panas. | Pilih tanah kosong mana saja, gratis. Saudara yang lain tidak diajak bicara. |
| T2 | **Lolos CPNS**<br>_Akhirnya orang tua bisa bilang ke tetangga: anaknya kerja di kantor pemerintah._ | Ternyata lewat calo palsu. Uang "jalur khusus" Rp 1 jt hangus. | Lolos, tapi gaji pertama dirapel tiga bulan lagi. +Rp 500 rb. | Lolos murni! SK keluar, gaji ke-13 menanti. +Rp 1,5 jt. |
| T3 | **Viral di Medsos**<br>_Satu video 15 detik mengubah hidupmu. Belum jelas ke arah mana._ | Viral karena dihujat. Video klarifikasi plus materai, Rp 300 rb. | Banjir endorse teh pelangsing. +Rp 1 jt. | Diundang podcast. Tiap pemain nyawer Rp 200 rb. |
| T4 | **THR Cair**<br>_THR baru masuk rekening, daftar keponakan langsung bertambah._ | Habis untuk salam tempel. Bayar tiap pemain Rp 200 rb. | Separuhnya selamat. +Rp 1 jt. | Utuh, plus bonus akhir tahun. +Rp 1,5 jt. |
| T5 | **Menang Giveaway**<br>_"Selamat! Anda terpilih. Silakan transfer biaya admin dulu ya, Kak."_ | Giveaway palsu. "Biaya admin" Rp 500 rb melayang. | Hadiahnya asli: voucher belanja. +Rp 700 rb. | Hadiah utama motor, langsung dijual. +Rp 2 jt. |
| T6 | **Kenal Orang Dalam**<br>_Tidak ada yang tidak bisa, asal tahu harus menelepon siapa._ | Orang dalamnya kena OTT. Kamu ikut diperiksa, kehilangan 1 giliran. | Dapat kartu simpan Orang Dalam. | Orang Dalam plus "uang terima kasih" Rp 1 jt. |
| T7 | **Anak Wisuda Sarjana**<br>_Foto wisuda sudah dibingkai di ruang tamu. Lowongan kerjanya belum ketemu._ | Nganggur, minta modal jualan online. Bayar Rp 800 rb. | Magang tidak dibayar, "demi pengalaman". +Rp 200 rb uang transport. | Langsung diterima kerja (berkat koneksi Pakde). +Rp 1,5 jt. |
| T8 | **Mudik Gratis**<br>_Bus mudik gratis dari sponsor. Logo sponsornya lebih besar dari jendelanya._ | Terjebak macet 20 jam. Kehilangan 1 giliran. | Sampai kampung: pergi ke Hari Gajian. | Pulang bawa amplop dari Pakde: ke Hari Gajian, gaji dibayar 2×. |
| T9 | **Bantuan CSR**<br>_Bantuan dari perusahaan tambang sebelah. Spanduknya lebih besar dari bantuannya._ | Cuma dapat spanduk dan foto bersama. +Rp 100 rb. | 1 bangunan gratis di properti pilihanmu. | 2 bangunan gratis (boleh di properti berbeda). |
| T10 | **Pemutihan Pajak**<br>_Yang taat bayar pajak gigit jari, yang menunggak dapat ampunan._ | Kamu yang taat malah kena denda telat lapor. Bayar Rp 500 rb. | Ikut diputihkan: ambil 25% Kas Negara. | Diputihkan besar-besaran: ambil 50% Kas Negara. |
| T11 | **Ikut Saran Influencer Saham**<br>_"Pasti naik, Kak! Percaya deh." Kata akun yang baru dibuat minggu lalu._ | Nyangkut di pucuk. Rugi Rp 1 jt. | Untung tipis sebelum digoreng lagi. +Rp 500 rb. | Terbang ke bulan! +Rp 2,5 jt. |
| T12 | **Jadi Komisaris**<br>_Tidak perlu pengalaman. Yang penting dulu ikut bantu kampanye._ | Baru seminggu sudah viral, langsung dicopot. Klarifikasi Rp 500 rb. | Gaji dari uang rakyat: tiap pemain bayar kamu Rp 300 rb. | Rangkap jabatan! Tiap pemain bayar kamu Rp 600 rb. |
| T13 | **Tanahmu Dilirik Proyek**<br>_Makelar tanah mendadak ramah. Tiap hari mampir bawa gorengan._ | Harga naik, pajaknya ikut naik. Bayar Rp 200 rb per propertimu. | Boleh jual 1 propertimu ke bank seharga 1,5× harga. | Boleh jual 1 propertimu ke bank seharga 2× harga. |
| T14 | **Ditawari Jalur Tikus**<br>_"Bisa diatur, Bang." Tiga kata paling sakti se-Nusantara._ | Calonya minta lebih: bayar Rp 1 jt, lalu masuk Jalur Tikus. | Bayar calo Rp 500 rb, lalu masuk Jalur Tikus. | Calonya saudara sendiri. Masuk Jalur Tikus gratis. |
| T15 | **Pinjam Mobil Dinas**<br>_Pelat merah di hari libur. Ke mal, katanya rapat koordinasi._ | Ketahuan dipakai liburan, fotonya viral. Denda Rp 500 rb. | Dapat kartu simpan Gratis Tol. | Ngebut lewat tol: pindah ke tol terdekat, teleport gratis. |
| T16 | **Punya Kenalan Aparat**<br>_"Bilang saja kenal sama saya." Kalimat yang lebih sakti dari SIM._ | Kenalannya dimutasi. Uang rokok Rp 300 rb sia-sia. | Dapat kartu Kebal Hukum (Razia). | Dapat kartu Kebal Hukum (Razia atau Meja Hijau). |

### 7.3 Kartu Musibah (16) ✅
Musibah pasti jelek; angka 5–6 hanya berarti "jeleknya tidak terlalu".

| # | Judul & lore | 🎲 1–2 | 🎲 3–4 | 🎲 5–6 |
|---|---|---|---|---|
| M1 | **Efisiensi Karyawan**<br>_Perusahaan cetak rekor untung, tapi tetap perlu "efisiensi". Kamu yang diefisienkan._ | Kena PHK. Gaji berikutnya hangus. | Pesangon dicicil sampai lebaran kuda. Bayar Rp 1 jt. | Cuma dirumahkan sementara. Bayar Rp 300 rb. |
| M2 | **Terjerat Pinjol**<br>_Cair lima menit, bunganya seumur hidup._ | Debt collector menelepon semua kontakmu. Bayar Rp 1,5 jt, plus Rp 100 rb "uang malu" ke tiap pemain. | Bayar bunga Rp 1 jt. | Bayar denda telat Rp 300 rb. |
| M3 | **Iseng Main Slot**<br>_Katanya cuma iseng. Iklannya muncul di mana-mana, bahkan nyasar di situs pemerintah._ | Rungkad! Rugi Rp 2 jt. | Rugi Rp 1 jt. "Besok pasti balik modal." | Sempat menang, lalu kalah lagi. Rugi Rp 300 rb. |
| M4 | **Banjir Kiriman**<br>_Banjirnya datang tiap tahun. Rapat koordinasinya juga._ | Hapus 1 bangunan di properti termahalmu. | Bayar Rp 300 rb per bangunan milikmu. | Cuma bersih-bersih lumpur. Bayar Rp 500 rb. |
| M5 | **Gas Melon Langka**<br>_Tabung hijau 3 kg: subsidi untuk rakyat kecil, antrenya untuk semua._ | Antre seharian di pangkalan. Kehilangan 1 giliran. | Beli eceran harga sultan. Bayar Rp 500 rb. | Dapat, tapi ongkos ojek Rp 200 rb. |
| M6 | **Kena OTT**<br>_Malam Jumat, pintu diketuk. Bukan tetangga minta garam._ | Masuk Hotel Prodeo dan bayar Rp 1 jt. | Masuk Hotel Prodeo. | Lolos lewat praperadilan. Bayar pengacara Rp 1 jt. |
| M7 | **Data Bocor Lagi**<br>_Datamu dijual murah di forum gelap. Pusat datanya? "Sedang dalam penanganan."_ | Rekening dibobol. Kehilangan 20% uang tunai. | Kena tipu pakai datamu sendiri. Kehilangan 10% uang tunai. | Cuma ganti password semua akun. Bayar Rp 300 rb. |
| M8 | **Jalan Berlubang**<br>_Lubangnya sudah setahun. Ditambal sehari sebelum pejabat lewat._ | Masuk lubang, motor ringsek. Mundur 3 petak. | Ban bocor. Mundur 2 petak. | Cuma kaget. Mundur 1 petak. |
| M9 | **Macet Horor**<br>_Jalan tol baru dibuka. Macetnya ikut pindah ke sana._ | Terjebak 12 jam. Kehilangan 1 giliran. | Putar balik cari jalan tikus, malah nyasar. Mundur 3 petak. | Turun, naik ojek. Bayar Rp 200 rb. |
| M10 | **Musim Kondangan**<br>_Undangan datang bertubi-tubi. Amplopnya tidak boleh tipis, nanti diomongin._ | Kondangan nikahan anak bos. Bayar tiap pemain Rp 500 rb. | Kondangan teman SMA. Bayar tiap pemain Rp 300 rb. | Kondangan tetangga, numpang makan. Bayar tiap pemain Rp 100 rb. |
| M11 | **Mafia Tanah**<br>_Rumahmu sudah 20 tahun ditempati. Ternyata sertifikatnya ada dua._ | Kalah di pengadilan. Properti termurahmu yang belum dibangun kembali ke bank. | Urus sengketa, bayar Rp 1,5 jt. | Damai di luar pengadilan. Bayar Rp 500 rb. |
| M12 | **Kena Gusur**<br>_Demi kepentingan umum. Umumnya siapa, tidak dijelaskan._ | Properti termahalmu jadi jalan tol. Bayar tarif tol 2× karena terpaksa lewat. | Satu propertimu (acak) jadi jalan tol. Bayar tarif tol. | Properti termurahmu jadi jalan tol. Setidaknya tidak bayar. |
| M13 | **Klaim BPJS Ditolak**<br>_Iuran lancar tiap bulan. Pas sakit, katanya "tidak ditanggung"._ | Operasi bayar sendiri. Rp 1,5 jt. | Obatnya "sedang kosong", beli di luar. Rp 800 rb. | Cuma antre dari subuh. Rp 200 rb. |
| M14 | **Saudara Jauh Pinjam Uang**<br>_Muncul setahun sekali, selalu tepat setelah kamu gajian._ | Pinjam Rp 1 jt, "nanti dibalikin". Uangnya ke pemain termiskin. | Pinjam Rp 500 rb. | Pinjam Rp 200 rb. |
| M15 | **UKT Anak Naik**<br>_Kampus negeri, harga swasta. Katanya demi "kualitas"._ | Naik golongan tertinggi. Bayar Rp 1,5 jt. | Ajukan banding, cuma turun sedikit. Bayar Rp 1 jt. | Dapat keringanan. Bayar Rp 400 rb. |
| M16 | **Ikut Robot Trading**<br>_Profit 30% per bulan, kata crazy rich yang sekarang sedang ditahan._ | Robotnya kabur bersama uangmu. Rugi Rp 2 jt. | Dananya "dibekukan". Rugi Rp 1 jt. | Sempat tarik modal sebelum ambruk. Balik modal. |

Mekanisme lengkap tiap kartu: `src/content/cardRules.ts` (tampil di Info → Daftar Kartu dan Buku Panduan).

### 7.4 Kartu Simpan (inventaris pemain)
| Kartu | Fungsi |
|---|---|
| **Orang Dalam** | Keluar dari Hotel Prodeo gratis |
| **Kebal Hukum** | Batalkan 1× efek Razia (atau Meja Hijau, sesuai tingkat) |
| **Gratis Tol** | Lewat 1× tol tanpa bayar |

### 7.5 Jenis Efek yang Dibutuhkan Engine
`uang ±` · `uang per properti/bangunan` · `% uang tunai` · `bayar/terima dari tiap pemain` ·
`ke pemain terkaya/termiskin` · `ambil % Kas Negara` · `maju/mundur N` · `pindah ke petak` ·
`tukar posisi` · `masuk Lapas` · `kehilangan giliran` · `gaji hangus` · `tambah/hapus bangunan` ·
`dapat/hilang properti` · `jual ke bank dengan pengali` · `ubah properti jadi Tol` · `dapat kartu simpan`.

---

## 8. Alur Giliran

```
Mulai giliran
 ├─ Di Lapas? → pilih: coba kembar / bayar / Orang Dalam / (Sel Mewah otomatis)
 ├─ Lempar 2 dadu → gerak (lewat Hari Gajian = gaji + Izin Bangun)
 ├─ Efek petak:
 │    properti kosong → beli / lewati
 │    properti orang  → bayar sewa (0 jika pemilik di Lapas tanpa Sel Mewah)
 │    tol             → bayar → teleport
 │    kartu           → buka kartu → Lempar Nasib → efek
 │    sudut/khusus    → efek (beberapa pakai Lempar Nasib)
 ├─ Izin Bangun (jika ada)
 ├─ Kembar? → giliran lagi (kembar ke-3 → Hotel Prodeo)
 └─ Akhiri giliran
```

**Bangkrut:** jika tidak bisa membayar setelah menjual semua aset → keluar dari permainan.
Aset diserahkan ke pemain yang ditagih (atau kembali ke bank jika utangnya ke bank/Kas Negara).

---

## 9. Kondisi Menang 🟡
- **Pemain terakhir yang belum bangkrut**, atau
- **Batas ronde** (pilihan host: 15 / 25 / tanpa batas). Saat batas tercapai, menang = **kekayaan bersih tertinggi**
  (uang + harga tanah + nilai bangunan).

---

## 10. Fitur Online
- **Room dengan 1 kode** (bukan kode per slot). Host memilih jumlah ronde & timer.
- **Pion karakter** 🟡: Ojol, PNS, Mahasiswa Abadi, Emak-emak Matic, Buzzer, Sultan Medsos.
- **Timer keputusan** 🟡 ±45 detik; jika habis → aksi default (lewati beli, bayar otomatis, akhiri giliran).
- **Reconnect**: pemain yang terputus bisa kembali ke kursinya. Selama terputus, giliran dijalankan otomatis.
- **Penonton** boleh bergabung tanpa ikut main. 🔵
- Log kejadian berisi teks satir dari setiap kartu/petak.

---

## 10a. Berita Nasional ✅

Dua petak Berita Nasional (petak 14 dan 38, saling berhadapan) menggantikan satu petak Takdir dan satu Musibah. Pemain yang berhenti di sana membuka satu dari **24 kartu berita**; **efeknya berlaku untuk semua pemain**.

**Sikap Warga (serentak).** Semua pemain yang terdampak memilih sikap bersamaan dalam 2 menit; pilihan dirahasiakan sampai rekap.

| Sikap | Dampak buruk | Dampak baik |
|---|---|---|
| Pasrah / Terima | kena apa adanya | dapat apa adanya |
| Viralkan! | dadu 1–2: kena + denda UU ITE Rp 500 rb · 3–4: kena · 5–6: lolos | 1–2: hangus · 3–4: biasa · 5–6: dobel |
| Uang Pelicin | bayar ke Kas Negara (selalu lebih murah dari kerugiannya), lolos | – |

- Tidak memilih sampai waktu habis = Pasrah. Bot memilih sendiri.
- Gerak akibat berita tidak memicu efek petak tujuan (mencegah rantai kejadian); maju melewati Hari Gajian tetap gajian.
- Berita struktural (Gempa, Kabut Asap) berlaku langsung tanpa memilih sikap. 🟡
- Setelah efek: **Rekap Berita** (sikap, dadu viral, untung-rugi tiap pemain) + komentar rekap Pak Bowo/Mbak Sari.
- Dialog: ≥ 5 pembuka dan ≥ 5 rekap per kartu, plus komentar kontekstual (banyak yang main pelicin, viral gagal/berhasil).
- Data & teks: `src/content/newsCards.ts`. Logika: `src/core/engine.ts` (bagian Berita Nasional). UI: `src/game/hud/News.tsx`.
- Uji: 24 kartu × 5 pola sikap × beberapa keadaan permainan, plus 400 game penuh. Uang selalu kekal, semua hasil (lolos, kena, makin parah, dobel, hangus) terjadi.

| Berita | Dampak |
|---|---|
| Jalan Baru Diaspal Seminggu Sebelum Kunjungan Pejabat | Semua pemain maju 3 petak (tanpa efek petak; lewat Hari Gajian tetap gajian). |
| Jalan Baru Dibongkar Lagi untuk Pasang Kabel | Semua pemain mundur 3 petak (tanpa efek petak). |
| OTT Lagi! KPK Panen Raya | Pemain terkaya masuk Hotel Prodeo. |
| Vonis Koruptor Diskon karena Berkelakuan Baik | Pemain terkaya dapat kartu Orang Dalam (kalau sedang ditahan, langsung bebas). Pemain lain bayar Rp 100 rb "biaya sidang" ke Kas Negara. |
| Musim Kampanye: Semua Calon Mendadak Suka Makan di Warung | Setiap pemain terima Rp 100 rb per pemain aktif ("uang amplop") dari bank. |
| Kurikulum Ganti Lagi, Buku Tahun Lalu Tak Berlaku | Semua pemain bayar Rp 300 rb untuk buku baru (ke Kas Negara). |
| Wisuda TK Pakai Toga dan Sewa Gedung | Semua pemain bayar Rp 500 rb (ke Kas Negara). |
| Gempa Lagi, Warga Sudah Hafal Prosedur | Semua pemain mundur 1 petak. Tidak ada denda. Berlaku langsung. |
| Kabut Asap Kiriman Musim Kemarau | Tanah kosong di Sumatra dan Kalimantan tidak bisa dibeli selama 1 putaran. Berlaku langsung. |
| Mudik Lebaran: Macet 30 Jam, Tetap Bahagia | Semua pemain mundur 2 petak, tapi terima Rp 500 rb "THR" dari bank. |
| Jutaan Lowongan Diumumkan, Mayoritas di Grup WhatsApp Penipuan | Semua pemain bayar Rp 100 rb "biaya administrasi" (ke bank). |
| Lulusan S1 Diterima Kerja, Posisi Admin Merangkap Desain Merangkap Ngepel | Semua pemain terima Rp 1 jt gaji, lalu bayar Rp 900 rb untuk "healing" (biaya stres). |
| #KaburAjaDulu Trending, Kursus Bahasa Jepang dan Jerman Mendadak Penuh | Semua pemain bayar Rp 100 rb kursus, lalu "merantau": masuk Jalur Tikus, giliran berikutnya muncul di petak mana saja. Pemain di Hotel Prodeo tidak ikut. |
| Reshuffle Kabinet | Semua pemilik properti menyerahkan SELURUH propertinya (beserta bangunan) ke pemain berikutnya dalam urutan giliran. Kartu paling kacau di dek. |
| Penggusuran demi Proyek Strategis Nasional | Properti termahal milik setiap pemain diambil bank. Ganti rugi hanya 25% harga tanah; bangunan hangus. |
| Kasus Lama Dibuka Kembali | Pemain yang pernah keluar dari Hotel Prodeo (dan sedang tidak ditahan) masuk lagi. |
| Krisis Moneter Jilid Dua | Uang tunai semua pemain dikumpulkan bank lalu dibagi rata (dibulatkan ke Rp 50 rb). Yang uangnya di atas rata-rata rugi, yang di bawah untung. |
| Krisis BBM, Antre Bensin Sampai Subuh | Uang tunai semua pemain dipotong setengah untuk beli bensin (ke bank). Properti tidak terpengaruh. |
| Rupiah Melemah, Harga Gorengan Ikut Naik | Semua pemain bayar 5% uang tunai (minimal Rp 100 rb) ke bank. Pemilik properti di Bali & Nusa Tenggara atau Maluku & Papua malah terima Rp 300 rb per properti di sana (turis asing makin banyak). |
| Bansos Cair Menjelang Pemilu | Semua pemain terima Rp 500 rb dari Kas Negara (kalau Kas kurang, sisanya ditalangi bank). |
| UMP Naik 6%, Harga Kebutuhan Naik 12% | Semua pemain terima Rp 300 rb kenaikan gaji, lalu bayar Rp 600 rb kenaikan harga (ke bank). |
| PPN Naik, Katanya Cuma untuk Barang Mewah | Semua pemain bayar Rp 100 rb, ditambah Rp 200 rb per bangunan yang dimiliki (ke Kas Negara). |
| Harga Tanah Naik Gara-gara Isu Ibu Kota Baru | Pemilik properti terima Rp 200 rb per properti dari bank. Pemain tanpa properti bayar Rp 200 rb (sewa kontrakan naik). |
| Subsidi Tepat Sasaran: Yang Kaya Ikut Antre | Pemain termiskin dan pemain terkaya masing-masing terima Rp 1 jt subsidi dari bank. Pemain lain tidak dapat apa-apa. |

## 10b. Karakter 2D Pemandu 🟡

Dua karakter yang "berbicara" lewat gelembung teks (diketik per huruf, mulut bergerak) dan
suara opsional (Web Speech API, suara bahasa Indonesia bila browser punya).

| Karakter | Peran | Muncul saat |
|---|---|---|
| **Pak Bowo** (Ketua RT 04) | Pemandu umum, tutorial, narator kejadian | Kartu, petak spesial, Lapas, giliran, aturan |
| **Mbak Sari** (Teller Bank Patungan) | Suara bank | Beli tanah, bangun, sewa ke bank, tarif tol, jual aset, bangkrut |

Kode: `src/components/guide/` (komponen) dan `src/content/characters.ts` (data).

**Komentar dinamis** (`src/content/lines.ts`, dipilih oleh `Game.line()` di engine):

- Setiap kejadian punya **minimal 6 varian** kalimat (dialog umum dan kartu digandakan menjadi ±1.485 varian dasar). Kejadian tersering (awal giliran, buka kartu, kembar, gajian, sewa, tol, razia) mendapat lapisan ekstra lagi: `src/content/linesExtra.ts`, `linesCardsExtra.ts`, `linesFrequent.ts`.
- **Komentar khusus properti**: 24 kota × 7 skenario (ditawari, tidak mampu, beli, bayar sewa, mampir ke tanah sendiri, membangun, menjual) × 6 kalimat = 1.008 kalimat (`src/content/cityLinesA.ts`, `cityLinesB.ts`). Satirenya menyasar fenomena kota (macet, tambang, asap, IKN, tiket wisata, harga tanah), bukan warganya.
- Simulasi 600 game: kalimat yang sama baru terulang rata-rata setelah ±223 kalimat (±430 kalimat per game).
- Setiap kartu Takdir/Musibah punya komentar sendiri **per tingkat dadu** (32 kartu × 3 tingkat × ≥ 3 varian).
- **Varian kontekstual** diprioritaskan bila kondisinya cocok:
  - kejadian berulang ("kunjungan ke-3", "langganan Hotel Prodeo");
  - pemain terkaya atau termiskin;
  - ronde terakhir;
  - sewa ke pemilik yang sama, wilayah dinasti, pemilik di Sel Mewah;
  - tidak punya tanah.
- **Satu topik, satu kalimat per aksi.** Contoh: vonis Meja Hijau dan masuk Hotel Prodeo jadi satu kalimat. Celetukan tambahan dibatasi supaya tidak ramai.
- **Ingatan percakapan** disimpan di state game (`talk`), sinkron untuk semua pemain:
  - 60 kalimat terakhir dihindari; bila semua varian baru dipakai, dipilih yang paling lama tidak terdengar;
  - hitungan kejadian per pemain dipakai untuk komentar "lagi-lagi".
- **Uji**: 106 kejadian × 432 kombinasi konteks semuanya punya ≥ 3 varian dasar. Simulasi 600 game (±185 ribu kalimat) menunjukkan:
  - tidak ada "masuk penjara" dobel dalam satu aksi;
  - kalimat identik berdekatan < 0,01%;
  - tidak ada teks rusak.
- Satire menyasar **sistem dan fenomena** (pinjol, judol, ordal, PHK "efisiensi", pungli, mafia tanah, bansos salah sasaran, tol, data bocor, dan lain-lain), **bukan** orang, partai, suku, atau daerah tertentu.

---

## 10c. Implementasi (status)

- **Engine aturan**: `src/core/engine.ts` (fungsi murni, deterministik). Diuji dengan 400 game simulasi bot: semua selesai, uang kekal, ke-32 kartu terpakai.
- **Online**: `src/online/rooms.ts`. State game disimpan sebagai string JSON di Firebase RTDB (`/tam/rooms/{id}/game`), setiap aksi lewat `runTransaction`. Satu klien "driver" menjalankan bot dan batas waktu.
- **Mode latihan offline**: `src/online/localBackend.ts` (API sama, tanpa Firebase).
- **Animasi**: `src/game/director.ts` memutar event dengan tempo dramatis. Batas waktu giliran ditambah perkiraan lama animasi (`src/core/animTiming.ts`).
- **Dadu fisik**: `src/game/fx/DiceRoller.tsx` (Rapier). Klien mengirim hasil dadu; engine memvalidasi 1–6.
- **Keseimbangan** 🟡: sewa dasar dinaikkan ke 20% dan batas ronde bawaan 20 (uji: dengan 10%, game tanpa batas rata-rata selesai setelah >100 ronde).

---

## 11. Fase Berikutnya 🔵
- **Indeks Ekonomi (ala IHSG)**: setiap awal ronde lempar 1 dadu → 1 = Krisis (sewa 0,5×), 2–5 = Normal, 6 = Booming (sewa 1,5×).
- **Negosiasi/Trade** antar pemain.
- **Lelang** properti yang dilewati.
- Kartu event musiman (Pemilu, Ramadan, Agustusan).

---

## 12. Perubahan Besar dari Versi Sekarang (ringkas)

| Sekarang | Baru |
|---|---|
| Papan kotak 40 petak, provinsi | Heksagon 48 petak, kota per wilayah |
| 4 rumah + hotel, wajib monopoli | 3 level, bangun hanya saat gajian, tanpa syarat |
| Stasiun & utilitas | Dihapus → 2 Tol permanen + Tol baru dari kartu Musibah |
| Kesempatan/Dana Umum efek tetap | Takdir/Musibah dengan Lempar Nasib 1 dadu |
| Parkir Gratis jackpot | Kas Negara + Posko Bansos |
| Mode lokal + online | Online saja |
| Kode undangan per slot | Satu kode room |
