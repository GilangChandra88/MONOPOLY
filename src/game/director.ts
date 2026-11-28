// ─── Sutradara animasi ───────────────────────────────────────────────────────
// Memutar GameEvent dari engine satu per satu dengan tempo dramatis.
// Papan & HUD membaca `visual` (state yang "terlihat"), yang tertinggal sedikit
// di belakang state asli sampai animasinya selesai, lalu disamakan lagi.

import { create } from 'zustand';
import { PROPERTIES } from '../content/gameContent';
import type { MoneyStep } from '../core/money';
import { cashOf, kasTotal } from '../core/queries';
import { playSfx, startHeartbeat, stopHeartbeat, type SfxName, type SfxOpts } from './audio/sfx';
import type { DeckKind, GameEvent, GameState, Mood, MoveMode, NasibContext, NewsRow, Speaker } from '../core/types';

export interface Visual {
  pos: Record<string, number>;
  tikus: Record<string, boolean>;
  jailed: Record<string, boolean>;
  bankrupt: Record<string, boolean>;
  owner: Record<number, string | null>;
  level: Record<number, number>;
  tolls: number[];
  /** Uang tunai yang terlihat: baru berubah saat lembar uangnya mendarat. */
  cash: Record<string, number>;
  kas: number | null;
}

export interface Walk { key: number; player: string; path: number[]; mode: MoveMode; stepMs: number[]; start: number }
export interface DiceFx { key: number; player: string; dice: [number, number]; doubles: boolean }
export interface NasibFx { key: number; player: string; value: number; tier: 0 | 1 | 2; context: NasibContext; revealed: boolean }
export interface CardFx { key: number; player: string; deck: DeckKind; card: string; highlight: 0 | 1 | 2 | null }
export interface BannerFx { key: number; text: string; sub?: string; tone: 'good' | 'bad' | 'info' }
export interface FlightFx { key: number; from: string; to: string; notes: number[] }
export interface SpeechFx { key: number; speaker: Speaker; text: string; mood?: Mood }
export interface FloatFx { key: number; player: string; text: string; tone: 'good' | 'bad' }
export interface SaleItem { key: number; tile: number; what: 'building' | 'land'; amount: number; lost: number; level: number }
/** Nota penjualan aset: sukarela, paksa (kurang uang), atau sita (bangkrut). */
/** Lokasi proyek: animasi pembangunan di satu petak (waktu dalam performance.now). */
export interface SiteFx { key: number; tile: number; level: number; created: number; start: number; dur: number }
export interface NewsFx { key: number; player: string; card: string }
export interface NewsRecapFx { key: number; card: string; rows: NewsRow[] }
export interface SaleFx { key: number; player: string; mode: 'sell' | 'forced' | 'seized'; items: SaleItem[]; creditor?: string; cash?: number }

interface DirectorState {
  visual: Visual;
  walk: Walk | null;
  dice: DiceFx | null;
  nasib: NasibFx | null;
  card: CardFx | null;
  banner: BannerFx | null;
  flights: FlightFx[];
  floats: FloatFx[];
  confetti: number;
  speech: SpeechFx | null;
  focus: string | null;
  tension: boolean;
  shake: number;
  pop: { tile: number; key: number } | null;
  sale: SaleFx | null;
  /** Koran Berita Nasional yang sedang dibuka (animasi pembuka). */
  news: NewsFx | null;
  /** Tabel rekap hasil Berita Nasional. */
  newsRecap: NewsRecapFx | null;
  /** Koran sudah selesai dibuka (pion sudah diam): panel Sikap Warga boleh tampil. */
  newsOpen: boolean;
  /** Pembangunan yang sedang dianimasikan (kamera menyorot petaknya). */
  site: SiteFx | null;
  /** eventSeq terakhir yang animasinya sudah selesai diputar. */
  played: number;
  busy: boolean;
}

let keySeq = 1;
const nextKey = () => keySeq++;

export function visualFrom(s: GameState): Visual {
  const v: Visual = { pos: {}, tikus: {}, jailed: {}, bankrupt: {}, owner: {}, level: {}, tolls: [...s.tolls], cash: {}, kas: kasTotal(s) };
  for (const p of s.players) {
    v.cash[p.id] = cashOf(p);
    v.pos[p.id] = p.position;
    v.tikus[p.id] = p.inTikus;
    v.jailed[p.id] = p.inJail;
    v.bankrupt[p.id] = p.bankrupt;
  }
  for (const [tile, st] of Object.entries(s.props)) {
    v.owner[+tile] = st.owner;
    v.level[+tile] = st.level;
  }
  return v;
}

