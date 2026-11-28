// ─── Karakter 2D yang bisa berbicara ─────────────────────────────────────────

export type SpeakerId = 'rt' | 'bank';

export interface SpeakerInfo {
  id: SpeakerId;
  name: string;
  role: string;
  /** Warna aksen gelembung bicara. */
  accent: string;
  /** Jenis suara yang dicari di browser (Web Speech API). */
  voice: 'male' | 'female';
  /** Nada suara (1 = normal) bila suara yang cocok ditemukan. */
  pitch: number;
  /** Nada cadangan bila browser hanya punya suara jenis lain. */
  fallbackPitch: number;
  rate: number;
}

export const SPEAKERS: Record<SpeakerId, SpeakerInfo> = {
  rt: { id: 'rt', name: 'Pak Bowo', role: 'Pemandu · Ketua RT 04', accent: '#C2392C', voice: 'male', pitch: 0.9, fallbackPitch: 0.6, rate: 1.0 },
  bank: { id: 'bank', name: 'Mbak Sari', role: 'Teller · Bank Patungan', accent: '#2B4C7E', voice: 'female', pitch: 1.1, fallbackPitch: 1.8, rate: 1.08 },
};
