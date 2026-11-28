// ─── Engine aturan "Tanah Air Mata" ──────────────────────────────────────────
// Fungsi murni: applyAction(state, aktor, aksi, now) → state baru.
// Tidak ada timer di sini: game adalah mesin status yang menunggu keputusan pemain.
// Semua kejadian dicatat sebagai GameEvent untuk dianimasikan di setiap klien.

import { BOARD_TILES, CORNERS, MUSIBAH_CARDS, PAWNS, PROPERTIES, SALARY, TAKDIR_CARDS, formatRupiah, roundMoneyDown, roundMoneyUp, type SideKind } from '../content/gameContent';
import { NEWS_BY_ID, NEWS_CARDS } from '../content/newsCards';
import { PROP_BY_TILE, cardTitle, cashOf, hasDinasti, isToll, netWorth, ownedTiles, rentAt, tollFee } from './queries';
import { BANK, exchangeNote, startingWallet, transferMoney, walletTotal, emptyWallet, type Wallets } from './money';
import {
  KAS, type Action, type Choice, type DeckKind, type GameEvent, type GameEventBody, type GameState, type KeepCardId,
  type Mood, type NasibContext, type NewsImpact, type NewsOutcome, type NewsReaction, type NewsRow, type NewsState, type PlayerState, type SeatInfo, type Settings, type Speaker,
} from './types';
import { botAction } from './bot';
import { animAllowance } from './animTiming';
import { LINES, addressTo, cardMarks, moodOf, type LineCtx } from '../content/lines';

export class RuleError extends Error {}

const MAX_EVENTS = 60;
const BOARD = 48;
const JAIL_TILE = CORNERS.find(c => c.name === 'Hotel Prodeo')!.index;
const JAIL_FINE = 1_000_000;
const SEL_MEWAH_FEE = 500_000;
const BOT_DEADLINE_MS = 12_000;
const rp = formatRupiah;

const CORNER_BY_TILE = new Map(CORNERS.map(c => [c.index, c]));
const SIDE_KIND: Record<number, SideKind> = Object.fromEntries(
  BOARD_TILES.flatMap((t, i) => (t.kind === 'special' ? [[i, t.special] as const] : [])),
);
/** Lama waktu memilih sikap atas Berita Nasional (detik). */
/** Waktu memilih sikap atas Berita Nasional (detik). */
export const NEWS_SECONDS = 120;
const PERMANENT_TOLLS = [12, 36];


