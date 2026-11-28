// ─── Suara Pak Bowo & Mbak Sari: lebih emosional dengan Web Speech ───────────
// 1) Pilih suara terbaik yang tersedia (Natural/Neural/Online/Premium/Google).
// 2) Emosi per kalimat: nada, kecepatan, volume, dan panjang jeda per suasana.
// 3) Jeda alami: kalimat dipecah per frasa; tanya → nada naik, seru → lebih semangat.
// 4) Teks dirapikan untuk diucapkan ("Rp 1,5 jt" → "satu koma lima juta rupiah").

import type { Mood } from '../../core/types';

export type { Mood };

/** Pengali nada/kecepatan & volume per suasana, plus skala jeda antarfrasa. */
export const MOOD_PROSODY: Record<Mood, { pitch: number; rate: number; volume: number; pause: number }> = {
  neutral: { pitch: 1.0, rate: 1.0, volume: 1.0, pause: 1.0 },
  happy: { pitch: 1.1, rate: 1.06, volume: 1.0, pause: 0.8 },
  excited: { pitch: 1.18, rate: 1.12, volume: 1.0, pause: 0.6 },
  sad: { pitch: 0.88, rate: 0.9, volume: 0.88, pause: 1.3 },
  sympathetic: { pitch: 0.94, rate: 0.94, volume: 0.92, pause: 1.15 },
  tense: { pitch: 0.93, rate: 0.95, volume: 1.0, pause: 1.25 },
  sarcastic: { pitch: 0.96, rate: 0.96, volume: 1.0, pause: 1.1 },
};

