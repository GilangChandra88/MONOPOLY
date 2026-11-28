// ─── Efek suara (disintesis dengan Web Audio, tanpa file audio) ───────────────
// Semua suara dibuat dari osilator & noise, jadi ringan, bebas lisensi, dan bisa
// divariasikan per kejadian (nada langkah, kerasnya benturan dadu, dst).
// Browser baru mengizinkan audio setelah sentuhan pertama: konteks dibuat saat itu.

export type SfxName =
  | 'tap' | 'open' | 'close' | 'error' | 'myTurn' | 'start' | 'tick' | 'tickUrgent'
  | 'step' | 'whoosh' | 'tikus' | 'jailMove'
  | 'diceHit' | 'diceRattle' | 'diceThrow' | 'diceReplay' | 'diceResult' | 'double'
  | 'cardDraw' | 'gavel' | 'whistle' | 'bell' | 'drumroll' | 'revealBad' | 'revealMid' | 'revealGood'
  | 'flutter' | 'coin' | 'drop' | 'kaching'
  | 'stamp' | 'build' | 'hammer' | 'drill' | 'crane' | 'sultan' | 'crumble' | 'rip' | 'bulldozer' | 'strike'
  | 'clang' | 'free' | 'sparkle' | 'skip' | 'sadTrombone' | 'fanfare' | 'confetti'
  | 'blipRt' | 'blipBank' | 'newsJingle' | 'lock';

export interface SfxOpts {
  /** 0..1: kekuatan (mis. kecepatan benturan dadu). */
  v?: number;
  /** Indeks langkah (untuk variasi nada) atau durasi khusus (drumroll, detik). */
  i?: number;
  last?: boolean;
  back?: boolean;
  dur?: number;
  delay?: number;
}

const PREF_KEY = 'tam-sfx';
interface Prefs { on: boolean; vol: number }
function readPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY) ?? '') as Partial<Prefs>;
    return { on: p.on !== false, vol: typeof p.vol === 'number' ? Math.min(1, Math.max(0, p.vol)) : 0.7 };
  } catch { return { on: true, vol: 0.7 }; }
}
let prefs = readPrefs();
const listeners = new Set<() => void>();

export function getSfxPrefs(): Prefs { return prefs; }
export function setSfxPrefs(p: Partial<Prefs>): void {
  prefs = { ...prefs, ...p };
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch { /* abaikan */ }
  if (master && ctx) master.gain.setTargetAtTime(prefs.on ? prefs.vol : 0, ctx.currentTime, 0.02);
  if (!prefs.on) stopHeartbeat();
  listeners.forEach(l => l());
}
export function onSfxPrefs(l: () => void): () => void { listeners.add(l); return () => listeners.delete(l); }

// ── Mesin audio ──
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = prefs.on ? prefs.vol : 0;
    master.connect(comp).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Buka kunci audio pada sentuhan pertama + bunyi klik untuk semua tombol. */
if (typeof window !== 'undefined') {
  const unlock = () => { ensure(); };
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  window.addEventListener('click', e => {
    const el = (e.target as HTMLElement | null)?.closest?.('button, [role="button"], [role="tab"]');
    if (el && !(el as HTMLButtonElement).disabled && !el.hasAttribute('data-nosfx')) playSfx('tap');
  }, { capture: true });
}

interface ToneSpec {
  f: number; f2?: number; dur: number; type?: OscillatorType; vol?: number; at?: number; attack?: number;
  lp?: number; vib?: number; vibDepth?: number;
}
function tone(c: AudioContext, t0: number, s: ToneSpec): void {
  const t = t0 + (s.at ?? 0);
  const o = c.createOscillator();
  o.type = s.type ?? 'sine';
  o.frequency.setValueAtTime(s.f, t);
  if (s.f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, s.f2), t + s.dur);
  const g = c.createGain();
  const vol = s.vol ?? 0.2;
  const a = s.attack ?? 0.005;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + s.dur);
  let node: AudioNode = o;
  if (s.lp) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = s.lp;
    node.connect(f);
    node = f;
  }
  if (s.vib) {
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = s.vib;
    lg.gain.value = s.vibDepth ?? 8;
    lfo.connect(lg).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + s.dur + 0.05);
  }
  node.connect(g).connect(master!);
  o.start(t);
  o.stop(t + s.dur + 0.05);
}