// ── Pengacak deterministik (mulberry32) ──────────────────────────────────────
function nextRandom(s: GameState): number {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffled<T>(s: GameState, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Pembuatan game ───────────────────────────────────────────────────────────
export function createGame(seats: SeatInfo[], settings: Settings, seed: number, now: number): GameState {
  if (seats.length < 2 || seats.length > 6) throw new RuleError('Jumlah pemain harus 2–6.');
  const props: Record<string, { owner: string | null; level: number }> = {};
  for (const p of PROPERTIES) props[p.index] = { owner: null, level: 0 };
  const s: GameState = {
    version: 1, seq: 0, rng: seed | 0, settings,
    players: [], turnIndex: 0, round: 1, props, tolls: [...PERMANENT_TOLLS], kas: emptyWallet(),
    decks: { takdir: [], musibah: [] },
    turn: { player: '', phase: 'roll', doubles: 0, dice: null, extra: false, permit: false, built: [], nasib: null, choice: null },
    events: [], eventSeq: 0, winner: null, deadline: null, ledger: { bankOut: 0, bankIn: 0 },
  };
  const order = shuffled(s, seats);
  s.players = order.map(seat => ({
    id: seat.id, uid: seat.uid, name: seat.name, pawn: seat.pawn,
    color: PAWNS.find(p => p.id === seat.pawn)?.color ?? '#888888', isBot: seat.isBot,
    position: 0, wallet: startingWallet(), inJail: false, jailTries: 0, selMewah: false, inTikus: false, tikusFrom: 0,
    skipTurns: 0, skipSalary: false, keep: [], bankrupt: false,
  }));
  s.decks.takdir = shuffled(s, TAKDIR_CARDS.map(c => c.id));
  s.decks.musibah = shuffled(s, MUSIBAH_CARDS.map(c => c.id));
  s.turn.player = s.players[0].id;
  const g = new Game(s, now);
  g.ev({ k: 'start' }, 'Permainan dimulai! Semua pion berdiri di Hari Gajian.');
  g.line('start', s.players[0]);
  g.ev({ k: 'turn', player: s.players[0].id, round: 1 }, `Giliran ${s.players[0].name}.`);
  g.setDeadline(animAllowance(s.events));
  return s;
}

// ── Penerapan aksi ───────────────────────────────────────────────────────────
export function applyAction(state: GameState, actorId: string, action: Action, now: number): GameState {
  const s: GameState = structuredClone(state);
  const g = new Game(s, now);
  const before = s.eventSeq;
  g.dispatch(actorId, action);
  s.seq += 1;
  // Waktu berpikir baru dihitung setelah animasi kejadian barusan selesai diputar.
  g.setDeadline(animAllowance(s.events.filter(e => e.id > before)));
  return s;
}

/** Aksi bawaan bila waktu habis (bot memakai kebijakan bot). */
export function defaultAction(s: GameState): Action {
  const p = s.players.find(x => x.id === s.turn.player)!;
  if (p.isBot) return botAction(s);
  const t = s.turn;
  switch (t.phase) {
    case 'roll': case 'jail': return { t: 'ROLL' };
    case 'tikus': return { t: 'TIKUS_GO', tile: 0 };
    case 'buy': return { t: 'SKIP_BUY' };
    case 'nasib': return { t: 'NASIB' };
    case 'choice': return { t: 'CHOOSE', tile: t.choice?.optional ? null : t.choice?.options[0] ?? null };
    case 'news': return t.news?.reactions[p.id] === null ? { t: 'NEWS_REACT', reaction: 'pasrah' } : { t: 'TIMEOUT' };
    default: return { t: 'END_TURN' };
  }
}

// ── Implementasi ─────────────────────────────────────────────────────────────
class Game {
  constructor(private s: GameState, private now: number) {}

  // Kejadian
  ev(body: GameEventBody, msg: string): void {
    const e = { ...body, id: ++this.s.eventSeq, msg } as GameEvent;
    this.s.events.push(e);
    if (this.s.events.length > MAX_EVENTS) this.s.events.splice(0, this.s.events.length - MAX_EVENTS);
  }
  say(speaker: Speaker, text: string, mood?: Mood): void {
    this.ev(mood ? { k: 'say', speaker, text, mood } : { k: 'say', speaker, text }, text);
  }

  // ── Komentar Pak Bowo & Mbak Sari ──
  /** Topik yang sudah dikomentari di aksi ini ("topik|pemain"): satu topik, satu kalimat. */
  private spoken = new Set<string>();
  private spokenCount = 0;

  /** Konteks kalimat: siapa, seberapa kaya, ronde ke berapa, dan seterusnya. */
  private lineCtx(p: PlayerState | null, extra: Partial<LineCtx>): LineCtx {
    const s = this.s;
    let rank: LineCtx['rank'] = 'mid';
    const act = this.active();
    if (p && act.length > 1) {
      const w = act.map(x => ({ id: x.id, w: netWorth(s, x.id) })).sort((a, b) => b.w - a.w);
      if (w[0].id === p.id && w[0].w > w[1].w) rank = 'top';
      else if (w[w.length - 1].id === p.id && w[w.length - 1].w < w[w.length - 2].w) rank = 'bottom';
    }
    const mine = p ? ownedTiles(s, p.id) : [];
    const max = s.settings.maxRounds;
    return {
      n: p?.name ?? 'Warga', times: 1, rank, cash: p ? cashOf(p) : 0, round: s.round,
      lastRounds: !!max && max - s.round <= 1, kas: this.cash(KAS), tolls: s.tolls.length,
      owned: mine.length, built: mine.reduce((a, x) => a + s.props[x].level, 0),
      ...extra,
    };
  }

  private markSpoken(topic: string, p: PlayerState | null): void {
    this.spoken.add(`${topic}|${p?.id ?? ''}`);
  }

  /**
   * Ucapkan satu kalimat dari katalog. Kejadian tetap dihitung walau kalimatnya
   * tidak diucapkan (mis. topiknya sudah dibahas di aksi yang sama).
   * - chance: peluang diucapkan (untuk celetukan tambahan)
   * - flavor: celetukan tambahan, dilewati kalau aksi ini sudah ramai komentar
   */
  line(key: string, p: PlayerState | null, extra: Partial<LineCtx> = {}, opt: { chance?: number; flavor?: boolean; tally?: string; marks?: string[] } = {}): boolean {
    const entry = LINES[key];
    if (!entry) return false;
    const talk = (this.s.talk ??= { recent: [], tally: {} });
    let times = 1;
    if (p) {
      const tk = `${p.id}:${opt.tally ?? entry.tally ?? key}`;
      times = talk.tally[tk] = (talk.tally[tk] ?? 0) + 1;
    }
    if (this.spoken.has(`${entry.topic}|${p?.id ?? ''}`)) return false;
    if (opt.flavor && this.spokenCount >= 2) return false;
    if (opt.chance !== undefined && nextRandom(this.s) > opt.chance) return false;

    const c = this.lineCtx(p, { times, ...extra });
    const opts = entry.pool(c).map(o => (typeof o === 'string' ? { t: o, hot: false, who: undefined } : { hot: false, who: undefined, ...o }));
    if (opts.length === 0) return false;
    // Sidik kalimat tanpa nama & angka, supaya "kalimat yang sama" dikenali walau isinya beda.
    const strip = [c.n, c.other, c.city, c.region, c.title].filter((x): x is string => !!x);
    const fp = (t: string) => {
      let x = t;
      for (const w of strip) x = x.split(w).join('');
      return `${key}:${x.replace(/[\d.,×%]+/g, '').slice(0, 48)}`;
    };
    const fresh = opts.filter(o => !talk.recent.includes(fp(o.t)));
    // Semua varian baru saja dipakai: ambil yang paling lama tidak terdengar.
    const pool = fresh.length ? fresh : [opts.reduce((a, b) => (talk.recent.lastIndexOf(fp(a.t)) <= talk.recent.lastIndexOf(fp(b.t)) ? a : b))];
    // Kalimat yang cocok dengan konteks diprioritaskan.
    const hot = pool.filter(o => o.hot);
    const use = hot.length && nextRandom(this.s) < 0.75 ? hot : pool;
    const pick = use[Math.floor(nextRandom(this.s) * use.length)];

    this.markSpoken(entry.topic, p);
    for (const m of [...(entry.marks ?? []), ...(opt.marks ?? [])]) this.markSpoken(m, p);
    this.spokenCount += 1;
    talk.recent.push(fp(pick.t));
    // Ingatan 150 kalimat terakhir: dengan kumpulan kalimat sebesar ini, pengulangan datang jauh lebih lambat.
    if (talk.recent.length > 150) talk.recent.splice(0, talk.recent.length - 150);
    const who = pick.who ?? entry.who;
    // Sebut nama pemain yang diajak bicara, supaya jelas walau hanya didengar.
    this.say(who, p ? addressTo(pick.t, p.name, who) : pick.t, moodOf(key, c));
    return true;
  }

  /** Apakah membeli petak ini akan membuat pemain menguasai seluruh wilayahnya? */
  wouldFormDinasti(pid: string, tile: number): boolean {
    const region = PROP_BY_TILE.get(tile)!.region;
    const others = PROPERTIES.filter(x => x.region === region && x.index !== tile && !isToll(this.s, x.index));
    return others.length > 0 && others.every(x => this.s.props[x.index]?.owner === pid);
  }

  setDeadline(animMs = 0): void {
    if (this.s.winner) { this.s.deadline = null; return; }
    const p = this.cur();
    const think = this.s.turn.phase === 'news' ? NEWS_SECONDS * 1000 : p.isBot ? BOT_DEADLINE_MS : this.s.settings.turnSeconds * 1000;
    this.s.deadline = this.now + animMs + think;
  }

  // Pemain
  pl(id: string): PlayerState {
    const p = this.s.players.find(x => x.id === id);
    if (!p) throw new RuleError('Pemain tidak ditemukan.');
    return p;
  }
  cur(): PlayerState { return this.pl(this.s.turn.player); }
  name(id: string): string {
    if (id === BANK) return 'Bank';
    if (id === KAS) return 'Kas Negara';
    return this.pl(id).name;
  }
  active(): PlayerState[] { return this.s.players.filter(p => !p.bankrupt); }
  die(): number { return 1 + Math.floor(nextRandom(this.s) * 6); }

  /** Pakai hasil dadu fisik dari klien bila valid; selain itu acak. */
  private dice(given?: [number, number]): [number, number] {
    if (given) {
      if (given.length !== 2 || !given.every(v => Number.isInteger(v) && v >= 1 && v <= 6)) throw new RuleError('Hasil dadu tidak valid.');
      return [given[0], given[1]];
    }
    return [this.die(), this.die()];
  }

  // ── Uang ──
  private wallets(): Wallets {
    const w: Wallets = { [KAS]: this.s.kas };
    for (const p of this.s.players) w[p.id] = p.wallet;
    return w;
  }
  private storeWallets(w: Wallets): void {
    this.s.kas = w[KAS];
    for (const p of this.s.players) p.wallet = w[p.id];
  }
  cash(id: string): number {
    if (id === KAS) return walletTotal(this.s.kas);
    return walletTotal(this.pl(id).wallet);
  }

  /** Transfer uang tanpa likuidasi. Gagal (false) bila uang tidak cukup. */
  transfer(from: string, to: string, amount: number, reason: string): boolean {
    if (amount <= 0 || from === to) return true;
    const r = transferMoney(this.wallets(), from, to, amount);
    if (!r.ok) return false;
    this.storeWallets(r.wallets);
    if (from === BANK) this.s.ledger.bankOut += amount;
    if (to === BANK) this.s.ledger.bankIn += amount;
    this.ev({ k: 'money', from, to, amount, steps: r.steps, reason }, `${this.name(from)} → ${this.name(to)}: ${rp(amount)} (${reason}).`);
    return true;
  }

  /**
   * Tagihan wajib. Pemain yang kurang uang menjual aset otomatis
   * (bangunan dulu, lalu tanah termurah). Masih kurang → bangkrut ke penagih.
   */
  pay(from: string, to: string, amount: number, reason: string): boolean {
    if (amount <= 0) return true;
    if (from === BANK || from === KAS) return this.transfer(from, to, amount, reason);
    const p = this.pl(from);
    if (p.bankrupt) return false;
    const before = cashOf(p);
    const kasBefore = this.cash(KAS);
    if (cashOf(p) < amount) this.liquidate(p, amount);
    if (cashOf(p) < amount) {
      this.bankrupt(p, to);
      return false;
    }
    const ok = this.transfer(from, to, amount, reason);
    // Kas Negara baru melewati kelipatan Rp 5 jt: Pak Bowo berkomentar.
    if (ok && to === KAS && Math.floor(this.cash(KAS) / 5_000_000) > Math.floor(kasBefore / 5_000_000)) {
      this.line('money.fatKas', null, {}, { flavor: true, chance: 0.7 });
    }
    // Uang tunai baru saja jatuh di bawah Rp 1 jt.
    if (ok && before >= 1_000_000 && cashOf(p) < 1_000_000) this.line('money.low', p, {}, { flavor: true, chance: 0.7 });
    return ok;
  }

  private liquidate(p: PlayerState, target: number): void {
    const before = cashOf(p);
    const tiles = ownedTiles(this.s, p.id).sort((a, b) => PROP_BY_TILE.get(a)!.price - PROP_BY_TILE.get(b)!.price);
    for (const t of tiles) {
      while (cashOf(p) < target && this.s.props[t].level > 0) this.sellBuilding(p, t, true);
    }
    for (const t of tiles) {
      if (cashOf(p) >= target) break;
      if (this.s.props[t].level === 0) this.sellLand(p, t, 0.5, 'jual tanah (paksa)', true);
    }
    if (cashOf(p) > before) this.line('sell.forced', p);
  }

  sellBuilding(p: PlayerState, tile: number, forced = false): void {
    const st = this.s.props[tile];
    const cost = PROP_BY_TILE.get(tile)!.region.buildCost;
    const amount = cost / 2;
    st.level -= 1;
    this.ev({ k: 'sell', player: p.id, tile, what: 'building', amount, level: st.level, lost: cost - amount, forced }, `${p.name} menjual 1 bangunan di ${PROP_BY_TILE.get(tile)!.name} seharga ${rp(amount)}.`);
    this.transfer(BANK, p.id, amount, 'jual bangunan');
  }

  sellLand(p: PlayerState, tile: number, mult = 0.5, reason = 'jual tanah', forced = false): void {
    const prop = PROP_BY_TILE.get(tile)!;
    const st = this.s.props[tile];
    const buildings = st.level * (prop.region.buildCost / 2);
    const amount = prop.price * mult + buildings;
    const worth = prop.price + st.level * prop.region.buildCost;
    st.owner = null;
    st.level = 0;
    this.ev({ k: 'sell', player: p.id, tile, what: 'land', amount, level: 0, lost: worth - amount, forced }, `${p.name} menjual ${prop.name} ke bank seharga ${rp(amount)}.`);
    this.transfer(BANK, p.id, amount, reason);
  }

  private bankrupt(p: PlayerState, creditor: string): void {
    if (p.bankrupt) return;
    const rest = cashOf(p);
    const seizedTiles = ownedTiles(this.s, p.id);
    const seizedLevels = seizedTiles.map(x => this.s.props[x].level);
    const toPlayer = creditor !== BANK && creditor !== KAS && !this.pl(creditor).bankrupt;
    if (rest > 0) this.transfer(p.id, toPlayer || creditor === KAS ? creditor : BANK, rest, 'sisa uang pemain bangkrut');
    for (const t of ownedTiles(this.s, p.id)) {
      if (toPlayer) this.s.props[t].owner = creditor;
      else this.s.props[t] = { owner: null, level: 0 };
    }
    p.bankrupt = true;
    p.keep = [];
    p.inJail = false;
    p.inTikus = false;
    this.ev({ k: 'bankrupt', player: p.id, creditor, tiles: seizedTiles, levels: seizedLevels, cash: rest }, `${p.name} BANGKRUT! Asetnya diserahkan ke ${this.name(toPlayer ? creditor : BANK)}.`);
    this.line('bankrupt', p, { other: toPlayer && seizedTiles.length > 0 ? this.name(creditor) : undefined });
    const left = this.active();
    if (left.length === 1) this.win(left[0], 'last');
  }

  private win(p: PlayerState, reason: 'last' | 'rounds'): void {
    this.s.winner = p.id;
    this.s.turn.phase = 'over';
    this.ev({ k: 'win', player: p.id, reason }, `${p.name} MENANG!`);
    this.line(reason === 'last' ? 'win.last' : 'win.rounds', p);
  }

  // ── Gerak ──
  private giveSalary(p: PlayerState, times = 1): void {
    if (p.id === this.s.turn.player) this.s.turn.permit = true;
    if (p.skipSalary) {
      p.skipSalary = false;
      this.ev({ k: 'salary', player: p.id, amount: 0, skipped: true }, `${p.name} lewat Hari Gajian, tapi gajinya hangus karena efisiensi.`);
      this.line('salary.skipped', p);
      return;
    }
    const amount = SALARY * times;
    const before = cashOf(p);
    this.ev({ k: 'salary', player: p.id, amount, skipped: false }, `${p.name} gajian ${rp(amount)} dan dapat Izin Bangun.`);
    this.transfer(BANK, p.id, amount, 'gaji');
    this.line(before < 2_000_000 ? 'salary.poor' : before > 15_000_000 ? 'salary.rich' : 'salary.normal', p);
    if (p.id === this.s.turn.player) {
      const mine = ownedTiles(this.s, p.id);
      const cash = cashOf(p);
      const canBuild = mine.some(x => this.s.props[x].level < 3 && PROP_BY_TILE.get(x)!.region.buildCost <= cash);
      if (mine.length === 0) this.line('permit.noLand', p, {}, { flavor: true, chance: 0.5 });
      else if (!canBuild) this.line('permit.noMoney', p, {}, { flavor: true, chance: 0.6 });
      else if (!p.isBot) this.line('permit.ready', p, {}, { flavor: true, chance: 0.5 });
    }
  }

  /** Jalan maju/mundur `steps` petak lalu jalankan efek petak tujuan. */
  moveSteps(p: PlayerState, steps: number): void {
    const dir = steps >= 0 ? 1 : -1;
    const path = [p.position];
    let passedStart = false;
    for (let i = 0; i < Math.abs(steps); i++) {
      p.position = (p.position + dir + BOARD) % BOARD;
      path.push(p.position);
      if (dir > 0 && p.position === 0) passedStart = true;
    }
    this.ev({ k: 'move', player: p.id, path, mode: dir > 0 ? 'walk' : 'back' }, dir > 0 ? `${p.name} maju ${steps} petak.` : `${p.name} mundur ${-steps} petak.`);
    if (passedStart) this.giveSalary(p);
    this.land(p);
  }

  /** Maju sampai petak `target` (selalu searah jarum jam). */
  walkTo(p: PlayerState, target: number, resolve = true): void {
    let steps = (target - p.position + BOARD) % BOARD;
    if (steps === 0) steps = BOARD;
    if (resolve) { this.moveSteps(p, steps); return; }
    const path = [p.position];
    let passed = false;
    for (let i = 0; i < steps; i++) {
      p.position = (p.position + 1) % BOARD;
      path.push(p.position);
      if (p.position === 0) passed = true;
    }
    this.ev({ k: 'move', player: p.id, path, mode: 'walk' }, `${p.name} melaju ke ${this.tileName(target)}.`);
    if (passed) this.giveSalary(p);
  }

  private teleport(p: PlayerState, target: number): void {
    const from = p.position;
    p.position = target;
    this.ev({ k: 'move', player: p.id, path: [from, target], mode: 'teleport' }, `${p.name} meluncur lewat tol ke ${this.tileName(target)}.`);
    if (target <= from) this.giveSalary(p);
  }

  /**
   * Masukkan pemain ke Hotel Prodeo. `lineKey` = kalimat penyebabnya (vonis, OTT,
   * kembar tiga kali). Hanya satu kalimat yang diucapkan, dan hitungan "masuk
   * penjara ke-berapa" dipakai bersama oleh semua penyebab.
   */
  sendToJail(p: PlayerState, reason: string, lineKey: string | null = 'jail.enter', extra: Partial<LineCtx> = {}): void {
    if (lineKey) this.line(lineKey, p, extra, { tally: 'jail', marks: ['jail'] });
    p.jailCount = (p.jailCount ?? 0) + 1;
    const from = p.position;
    p.position = JAIL_TILE;
    p.inJail = true;
    p.jailTries = 0;
    p.selMewah = false;
    if (p.id === this.s.turn.player) { this.s.turn.extra = false; this.s.turn.doubles = 0; }
    this.ev({ k: 'move', player: p.id, path: [from, JAIL_TILE], mode: 'jail' }, `${p.name} digiring ke Hotel Prodeo.`);
    this.ev({ k: 'jail', player: p.id, reason }, `${p.name} masuk Hotel Prodeo (${reason}).`);
  }

  private nextToll(from: number): number {
    const sorted = [...this.s.tolls].sort((a, b) => a - b);
    return sorted.find(t => t > from) ?? sorted[0];
  }

  tileName(tile: number): string {
    const prop = PROP_BY_TILE.get(tile);
    if (prop) return isToll(this.s, tile) ? `Tol ${prop.name}` : prop.name;
    const corner = CORNER_BY_TILE.get(tile);
    if (corner) return corner.name;
    const kind = SIDE_KIND[tile];
    return { takdir: 'Takdir', musibah: 'Musibah', razia: 'Razia', iuran: 'Potongan Iuran', tol: 'Gerbang Tol', berita: 'Berita Nasional' }[kind];
  }

  // ── Efek petak ──
  land(p: PlayerState): void {
    if (p.bankrupt) return;
    const tile = p.position;
    const t = this.s.turn;

    if (isToll(this.s, tile)) {
      const fee = tollFee(this.s);
      if (p.keep.includes('gratis-tol')) {
        p.keep.splice(p.keep.indexOf('gratis-tol'), 1);
        this.ev({ k: 'keep', player: p.id, card: 'gratis-tol', used: true }, `${p.name} memakai kartu Gratis Tol.`);
        this.line('toll.free', p);
      } else {
        this.line(fee >= 1_200_000 ? 'toll.pricey' : 'toll.pay', p, { amt: fee });
        if (!this.pay(p.id, BANK, fee, 'tarif tol')) return;
      }
      this.teleport(p, this.nextToll(tile));
      return;
    }

    const prop = PROP_BY_TILE.get(tile);
    if (prop) {
      const st = this.s.props[tile];
      if (!st.owner && this.s.embargo?.regions.includes(prop.region.name)) {
        this.line('land.embargo', p, { city: prop.name, region: prop.region.name });
        return;
      }
      if (!st.owner) {
        t.phase = 'buy';
        const cash = cashOf(p);
        const lc = { city: prop.name, region: prop.region.name, price: prop.price, left: cash - prop.price };
        if (cash < prop.price) this.line('land.cannotAfford', p, lc);
        else if (this.wouldFormDinasti(p.id, tile)) this.line('land.dinastiChance', p, lc);
        else if (cash - prop.price < 1_000_000) this.line('land.tight', p, lc);
        else if (cash > 15_000_000) this.line('land.sultan', p, lc);
        else this.line('land.normal', p, lc);
        return;
      }
      if (st.owner === p.id) {
        this.line('land.own', p, { city: prop.name });
        return;
      }
      const owner = this.pl(st.owner);
      if (owner.inJail && !owner.selMewah) {
        this.line('rent.frozen', p, { city: prop.name, other: owner.name });
        return;
      }
      const rent = rentAt(this.s, tile);
      const dinasti = st.level === 0 && hasDinasti(this.s, owner.id, tile);
      const rc = { city: prop.name, other: owner.name, amt: rent, flag: dinasti, otherTop: this.lineCtx(owner, {}).rank === 'top' };
      if (owner.inJail && owner.selMewah) this.line('rent.selMewah', p, rc, { flavor: true });
      // Hitungan "ke-berapa" dihitung per pasangan penyewa → pemilik.
      if (rent > cashOf(p) * 0.5) this.line('rent.big', p, rc, { tally: `rent>${owner.id}` });
      else this.line('rent.normal', p, rc, { tally: `rent>${owner.id}` });
      this.pay(p.id, owner.id, rent, `sewa ${prop.name}`);
      return;
    }

    const corner = CORNER_BY_TILE.get(tile);
    if (corner) {
      switch (corner.name) {
        case 'Hari Gajian':
          return;
        case 'Hotel Prodeo':
          this.line('jail.visit', p);
          return;
        case 'Kantor Kelurahan':
          this.line('corner.kelurahan', p, { amt: 500_000 });
          this.pay(p.id, KAS, 500_000, 'uang pelicin');
          return;
        case 'Meja Hijau':
          t.phase = 'nasib';
          t.nasib = { kind: 'meja-hijau' };
          this.line('corner.mejaHijau', p);
          return;
        case 'Posko Bansos':
          t.phase = 'nasib';
          t.nasib = { kind: 'bansos' };
          this.line('corner.bansos', p);
          return;
        case 'Lapor SPT': {
          const tiles = ownedTiles(this.s, p.id);
          const buildings = tiles.reduce((a, x) => a + this.s.props[x].level, 0);
          const amount = Math.max(300_000, tiles.length * 200_000 + buildings * 100_000);
          this.line('corner.spt', p, { amt: amount });
          this.pay(p.id, KAS, amount, 'pajak tahunan');
          return;
        }
      }
    }

    switch (SIDE_KIND[tile]) {
      case 'takdir':
      case 'musibah': {
        const deck = SIDE_KIND[tile] as DeckKind;
        const card = this.draw(deck);
        t.phase = 'nasib';
        t.nasib = { kind: 'card', deck, card };
        this.ev({ k: 'card', player: p.id, deck, card }, `${p.name} membuka kartu ${deck === 'takdir' ? 'Takdir' : 'Musibah'}: ${cardTitle(deck, card)}.`);
        this.line('card.draw', p, { deck, title: cardTitle(deck, card) }, { tally: `draw:${deck}` });
        return;
      }
      case 'razia':
        t.phase = 'nasib';
        t.nasib = { kind: 'razia' };
        this.line('razia.start', p);
        return;
      case 'berita':
        this.drawNews(p);
        return;
      case 'iuran': {
        const amount = Math.max(200_000, roundMoneyUp(cashOf(p) * 0.05));
        this.line('iuran', p, { amt: amount });
        this.pay(p.id, KAS, amount, 'potongan iuran');
        return;
      }
    }
  }

  private draw(deck: DeckKind): string {
    const d = this.s.decks[deck];
    if (d.length === 0) d.push(...shuffled(this.s, (deck === 'takdir' ? TAKDIR_CARDS : MUSIBAH_CARDS).map(c => c.id)));
    const card = d.shift()!;
    d.push(card);
    return card;
  }

  private giveKeep(p: PlayerState, card: KeepCardId): void {
    p.keep.push(card);
    const label = { 'orang-dalam': 'Orang Dalam', 'kebal-razia': 'Kebal Hukum (Razia)', 'kebal-hukum': 'Kebal Hukum', 'gratis-tol': 'Gratis Tol' }[card];
    this.ev({ k: 'keep', player: p.id, card, used: false }, `${p.name} menyimpan kartu ${label}.`);
  }

  private others(p: PlayerState): PlayerState[] {
    return this.active().filter(o => o.id !== p.id);
  }

  private eachOtherPays(p: PlayerState, amount: number, reason: string): void {
    for (const o of this.others(p)) this.pay(o.id, p.id, amount, reason);
  }

  private payEachOther(p: PlayerState, amount: number, reason: string): void {
    for (const o of this.others(p)) {
      if (p.bankrupt) return;
      this.pay(p.id, o.id, amount, reason);
    }
  }

  private convertToToll(p: PlayerState, tile: number): void {
    this.s.props[tile] = { owner: null, level: 0 };
    this.s.tolls.push(tile);
    this.s.tolls.sort((a, b) => a - b);
    this.ev({ k: 'tol-new', player: p.id, tile }, `${PROP_BY_TILE.get(tile)!.name} milik ${p.name} digusur jadi jalan tol!`);
  }

  // ── Lempar Nasib ──
  private resolveNasib(p: PlayerState, ctx: NasibContext, tier: 0 | 1 | 2): void {
    const t = this.s.turn;
    if (ctx.kind === 'meja-hijau') {
      if (tier === 0) {
        // Satu kalimat saja: vonis sekaligus masuk Hotel Prodeo (diucapkan oleh sendToJail).
        if (this.pay(p.id, KAS, JAIL_FINE, 'denda pengadilan')) this.sendToJail(p, 'vonis Meja Hijau', 'vonis.0', { amt: JAIL_FINE });
      } else if (tier === 1) {
        this.line('vonis.1', p, { amt: JAIL_FINE });
        this.pay(p.id, KAS, JAIL_FINE, 'denda pengadilan');
      } else {
        this.line('vonis.2', p, { amt: 500_000 });
        this.transfer(BANK, p.id, 500_000, 'uang terima kasih');
      }
      return;
    }
    if (ctx.kind === 'bansos') {
      if (tier === 0) {
        const richest = [...this.active()].sort((a, b) => cashOf(b) - cashOf(a))[0];
        this.line('bansos.0', p, { amt: 1_000_000, other: richest.name });
        this.transfer(BANK, richest.id, 1_000_000, 'bansos nyasar');
      } else if (tier === 1) {
        this.line('bansos.1', p, { amt: 500_000 });
        this.transfer(BANK, p.id, 500_000, 'sembako');
      } else {
        const kas = this.cash(KAS);
        const fromKas = Math.min(kas, Math.max(roundMoneyDown(kas * 0.5), Math.min(kas, 1_000_000)));
        const topUp = Math.max(0, 1_000_000 - fromKas);
        this.line('bansos.2', p, { amt: fromKas + topUp });
        this.transfer(KAS, p.id, fromKas, 'bansos dari Kas Negara');
        this.transfer(BANK, p.id, topUp, 'tambahan bansos');
      }
      return;
    }
    if (ctx.kind === 'razia') {
      const fine = [1_000_000, 500_000, 250_000][tier];
      this.line(`razia.${tier}`, p, { amt: fine });
      this.pay(p.id, KAS, fine, 'razia');
      return;
    }
    this.applyCard(p, ctx.deck, ctx.card, tier);
    if (t.phase === 'nasib') t.phase = 'manage';
  }

  /**
   * Siapkan konteks komentar kartu sebelum efeknya dijalankan: tanah mana yang
   * kena, berapa uangnya, siapa yang terlibat. Target yang dipilih di sini juga
   * dipakai oleh efek kartunya, jadi komentar selalu cocok dengan kejadian.
   */
  private cardSetup(p: PlayerState, id: string, tier: 0 | 1 | 2): { ctx: Partial<LineCtx>; target?: number; who?: string } {
    const s = this.s;
    const pick = <T>(a: T, b: T, c: T) => [a, b, c][tier];
    const owned = ownedTiles(s, p.id);
    const name = (tile: number) => PROP_BY_TILE.get(tile)!.name;
    switch (id) {
      case 't-warisan': {
        const free = PROPERTIES.filter(x => !s.props[x.index].owner && !isToll(s, x.index));
        const cheapest = [...free].sort((a, b) => a.price - b.price)[0];
        return { ctx: { none: tier > 0 && free.length === 0, city: cheapest?.name }, target: cheapest?.index };
      }
      case 't-csr':
        return { ctx: { none: owned.filter(x => s.props[x].level < 3).length === 0 } };
      case 't-pemutihan': {
        const amt = tier === 0 ? 500_000 : roundMoneyDown(this.cash(KAS) * (tier === 1 ? 0.25 : 0.5));
        return { ctx: { amt, none: tier > 0 && amt === 0 } };
      }
      case 't-proyek':
        return { ctx: { amt: owned.length * 200_000, none: owned.length === 0, mult: tier === 1 ? 1.5 : 2 } };
      case 'm-banjir': {
        if (tier === 0) {
          const target = owned.filter(x => s.props[x].level > 0).sort((a, b) => PROP_BY_TILE.get(b)!.price - PROP_BY_TILE.get(a)!.price)[0];
          return { ctx: { none: target === undefined, city: target !== undefined ? name(target) : undefined }, target };
        }
        const levels = owned.reduce((a, x) => a + s.props[x].level, 0);
        return { ctx: { amt: tier === 1 ? levels * 300_000 : 500_000, none: tier === 1 && levels === 0 } };
      }
      case 'm-data-bocor':
        return { ctx: { amt: tier === 2 ? 300_000 : roundMoneyUp(cashOf(p) * (tier === 0 ? 0.2 : 0.1)) } };
      case 'm-kondangan':
        return { ctx: { amt: pick(500_000, 300_000, 100_000) } };
      case 'm-bpjs':
        return { ctx: { amt: pick(1_500_000, 800_000, 200_000) } };
      case 'm-ukt':
        return { ctx: { amt: pick(1_500_000, 1_000_000, 400_000) } };
      case 'm-mafia-tanah': {
        const target = tier === 0
          ? owned.filter(x => s.props[x].level === 0).sort((a, b) => PROP_BY_TILE.get(a)!.price - PROP_BY_TILE.get(b)!.price)[0]
          : undefined;
        return { ctx: { none: tier === 0 && target === undefined, city: target !== undefined ? name(target) : undefined }, target };
      }
      case 'm-kena-gusur': {
        const sorted = [...owned].sort((a, b) => PROP_BY_TILE.get(a)!.price - PROP_BY_TILE.get(b)!.price);
        if (sorted.length === 0) return { ctx: { none: true, amt: tollFee(s) } };
        const target = tier === 0 ? sorted[sorted.length - 1] : tier === 1 ? sorted[Math.floor(nextRandom(s) * sorted.length)] : sorted[0];
        return { ctx: { city: name(target) }, target };
      }
      case 'm-saudara': {
        const amt = pick(1_000_000, 500_000, 200_000);
        const others = this.others(p);
        const poorest = others.length ? [...others].sort((a, b) => cashOf(a) - cashOf(b))[0] : null;
        const toPlayer = !!poorest && cashOf(poorest) < cashOf(p);
        return { ctx: { amt, other: toPlayer ? poorest!.name : undefined }, who: toPlayer ? poorest!.id : undefined };
      }
      default:
        return { ctx: {} };
    }
  }

  private applyCard(p: PlayerState, deck: DeckKind, id: string, tier: 0 | 1 | 2): void {
    void deck;
    const pick = <T>(a: T, b: T, c: T) => [a, b, c][tier];
    const bankPays = (amount: number, reason: string) => this.transfer(BANK, p.id, amount, reason);
    const toKas = (amount: number, reason: string) => this.pay(p.id, KAS, amount, reason);
    const skipTurn = () => { p.skipTurns += 1; };
    const t = this.s.turn;
    const { ctx, target, who } = this.cardSetup(p, id, tier);
    const key = `card:${id}`;
    // OTT yang berujung penjara: komentarnya diucapkan sekali oleh sendToJail.
    const jailed = id === 'm-ott' && tier < 2;
    if (!jailed) this.line(key, p, { ...ctx, tier }, { marks: cardMarks(id, this.lineCtx(p, { tier })) });

    switch (id) {
      // ── Takdir ──
      case 't-warisan': {
        if (tier === 0) { toKas(500_000, 'biaya notaris warisan'); return; }
        if (ctx.none) { bankPays(1_000_000, 'warisan uang'); return; }
        const free = PROPERTIES.filter(x => !this.s.props[x.index].owner && !isToll(this.s, x.index));
        if (tier === 1 && target !== undefined) {
          this.s.props[target].owner = p.id;
          this.ev({ k: 'buy', player: p.id, tile: target, price: 0, free: true }, `${p.name} mewarisi ${PROP_BY_TILE.get(target)!.name}!`);
          return;
        }
        t.phase = 'choice';
        t.choice = { kind: 'warisan', remaining: 1, options: free.map(x => x.index), optional: false };
        return;
      }
      case 't-cpns':
        if (tier === 0) toKas(1_000_000, 'uang calo CPNS');
        else bankPays(pick(0, 500_000, 1_500_000), 'gaji CPNS');
        return;
      case 't-viral':
        if (tier === 0) toKas(300_000, 'klarifikasi bermaterai');
        else if (tier === 1) bankPays(1_000_000, 'endorse');
        else this.eachOtherPays(p, 200_000, 'saweran podcast');
        return;
      case 't-thr':
        if (tier === 0) this.payEachOther(p, 200_000, 'salam tempel');
        else bankPays(pick(0, 1_000_000, 1_500_000), 'THR');
        return;
      case 't-giveaway':
        if (tier === 0) toKas(500_000, 'giveaway palsu');
        else bankPays(pick(0, 700_000, 2_000_000), 'hadiah giveaway');
        return;
      case 't-orang-dalam':
        if (tier === 0) skipTurn();
        else { this.giveKeep(p, 'orang-dalam'); if (tier === 2) bankPays(1_000_000, 'uang terima kasih'); }
        return;
      case 't-sarjana':
        if (tier === 0) toKas(800_000, 'modal jualan anak');
        else bankPays(pick(0, 200_000, 1_500_000), tier === 1 ? 'uang transport magang' : 'gaji pertama anak');
        return;
      case 't-mudik':
        if (tier === 0) skipTurn();
        else {
          this.walkTo(p, 0);
          if (tier === 2 && !p.bankrupt) this.giveSalary(p);
        }
        return;
      case 't-csr': {
        const options = ownedTiles(this.s, p.id).filter(x => this.s.props[x].level < 3);
        if (tier === 0) { bankPays(100_000, 'dana CSR'); return; }
        if (options.length === 0) { bankPays(500_000, 'dana CSR'); return; }
        t.phase = 'choice';
        t.choice = { kind: 'csr', remaining: tier === 1 ? 1 : 2, options, optional: false };
        return;
      }
      case 't-pemutihan':
        if (tier === 0) { toKas(500_000, 'denda telat lapor'); return; }
        this.transfer(KAS, p.id, ctx.amt ?? 0, 'pemutihan pajak');
        return;
      case 't-saham':
        if (tier === 0) toKas(1_000_000, 'saham nyangkut');
        else bankPays(pick(0, 500_000, 2_500_000), 'saham naik');
        return;
      case 't-komisaris':
        if (tier === 0) toKas(500_000, 'klarifikasi komisaris');
        else this.eachOtherPays(p, pick(0, 300_000, 600_000), 'gaji komisaris');
        return;
      case 't-proyek': {
        if (tier === 0) { toKas(ctx.amt ?? 0, 'pajak kenaikan harga tanah'); return; }
        const options = ownedTiles(this.s, p.id);
        if (options.length === 0) return;
        t.phase = 'choice';
        t.choice = { kind: 'ibukota', remaining: 1, options, optional: true, mult: ctx.mult };
        return;
      }
      case 't-jalur-tikus': {
        const fee = pick(1_000_000, 500_000, 0);
        if (fee > 0 && !toKas(fee, 'uang calo')) return;
        const from = p.position;
        p.inTikus = true;
        p.tikusFrom = from;
        t.extra = false;
        this.ev({ k: 'move', player: p.id, path: [from], mode: 'tikus-in' }, `${p.name} masuk Jalur Tikus.`);
        return;
      }
      case 't-mobil-dinas':
        if (tier === 0) toKas(500_000, 'denda mobil dinas');
        else if (tier === 1) this.giveKeep(p, 'gratis-tol');
        else {
          const first = this.nextToll(p.position);
          this.walkTo(p, first, false);
          if (!p.bankrupt) this.teleport(p, this.nextToll(first));
        }
        return;
      case 't-aparat':
        if (tier === 0) toKas(300_000, 'uang rokok sia-sia');
        else this.giveKeep(p, tier === 1 ? 'kebal-razia' : 'kebal-hukum');
        return;

      // ── Musibah ──
      case 'm-phk':
        if (tier === 0) p.skipSalary = true;
        else toKas(pick(0, 1_000_000, 300_000), 'PHK');
        return;
      case 'm-pinjol':
        if (tier === 0) {
          if (toKas(1_500_000, 'cicilan pinjol')) this.payEachOther(p, 100_000, 'uang malu pinjol');
        } else toKas(pick(0, 1_000_000, 300_000), 'bunga pinjol');
        return;
      case 'm-slot': toKas(pick(2_000_000, 1_000_000, 300_000), 'kalah slot'); return;
      case 'm-banjir': {
        if (tier === 0) {
          if (target === undefined) return;
          this.s.props[target].level -= 1;
          this.ev({ k: 'demolish', player: p.id, tile: target, level: this.s.props[target].level }, `Banjir merobohkan 1 bangunan di ${PROP_BY_TILE.get(target)!.name}.`);
          return;
        }
        toKas(ctx.amt ?? 0, tier === 1 ? 'perbaikan banjir' : 'bersih-bersih banjir');
        return;
      }
      case 'm-gas-melon':
        if (tier === 0) skipTurn();
        else toKas(pick(0, 500_000, 200_000), 'gas melon');
        return;
      case 'm-ott':
        if (tier === 0) { if (toKas(1_000_000, 'denda OTT')) this.sendToJail(p, 'kena OTT', key, { tier }); }
        else if (tier === 1) this.sendToJail(p, 'kena OTT', key, { tier });
        else toKas(1_000_000, 'biaya pengacara');
        return;
      case 'm-data-bocor':
        toKas(ctx.amt ?? 0, 'data bocor');
        return;
      case 'm-jalan-berlubang': this.moveSteps(p, -pick(3, 2, 1)); return;
      case 'm-macet':
        if (tier === 0) skipTurn();
        else if (tier === 1) this.moveSteps(p, -3);
        else toKas(200_000, 'ongkos ojek');
        return;
      case 'm-kondangan': this.payEachOther(p, ctx.amt ?? 0, 'amplop kondangan'); return;
      case 'm-mafia-tanah': {
        if (tier === 0) {
          if (target === undefined) { toKas(500_000, 'urus sertifikat'); return; }
          this.s.props[target] = { owner: null, level: 0 };
          this.ev({ k: 'lose-land', player: p.id, tile: target }, `Mafia tanah menang! ${PROP_BY_TILE.get(target)!.name} kembali ke bank.`);
          return;
        }
        toKas(pick(0, 1_500_000, 500_000), 'sengketa tanah');
        return;
      }
      case 'm-kena-gusur': {
        if (target === undefined) {
          this.pay(p.id, BANK, ctx.amt ?? tollFee(this.s), 'dampak proyek tol');
          return;
        }
        this.convertToToll(p, target);
        const mult = pick(2, 1, 0);
        if (mult > 0) this.pay(p.id, BANK, tollFee(this.s) * mult, 'tarif tol gusuran');
        return;
      }
      case 'm-bpjs': toKas(ctx.amt ?? 0, 'biaya berobat'); return;
      case 'm-saudara': {
        const amount = ctx.amt ?? 0;
        if (who) this.pay(p.id, who, amount, 'pinjaman saudara');
        else toKas(amount, 'pinjaman saudara');
        return;
      }
      case 'm-ukt': toKas(ctx.amt ?? 0, 'UKT anak'); return;
      case 'm-robot-trading':
        if (tier < 2) toKas(pick(2_000_000, 1_000_000, 0), 'robot trading');
        return;
    }
  }

  // ══ Berita Nasional ══════════════════════════════════════════════════════
  // Efek berlaku untuk SEMUA pemain. Yang terdampak memilih sikap bersamaan:
  //   pasrah  → efek berlaku apa adanya
  //   viral   → lempar dadu: buruk 1–2 makin parah (+denda UU ITE), 3–4 biasa, 5–6 lolos;
  //             baik 1–2 hangus, 3–4 biasa, 5–6 dobel
  //   pelicin → bayar ke Kas Negara, lolos dari efek buruk
  // Gerak akibat berita tidak memicu efek petak tujuan (tidak ada rantai kejadian).

  /** Hitung siapa terdampak, harga pelicin, dan penjelasan dampaknya untuk tiap pemain. */
  private newsSetup(id: string, drawer: PlayerState): { news: NewsState; ctx: Partial<LineCtx> } {
    const s = this.s;
    const act = this.active();
    const worth = act.map(p => ({ p, w: netWorth(s, p.id) })).sort((a, b) => b.w - a.w);
    const richest = worth[0]?.p;
    const poorest = worth[worth.length - 1]?.p;
    const impact: Record<string, NewsImpact> = {};
    const bribe: Record<string, number> = {};
    const desc: Record<string, string> = {};
    const half = (n: number) => roundMoneyUp(Math.max(50_000, n * 0.5));
    const bad = (p: PlayerState, d: string, b: number) => { impact[p.id] = 'bad'; desc[p.id] = d; bribe[p.id] = b; };
    const good = (p: PlayerState, d: string) => { impact[p.id] = 'good'; desc[p.id] = d; };
    const none = (p: PlayerState, d = 'Kamu aman, cukup menonton.') => { impact[p.id] = 'none'; desc[p.id] = d; };
    const value = (tile: number) => { const pr = PROP_BY_TILE.get(tile)!; return pr.price + s.props[tile].level * pr.region.buildCost; };
    const ctx: Partial<LineCtx> = { other: richest?.name };
    let kasus = false;

    for (const p of act) {
      const cash = cashOf(p);
      const mine = ownedTiles(s, p.id);
      switch (id) {
        case 'n-aspal': if (p.inJail) none(p, 'Kamu di Hotel Prodeo, tidak ikut jalan.'); else good(p, 'Maju 3 petak.'); break;
        case 'n-kabel': if (p.inJail) none(p, 'Kamu di Hotel Prodeo, tidak ikut jalan.'); else bad(p, 'Mundur 3 petak.', 200_000); break;
        case 'n-ott': if (p === richest && !p.inJail) bad(p, 'Kamu warga terkaya: masuk Hotel Prodeo.', 1_500_000); else none(p); break;
        case 'n-diskon-vonis':
          if (p === richest) good(p, p.inJail ? 'Kamu langsung bebas dari Hotel Prodeo.' : 'Kamu dapat kartu Orang Dalam.');
          else bad(p, `Bayar ${rp(100_000)} biaya sidang.`, 50_000);
          break;
        case 'n-kampanye': good(p, `Terima ${rp(100_000 * act.length)} uang amplop.`); ctx.amt = 100_000 * act.length; break;
        case 'n-kurikulum': bad(p, `Bayar ${rp(300_000)} untuk buku baru.`, 150_000); ctx.amt = 300_000; break;
        case 'n-wisuda-tk': bad(p, `Bayar ${rp(500_000)} untuk wisuda TK.`, 250_000); ctx.amt = 500_000; break;
        case 'n-gempa': if (p.inJail) none(p); else bad(p, 'Mundur 1 petak.', 0); break;
        case 'n-kabut-asap': none(p, 'Tanah Sumatra & Kalimantan tidak bisa dibeli 1 putaran.'); break;
        case 'n-mudik': good(p, p.inJail ? `Terima THR ${rp(500_000)} (tidak ikut mudik).` : `Mundur 2 petak, tapi terima THR ${rp(500_000)}.`); ctx.amt = 500_000; break;
        case 'n-loker-wa': bad(p, `Bayar ${rp(100_000)} biaya administrasi.`, 50_000); ctx.amt = 100_000; break;
        case 'n-s1-admin': good(p, `Terima ${rp(1_000_000)}, lalu bayar ${rp(900_000)} untuk healing.`); break;
        case 'n-kabur': if (p.inJail) none(p, 'Kamu di Hotel Prodeo, tidak bisa merantau.'); else good(p, `Bayar ${rp(100_000)} kursus, lalu merantau: giliran berikutnya bebas pilih petak.`); break;
        case 'n-reshuffle': {
          const next = this.nextActiveAfter(p);
          if (mine.length === 0 || !next) none(p, 'Kamu tidak punya properti untuk diserahkan.');
          else bad(p, `Serahkan ${mine.length} properti ke ${next.name}.`, roundMoneyUp(Math.max(500_000, mine.reduce((a, x) => a + value(x), 0) * 0.2)));
          break;
        }
        case 'n-gusur-psn': {
          const top = [...mine].sort((a, b) => value(b) - value(a))[0];
          if (top === undefined) { none(p, 'Kamu tidak punya properti untuk digusur.'); break; }
          const pr = PROP_BY_TILE.get(top)!;
          const comp = roundMoneyDown(pr.price * 0.25);
          bad(p, `${pr.name} digusur, ganti rugi hanya ${rp(comp)}.`, roundMoneyUp(Math.max(300_000, (value(top) - comp) * 0.35)));
          break;
        }
        case 'n-kasus-lama':
          if ((p.jailCount ?? 0) > 0 && !p.inJail) { bad(p, 'Kamu pernah masuk Hotel Prodeo: masuk lagi.', 1_000_000); if (!kasus) { ctx.other = p.name; kasus = true; } }
          else none(p, p.inJail ? 'Kamu memang sedang di Hotel Prodeo.' : 'Catatanmu bersih. Aman.');
          break;
        case 'n-krismon': {
          const avg = act.reduce((a, x) => a + cashOf(x), 0) / act.length;
          const share = roundMoneyDown(avg);
          if (cash > share) bad(p, `Uang tunaimu ${rp(cash)} dipukul rata jadi sekitar ${rp(share)}.`, roundMoneyUp(Math.max(200_000, cash * 0.1)));
          else good(p, `Uang tunaimu ${rp(cash)} naik jadi sekitar ${rp(share)}.`);
          break;
        }
        case 'n-bbm': {
          const loss = roundMoneyDown(cash / 2);
          if (loss <= 0) none(p, 'Uang tunaimu sudah kosong. Tidak ada yang dipotong.');
          else bad(p, `Uang tunai dipotong setengah: ${rp(loss)}.`, roundMoneyUp(Math.max(50_000, Math.min(1_000_000, loss * 0.5))));
          break;
        }
        case 'n-rupiah': {
          const wisata = mine.filter(x => ['Bali & Nusa Tenggara', 'Maluku & Papua'].includes(PROP_BY_TILE.get(x)!.region.name)).length;
          if (wisata > 0) good(p, `Turis asing datang: terima ${rp(300_000 * wisata)} dari ${wisata} properti wisata.`);
          else { const fee = Math.max(100_000, roundMoneyUp(cash * 0.05)); bad(p, `Bayar ${rp(fee)} (5% uang tunai).`, half(fee)); }
          break;
        }
        case 'n-bansos-pemilu': good(p, `Terima bansos ${rp(500_000)}.`); ctx.amt = 500_000; break;
        case 'n-ump': bad(p, `Terima ${rp(300_000)} kenaikan gaji, lalu bayar ${rp(600_000)} kenaikan harga.`, 150_000); break;
        case 'n-ppn': {
          const fee = 100_000 + 200_000 * mine.reduce((a, x) => a + s.props[x].level, 0);
          bad(p, `Bayar PPN ${rp(fee)}.`, half(fee));
          break;
        }
        case 'n-harga-tanah':
          if (mine.length > 0) good(p, `Tanahmu naik harga: terima ${rp(200_000 * mine.length)}.`);
          else bad(p, `Kontrakan naik: bayar ${rp(200_000)}.`, 100_000);
          break;
        case 'n-subsidi':
          if (p === richest || p === poorest) good(p, `Kamu kebagian subsidi ${rp(1_000_000)}.`);
          else none(p, 'Kamu di tengah klasemen. Datamu tidak terbaca sistem subsidi.');
          break;
        default: none(p);
      }
    }
    if (id === 'n-kasus-lama' && !kasus) ctx.other = undefined;
    if (id === 'n-subsidi') ctx.other = richest?.name;
    if (id === 'n-krismon') ctx.other = richest?.name;
    const reactions: Record<string, NewsReaction | null> = {};
    for (const p of act) if (impact[p.id] !== 'none') reactions[p.id] = null;
    return { news: { card: id, drawer: drawer.id, impact, bribe, desc, reactions }, ctx };
  }

  private nextActiveAfter(p: PlayerState): PlayerState | null {
    const list = this.s.players;
    const i = list.findIndex(x => x.id === p.id);
    for (let k = 1; k < list.length; k++) {
      const q = list[(i + k) % list.length];
      if (!q.bankrupt) return q.id === p.id ? null : q;
    }
    return null;
  }

  /** Pemain mendarat di petak Berita Nasional. */
  private drawNews(p: PlayerState): void {
    const s = this.s;
    if (!s.newsDeck || s.newsDeck.length === 0) s.newsDeck = shuffled(s, NEWS_CARDS.map(c => c.id));
    const id = s.newsDeck.shift()!;
    const card = NEWS_BY_ID.get(id)!;
    const { news, ctx } = this.newsSetup(id, p);
    this.ev({ k: 'news', player: p.id, card: id }, `${p.name} membuka Berita Nasional: "${card.title}".`);
    this.line(`news:${id}`, null, { n: p.name, title: card.title, ...ctx });
    if (card.instant || Object.keys(news.reactions).length === 0) {
      this.resolveNews(news);
      return;
    }
    s.turn.phase = 'news';
    s.turn.news = news;
  }

  /** Gerak akibat berita: tanpa efek petak tujuan; lewat Hari Gajian tetap gajian. */
  private moveNews(p: PlayerState, steps: number): void {
    if (p.bankrupt || p.inJail || p.inTikus || steps === 0) return;
    const dir = steps > 0 ? 1 : -1;
    const path = [p.position];
    let passed = false;
    for (let i = 0; i < Math.abs(steps); i++) {
      p.position = (p.position + dir + BOARD) % BOARD;
      path.push(p.position);
      if (dir > 0 && p.position === 0) passed = true;
    }
    this.ev({ k: 'move', player: p.id, path, mode: dir > 0 ? 'walk' : 'back' }, `${p.name} ${dir > 0 ? 'maju' : 'mundur'} ${Math.abs(steps)} petak (berita).`);
    if (passed) this.giveSalary(p);
  }

  /** Jalankan efek berita untuk semua pemain, lalu buat rekap. */
  private resolveNews(n: NewsState): void {
    const s = this.s;
    const t = s.turn;
    const card = NEWS_BY_ID.get(n.card)!;
    // Urutan: mulai dari pemain yang membuka kartu, lalu searah giliran.
    const start = s.players.findIndex(p => p.id === n.drawer);
    const order = s.players.map((_, i) => s.players[(start + i) % s.players.length]).filter(p => !p.bankrupt);
    const cashBefore = new Map(order.map(p => [p.id, cashOf(p)]));
    const notes = new Map<string, string[]>(order.map(p => [p.id, []]));
    const note = (p: PlayerState, text: string) => notes.get(p.id)?.push(text);
    const outcome: Record<string, NewsOutcome> = {};
    const roll: Record<string, number | null> = {};
    const lossValue = new Map<string, number>(); // kerugian non-tunai (properti, penjara) untuk menentukan "paling rugi"
    const gainValue = new Map<string, number>();
    const addLoss = (p: PlayerState, v: number) => lossValue.set(p.id, (lossValue.get(p.id) ?? 0) + v);
    const addGain = (p: PlayerState, v: number) => gainValue.set(p.id, (gainValue.get(p.id) ?? 0) + v);

    // 1) Sikap → hasil
    for (const p of order) {
      const imp = n.impact[p.id] ?? 'none';
      const r = n.reactions[p.id] ?? (imp === 'none' ? null : 'pasrah');
      roll[p.id] = null;
      if (imp === 'none' || card.instant) { outcome[p.id] = imp === 'none' ? 'none' : 'normal'; continue; }
      if (r === 'pelicin' && imp === 'bad') {
        const b = n.bribe[p.id] ?? 0;
        if (cashOf(p) >= b && this.pay(p.id, KAS, b, 'uang pelicin berita')) { outcome[p.id] = 'skip'; note(p, `Bayar pelicin ${rp(b)}, lolos`); continue; }
        outcome[p.id] = 'normal';
        continue;
      }
      if (r === 'viral') {
        const d = this.die();
        roll[p.id] = d;
        outcome[p.id] = imp === 'bad' ? (d <= 2 ? 'worse' : d <= 4 ? 'normal' : 'skip') : (d <= 2 ? 'lose' : d <= 4 ? 'normal' : 'double');
        if (outcome[p.id] === 'skip') note(p, `Viral ${d}: lolos`);
        if (outcome[p.id] === 'lose') note(p, `Viral ${d}: dihujat netizen, bonus hangus`);
        if (outcome[p.id] === 'double') note(p, `Viral ${d}: FYP, bonus dobel`);
        continue;
      }
      outcome[p.id] = 'normal';
    }
    const hit = (p: PlayerState) => !p.bankrupt && ['normal', 'worse', 'double'].includes(outcome[p.id]);
    const x2 = (p: PlayerState) => (outcome[p.id] === 'double' ? 2 : 1);
    const payNews = (p: PlayerState, to: string, amount: number, reason: string, label?: string) => {
      if (amount <= 0 || p.bankrupt) return;
      this.pay(p.id, to, amount, reason);
      if (label) note(p, label);
    };
    const gain = (p: PlayerState, amount: number, reason: string, label?: string) => {
      if (amount <= 0 || p.bankrupt) return;
      this.transfer(BANK, p.id, amount, reason);
      if (label) note(p, label);
    };

    // 2) Efek kartu
    switch (n.card) {
      case 'n-aspal': for (const p of order) if (hit(p)) { this.moveNews(p, 3 * x2(p)); note(p, `Maju ${3 * x2(p)} petak`); } break;
      case 'n-kabel': for (const p of order) if (hit(p)) { this.moveNews(p, -3); note(p, 'Mundur 3 petak'); } break;
      case 'n-gempa': for (const p of order) if (hit(p)) { this.moveNews(p, -1); note(p, 'Mundur 1 petak'); } break;
      case 'n-ott':
        for (const p of order) if (hit(p) && n.impact[p.id] === 'bad') { this.sendToJail(p, 'OTT berita nasional', null); note(p, 'Masuk Hotel Prodeo'); addLoss(p, 1_500_000); }
        break;
      case 'n-diskon-vonis':
        for (const p of order) {
          if (!hit(p)) continue;
          if (n.impact[p.id] === 'good') {
            if (p.inJail) { this.freeFromJail(p, 'kartu'); note(p, 'Bebas dari Hotel Prodeo'); }
            else { for (let k = 0; k < x2(p); k++) this.giveKeep(p, 'orang-dalam'); note(p, `Dapat ${x2(p)} kartu Orang Dalam`); }
            addGain(p, 1_000_000 * x2(p));
          } else payNews(p, KAS, 100_000, 'biaya sidang', `Bayar ${rp(100_000)} biaya sidang`);
        }
        break;
      case 'n-kampanye': for (const p of order) if (hit(p)) gain(p, 100_000 * order.length * x2(p), 'uang amplop kampanye', `Terima ${rp(100_000 * order.length * x2(p))} amplop`); break;
      case 'n-kurikulum': for (const p of order) if (hit(p)) payNews(p, KAS, 300_000, 'buku kurikulum baru', `Bayar ${rp(300_000)} buku baru`); break;
      case 'n-wisuda-tk': for (const p of order) if (hit(p)) payNews(p, KAS, 500_000, 'wisuda TK', `Bayar ${rp(500_000)} wisuda TK`); break;
      case 'n-loker-wa': for (const p of order) if (hit(p)) payNews(p, BANK, 100_000, 'biaya administrasi lowongan palsu', `Bayar ${rp(100_000)} ke penipu`); break;
      case 'n-kabut-asap':
        s.embargo = { regions: ['Sumatra', 'Kalimantan'], turnsLeft: order.length };
        break;
      case 'n-mudik':
        for (const p of order) {
          if (p.bankrupt || outcome[p.id] === 'none') continue;
          if (!p.inJail) { this.moveNews(p, -2); note(p, 'Mundur 2 petak (macet)'); }
          if (outcome[p.id] !== 'lose') gain(p, 500_000 * x2(p), 'THR mudik', `Terima THR ${rp(500_000 * x2(p))}`);
        }
        break;
      case 'n-s1-admin':
        for (const p of order) if (hit(p)) {
          gain(p, 1_000_000 * x2(p), 'gaji kerja rangkap', `Terima gaji ${rp(1_000_000 * x2(p))}`);
          payNews(p, BANK, 900_000, 'biaya healing', `Bayar healing ${rp(900_000)}`);
        }
        break;
      case 'n-kabur':
        for (const p of order) {
          if (p.bankrupt || outcome[p.id] === 'none' || p.inJail) continue;
          if (outcome[p.id] !== 'double') payNews(p, BANK, 100_000, 'kursus bahasa', `Bayar kursus ${rp(100_000)}`);
          if (outcome[p.id] === 'lose' || p.bankrupt) { note(p, 'Visa ditolak, batal merantau'); continue; }
          if (outcome[p.id] === 'double') note(p, 'Dapat beasiswa kursus gratis');
          p.inTikus = true;
          p.tikusFrom = p.position;
          if (p.id === t.player) t.extra = false;
          this.ev({ k: 'move', player: p.id, path: [p.position], mode: 'tikus-in' }, `${p.name} merantau lewat Jalur Tikus.`);
          note(p, 'Merantau: giliran berikutnya pilih petak');
        }
        break;
      case 'n-reshuffle': {
        // Semua serah-terima dihitung dulu, baru dijalankan bersamaan.
        const moves: { tile: number; from: PlayerState; to: PlayerState }[] = [];
        for (const p of order) {
          if (!hit(p) || n.impact[p.id] !== 'bad') continue;
          const to = this.nextActiveAfter(p);
          if (!to) continue;
          for (const tile of ownedTiles(s, p.id)) moves.push({ tile, from: p, to });
        }
        const value = (tile: number) => { const pr = PROP_BY_TILE.get(tile)!; return pr.price + s.props[tile].level * pr.region.buildCost; };
        const given = new Map<string, number>(), got = new Map<string, number>();
        for (const m of moves) {
          addLoss(m.from, value(m.tile)); addGain(m.to, value(m.tile));
          given.set(m.from.id, (given.get(m.from.id) ?? 0) + 1);
          got.set(m.to.id, (got.get(m.to.id) ?? 0) + 1);
        }
        for (const m of moves) s.props[m.tile].owner = m.to.id;
        for (const p of order) {
          const g = given.get(p.id), r = got.get(p.id);
          if (g) note(p, `Serahkan ${g} properti ke ${this.nextActiveAfter(p)?.name}`);
          if (r) note(p, `Terima ${r} properti`);
        }
        break;
      }
      case 'n-gusur-psn':
        for (const p of order) {
          if (!hit(p) || n.impact[p.id] !== 'bad') continue;
          const value = (tile: number) => { const pr = PROP_BY_TILE.get(tile)!; return pr.price + s.props[tile].level * pr.region.buildCost; };
          const top = ownedTiles(s, p.id).sort((a, b) => value(b) - value(a))[0];
          if (top === undefined) continue;
          const pr = PROP_BY_TILE.get(top)!;
          const worth = value(top);
          const comp = roundMoneyDown(pr.price * 0.25);
          const level = s.props[top].level;
          s.props[top] = { owner: null, level: 0 };
          this.ev({ k: 'sell', player: p.id, tile: top, what: 'land', amount: comp, level: 0, lost: worth - comp, forced: true }, `${pr.name} milik ${p.name} digusur demi proyek strategis${level ? ` (beserta ${level} bangunan)` : ''}.`);
          this.transfer(BANK, p.id, comp, 'ganti rugi penggusuran');
          note(p, `${pr.name} digusur, ganti rugi ${rp(comp)}`);
          addLoss(p, worth - comp);
        }
        break;
      case 'n-kasus-lama':
        for (const p of order) if (hit(p) && n.impact[p.id] === 'bad') { this.sendToJail(p, 'kasus lama dibuka kembali', null); note(p, 'Masuk Hotel Prodeo lagi'); addLoss(p, 1_000_000); }
        break;
      case 'n-krismon': {
        const part = order.filter(p => hit(p));
        if (part.length === 0) break;
        let total = 0;
        for (const p of part) { const c = cashOf(p); if (c > 0) { this.transfer(p.id, BANK, c, 'dikumpulkan krisis moneter'); total += c; } }
        const share = roundMoneyDown(total / part.length);
        for (const p of part) gain(p, share * x2(p), 'dibagi rata krisis moneter');
        break;
      }
      case 'n-bbm':
        for (const p of order) if (hit(p)) {
          const loss = roundMoneyDown(cashOf(p) / 2);
          if (loss > 0) { this.transfer(p.id, BANK, loss, 'beli bensin eceran'); note(p, `Uang tunai terpotong ${rp(loss)}`); }
        }
        break;
      case 'n-rupiah':
        for (const p of order) {
          if (!hit(p)) continue;
          if (n.impact[p.id] === 'good') {
            const wisata = ownedTiles(s, p.id).filter(x => ['Bali & Nusa Tenggara', 'Maluku & Papua'].includes(PROP_BY_TILE.get(x)!.region.name)).length;
            gain(p, 300_000 * wisata * x2(p), 'turis asing', `Terima ${rp(300_000 * wisata * x2(p))} dari turis`);
          } else {
            const fee = Math.max(100_000, roundMoneyUp(cashOf(p) * 0.05));
            payNews(p, BANK, fee, 'rupiah melemah', `Bayar ${rp(fee)}`);
          }
        }
        break;
      case 'n-bansos-pemilu':
        for (const p of order) if (hit(p)) {
          const want = 500_000 * x2(p);
          const fromKas = Math.min(this.cash(KAS), want);
          this.transfer(KAS, p.id, fromKas, 'bansos menjelang pemilu');
          this.transfer(BANK, p.id, want - fromKas, 'tambahan bansos');
          note(p, `Terima bansos ${rp(want)}`);
        }
        break;
      case 'n-ump':
        for (const p of order) if (hit(p)) {
          gain(p, 300_000, 'kenaikan UMP');
          payNews(p, BANK, 600_000, 'kenaikan harga kebutuhan', `Gaji +${rp(300_000)}, harga +${rp(600_000)}`);
        }
        break;
      case 'n-ppn':
        for (const p of order) if (hit(p)) {
          const fee = 100_000 + 200_000 * ownedTiles(s, p.id).reduce((a, x) => a + s.props[x].level, 0);
          payNews(p, KAS, fee, 'PPN naik', `Bayar PPN ${rp(fee)}`);
        }
        break;
      case 'n-harga-tanah':
        for (const p of order) {
          if (!hit(p)) continue;
          const mine = ownedTiles(s, p.id).length;
          if (n.impact[p.id] === 'good') gain(p, 200_000 * mine * x2(p), 'harga tanah naik', `Terima ${rp(200_000 * mine * x2(p))}`);
          else payNews(p, BANK, 200_000, 'kontrakan naik', `Kontrakan naik ${rp(200_000)}`);
        }
        break;
      case 'n-subsidi':
        for (const p of order) if (hit(p)) gain(p, 1_000_000 * x2(p), 'subsidi tepat sasaran', `Terima subsidi ${rp(1_000_000 * x2(p))}`);
        break;
    }

    // 3) Viral gagal: kena efek DAN dilaporkan UU ITE
    for (const p of order) {
      if (outcome[p.id] === 'worse' && !p.bankrupt) payNews(p, KAS, 500_000, 'denda UU ITE', `Viral ${roll[p.id]}: kena pasal, denda ${rp(500_000)}`);
    }

    // 4) Rekap
    const rows: NewsRow[] = order.map(p => {
      const delta = (p.bankrupt ? 0 : cashOf(p)) - (cashBefore.get(p.id) ?? 0);
      const list = notes.get(p.id) ?? [];
      const base = n.impact[p.id] === 'none' ? 'Tidak terdampak' : outcome[p.id] === 'skip' ? 'Lolos' : '';
      return {
        player: p.id, impact: n.impact[p.id] ?? 'none', reaction: n.reactions[p.id] ?? null, roll: roll[p.id] ?? null,
        outcome: outcome[p.id] ?? 'none', delta, note: (p.bankrupt ? ['Bangkrut'] : list).join(' · ') || base || 'Tidak ada perubahan',
      };
    });
    this.ev({ k: 'news-result', card: n.card, rows }, `Rekap Berita Nasional: "${card.title}".`);
    const score = (p: PlayerState) => (rows.find(r => r.player === p.id)?.delta ?? 0) - (lossValue.get(p.id) ?? 0) + (gainValue.get(p.id) ?? 0);
    const ranked = [...order].sort((a, b) => score(a) - score(b));
    const worst = ranked[0] && score(ranked[0]) < 0 ? ranked[0].name : undefined;
    const best = ranked[ranked.length - 1] && score(ranked[ranked.length - 1]) > 0 ? ranked[ranked.length - 1].name : undefined;
    const reacts = Object.values(n.reactions);
    const drawer = s.players.find(p => p.id === n.drawer);
    this.line(`newsRecap:${n.card}`, null, {
      n: drawer?.name ?? 'Warga', title: card.title, worst, best,
      bribers: order.filter(p => outcome[p.id] === 'skip' && n.reactions[p.id] === 'pelicin').length,
      viralFail: order.filter(p => outcome[p.id] === 'worse' || outcome[p.id] === 'lose').length,
      viralWin: order.filter(p => (outcome[p.id] === 'skip' && n.reactions[p.id] === 'viral') || outcome[p.id] === 'double').length,
      flag: reacts.length > 0,
    });

    t.news = null;
    if (t.phase === 'news') t.phase = 'manage';
  }

  // ── Giliran ──
  private nextTurn(): void {
    const s = this.s;
    if (s.winner) return;
    for (let guard = 0; guard < s.players.length * 4; guard++) {
      const prev = s.turnIndex;
      s.turnIndex = (s.turnIndex + 1) % s.players.length;
      if (s.turnIndex <= prev) {
        s.round += 1;
        if (s.settings.maxRounds && s.round > s.settings.maxRounds) {
          s.round = s.settings.maxRounds;
          const best = [...this.active()].sort((a, b) => netWorth(s, b.id) - netWorth(s, a.id) || cashOf(b) - cashOf(a))[0];
          this.win(best, 'rounds');
          return;
        }
      }
      const p = s.players[s.turnIndex];
      if (p.bankrupt) continue;
      s.turn = { player: p.id, phase: 'roll', doubles: 0, dice: null, extra: false, permit: false, built: [], nasib: null, choice: null };
      if (p.skipTurns > 0) {
        p.skipTurns -= 1;
        this.ev({ k: 'skip', player: p.id }, `${p.name} melewatkan giliran.`);
        this.line('turn.skip', p);
        continue;
      }
      // Larangan beli dari berita Kabut Asap berkurang tiap pergantian giliran.
      if (s.embargo) { s.embargo.turnsLeft -= 1; if (s.embargo.turnsLeft <= 0) s.embargo = null; }
      if (p.inJail) p.selMewah = false;
      s.turn.phase = p.inTikus ? 'tikus' : p.inJail ? 'jail' : 'roll';
      this.ev({ k: 'turn', player: p.id, round: s.round }, `Giliran ${p.name}.`);
      const act = this.active();
      if (p.inJail) this.line('turn.jailed', p);
      else if (p.inTikus) this.line('turn.tikus', p);
      else if (s.settings.maxRounds && s.round === s.settings.maxRounds && act[0]?.id === p.id) this.line('turn.lastRound', null); // pengumuman untuk semua warga
      else if (act.length > 2) {
        const worth = act.map(x => ({ id: x.id, w: netWorth(s, x.id) })).sort((a, b) => b.w - a.w);
        const avg = worth.reduce((a, b) => a + b.w, 0) / worth.length;
        if (worth[0].id === p.id && worth[0].w > worth[1].w * 1.15) this.line('turn.leader', p, { amt: worth[0].w }, { chance: 0.3 });
        else if (worth[worth.length - 1].id === p.id && worth[worth.length - 1].w < avg * 0.7) this.line('turn.poorest', p, {}, { chance: 0.35 });
      }
      // Belum ada yang menyapa giliran ini: sapaan biasa.
      if (!this.spoken.has('turn|') && !this.spoken.has(`turn|${p.id}`) && !this.spoken.has(`jail.turn|${p.id}`) && !this.spoken.has(`tikus|${p.id}`)) {
        this.line('turn.start', p, {}, { chance: p.isBot ? 0.4 : 1 });
      }
      return;
    }
    // Semua pemain melewatkan giliran berulang kali: beri giliran ke pemain saat ini.
    s.turn.phase = 'roll';
  }

  private afterResolve(): void {
    const t = this.s.turn;
    if (this.s.winner) { t.phase = 'over'; return; }
    if (this.cur().bankrupt) this.nextTurn();
  }

  private doRoll(p: PlayerState, given?: [number, number]): void {
    const t = this.s.turn;
    const dice = this.dice(given);
    const doubles = dice[0] === dice[1];
    t.dice = dice;
    this.ev({ k: 'dice', player: p.id, dice, doubles }, `${p.name} melempar ${dice[0]} + ${dice[1]} = ${dice[0] + dice[1]}${doubles ? ' (kembar!)' : ''}.`);
    t.phase = 'manage';
    if (doubles) {
      t.doubles += 1;
      if (t.doubles >= 3) {
        this.sendToJail(p, 'kembar tiga kali', 'dice.triple');
        return;
      }
      t.extra = true;
    } else {
      t.extra = false;
    }
    this.moveSteps(p, dice[0] + dice[1]);
  }

  private freeFromJail(p: PlayerState, how: 'dadu' | 'bayar' | 'kartu' | 'paksa'): void {
    p.inJail = false;
    p.jailTries = 0;
    p.selMewah = false;
    this.ev({ k: 'free', player: p.id, how }, `${p.name} keluar dari Hotel Prodeo (${how}).`);
  }

  dispatch(actorId: string, a: Action): void {
    const s = this.s;
    const t = s.turn;
    if (s.winner && a.t !== 'TIMEOUT') throw new RuleError('Permainan sudah selesai.');

    if (a.t === 'NEWS_REACT') {
      const n = t.news;
      if (t.phase !== 'news' || !n) throw new RuleError('Tidak ada berita yang menunggu sikapmu.');
      if (!(actorId in n.reactions)) throw new RuleError('Berita ini tidak berdampak padamu.');
      if (n.reactions[actorId] !== null) throw new RuleError('Kamu sudah menentukan sikap.');
      if (!['pasrah', 'viral', 'pelicin'].includes(a.reaction)) throw new RuleError('Sikap tidak dikenal.');
      const p = this.pl(actorId);
      if (a.reaction === 'pelicin') {
        if (n.impact[actorId] !== 'bad') throw new RuleError('Uang pelicin hanya untuk berita yang merugikan.');
        if (cashOf(p) < (n.bribe[actorId] ?? 0)) throw new RuleError('Uang tunai tidak cukup untuk uang pelicin.');
      }
      n.reactions[actorId] = a.reaction;
      this.ev({ k: 'news-react', player: actorId }, `${p.name} sudah menentukan sikap.`);
      if (Object.values(n.reactions).every(r => r !== null)) this.resolveNews(n);
      this.afterResolve();
      return;
    }

    if (a.t === 'TIMEOUT') {
      if (s.winner) throw new RuleError('Permainan sudah selesai.');
      if (s.deadline === null || this.now < s.deadline) throw new RuleError('Waktu belum habis.');
      if (t.phase === 'news' && t.news) {
        // Yang belum memilih dianggap pasrah.
        for (const id of Object.keys(t.news.reactions)) if (t.news.reactions[id] === null) t.news.reactions[id] = 'pasrah';
        this.resolveNews(t.news);
        this.afterResolve();
        return;
      }
      const def = defaultAction(s);
      const p = this.cur();
      if (!p.isBot) this.line('timeout', p);
      this.dispatch(p.id, def);
      return;
    }

    if (a.t === 'RESIGN') {
      const p = this.pl(actorId);
      if (p.bankrupt) throw new RuleError('Sudah bangkrut.');
      this.line('resign', p);
      this.bankrupt(p, BANK);
      this.afterResolve();
      return;
    }

    if (actorId !== t.player) throw new RuleError('Bukan giliranmu.');
    const p = this.cur();

    switch (a.t) {
      case 'ROLL': {
        if (t.phase === 'roll') { this.doRoll(p, a.dice); break; }
        if (t.phase !== 'jail') throw new RuleError('Tidak bisa melempar dadu sekarang.');
        const dice = this.dice(a.dice);
        t.dice = dice;
        const doubles = dice[0] === dice[1];
        this.ev({ k: 'dice', player: p.id, dice, doubles }, `${p.name} mencoba kabur: ${dice[0]} + ${dice[1]}${doubles ? ' (kembar!)' : ''}.`);
        t.phase = 'manage';
        t.extra = false;
        if (doubles) {
          this.freeFromJail(p, 'dadu');
          this.line('jail.free', p);
          this.moveSteps(p, dice[0] + dice[1]);
        } else {
          p.jailTries += 1;
          if (p.jailTries >= 3) {
            this.line('jail.forced', p, { amt: JAIL_FINE });
            if (this.pay(p.id, KAS, JAIL_FINE, 'denda Hotel Prodeo')) {
              this.freeFromJail(p, 'paksa');
              this.moveSteps(p, dice[0] + dice[1]);
            }
          } else {
            this.line('jail.fail', p, { amt: p.jailTries });
          }
        }
        break;
      }
      case 'JAIL_PAY':
        if (t.phase !== 'jail') throw new RuleError('Kamu tidak di Hotel Prodeo.');
        if (cashOf(p) < JAIL_FINE) throw new RuleError('Uang tunai tidak cukup.');
        this.line('jail.pay', p, { amt: JAIL_FINE });
        this.pay(p.id, KAS, JAIL_FINE, 'denda Hotel Prodeo');
        this.freeFromJail(p, 'bayar');
        t.phase = 'roll';
        break;
      case 'JAIL_CARD':
        if (t.phase !== 'jail' || !p.keep.includes('orang-dalam')) throw new RuleError('Tidak punya kartu Orang Dalam.');
        p.keep.splice(p.keep.indexOf('orang-dalam'), 1);
        this.ev({ k: 'keep', player: p.id, card: 'orang-dalam', used: true }, `${p.name} memakai kartu Orang Dalam.`);
        this.line('jail.card', p);
        this.freeFromJail(p, 'kartu');
        t.phase = 'roll';
        break;
      case 'SEL_MEWAH':
        if (t.phase !== 'jail' || p.selMewah) throw new RuleError('Sel Mewah tidak tersedia.');
        if (cashOf(p) < SEL_MEWAH_FEE) throw new RuleError('Uang tunai tidak cukup.');
        this.pay(p.id, KAS, SEL_MEWAH_FEE, 'Sel Mewah');
        p.selMewah = true;
        this.line('jail.selMewah', p);
        break;
      case 'TIKUS_GO': {
        if (t.phase !== 'tikus') throw new RuleError('Kamu tidak di Jalur Tikus.');
        if (!Number.isInteger(a.tile) || a.tile < 0 || a.tile >= BOARD) throw new RuleError('Petak tidak valid.');
        p.inTikus = false;
        const from = p.tikusFrom;
        p.position = a.tile;
        t.phase = 'manage';
        this.ev({ k: 'move', player: p.id, path: [from, a.tile], mode: 'tikus-out' }, `${p.name} muncul dari Jalur Tikus di ${this.tileName(a.tile)}!`);
        if (a.tile < from || a.tile === 0) this.giveSalary(p);
        this.land(p);
        break;
      }
      case 'BUY': {
        if (t.phase !== 'buy') throw new RuleError('Tidak ada tanah yang bisa dibeli.');
        const prop = PROP_BY_TILE.get(p.position)!;
        if (cashOf(p) < prop.price) throw new RuleError('Uang tunai tidak cukup.');
        this.transfer(p.id, BANK, prop.price, `beli ${prop.name}`);
        this.s.props[p.position].owner = p.id;
        this.ev({ k: 'buy', player: p.id, tile: p.position, price: prop.price, free: false }, `${p.name} membeli ${prop.name} seharga ${rp(prop.price)}.`);
        if (hasDinasti(this.s, p.id, p.position)) this.line('buy.dinasti', p, { region: prop.region.name });
        else {
          const inRegion = PROPERTIES.filter(x => x.region === prop.region && !isToll(this.s, x.index));
          const missing = inRegion.filter(x => this.s.props[x.index]?.owner !== p.id).length;
          this.line('buy.done', p, { city: prop.name, region: prop.region.name, price: prop.price, left: cashOf(p), flag: missing === 1 });
        }
        t.phase = 'manage';
        break;
      }
      case 'SKIP_BUY':
        if (t.phase !== 'buy') throw new RuleError('Tidak ada tanah yang bisa dibeli.');
        t.phase = 'manage';
        {
          const prop = PROP_BY_TILE.get(p.position)!;
          this.line(cashOf(p) >= prop.price ? 'buy.skipped' : 'buy.skippedPoor', p, { city: prop.name });
        }
        break;
      case 'NASIB': {
        if (t.phase !== 'nasib' || !t.nasib) throw new RuleError('Tidak ada yang perlu dilempar.');
        const ctx = t.nasib;
        if (a.value !== undefined && !(Number.isInteger(a.value) && a.value >= 1 && a.value <= 6)) throw new RuleError('Hasil dadu tidak valid.');
        const value = a.value ?? this.die();
        const tier = (value <= 2 ? 0 : value <= 4 ? 1 : 2) as 0 | 1 | 2;
        t.nasib = null;
        t.phase = 'manage';
        this.ev({ k: 'nasib', player: p.id, value, tier, context: ctx }, `${p.name} melempar dadu nasib: ${value}.`);
        this.resolveNasib(p, ctx, tier);
        break;
      }
      case 'USE_KEBAL': {
        const ctx = t.nasib;
        if (t.phase !== 'nasib' || !ctx) throw new RuleError('Kartu Kebal Hukum tidak bisa dipakai sekarang.');
        const card: KeepCardId | null = ctx.kind === 'razia'
          ? (p.keep.includes('kebal-razia') ? 'kebal-razia' : p.keep.includes('kebal-hukum') ? 'kebal-hukum' : null)
          : ctx.kind === 'meja-hijau' && p.keep.includes('kebal-hukum') ? 'kebal-hukum' : null;
        if (!card) throw new RuleError('Kartu Kebal Hukum tidak berlaku di sini.');
        p.keep.splice(p.keep.indexOf(card), 1);
        t.nasib = null;
        t.phase = 'manage';
        this.ev({ k: 'keep', player: p.id, card, used: true }, `${p.name} memakai kartu Kebal Hukum.`);
        this.line('kebal', p);
        break;
      }
      case 'CHOOSE': {
        const c = t.choice;
        if (t.phase !== 'choice' || !c) throw new RuleError('Tidak ada pilihan.');
        if (a.tile === null) {
          if (!c.optional) throw new RuleError('Pilihan ini wajib.');
          if (c.kind === 'ibukota') this.line('choice.decline', p);
          t.choice = null;
          t.phase = 'manage';
          break;
        }
        if (!c.options.includes(a.tile)) throw new RuleError('Pilihan tidak valid.');
        this.resolveChoice(p, c, a.tile);
        break;
      }
      case 'BUILD': {
        if (t.phase !== 'manage' || !t.permit) throw new RuleError('Membangun hanya saat punya Izin Bangun (lewat Hari Gajian).');
        const st = this.s.props[a.tile];
        const prop = PROP_BY_TILE.get(a.tile);
        if (!prop || !st || st.owner !== p.id) throw new RuleError('Bukan propertimu.');
        if (st.level >= 3) throw new RuleError('Sudah Rumah Sultan.');
        if (t.built.includes(a.tile)) throw new RuleError('Properti ini sudah dibangun dengan izin ini.');
        if (cashOf(p) < prop.region.buildCost) throw new RuleError('Uang tunai tidak cukup.');
        this.transfer(p.id, BANK, prop.region.buildCost, `bangun di ${prop.name}`);
        st.level += 1;
        t.built.push(a.tile);
        this.ev({ k: 'build', player: p.id, tile: a.tile, level: st.level, free: false }, `${p.name} membangun di ${prop.name} (level ${st.level}).`);
        // Setiap bangunan selalu dikomentari, sesuai jenisnya.
        const bc = { city: prop.name, amt: prop.region.buildCost, left: cashOf(p), flag: hasDinasti(this.s, p.id, a.tile) };
        this.line(st.level === 3 ? 'build.sultan' : `build.${st.level}`, p, bc);
        break;
      }
      case 'SELL_BUILDING': {
        const st = this.s.props[a.tile];
        if (!st || st.owner !== p.id || st.level < 1) throw new RuleError('Tidak ada bangunan untuk dijual.');
        if (t.phase === 'over') throw new RuleError('Permainan sudah selesai.');
        const prop = PROP_BY_TILE.get(a.tile)!;
        this.line('sell.building', p, { city: prop.name, amt: prop.region.buildCost / 2 });
        this.sellBuilding(p, a.tile);
        break;
      }
      case 'SELL_LAND': {
        const st = this.s.props[a.tile];
        if (!st || st.owner !== p.id) throw new RuleError('Bukan propertimu.');
        if (st.level > 0) throw new RuleError('Jual bangunannya dulu.');
        const prop = PROP_BY_TILE.get(a.tile)!;
        this.line('sell.land', p, { city: prop.name, amt: prop.price / 2 });
        this.sellLand(p, a.tile);
        break;
      }
      case 'EXCHANGE': {
        const r = exchangeNote(this.wallets(), p.id, a.note);
        if (!r.ok) throw new RuleError(r.reason);
        this.storeWallets(r.wallets);
        this.ev({ k: 'money', from: p.id, to: p.id, amount: 0, steps: r.steps, reason: 'tukar uang' }, `${p.name} menukar uang ${rp(a.note)} ke pecahan kecil.`);
        this.line('exchange', p);
        break;
      }
      case 'END_TURN': {
        if (t.phase !== 'manage') throw new RuleError('Selesaikan dulu aksi di giliran ini.');
        if (t.extra && !p.inJail && !p.inTikus) {
          s.turn = { ...t, phase: 'roll', dice: null, extra: false, permit: false, built: [], nasib: null, choice: null };
          this.line('turn.extra', p);
          break;
        }
        this.nextTurn();
        break;
      }
      default:
        throw new RuleError('Aksi tidak dikenal.');
    }
    this.afterResolve();
  }

  private resolveChoice(p: PlayerState, c: Choice, tile: number): void {
    const t = this.s.turn;
    const prop = PROP_BY_TILE.get(tile)!;
    if (c.kind === 'csr') {
      const st = this.s.props[tile];
      st.level += 1;
      this.ev({ k: 'build', player: p.id, tile, level: st.level, free: true }, `Bantuan CSR membangun gratis di ${prop.name} (level ${st.level}).`);
      this.line('choice.csr', p, { city: prop.name });
      c.remaining -= 1;
      c.options = ownedTiles(this.s, p.id).filter(x => this.s.props[x].level < 3);
    } else if (c.kind === 'warisan') {
      this.s.props[tile].owner = p.id;
      this.ev({ k: 'buy', player: p.id, tile, price: 0, free: true }, `${p.name} mewarisi ${prop.name}!`);
      this.line('choice.warisan', p, { city: prop.name });
      c.remaining = 0;
    } else {
      const st = this.s.props[tile];
      const amount = prop.price * (c.mult ?? 1.5) + st.level * (prop.region.buildCost / 2);
      this.line('choice.ibukota', p, { city: prop.name, amt: amount });
      this.sellLand(p, tile, c.mult ?? 1.5, 'dijual ke pembeli ibu kota baru');
      c.remaining = 0;
    }
    if (c.remaining <= 0 || c.options.length === 0) {
      t.choice = null;
      t.phase = 'manage';
    }
  }
}
