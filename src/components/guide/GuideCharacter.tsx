// ─── Karakter pemandu 2D yang bisa berbicara ─────────────────────────────────
// Teks diketik per huruf sambil mulut bergerak. Suara (opsional) memakai
// Web Speech API dengan suara berbahasa Indonesia bila tersedia di browser.

import { useEffect, useRef, useState } from 'react';
import { SPEAKERS, type SpeakerId } from '../../content/characters';
import { CharacterArt } from './characters';
import { pickVoice, speakEmotional, type Mood } from './voice';

interface GuideCharacterProps {
  speaker: SpeakerId;
  message: string;
  className?: string;
  /** Dipanggil sekali saat kalimat ini selesai: teks habis diketik dan suara (bila ada) selesai. */
  onDone?: () => void;
  /** Kunci unik per kalimat (kalimat sama yang diulang tetap diputar ulang). */
  messageKey?: number;
  /** Suasana kalimat: mengatur nada, kecepatan, dan jeda suara. */
  mood?: Mood;
}

const TYPE_MS = 22;
const VOICE_KEY = 'guide-voice-on';

function readVoicePref(): boolean {
  try { return localStorage.getItem(VOICE_KEY) === '1'; } catch { return false; }
}

function useIndonesianVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('id')));
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);
  return voices;
}

