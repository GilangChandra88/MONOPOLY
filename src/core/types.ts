// ─── Tipe data engine "Tanah Air Mata" ───────────────────────────────────────
// State game harus bisa di-JSON-kan utuh (disimpan sebagai string di Firebase).

import type { PawnInfo } from '../content/gameContent';
import type { MoneyStep, Wallet } from './money';

export type PawnId = PawnInfo['id'];
export type DeckKind = 'takdir' | 'musibah';
export type KeepCardId = 'orang-dalam' | 'kebal-razia' | 'kebal-hukum' | 'gratis-tol';

/** Id entitas uang selain pemain. */
export const KAS = 'kas';

export interface PlayerState {
  id: string;
  uid: string | null;     // null = bot
  name: string;
  pawn: PawnId;
  color: string;
  isBot: boolean;
  position: number;       // indeks petak 0–47
  wallet: Wallet;
  inJail: boolean;
  jailTries: number;
  selMewah: boolean;
  inTikus: boolean;
  tikusFrom: number;
  skipTurns: number;
  skipSalary: boolean;
  keep: KeepCardId[];
  bankrupt: boolean;
  /** Berapa kali pernah masuk Hotel Prodeo (untuk berita "Kasus Lama Dibuka Kembali"). */
  jailCount?: number;
}

export interface PropState {
  owner: string | null;
  level: number;          // 0–3
}

export type Phase = 'roll' | 'jail' | 'tikus' | 'buy' | 'nasib' | 'choice' | 'news' | 'manage' | 'over';

// ── Berita Nasional ──
/** Sikap pemain atas berita: terima/pasrah, viralkan (adu nasib), atau bayar uang pelicin. */
export type NewsReaction = 'pasrah' | 'viral' | 'pelicin';
/** Dampak berita bagi seorang pemain. */
export type NewsImpact = 'bad' | 'good' | 'none';
/** Hasil akhir per pemain setelah sikapnya diperhitungkan. */
export type NewsOutcome = 'normal' | 'skip' | 'worse' | 'double' | 'lose' | 'none';

export interface NewsState {
  card: string;
  drawer: string;
  impact: Record<string, NewsImpact>;
  /** Harga uang pelicin per pemain (hanya untuk dampak buruk). */
  bribe: Record<string, number>;
  /** Penjelasan singkat dampak untuk tiap pemain (ditampilkan di panel sikap). */
  desc: Record<string, string>;
  /** Sikap yang sudah dipilih (null = belum). Dirahasiakan di UI sampai rekap. */
  reactions: Record<string, NewsReaction | null>;
}

export interface NewsRow {
  player: string;
  impact: NewsImpact;
  reaction: NewsReaction | null;
  roll: number | null;
  outcome: NewsOutcome;
  /** Selisih uang tunai sebelum → sesudah berita. */
  delta: number;
  note: string;
}

export type NasibContext =
  | { kind: 'card'; deck: DeckKind; card: string }
  | { kind: 'meja-hijau' }
  | { kind: 'bansos' }
  | { kind: 'razia' };

export type ChoiceKind = 'csr' | 'warisan' | 'ibukota';

export interface Choice {
  kind: ChoiceKind;
  remaining: number;
  options: number[];
  optional: boolean;
  mult?: number;
}

export interface TurnState {
  player: string;
  phase: Phase;
  doubles: number;
  dice: [number, number] | null;
  extra: boolean;         // dapat giliran tambahan (dadu kembar)
  permit: boolean;        // Izin Bangun aktif
  built: number[];        // properti yang sudah dibangun dengan izin ini
  nasib: NasibContext | null;
  choice: Choice | null;
  /** Berita Nasional yang sedang menunggu sikap semua pemain. */
  news?: NewsState | null;
}

export interface Settings {
  maxRounds: number | null;
  turnSeconds: number;
}

export type MoveMode = 'walk' | 'back' | 'teleport' | 'jail' | 'tikus-in' | 'tikus-out';
export type Speaker = 'rt' | 'bank';
/** Suasana kalimat: mengatur nada, kecepatan, dan jeda suara pemandu. */
export type Mood = 'neutral' | 'happy' | 'excited' | 'sad' | 'sympathetic' | 'tense' | 'sarcastic';