interface NoiseSpec { dur: number; vol?: number; at?: number; type?: BiquadFilterType; f: number; f2?: number; q?: number; attack?: number }
function noise(c: AudioContext, t0: number, s: NoiseSpec): void {
  const t = t0 + (s.at ?? 0);
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const offset = Math.random() * 1.2;
  const flt = c.createBiquadFilter();
  flt.type = s.type ?? 'bandpass';
  flt.frequency.setValueAtTime(s.f, t);
  if (s.f2) flt.frequency.exponentialRampToValueAtTime(s.f2, t + s.dur);
  flt.Q.value = s.q ?? 1;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(s.vol ?? 0.2, t + (s.attack ?? 0.004));
  g.gain.exponentialRampToValueAtTime(0.0001, t + s.dur);
  src.connect(flt).connect(g).connect(master!);
  src.start(t, offset, s.dur + 0.05);
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

// ── Resep suara ──
type Recipe = (c: AudioContext, t: number, o: SfxOpts) => void;
const R: Record<SfxName, Recipe> = {
  tap: (c, t) => { tone(c, t, { f: 1100, f2: 700, dur: 0.05, type: 'triangle', vol: 0.07 }); noise(c, t, { dur: 0.02, f: 4000, type: 'highpass', vol: 0.03 }); },
  open: (c, t) => noise(c, t, { dur: 0.22, f: 500, f2: 2200, q: 1, vol: 0.13, attack: 0.05 }),
  close: (c, t) => noise(c, t, { dur: 0.2, f: 2200, f2: 500, q: 1.2, vol: 0.07, attack: 0.03 }),
  error: (c, t) => { tone(c, t, { f: 220, dur: 0.09, type: 'square', vol: 0.06, lp: 1200 }); tone(c, t, { f: 175, dur: 0.14, type: 'square', vol: 0.06, lp: 1200, at: 0.11 }); },
  myTurn: (c, t) => [1046.5, 1318.5, 1568].forEach((f, i) => tone(c, t, { f, dur: 0.5 + i * 0.1, type: 'triangle', vol: 0.12, at: i * 0.11 })),
  start: (c, t) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, t, { f, dur: 0.35, type: 'square', vol: 0.05, lp: 2400, at: i * 0.1 }));
    tone(c, t, { f: 1046.5, dur: 0.9, type: 'triangle', vol: 0.12, at: 0.42 });
  },
  tick: (c, t) => tone(c, t, { f: 1500, dur: 0.035, type: 'square', vol: 0.035, lp: 3000 }),
  tickUrgent: (c, t) => { tone(c, t, { f: 2000, dur: 0.05, type: 'square', vol: 0.07, lp: 3500 }); tone(c, t, { f: 1000, dur: 0.06, type: 'square', vol: 0.04, lp: 2000, at: 0.08 }); },

  // ── Bidak ──
  step: (c, t, o) => {
    const base = (o.back ? 300 : 430) * (1 + ((o.i ?? 0) % 3) * 0.06) * rnd(0.97, 1.03);
    if (o.last) {
      tone(c, t, { f: base * 0.75, f2: base * 0.35, dur: 0.14, vol: 0.3 });
      noise(c, t, { dur: 0.05, f: 1500, q: 2, vol: 0.08 });
    } else {
      tone(c, t, { f: base, f2: base * 0.6, dur: 0.07, vol: 0.18 });
      noise(c, t, { dur: 0.025, f: 2200, q: 3, vol: 0.05 });
    }
  },
  whoosh: (c, t, o) => {
    const d = o.dur ?? 0.5;
    noise(c, t, { dur: d, f: 300, f2: 3200, q: 0.8, vol: 0.16 * (o.v ?? 1), attack: d * 0.3 });
    tone(c, t, { f: 180, f2: 900, dur: d * 0.9, vol: 0.03 * (o.v ?? 1), attack: d * 0.3 });
  },
  jailMove: (c, t) => noise(c, t, { dur: 0.6, f: 2400, f2: 300, q: 0.8, vol: 0.14, attack: 0.1 }),
  tikus: (c, t) => {
    tone(c, t, { f: 2200, f2: 3200, dur: 0.07, vol: 0.08 });
    tone(c, t, { f: 2600, f2: 3700, dur: 0.06, vol: 0.07, at: 0.09 });
    tone(c, t, { f: 2400, f2: 3400, dur: 0.09, vol: 0.08, at: 0.17 });
  },

  // ── Dadu ──
  diceHit: (c, t, o) => {
    const v = Math.min(1, Math.max(0.05, o.v ?? 0.5));
    noise(c, t, { dur: 0.03 + v * 0.02, f: rnd(2600, 4200), q: 4, vol: 0.28 * v });
    tone(c, t, { f: rnd(800, 1500), dur: 0.03, type: 'triangle', vol: 0.1 * v });
    if (v > 0.35) tone(c, t, { f: 150, f2: 90, dur: 0.06, vol: 0.14 * v });
  },
  diceRattle: (c, t, o) => {
    const v = o.v ?? 0.5;
    for (let k = 0; k < 2; k++) noise(c, t, { at: k * rnd(0.015, 0.035), dur: 0.03, f: rnd(2500, 4000), q: 4, vol: 0.32 * v });
  },
  diceThrow: (c, t) => noise(c, t, { dur: 0.28, f: 600, f2: 2800, q: 0.9, vol: 0.1, attack: 0.06 }),
  diceReplay: (c, t) => {
    let at = 0;
    for (let k = 0; k < 11; k++) {
      const v = 0.9 - k * 0.07;
      R.diceHit(c, t + at, { v });
      at += 0.06 + k * 0.012;
    }
  },
  diceResult: (c, t) => { tone(c, t, { f: 1318.5, dur: 0.45, vol: 0.1 }); tone(c, t, { f: 1975.5, dur: 0.35, vol: 0.04 }); },
  double: (c, t) => { R.diceResult(c, t, {}); tone(c, t, { f: 1760, dur: 0.5, vol: 0.09, at: 0.13 }); tone(c, t, { f: 2637, dur: 0.4, vol: 0.04, at: 0.13 }); },

  // ── Kartu & nasib ──
  cardDraw: (c, t) => {
    noise(c, t, { dur: 0.25, f: 1500, f2: 4500, type: 'highpass', vol: 0.08, attack: 0.08 });
    // kartu dibalik (sesuai animasi flip di CardOverlay)
    noise(c, t, { at: 0.5, dur: 0.06, f: 2600, q: 1, vol: 0.14 });
    tone(c, t, { at: 0.5, f: 650, f2: 320, dur: 0.06, vol: 0.06 });
  },
  gavel: (c, t) => [0, 0.24].forEach(at => {
    tone(c, t, { at, f: 230, f2: 120, dur: 0.1, vol: 0.32 });
    noise(c, t, { at, dur: 0.05, f: 900, q: 2, vol: 0.12 });
  }),
  whistle: (c, t) => {
    tone(c, t, { f: 2900, dur: 0.12, vol: 0.07, vib: 40, vibDepth: 120 });
    tone(c, t, { at: 0.14, f: 2900, dur: 0.55, vol: 0.09, vib: 38, vibDepth: 140, attack: 0.02 });
  },
  bell: (c, t) => [[880, 0.12], [1760, 0.05], [2650, 0.035], [3520, 0.02]].forEach(([f, v]) => tone(c, t, { f, dur: 1.1, vol: v })),
  drumroll: (c, t, o) => {
    const d = o.dur ?? 1.8;
    for (let at = 0; at < d; at += 0.045) {
      const k = at / d;
      noise(c, t, { at: at + rnd(0, 0.01), dur: 0.05, f: 1800, q: 0.7, vol: 0.03 + k * 0.13 });
    }
  },
  revealBad: (c, t) => {
    tone(c, t, { f: 233, dur: 0.2, type: 'sawtooth', vol: 0.1, lp: 900 });
    tone(c, t, { at: 0.22, f: 220, dur: 0.2, type: 'sawtooth', vol: 0.1, lp: 900 });
    tone(c, t, { at: 0.44, f: 185, f2: 130, dur: 0.9, type: 'sawtooth', vol: 0.12, lp: 800, vib: 5, vibDepth: 4 });
  },
  revealMid: (c, t) => { tone(c, t, { f: 784, dur: 0.3, type: 'triangle', vol: 0.12 }); tone(c, t, { at: 0.12, f: 988, dur: 0.45, type: 'triangle', vol: 0.12 }); },
  revealGood: (c, t) => {
    [523.25, 659.25, 783.99].forEach((f, i) => tone(c, t, { at: i * 0.1, f, dur: 0.3, type: 'triangle', vol: 0.13 }));
    tone(c, t, { at: 0.3, f: 1046.5, dur: 0.8, type: 'triangle', vol: 0.15 });
    R.sparkle(c, t + 0.3, {});
  },

  // ── Uang ──
  flutter: (c, t) => noise(c, t, { dur: 0.1, f: rnd(3000, 4500), q: 1.5, vol: 0.1, attack: 0.02 }),
  coin: (c, t) => { tone(c, t, { f: 2093, dur: 0.25, vol: 0.06 }); tone(c, t, { at: 0.05, f: 2637, dur: 0.3, vol: 0.05 }); },
  drop: (c, t) => { noise(c, t, { dur: 0.08, f: 900, q: 1.5, vol: 0.06 }); tone(c, t, { f: 300, f2: 180, dur: 0.07, vol: 0.06 }); },
  kaching: (c, t) => {
    noise(c, t, { dur: 0.05, f: 3000, q: 1, vol: 0.12 });
    tone(c, t, { at: 0.06, f: 1568, dur: 0.6, vol: 0.09 });
    tone(c, t, { at: 0.06, f: 2093, dur: 0.6, vol: 0.07 });
    tone(c, t, { at: 0.06, f: 3136, dur: 0.4, vol: 0.03 });
    for (let k = 0; k < 6; k++) tone(c, t, { at: 0.15 + k * rnd(0.04, 0.07), f: rnd(3000, 5200), dur: 0.08, vol: 0.025 });
  },

  // ── Properti ──
  stamp: (c, t) => { tone(c, t, { f: 120, f2: 55, dur: 0.2, vol: 0.38 }); noise(c, t, { dur: 0.09, f: 600, type: 'lowpass', vol: 0.22 }); },
  build: (c, t) => {
    [0, 0.16, 0.32].forEach(at => { tone(c, t, { at, f: 320, f2: 180, dur: 0.06, vol: 0.22 }); noise(c, t, { at, dur: 0.03, f: 2600, q: 2, vol: 0.08 }); });
    tone(c, t, { at: 0.5, f: 600, f2: 1300, dur: 0.12, vol: 0.12 });
  },
  hammer: (c, t, o) => {
    // Palu ke kayu/besi: nada berbeda tiap ketukan supaya tidak terdengar seperti mesin.
    const k = (o.i ?? 0) % 4;
    tone(c, t, { f: [420, 380, 460, 350][k], f2: 160, dur: 0.05, vol: 0.16 });
    noise(c, t, { dur: 0.035, f: [2400, 3000, 2700, 3300][k], q: 2.5, vol: 0.09 });
    if (k === 2) tone(c, t, { at: 0.01, f: 1900, dur: 0.12, type: 'triangle', vol: 0.03 }); // dentang besi
  },
  drill: (c, t) => {
    tone(c, t, { f: 180, f2: 240, dur: 0.32, type: 'sawtooth', vol: 0.045, lp: 1600, vib: 38, vibDepth: 18, attack: 0.03 });
    noise(c, t, { dur: 0.32, f: 3800, q: 3, vol: 0.035, attack: 0.03 });
  },
  crane: (c, t, o) => {
    const v = o.v ?? 1;
    tone(c, t, { f: 70, f2: 95, dur: 0.75, type: 'sawtooth', vol: 0.05 * v, lp: 380, vib: 7, vibDepth: 2, attack: 0.12 });
    noise(c, t, { dur: 0.7, f: 500, type: 'lowpass', vol: 0.07 * v, attack: 0.12 });
    [0.15, 0.32, 0.5].forEach(at => tone(c, t, { at, f: 2500, dur: 0.04, type: 'square', vol: 0.012 * v, lp: 4000 })); // rantai
  },
  sultan: (c, t) => { R.build(c, t, {}); R.sparkle(c, t + 0.55, {}); tone(c, t, { at: 0.6, f: 1046.5, dur: 0.9, type: 'triangle', vol: 0.1 }); },
  crumble: (c, t) => {
    noise(c, t, { dur: 0.45, f: 1200, q: 0.5, vol: 0.1 });
    noise(c, t, { at: 0.1, dur: 1.1, f: 900, f2: 150, type: 'lowpass', vol: 0.32, attack: 0.08 });
    tone(c, t, { at: 0.1, f: 70, f2: 40, dur: 0.9, vol: 0.18 });
  },
  rip: (c, t) => {
    for (let k = 0; k < 9; k++) noise(c, t, { at: k * 0.035, dur: 0.04, f: rnd(1800, 3200), q: 1.5, vol: 0.11 });
    R.stamp(c, t + 0.4, {});
  },
  bulldozer: (c, t) => {
    noise(c, t, { dur: 1.4, f: 320, type: 'lowpass', vol: 0.26, attack: 0.15 });
    tone(c, t, { f: 55, dur: 1.3, type: 'sawtooth', vol: 0.06, lp: 300, vib: 9, vibDepth: 3, attack: 0.15 });
    [0.35, 0.75, 1.15].forEach(at => tone(c, t, { at, f: 1050, dur: 0.16, type: 'square', vol: 0.04, lp: 2500 }));
  },
  strike: (c, t) => noise(c, t, { dur: 0.2, f: 4200, f2: 1400, q: 1, vol: 0.14, attack: 0.02 }),

  // ── Nasib pemain ──
  clang: (c, t) => {
    noise(c, t, { dur: 0.06, f: 2500, q: 1, vol: 0.18 });
    [[523, 0.09], [1219, 0.06], [1847, 0.045], [2631, 0.03], [3311, 0.02]].forEach(([f, v]) => tone(c, t, { f, dur: 1.3, vol: v }));
    tone(c, t, { f: 98, f2: 70, dur: 0.4, vol: 0.18 });
  },
  free: (c, t) => {
    tone(c, t, { f: 110, f2: 190, dur: 0.45, type: 'sawtooth', vol: 0.05, lp: 700, vib: 14, vibDepth: 10 });
    R.revealMid(c, t + 0.45, {});
  },
  sparkle: (c, t) => { for (let k = 0; k < 7; k++) tone(c, t, { at: k * 0.05, f: rnd(2400, 4800), dur: 0.14, vol: 0.06 }); },
  skip: (c, t) => { tone(c, t, { f: 440, f2: 260, dur: 0.25, vol: 0.09 }); tone(c, t, { at: 0.28, f: 330, f2: 180, dur: 0.35, vol: 0.09 }); },
  sadTrombone: (c, t) => {
    [[392, 0, 0.42], [370, 0.45, 0.42], [349, 0.9, 0.42]].forEach(([f, at, d]) => tone(c, t, { at, f, dur: d, type: 'sawtooth', vol: 0.1, lp: 900, attack: 0.03 }));
    tone(c, t, { at: 1.35, f: 330, f2: 300, dur: 1.3, type: 'sawtooth', vol: 0.11, lp: 900, vib: 6, vibDepth: 7, attack: 0.03 });
  },
  fanfare: (c, t) => {
    [[523.25, 0], [659.25, 0.12], [783.99, 0.24], [1046.5, 0.36]].forEach(([f, at]) => tone(c, t, { at, f, dur: 0.25, type: 'square', vol: 0.05, lp: 2600 }));
    [523.25, 659.25, 783.99, 1046.5].forEach(f => tone(c, t, { at: 0.55, f, dur: 1.4, type: 'triangle', vol: 0.07 }));
    R.confetti(c, t + 0.55, {});
  },
  confetti: (c, t) => {
    for (let k = 0; k < 6; k++) {
      const at = rnd(0, 0.45);
      noise(c, t, { at, dur: 0.04, f: 5000, type: 'highpass', vol: 0.06 });
      tone(c, t, { at, f: rnd(700, 1600), f2: rnd(1800, 2600), dur: 0.06, vol: 0.04 });
    }
  },
  // Jingle "breaking news": tiga nada tegas + gema
  newsJingle: (c, t) => {
    [[587.33, 0], [783.99, 0.16], [1174.66, 0.32]].forEach(([f, at]) => tone(c, t, { at, f, dur: 0.22, type: 'square', vol: 0.06, lp: 3000 }));
    tone(c, t, { at: 0.5, f: 880, dur: 0.9, type: 'triangle', vol: 0.11 });
    tone(c, t, { at: 0.5, f: 1318.5, dur: 0.7, type: 'triangle', vol: 0.05 });
    noise(c, t, { at: 0.48, dur: 0.12, f: 3000, type: 'highpass', vol: 0.06 });
  },
  lock: (c, t) => { tone(c, t, { f: 900, f2: 1400, dur: 0.07, type: 'triangle', vol: 0.08 }); tone(c, t, { at: 0.06, f: 1700, dur: 0.1, vol: 0.05 }); },
  blipRt: (c, t) => tone(c, t, { f: 420, f2: 600, dur: 0.08, type: 'triangle', vol: 0.06 }),
  blipBank: (c, t) => tone(c, t, { f: 760, f2: 1000, dur: 0.08, type: 'triangle', vol: 0.06 }),
};