const emptyVisual: Visual = { pos: {}, tikus: {}, jailed: {}, bankrupt: {}, owner: {}, level: {}, tolls: [], cash: {}, kas: null };

export const useDirector = create<DirectorState>(() => ({
  visual: emptyVisual, walk: null, dice: null, nasib: null, card: null, banner: null, flights: [], floats: [],
  confetti: 0, speech: null, focus: null, tension: false, shake: 0, pop: null, sale: null, news: null, newsRecap: null, newsOpen: false, played: -1, site: null, busy: false,
}));

const set = useDirector.setState;
const get = useDirector.getState;

// ── Antrean ──────────────────────────────────────────────────────────────────
let queue: { event: GameEvent; state: GameState }[] = [];
let running = false;
let lastSeq = -1;
let latest: GameState | null = null;
let meId: string | null = null;
let physicalUntil = 0;

/** Dipanggil saat pemain baru saja melempar dadu fisik: jangan putar ulang animasi dadunya. */
export function markPhysicalRoll(): void {
  physicalUntil = Date.now() + 6000;
}
const ownPhysical = (player: string) => player === meId && Date.now() < physicalUntil;
const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function speedFactor(): number {
  if (reducedMotion) return 0.35;
  if (queue.length > 24) return 0.25; // banyak tertinggal (mis. baru masuk lagi): percepat
  if (queue.length > 10) return 0.6;
  return 1;
}
const wait = (ms: number) => sleep(ms * speedFactor());
/** Efek suara; dilewati saat animasi sedang dipercepat (mengejar ketertinggalan). */
const sfx = (name: SfxName, o?: SfxOpts) => { if (speedFactor() >= 0.5) playSfx(name, o); };
const sfxAt = (ms: number, name: SfxName, o?: SfxOpts) => { if (speedFactor() >= 0.5) setTimeout(() => playSfx(name, o), ms * speedFactor()); };
/** Letupan confetti selalu bersuara. */
const confetti = () => { set({ confetti: nextKey() }); sfx('confetti'); };

/** Masukkan state terbaru dari server. Event baru akan dianimasikan. */
export function ingest(state: GameState, myPlayerId: string | null): void {
  meId = myPlayerId;
  latest = state;
  if (lastSeq < 0 || state.eventSeq < lastSeq) {
    // Pertama kali (atau game baru): tampilkan apa adanya tanpa memutar ulang riwayat.
    lastSeq = state.eventSeq;
    queue = [];
    set({ visual: visualFrom(state), focus: state.turn.player, played: state.eventSeq });
    const lastSay = [...state.events].reverse().find(e => e.k === 'say');
    if (lastSay && lastSay.k === 'say') set({ speech: { key: nextKey(), speaker: lastSay.speaker, text: lastSay.text, mood: lastSay.mood } });
    return;
  }
  const fresh = state.events.filter(e => e.id > lastSeq);
  lastSeq = state.eventSeq;
  for (const event of fresh) queue.push({ event, state });
  if (!running) void run();
}

useDirector.subscribe((s, prev) => {
  if (s.tension !== prev.tension) { if (s.tension) startHeartbeat(); else stopHeartbeat(); }
});

// ── Giliran bicara ──
// Dialog punya antrean sendiri, terpisah dari animasi: permainan (tombol, dadu, pion)
// tetap jalan selama Pak Bowo / Mbak Sari bicara. Di dalam antreannya, kalimat berikutnya
// baru diputar setelah gelembung melapor selesai (teks selesai diketik dan, bila suara
// aktif, suara selesai diucapkan), jadi mereka tidak saling potong.
type SayEvent = Extract<GameEvent, { k: 'say' }>;
let speechWaiter: { key: number; resolve: () => void } | null = null;
export function reportSpeechDone(key: number): void {
  if (speechWaiter?.key === key) { speechWaiter.resolve(); speechWaiter = null; }
}

/** Kalimat yang menunggu giliran. Kalau pemain bermain cepat, yang paling basi dibuang. */
const SPEECH_BACKLOG = 2;
let speechQueue: SayEvent[] = [];
let speechRunning = false;
let speechGen = 0;

function enqueueSpeech(e: SayEvent): void {
  speechQueue.push(e);
  if (speechQueue.length > SPEECH_BACKLOG) speechQueue.splice(0, speechQueue.length - SPEECH_BACKLOG);
  if (!speechRunning) void runSpeech();
}