export type GameEventBody =
  | { k: 'start' }
  | { k: 'turn'; player: string; round: number }
  | { k: 'dice'; player: string; dice: [number, number]; doubles: boolean }
  | { k: 'move'; player: string; path: number[]; mode: MoveMode }
  | { k: 'money'; from: string; to: string; amount: number; steps: MoneyStep[]; reason: string }
  | { k: 'salary'; player: string; amount: number; skipped: boolean }
  | { k: 'buy'; player: string; tile: number; price: number; free: boolean }
  | { k: 'build'; player: string; tile: number; level: number; free: boolean }
  | { k: 'demolish'; player: string; tile: number; level: number }
  /** lost = nilai yang hangus (harga beli/bangun dikurangi uang yang diterima); forced = dijual paksa karena kurang uang. */
  | { k: 'sell'; player: string; tile: number; what: 'building' | 'land'; amount: number; level: number; lost: number; forced: boolean }
  | { k: 'lose-land'; player: string; tile: number }
  | { k: 'card'; player: string; deck: DeckKind; card: string }
  | { k: 'nasib'; player: string; value: number; tier: 0 | 1 | 2; context: NasibContext }
  | { k: 'jail'; player: string; reason: string }
  | { k: 'free'; player: string; how: 'dadu' | 'bayar' | 'kartu' | 'paksa' }
  | { k: 'tol-new'; player: string; tile: number }
  | { k: 'keep'; player: string; card: KeepCardId; used: boolean }
  | { k: 'skip'; player: string }
  /** tiles & levels = aset yang disita; cash = sisa uang tunai yang diserahkan. */
  | { k: 'bankrupt'; player: string; creditor: string; tiles: number[]; levels: number[]; cash: number }
  | { k: 'win'; player: string; reason: 'last' | 'rounds' }
  | { k: 'say'; speaker: Speaker; text: string; mood?: Mood }
  /** Kartu Berita Nasional dibuka. */
  | { k: 'news'; player: string; card: string }
  /** Seorang pemain sudah memilih sikap (pilihannya dirahasiakan sampai rekap). */
  | { k: 'news-react'; player: string }
  /** Rekap hasil berita untuk semua pemain. */
  | { k: 'news-result'; card: string; rows: NewsRow[] }

export type GameEvent = GameEventBody & { id: number; msg: string };

export interface GameState {
  version: 1;
  seq: number;            // jumlah aksi yang sudah diterapkan
  rng: number;            // status pengacak (deterministik)
  settings: Settings;
  players: PlayerState[];
  turnIndex: number;
  round: number;
  props: Record<string, PropState>;
  tolls: number[];
  kas: Wallet;
  decks: Record<DeckKind, string[]>;
  turn: TurnState;
  events: GameEvent[];
  eventSeq: number;
  winner: string | null;
  deadline: number | null;
  ledger: { bankOut: number; bankIn: number };
  /**
   * Ingatan percakapan Pak Bowo & Mbak Sari: kalimat yang baru dipakai (agar tidak
   * berulang) dan hitungan kejadian per pemain (agar komentar sadar konteks).
   */
  talk?: { recent: string[]; tally: Record<string, number> };
  /** Dek Berita Nasional (diacak saat dibutuhkan). */
  newsDeck?: string[];
  /** Larangan beli tanah di wilayah tertentu (berita Kabut Asap), berlaku sekian giliran. */
  embargo?: { regions: string[]; turnsLeft: number } | null;
}

export type Action =
  /** dice: hasil dadu fisik dari klien (opsional; tanpa ini engine mengacak sendiri). */
  | { t: 'ROLL'; dice?: [number, number] }
  | { t: 'JAIL_PAY' }
  | { t: 'JAIL_CARD' }
  | { t: 'SEL_MEWAH' }
  | { t: 'TIKUS_GO'; tile: number }
  | { t: 'BUY' }
  | { t: 'SKIP_BUY' }
  | { t: 'NASIB'; value?: number }
  | { t: 'USE_KEBAL' }
  | { t: 'CHOOSE'; tile: number | null }
  | { t: 'BUILD'; tile: number }
  | { t: 'SELL_BUILDING'; tile: number }
  | { t: 'SELL_LAND'; tile: number }
  | { t: 'EXCHANGE'; note: number }
  | { t: 'END_TURN' }
  | { t: 'TIMEOUT' }
  /** Sikap atas Berita Nasional. Boleh dikirim pemain mana pun yang terdampak, bukan hanya yang sedang giliran. */
  | { t: 'NEWS_REACT'; reaction: NewsReaction }
  | { t: 'RESIGN' };

export interface SeatInfo {
  id: string;
  uid: string | null;
  name: string;
  pawn: PawnId;
  isBot: boolean;
}