// ── Merapikan teks untuk diucapkan (tampilan di layar tidak berubah) ──
export function prepareSpeech(text: string): string {
  return text
    .replace(/Rp\s?([\d.]+(?:,\d+)?)\s?jt\b/g, (_, n) => `${n.replace(/\./g, '')} juta rupiah`)
    .replace(/Rp\s?([\d.]+(?:,\d+)?)\s?rb\b/g, (_, n) => `${n.replace(/\./g, '')} ribu rupiah`)
    .replace(/Rp\s?([\d.]+)/g, (_, n) => `${n.replace(/\./g, '')} rupiah`)
    .replace(/(\d),(\d)/g, '$1 koma $2')      // 1,5 → 1 koma 5 (supaya tidak dipecah di koma)
    .replace(/\bjt\b/g, 'juta')
    .replace(/\brb\b/g, 'ribu')
    .replace(/(\d)\s?×/g, '$1 kali')
    .replace(/×/g, 'kali')
    .replace(/(\d)\s?%/g, '$1 persen')
    .replace(/#(\w+)/g, (_, tag: string) => `tagar ${tag.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()}`)
    .replace(/\bWA\b/g, 'W A')
    .replace(/\bRT\b/g, 'R T')
    .replace(/\(([^)]*)\)/g, ', $1,')          // kurung → jeda kecil
    .replace(/["“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpeechChunk { text: string; end: 'comma' | 'stop' | 'question' | 'exclaim' | 'ellipsis' }

/**
 * Pecah teks per KALIMAT (bukan per koma): jeda koma sudah diatur sendiri oleh
 * mesin suara dan terdengar alami. Memecah terlalu kecil membuat suara tersendat,
 * karena setiap potongan punya jeda awal sendiri.
 */
export function chunkSpeech(text: string): SpeechChunk[] {
  const out: SpeechChunk[] = [];
  const re = /([^.!?…]+)(\.\.\.|…|[.!?]+)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const t = m[1].trim();
    if (!t) continue;
    const p = m[2] ?? '.';
    const end: SpeechChunk['end'] = /\.\.\.|…/.test(p) ? 'ellipsis' : p.includes('?') ? 'question' : p.includes('!') ? 'exclaim' : 'stop';
    // Kalimat sangat pendek ("Lho." "Bebas!") digabung ke kalimat berikutnya supaya tidak tersendat.
    const prev = out[out.length - 1];
    if (prev && prev.text.split(' ').length <= 2 && prev.end !== 'ellipsis') { prev.text += `${prev.end === 'question' ? '?' : prev.end === 'exclaim' ? '!' : ','} ${t}`; prev.end = end; continue; }
    out.push({ text: t, end });
  }
  return out.length ? out : [{ text, end: 'stop' }];
}

/** Jeda tambahan (ms) setelah kalimat, sebelum dikalikan skala suasana. Sengaja pendek. */
const PAUSE_MS: Record<SpeechChunk['end'], number> = { comma: 0, stop: 70, question: 90, exclaim: 60, ellipsis: 240 };

// ── Pemilihan suara ──
const FEMALE_VOICE = /gadis|damayanti|google|female|wanita|perempuan/i;
const MALE_VOICE = /andika|ardi|\bmale\b|pria|laki/i;

/** Skor kualitas suara: suara neural/online biasanya jauh lebih natural. */
export function voiceQuality(v: SpeechSynthesisVoice): number {
  let s = 0;
  if (/natural|neural|wavenet|premium|enhanced|plus/i.test(v.name)) s += 10;
  if (/online/i.test(v.name)) s += 4;
  if (/google/i.test(v.name)) s += 5;
  if (!v.localService) s += 2;
  if (/compact|espeak/i.test(v.name)) s -= 5;
  return s;
}

/** Pilih suara paling natural yang cocok jenisnya; `matched` false = terpaksa jenis lain. */
export function pickVoice(voices: SpeechSynthesisVoice[], kind: 'male' | 'female'): { voice: SpeechSynthesisVoice | null; matched: boolean } {
  if (voices.length === 0) return { voice: null, matched: false };
  const isFemale = (v: SpeechSynthesisVoice) => FEMALE_VOICE.test(v.name);
  const isMale = (v: SpeechSynthesisVoice) => !isFemale(v) && MALE_VOICE.test(v.name);
  const best = (list: SpeechSynthesisVoice[]) => [...list].sort((a, b) => voiceQuality(b) - voiceQuality(a))[0];
  const exact = voices.filter(kind === 'female' ? isFemale : isMale);
  if (exact.length) return { voice: best(exact), matched: true };
  // Suara Indonesia tanpa keterangan jenis (mis. Android: "Bahasa Indonesia (Indonesia)",
  // "id-id-x-…-local") hampir selalu perempuan. Untuk tokoh perempuan itu cocok; untuk
  // tokoh laki-laki dianggap tidak cocok supaya nadanya diturunkan (fallbackPitch).
  const unknown = voices.filter(v => !isFemale(v) && !isMale(v));
  if (unknown.length) return { voice: best(unknown), matched: kind === 'female' };
  return { voice: best(voices), matched: false };
}

// ── Pengucapan berurutan per frasa ──
export interface SpeakOptions {
  text: string;
  voice: SpeechSynthesisVoice;
  pitch: number;   // nada dasar karakter
  rate: number;    // kecepatan dasar karakter
  mood?: Mood;
  /** Batas atas nada (mis. suara perempuan yang diberatkan untuk tokoh laki-laki). */
  maxPitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  /** Untuk pengujian: mesin suara & penjadwal pengganti. */
  synth?: Pick<SpeechSynthesis, 'speak' | 'cancel'>;
  makeUtterance?: (text: string) => SpeechSynthesisUtterance;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (id: unknown) => void;
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Ucapkan teks per frasa dengan intonasi & jeda sesuai suasana. Mengembalikan fungsi batal. */
export function speakEmotional(o: SpeakOptions): () => void {
  const synth = o.synth ?? window.speechSynthesis;
  const make = o.makeUtterance ?? (t => new SpeechSynthesisUtterance(t));
  const setTimer = o.setTimer ?? ((fn, ms) => window.setTimeout(fn, ms));
  const clearTimer = o.clearTimer ?? (id => window.clearTimeout(id as number));
  const p = MOOD_PROSODY[o.mood ?? 'neutral'];
  // Suara online (Natural/Google) memproses tiap ucapan lewat jaringan: kalau dipecah,
  // tiap potongan punya jeda awal sendiri dan terdengar tersendat. Kirim utuh saja.
  const prepared = prepareSpeech(o.text);
  const chunks: SpeechChunk[] = o.voice.localService === false ? [{ text: prepared, end: 'stop' }] : chunkSpeech(prepared);
  let i = 0, stopped = false, started = false, ended = false;
  let timer: unknown = null;
  const finish = () => { if (ended) return; ended = true; o.onEnd?.(); };

  const next = () => {
    if (stopped) return;
    if (i >= chunks.length) { finish(); return; }
    const ch = chunks[i];
    const last = i === chunks.length - 1;
    const u = make(ch.text);
    u.voice = o.voice;
    u.lang = o.voice.lang;
    // Intonasi per frasa: tanya naik, seru lebih semangat, frasa terakhir kalimat sedih makin lambat.
    let pitch = o.pitch * p.pitch, rate = o.rate * p.rate;
    if (ch.end === 'question') pitch *= 1.08;
    if (ch.end === 'exclaim') { pitch *= 1.06; rate *= 1.05; }
    if (ch.end === 'ellipsis') rate *= 0.92;
    if (last && (o.mood === 'sad' || o.mood === 'sympathetic')) rate *= 0.94;
    if (last && o.mood === 'sarcastic') { pitch *= 0.97; rate *= 0.95; }
    // Variasi kecil supaya tidak terdengar seperti mesin yang sama persis tiap frasa.
    pitch *= 1 + (Math.random() - 0.5) * 0.04;
    u.pitch = clamp(pitch, 0.1, o.maxPitch ?? 2);
    u.rate = clamp(rate, 0.5, 1.6);
    u.volume = clamp(p.volume, 0, 1);
    u.onstart = () => { if (!started) { started = true; o.onStart?.(); } };
    const after = () => {
      if (stopped) return;
      i++;
      if (i >= chunks.length) { finish(); return; }
      timer = setTimer(next, Math.round(PAUSE_MS[ch.end] * p.pause));
    };
    u.onend = after;
    u.onerror = () => { if (!stopped) { stopped = true; finish(); } };
    synth.speak(u);
  };

  synth.cancel();
  next();
  return () => {
    if (stopped) return;
    stopped = true;
    if (timer !== null) clearTimer(timer);
    synth.cancel();
    finish();
  };
}