async function runSpeech(): Promise<void> {
  speechRunning = true;
  const gen = speechGen;
  while (speechQueue.length && gen === speechGen) {
    const e = speechQueue.shift()!;
    try { await playSay(e); } catch { /* gelembung gagal tidak boleh menghentikan antrean */ }
  }
  if (gen === speechGen) speechRunning = false;
}

async function playSay(e: SayEvent): Promise<void> {
  const key = nextKey();
  const done = new Promise<void>(resolve => { speechWaiter = { key, resolve }; });
  set({ speech: { key, speaker: e.speaker, text: e.text, mood: e.mood } });
  playSfx(e.speaker === 'bank' ? 'blipBank' : 'blipRt');
  // Minimal: waktu mengetik + jeda baca sesuai panjang kalimat.
  const read = Math.min(5200, 1000 + e.text.length * 26);
  // Lalu tunggu gelembung selesai (suara selesai diucapkan). Pengaman 15 dtk bila browser tidak mengabari.
  await Promise.race([Promise.all([sleep(read), done]), sleep(15000)]);
  if (speechWaiter?.key === key) speechWaiter = null;
}

let recapCloser: (() => void) | null = null;
/** Tutup tabel rekap berita lebih cepat (diketuk pemain). */
export function closeNewsRecap(): void {
  set({ newsRecap: null });
  recapCloser?.();
}

export function resetDirector(): void {
  speechGen++;
  speechQueue = [];
  speechRunning = false;
  speechWaiter?.resolve();
  speechWaiter = null;
  stopHeartbeat();
  queue = [];
  lastSeq = -1;
  latest = null;
  set({ visual: emptyVisual, walk: null, dice: null, nasib: null, card: null, banner: null, flights: [], floats: [], speech: null, sale: null, news: null, newsRecap: null, newsOpen: false, played: -1, site: null, busy: false, tension: false });
}

async function run(): Promise<void> {
  running = true;
  set({ busy: true });
  while (queue.length) {
    const item = queue.shift()!;
    try {
      await play(item.event, item.state);
    } catch {
      // animasi gagal tidak boleh menghentikan permainan
    }
    if (!queue.length && latest) set({ visual: visualFrom(latest) });
  }
  await closeSale();
  running = false;
  set({ busy: false, tension: false, played: lastSeq });
}

function banner(text: string, tone: BannerFx['tone'], sub?: string) {
  set({ banner: { key: nextKey(), text, tone, sub } });
}

function float(player: string, text: string, tone: FloatFx['tone']) {
  const f = { key: nextKey(), player, text, tone };
  set({ floats: [...get().floats, f] });
  setTimeout(() => set({ floats: get().floats.filter(x => x.key !== f.key) }), 1600);
}

function patchVisual(fn: (v: Visual) => void) {
  const v = structuredClone(get().visual);
  fn(v);
  set({ visual: v });
}