// Batas jeda minimum per suara (ms), supaya tidak menumpuk.
const THROTTLE: Partial<Record<SfxName, number>> = { diceHit: 28, diceRattle: 45, step: 30, tap: 40, flutter: 25, tick: 300, tickUrgent: 300, coin: 60 };
const lastAt: Partial<Record<SfxName, number>> = {};

export function playSfx(name: SfxName, o: SfxOpts = {}): void {
  if (!prefs.on || prefs.vol <= 0) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const c = ensure();
  if (!c || !master || c.state !== 'running') return;
  const now = performance.now();
  const gap = THROTTLE[name];
  if (gap && (lastAt[name] ?? 0) > now - gap) return;
  lastAt[name] = now;
  try { R[name](c, c.currentTime + 0.005 + (o.delay ?? 0), o); } catch { /* audio tidak boleh mengganggu permainan */ }
}

/**
 * Untuk pengujian: render satu suara ke audio offline lalu ukur hasilnya
 * (puncak, energi, lama terdengar). Tidak dipakai saat bermain.
 */
export async function renderSfxOffline(name: SfxName, o: SfxOpts = {}): Promise<{ peak: number; rms: number; audibleSec: number }> {
  const sr = 22050;
  const off = new OfflineAudioContext(1, sr * 3.5, sr);
  const saved = { ctx, master, noiseBuf };
  const g = off.createGain();
  g.connect(off.destination);
  const nb = off.createBuffer(1, sr * 1.5, sr);
  const d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  ctx = off as unknown as AudioContext; master = g; noiseBuf = nb;
  try { R[name](off as unknown as AudioContext, 0.01, o); } finally { ctx = saved.ctx; master = saved.master; noiseBuf = saved.noiseBuf; }
  const buf = await off.startRendering();
  const x = buf.getChannelData(0);
  let peak = 0, sum = 0, lastLoud = 0;
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]);
    peak = Math.max(peak, a);
    sum += x[i] * x[i];
    if (a > 0.004) lastLoud = i;
  }
  return { peak, rms: Math.sqrt(sum / x.length), audibleSec: lastLoud / sr };
}

/** Daftar semua nama suara (untuk pengujian). */
export const SFX_NAMES = Object.keys(R) as SfxName[];

// ── Detak jantung saat momen tegang ──
let heart: number | null = null;
function beat() {
  const c = ensure();
  if (!c || !master || c.state !== 'running' || !prefs.on || document.hidden) return;
  const t = c.currentTime + 0.01;
  tone(c, t, { f: 72, f2: 50, dur: 0.12, vol: 0.32 });
  tone(c, t, { at: 0.17, f: 62, f2: 44, dur: 0.14, vol: 0.24 });
}
export function startHeartbeat(): void {
  if (heart !== null || !prefs.on) return;
  beat();
  heart = window.setInterval(beat, 820);
}
export function stopHeartbeat(): void {
  if (heart !== null) { window.clearInterval(heart); heart = null; }
}