export default function GuideCharacter({ speaker, message, className = '', onDone, messageKey, mood }: GuideCharacterProps) {
  const info = SPEAKERS[speaker];
  const [shown, setShown] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  // Suara sudah diminta tapi belum mulai/berakhir (jeda sebelum onstart).
  const [voicePending, setVoicePending] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [voiceOn, setVoiceOn] = useState(readVoicePref);
  const voices = useIndonesianVoices();
  const { voice, matched } = pickVoice(voices, info.voice);
  const pitch = matched ? info.pitch : info.fallbackPitch;
  // Tokoh laki-laki dengan suara perempuan (umum di HP): nada dibatasi tetap berat dan
  // sedikit lebih lambat, supaya kalimat semangat/tanya tidak kembali terdengar perempuan.
  const deepened = !matched && info.voice === 'male';
  const rate = deepened ? info.rate * 0.94 : info.rate;
  const maxPitch = deepened ? info.fallbackPitch * 1.15 : undefined;
  const reducedMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Kalimat yang sedang ditampilkan (kunci + teks), dan kalimat pemilik hitungan huruf `shown`.
  const msgId = `${messageKey ?? ""}|${message}`;
  const [typedFor, setTypedFor] = useState(msgId);
  // Selama hitungan huruf belum disetel ulang untuk kalimat baru, anggap masih mengetik.
  const typing = typedFor !== msgId || shown < message.length;
  const talking = !minimized && (typing || speaking);

  // Ketik ulang setiap pesan berganti.
  useEffect(() => {
    setTypedFor(msgId);
    if (reducedMotion.current) { setShown(message.length); return; }
    setShown(0);
    // Jumlah huruf dihitung dari waktu nyata, jadi tetap selesai tepat waktu walau layar sedang berat.
    const start = performance.now();
    const id = window.setInterval(() => {
      const n = Math.min(message.length, Math.floor((performance.now() - start) / TYPE_MS));
      setShown(n);
      if (n >= message.length) window.clearInterval(id);
    }, TYPE_MS);
    return () => window.clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msgId, speaker]);

  // Suara: diucapkan per frasa dengan emosi sesuai suasana kalimat.
  const stopRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    stopRef.current?.();
    stopRef.current = null;
    setSpeaking(false);
    setVoicePending(false);
    if (!voiceOn || !voice || minimized || !message) return;
    setVoicePending(true);
    const stop = speakEmotional({
      text: message, voice, pitch, rate, maxPitch, mood,
      onStart: () => { setSpeaking(true); setVoicePending(false); },
      onEnd: () => { setSpeaking(false); setVoicePending(false); },
    });
    stopRef.current = stop;
    return () => { stop(); if (stopRef.current === stop) stopRef.current = null; };
  }, [message, speaker, messageKey, mood, voiceOn, voice, minimized, pitch, rate, maxPitch]);

  // Lapor selesai sekali per kalimat, supaya pembicara berikutnya tidak memotong.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const reported = useRef<string | null>(null);
  useEffect(() => {
    if (typing || speaking || voicePending || reported.current === msgId) return;
    reported.current = msgId;
    doneRef.current?.();
  }, [typing, speaking, voicePending, msgId]);

  // Ketuk gelembung: tampilkan teks penuh; ketuk lagi saat masih bicara = lewati.
  const skip = () => {
    if (typing) { setShown(message.length); return; }
    if (speaking || voicePending) stopRef.current?.();
  };

  // Mulut bergerak selama bicara.
  useEffect(() => {
    if (!talking) { setMouthOpen(false); return; }
    const id = window.setInterval(() => setMouthOpen(o => !o), 120);
    return () => window.clearInterval(id);
  }, [talking]);

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    try { localStorage.setItem(VOICE_KEY, next ? '1' : '0'); } catch { /* abaikan */ }
  };

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className={`pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-[#152024]/95 py-1 pl-1 pr-3 text-xs font-semibold text-white shadow-lg hover:border-white/40 ${className}`}
        title={`Tampilkan ${info.name}`}
      >
        <span className="h-9 w-9 overflow-hidden rounded-full bg-[#F3EBD6]">
          <CharacterArt speaker={speaker} mouthOpen={false} talking={false} className="h-12 w-12 -translate-x-[6px] -translate-y-[2px]" />
        </span>
        Tanya {info.name.split(' ').slice(0, 2).join(' ')}
      </button>
    );
  }

  return (
    <div className={`pointer-events-auto flex max-w-[min(440px,100%)] items-end gap-2 ${className}`}>
      <div className="guide-bob w-[76px] shrink-0 sm:w-[96px]">
        <CharacterArt speaker={speaker} mouthOpen={mouthOpen} talking={talking} className="h-auto w-full drop-shadow-[0_6px_10px_rgba(0,0,0,.35)]" />
      </div>
      <div
        className="relative mb-6 min-w-0 flex-1 rounded-2xl border-2 bg-[#FBF8F0] px-3.5 pb-2.5 pt-2 text-[#1E2B30] shadow-xl"
        style={{ borderColor: info.accent }}
      >
        <span className="absolute -left-[9px] bottom-4 h-4 w-4 rotate-45 border-b-2 border-l-2 bg-[#FBF8F0]" style={{ borderColor: info.accent }} aria-hidden="true" />
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-[13px] font-extrabold leading-tight" style={{ color: info.accent, fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}>{info.name}</div>
            <div className="truncate font-mono text-[9.5px] uppercase tracking-wider text-[#6B7A7D]">{info.role}</div>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={toggleVoice}
              disabled={!voice}
              aria-pressed={voiceOn}
              title={voice
                ? `${voiceOn ? 'Matikan' : 'Nyalakan'} suara · ${voice.name}${matched ? '' : ` (tidak ada suara ${info.voice === 'female' ? 'perempuan' : 'laki-laki'}, nada disesuaikan)`}`
                : 'Browser ini belum punya suara bahasa Indonesia'}
              className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold disabled:opacity-40 ${voiceOn && voice ? 'border-[#1E2B30] bg-[#1E2B30] text-white' : 'border-[#1E2B30]/25'}`}
            >
              {voiceOn && voice ? 'SUARA ON' : 'SUARA'}
            </button>
            <button onClick={() => setMinimized(true)} title="Sembunyikan" aria-label="Sembunyikan pemandu" className="rounded-md border border-[#1E2B30]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold">–</button>
          </div>
        </div>
        <p
          className="relative cursor-pointer text-[13.5px] leading-snug"
          onClick={skip}
          aria-live="polite"
          title={typing ? 'Ketuk untuk tampilkan semua' : speaking ? 'Ketuk untuk lewati' : undefined}
        >
          {/* Teks penuh (tak terlihat) memesan tempat, jadi gelembung tidak membesar saat diketik. */}
          <span className="invisible" aria-hidden="true">{message}</span>
          <span className="absolute inset-0">
            {message.slice(0, shown)}
            {typing && <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#1E2B30] align-middle" />}
          </span>
        </p>
      </div>
    </div>
  );
}