const BIG_MONEY = 2_000_000;
const rpShort = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt` : `${Math.round(n / 1000)} rb`);

/** Apakah petak tujuan "berbahaya" bagi pemain (untuk tempo menegangkan)? */
function isScary(state: GameState, player: string, tile: number): boolean {
  if (state.tolls.includes(tile)) return true;
  const st = state.props[tile];
  if (st?.owner && st.owner !== player) return true;
  return [6, 10, 22, 26, 38, 46, 24, 4, 28].includes(tile);
}

async function closeSale(): Promise<void> {
  if (!get().sale) return;
  await wait(1400);
  set({ sale: null });
}

async function play(e: GameEvent, state: GameState): Promise<void> {
  // Nota penjualan tetap terbuka selama penjualan beruntun (diselingi uang masuk & celetukan).
  if (e.k !== 'sell' && e.k !== 'money' && e.k !== 'say') await closeSale();
  switch (e.k) {
    case 'start':
      banner('MULAI!', 'info', 'Semoga nasib berpihak');
      sfx('start');
      confetti();
      await wait(1300);
      return;

    case 'turn':
      set({ focus: e.player, card: null, nasib: null });
      if (e.player === meId) { banner('GILIRANMU!', 'good'); sfx('myTurn'); }
      await wait(e.player === meId ? 900 : 450);
      return;

    case 'dice':
      if (ownPhysical(e.player)) {
        if (e.doubles) { banner('KEMBAR!', 'good'); sfx('double'); await wait(650); }
        return;
      }
      set({ dice: { key: nextKey(), player: e.player, dice: e.dice, doubles: e.doubles }, focus: e.player });
      sfx('diceReplay');
      sfxAt(1250, 'diceResult');
      await wait(1750);
      if (e.doubles) { banner('KEMBAR!', 'good'); sfx('double'); await wait(650); }
      set({ dice: null });
      return;

    case 'move': {
      const steps = Math.max(0, e.path.length - 1);
      let stepMs: number[] = [];
      let total = 0;
      if (e.mode === 'walk' || e.mode === 'back') {
        const scary = isScary(state, e.player, e.path[e.path.length - 1]);
        stepMs = Array.from({ length: steps }, (_, i) => {
          const base = e.mode === 'back' ? 260 : 210;
          // dua langkah terakhir melambat kalau tujuannya berbahaya: deg-degan
          return scary && i >= steps - 2 ? base * 2.1 : base;
        });
        total = stepMs.reduce((a, b) => a + b, 0) + 250;
        if (scary) set({ tension: true });
      } else {
        stepMs = [e.mode === 'jail' ? 1300 : 950];
        total = stepMs[0] + 200;
      }
      const f = speedFactor();
      set({ walk: { key: nextKey(), player: e.player, path: e.path, mode: e.mode, stepMs: stepMs.map(x => x * f), start: performance.now() }, focus: e.player });
      if (e.mode === 'teleport') { banner('WUSSS! LEWAT TOL', 'info'); sfx('whoosh', { dur: 0.7 }); }
      else if (e.mode === 'jail') sfx('jailMove');
      else if (e.mode === 'tikus-in' || e.mode === 'tikus-out') sfx('tikus');
      else {
        // Ketukan tiap kali bidak mendarat di petak berikutnya.
        let at = 0;
        stepMs.forEach((ms, i) => { at += ms; sfxAt(at, 'step', { i, last: i === stepMs.length - 1, back: e.mode === 'back' }); });
      }
      await sleep(total * f);
      patchVisual(v => {
        v.pos[e.player] = e.path[e.path.length - 1];
        v.tikus[e.player] = e.mode === 'tikus-in';
        if (e.mode === 'jail') v.jailed[e.player] = true;
      });
      set({ walk: null, tension: false });
      return;
    }

    case 'money': {
      const flights: FlightFx[] = [];
      for (const st of e.steps as MoneyStep[]) {
        if (st.kind === 'give') flights.push({ key: nextKey(), from: st.from, to: st.to, notes: st.notes });
        else {
          flights.push({ key: nextKey(), from: st.who, to: 'bank', notes: [st.note] });
          flights.push({ key: nextKey(), from: 'bank', to: st.who, notes: st.into });
        }
      }
      set({ flights: [...get().flights, ...flights] });
      flights.forEach(fl => fl.notes.slice(0, 6).forEach((_, i) => sfxAt(i * 70, 'flutter')));
      if (e.amount > 0) {
        if (e.to !== 'bank' && e.to !== 'kas') float(e.to, `+${rpShort(e.amount)}`, 'good');
        if (e.from !== 'bank' && e.from !== 'kas') float(e.from, `−${rpShort(e.amount)}`, 'bad');
        if (e.amount >= BIG_MONEY && e.from !== 'bank') set({ shake: nextKey() });
      }
      // Saldo berubah saat lembar uangnya mendarat, bukan sebelum animasi dimulai.
      await wait(700);
      if (e.amount > 0) sfx(e.to === 'bank' || e.to === 'kas' ? 'drop' : 'coin');
      if (e.amount > 0) {
        patchVisual(v => {
          const move = (who: string, d: number) => {
            if (who === 'kas') { if (v.kas !== null) v.kas += d; }
            else if (who !== 'bank' && v.cash[who] !== undefined) v.cash[who] += d;
          };
          move(e.from, -e.amount);
          move(e.to, e.amount);
        });
        await wait(300);
      }
      const keys = new Set(flights.map(f => f.key));
      set({ flights: get().flights.filter(f => !keys.has(f.key)) });
      return;
    }

    case 'salary':
      if (e.skipped) { banner('GAJI HANGUS', 'bad', 'efisiensi perusahaan'); sfx('skip'); }
      else { banner('GAJIAN!', 'good', `+ ${rpShort(e.amount)} & Izin Bangun`); sfx('kaching'); confetti(); }
      await wait(1000);
      return;

    case 'buy':
      patchVisual(v => { v.owner[e.tile] = e.player; });
      set({ pop: { tile: e.tile, key: nextKey() } });
      sfx('stamp');
      confetti();
      banner(e.free ? 'WARISAN!' : 'TERJUAL!', 'good', PROPERTIES.find(p => p.index === e.tile)?.name);
      await wait(1200);
      return;

    case 'build': {
      const done = ['', 'KONTRAKAN JADI!', 'RUKO JADI!', 'RUMAH SULTAN!'][e.level] ?? 'DIBANGUN!';
      const f = speedFactor();
      if (f < 0.5) {
        // Sedang mengejar ketertinggalan: langsung jadi tanpa lokasi proyek.
        patchVisual(v => { v.level[e.tile] = e.level; });
        set({ pop: { tile: e.tile, key: nextKey() } });
        await wait(600);
        return;
      }
      // 1) Kamera mendekat ke petak; pagar proyek, papan, dan crane berdiri.
      const lead = 700, dur = e.level === 3 ? 2600 : 2100;
      const now = performance.now();
      set({ site: { key: nextKey(), tile: e.tile, level: e.level, created: now, start: now + lead * f, dur: dur * f } });
      banner('PROYEK DIMULAI', 'info', PROPERTIES.find(p => p.index === e.tile)?.name);
      sfx('crane');
      await wait(lead);
      // 2) Bangunan naik lantai demi lantai: palu dan bor bersahutan.
      patchVisual(v => { v.level[e.tile] = e.level; });
      const hits = Math.round(dur / 210);
      for (let i = 0; i < hits; i++) sfxAt(i * 210 + (i % 3) * 25, i % 5 === 4 ? 'drill' : 'hammer', { i });
      sfxAt(dur * 0.45, 'crane', { v: 0.6 });
      await wait(dur);
      // 3) Perancah dibongkar, bangunan jadi.
      set({ pop: { tile: e.tile, key: nextKey() } });
      banner(done, 'good', e.free ? 'gratis dari CSR' : undefined);
      if (e.level === 3) { sfx('sultan'); confetti(); } else { sfx('build'); sfx('crumble', { v: 0.25 }); }
      await wait(900);
      set({ site: null });
      return;
    }

    case 'demolish':
      patchVisual(v => { v.level[e.tile] = e.level; });
      set({ shake: nextKey() });
      banner('BANJIR!', 'bad', 'satu bangunan roboh');
      sfx('crumble');
      await wait(1100);
      return;

    case 'sell': {
      const mode = e.forced ? 'forced' : 'sell';
      const cur = get().sale;
      const item: SaleItem = { key: nextKey(), tile: e.tile, what: e.what, amount: e.amount, lost: e.lost, level: e.level };
      const fresh = !(cur && cur.player === e.player && cur.mode === mode);
      if (!fresh) set({ sale: { ...cur!, items: [...cur!.items, item] } });
      else set({ sale: { key: nextKey(), player: e.player, mode, items: [item] } });
      if (e.what === 'building') sfx('crumble', { v: 0.6 });
      sfxAt(350, 'strike');
      if (e.forced && fresh) sfxAt(500, 'stamp');
      if (e.forced) set({ shake: nextKey() });
      patchVisual(v => {
        if (e.what === 'land') { v.owner[e.tile] = null; v.level[e.tile] = 0; } else v.level[e.tile] = e.level;
      });
      await wait(e.forced ? 900 : 650);
      return;
    }

    case 'lose-land':
      patchVisual(v => { v.owner[e.tile] = null; v.level[e.tile] = 0; });
      set({ shake: nextKey() });
      banner('SERTIFIKAT GANDA!', 'bad', 'tanah kembali ke bank');
      sfx('rip');
      await wait(1200);
      return;

    case 'card':
      set({ card: { key: nextKey(), player: e.player, deck: e.deck, card: e.card, highlight: null }, focus: e.player });
      sfx('cardDraw');
      await wait(1500);
      return;

    case 'nasib': {
      const own = ownPhysical(e.player);
      set({ nasib: { key: nextKey(), player: e.player, value: e.value, tier: e.tier, context: e.context, revealed: own }, tension: !own });
      const intro: SfxName | null = e.context.kind === 'meja-hijau' ? 'gavel' : e.context.kind === 'razia' ? 'whistle' : e.context.kind === 'bansos' ? 'bell' : null;
      if (intro && !own) sfx(intro);
      if (!own) { sfxAt(intro ? 450 : 0, 'drumroll', { dur: intro ? 1.4 : 1.85 }); await wait(1900); }
      sfx(e.tier === 0 ? 'revealBad' : e.tier === 1 ? 'revealMid' : 'revealGood');
      const n = get().nasib;
      if (n) set({ nasib: { ...n, revealed: true }, tension: false });
      if (get().card) set({ card: { ...get().card!, highlight: e.tier } });
      if (e.tier === 0) set({ shake: nextKey() });
      if (e.tier === 2) confetti();
      await wait(1500);
      set({ nasib: null });
      await wait(get().card ? 900 : 0);
      set({ card: null });
      return;
    }

    case 'jail':
      patchVisual(v => { v.jailed[e.player] = true; });
      set({ shake: nextKey() });
      banner('MASUK HOTEL PRODEO!', 'bad', e.reason);
      sfx('clang');
      await wait(1300);
      return;

    case 'free':
      patchVisual(v => { v.jailed[e.player] = false; });
      banner('BEBAS!', 'good');
      sfx('free');
      await wait(800);
      return;

    case 'tol-new':
      patchVisual(v => { v.tolls = [...v.tolls, e.tile].sort((a, b) => a - b); v.owner[e.tile] = null; v.level[e.tile] = 0; });
      set({ shake: nextKey(), pop: { tile: e.tile, key: nextKey() } });
      banner('DIGUSUR!', 'bad', 'tanahmu jadi jalan tol');
      sfx('bulldozer');
      await wait(1500);
      return;

    case 'keep':
      banner(e.used ? 'KARTU DIPAKAI!' : 'KARTU SIMPAN!', e.used ? 'info' : 'good');
      sfx(e.used ? 'whoosh' : 'sparkle', { dur: 0.35, v: 0.7 });
      await wait(850);
      return;

    case 'skip':
      banner('GILIRAN DILEWATI', 'bad');
      sfx('skip');
      await wait(900);
      return;

    case 'bankrupt':
      set({
        sale: {
          key: nextKey(), player: e.player, mode: 'seized', creditor: e.creditor, cash: e.cash,
          items: e.tiles.map((tile, i) => ({ key: nextKey(), tile, what: 'land' as const, amount: 0, lost: 0, level: e.levels[i] ?? 0 })),
        },
      });
      sfx('stamp');
      e.tiles.forEach((_, i) => sfxAt(500 + i * 250, 'strike'));
      await wait(Math.min(3200, 1400 + e.tiles.length * 250));
      patchVisual(v => {
        v.bankrupt[e.player] = true;
        for (const [tile, owner] of Object.entries(v.owner)) if (owner === e.player) v.owner[+tile] = null;
      });
      set({ shake: nextKey() });
      set({ sale: null });
      banner('BANGKRUT!', 'bad', state.players.find(p => p.id === e.player)?.name);
      sfx('sadTrombone');
      await wait(1700);
      return;

    case 'news':
      // Koran kilat: semua pemain melihat judul yang sama, lalu panel sikap terbuka.
      // Dimainkan setelah event move selesai, jadi koran baru terbuka saat pion sudah diam.
      set({ news: { key: nextKey(), player: e.player, card: e.card }, focus: e.player, tension: true, newsOpen: false });
      await wait(350);
      sfx('newsJingle');
      await wait(2600);
      set({ news: null, tension: false, newsOpen: true });
      return;

    case 'news-react':
      sfx('lock');
      float(e.player, '✓ bersikap', 'good');
      return;

    case 'news-result': {
      const key = nextKey();
      set({ newsOpen: false });
      set({ newsRecap: { key, card: e.card, rows: e.rows } });
      sfx('drumroll', { dur: 0.6 });
      sfxAt(650, e.rows.some(r => r.delta < 0 || r.outcome === 'worse') ? 'revealBad' : 'revealGood');
      // Rekap ditutup otomatis, atau lebih cepat bila diketuk (closeNewsRecap).
      await Promise.race([wait(5000 + e.rows.length * 300), new Promise<void>(r => { recapCloser = r; })]);
      recapCloser = null;
      if (get().newsRecap?.key === key) set({ newsRecap: null });
      return;
    }

    case 'win':
      set({ confetti: nextKey() });
      sfx('fanfare');
      await wait(1200);
      return;

    case 'say':
      // Tidak menahan animasi berikutnya: dialog berjalan di antreannya sendiri.
      enqueueSpeech(e);
      return;
  }
}
