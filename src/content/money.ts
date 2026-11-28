// ─── Uang kertas "Bank Patungan" ─────────────────────────────────────────────
// Tokohnya arketipe satir (bukan orang nyata). Makin besar nominal, makin "elite".

export type PortraitId = 'parkir' | 'gorengan' | 'guru' | 'buruh' | 'selebgram' | 'pejabat' | 'konglomerat';

export interface Denomination {
  value: number;
  numeral: string;   // angka besar di uang
  unit: 'RIBU' | 'JUTA';
  words: string;
  color: string;     // warna dasar lembaran
  ink: string;       // warna tinta
  figure: string;    // tokoh di lembaran
  portrait: PortraitId;
  quip: string;
}

/** Urut dari kecil ke besar. */
export const DENOMINATIONS: Denomination[] = [
  { value: 50_000, numeral: '50', unit: 'RIBU', words: 'LIMA PULUH RIBU RUPIAH', color: '#D8B48A', ink: '#6B4423', figure: 'Tukang Parkir', portrait: 'parkir', quip: 'Priiit, terus, terus! Pecahan yang paling sering pindah tangan.' },
  { value: 100_000, numeral: '100', unit: 'RIBU', words: 'SERATUS RIBU RUPIAH', color: '#E89A8F', ink: '#8A2E24', figure: 'Pedagang Gorengan', portrait: 'gorengan', quip: 'Harga gorengan naik terus, ukurannya makin kecil.' },
  { value: 200_000, numeral: '200', unit: 'RIBU', words: 'DUA RATUS RIBU RUPIAH', color: '#9CCB9F', ink: '#2D6A3E', figure: 'Guru Honorer', portrait: 'guru', quip: 'Gaji sebulan guru honorer, kurang lebih segini.' },
  { value: 500_000, numeral: '500', unit: 'RIBU', words: 'LIMA RATUS RIBU RUPIAH', color: '#9DBDE3', ink: '#264F86', figure: 'Buruh Pabrik', portrait: 'buruh', quip: 'Lembur sampai malam, angkanya tetap segitu.' },
  { value: 1_000_000, numeral: '1', unit: 'JUTA', words: 'SATU JUTA RUPIAH', color: '#C7AEE3', ink: '#55327F', figure: 'Selebgram', portrait: 'selebgram', quip: 'Sekali posting endorse. Belum termasuk filter.' },
  { value: 2_000_000, numeral: '2', unit: 'JUTA', words: 'DUA JUTA RUPIAH', color: '#EBC57C', ink: '#7A5410', figure: 'Pejabat Daerah', portrait: 'pejabat', quip: 'Uang rapat, uang perjalanan, uang... pokoknya uang.' },
  { value: 5_000_000, numeral: '5', unit: 'JUTA', words: 'LIMA JUTA RUPIAH', color: '#86C7C1', ink: '#1F5E59', figure: 'Konglomerat', portrait: 'konglomerat', quip: 'Bagi beliau, ini uang receh.' },
];

export const SMALLEST_NOTE = DENOMINATIONS[0].value;

export function denomination(value: number): Denomination {
  const d = DENOMINATIONS.find(x => x.value === value);
  if (!d) throw new Error(`Pecahan ${value} tidak ada`);
  return d;
}

/**
 * Aturan tukar ke pecahan kecil (di bank). Satu lembar ditukar menjadi
 * lembaran-lembaran di bawahnya dengan nilai total yang sama.
 */
export const BREAK_RULES: Record<number, number[]> = {
  5_000_000: [2_000_000, 2_000_000, 1_000_000],
  2_000_000: [1_000_000, 1_000_000],
  1_000_000: [500_000, 500_000],
  500_000: [200_000, 200_000, 100_000],
  200_000: [100_000, 100_000],
  100_000: [50_000, 50_000],
};

/** Isi dompet awal (total Rp 10 jt), sengaja dicampur supaya ada uang kecil. */
export const STARTING_NOTES: Record<number, number> = {
  2_000_000: 1,
  1_000_000: 4,
  500_000: 4,
  200_000: 5,
  100_000: 6,
  50_000: 8,
};
