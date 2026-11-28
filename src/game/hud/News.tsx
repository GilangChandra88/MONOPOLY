// ─── Berita Nasional: koran kilat, panel Sikap Warga, dan tabel rekap ────────
// Semua pemain melihat koran yang sama. Yang terdampak memilih sikap bersamaan
// (pilihan dirahasiakan sampai rekap); yang aman cukup menonton.

import { NEWS_SECONDS } from '../../core/engine';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { formatRupiah } from '../../content/gameContent';
import { NEWS_BY_ID, type NewsCard } from '../../content/newsCards';
import { cashOf } from '../../core/queries';
import type { Action, GameState, NewsReaction } from '../../core/types';
import { serverNow } from '../../online/rooms';
import { closeNewsRecap, useDirector } from '../director';
import { Avatar, Btn } from '../ui';

const INK = '#1E2B30';
const rp = formatRupiah;
const REACTION_LABEL: Record<NewsReaction, string> = { pasrah: 'Pasrah', viral: 'Viralkan!', pelicin: 'Uang Pelicin' };

/** Kertas koran: dipakai di animasi pembuka dan panel sikap. */
export function Newspaper({ card, compact = false }: { card: NewsCard; compact?: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl bg-[#F6F1E4] text-[#1E2B30]" style={{ border: `3px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}` }}>
      <div className="flex items-center justify-between border-b-2 border-[#1E2B30] px-3 py-1.5">
        <span className="font-serif text-[15px] font-black tracking-tight">Kabar Warga</span>
        <span className="tam-mono text-[9px] uppercase tracking-widest text-[#55625F]">Edisi Kilat · Berita Nasional</span>
      </div>
      <div className="bg-[#B3261E] px-3 py-1 tam-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
        Breaking news · berlaku untuk semua warga
      </div>
      <div className={compact ? 'px-3 py-2' : 'px-4 py-3'}>
        <h3 className={`font-serif font-black leading-[1.1] ${compact ? 'text-[19px]' : 'text-[23px]'}`}>{card.title}</h3>
        <p className="mt-1.5 text-[13px] italic leading-snug text-[#55625F]">{card.lore}</p>
        <div className="mt-2 rounded-lg border-2 border-dashed border-[#1E2B30]/40 bg-white/70 px-2.5 py-1.5 text-[13px] leading-snug">
          <span className="tam-mono mr-1 text-[10px] font-bold uppercase tracking-wider text-[#B3261E]">Dampak</span>{card.effect}
        </div>
      </div>
    </div>
  );
}

/** Animasi koran dibuka (dari director). */
export function NewsFlash() {
  const n = useDirector(s => s.news);
  const card = n ? NEWS_BY_ID.get(n.card) : null;
  return (
    <AnimatePresence>
      {n && card && (
        <motion.div key={n.key} className="pointer-events-none fixed inset-0 z-[125] flex items-center justify-center bg-black/45 px-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="w-full max-w-[400px]" initial={{ rotate: -540, scale: 0.1 }} animate={{ rotate: -2, scale: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 13 }}>
            <Newspaper card={card} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function useSecondsLeft(deadline: number | null): number {
  const [now, setNow] = useState(serverNow());
  useEffect(() => { const id = setInterval(() => setNow(serverNow()), 250); return () => clearInterval(id); }, []);
  // Deadline termasuk waktu animasi pembuka; yang ditampilkan cukup jatah berpikirnya.
  return deadline ? Math.min(NEWS_SECONDS, Math.max(0, Math.ceil((deadline - now) / 1000))) : 0;
}

/** Panel Sikap Warga: terbuka selama fase berita, untuk semua pemain. */
export function NewsPanel({ state, meId, act, pending }: { state: GameState; meId: string | null; act: (a: Action) => void; pending: boolean }) {
  const flash = useDirector(s => s.news);
  const newsOpen = useDirector(s => s.newsOpen);
  const idle = useDirector(s => !s.busy && s.played >= state.eventSeq);
  const n = state.turn.phase === 'news' ? state.turn.news : null;
  const left = useSecondsLeft(state.deadline);
  const card = n ? NEWS_BY_ID.get(n.card) : null;
  // Tunggu pion selesai berjalan dan koran selesai dibuka. Kalau director tidak memutar event-nya
  // (mis. halaman dimuat ulang di tengah fase berita), panel tetap terbuka begitu animasi kosong.
  const open = !!n && !!card && !flash && (newsOpen || idle);
  const me = state.players.find(p => p.id === meId);
  const myImpact = n && me ? n.impact[me.id] ?? 'none' : 'none';
  const myReaction = n && me ? n.reactions[me.id] : undefined;
  const mustChoose = myImpact !== 'none' && myReaction === null;
  const bribe = n && me ? n.bribe[me.id] ?? 0 : 0;
  const canBribe = !!me && myImpact === 'bad' && bribe > 0 && cashOf(me) >= bribe;
  const active = state.players.filter(p => !p.bankrupt);

  return (
    <AnimatePresence>
      {open && n && card && (
        <motion.div className="fixed inset-0 z-[118] flex flex-col justify-end bg-black/35 sm:items-center sm:justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="tam-body max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-[#FBF8F0] p-3 pb-[max(14px,env(safe-area-inset-bottom))] sm:max-w-[440px] sm:rounded-2xl"
            style={{ border: `3px solid ${INK}` }} initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }}>
            <div className="mb-2 flex items-center justify-between">
              <span className="tam-display text-[17px] font-extrabold">Sikap Warga</span>
              <span className={`tam-mono rounded-md px-2 py-0.5 text-[12px] font-bold ${left <= 15 ? 'fx-pulse-red bg-[#C2392C] text-white' : 'bg-[#1E2B30] text-white'}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
            </div>
            <Newspaper card={card} compact />

            <div className="mt-3 rounded-xl border-2 border-[#1E2B30] bg-white px-3 py-2">
              <div className="tam-mono text-[10px] font-bold uppercase tracking-wider text-[#55625F]">Dampak untukmu</div>
              <div className={`text-[14px] font-semibold ${myImpact === 'bad' ? 'text-[#B3261E]' : myImpact === 'good' ? 'text-[#2E7D4F]' : ''}`}>
                {me ? n.desc[me.id] ?? 'Kamu aman, cukup menonton.' : 'Kamu sedang menonton.'}
              </div>
            </div>

            {mustChoose ? (
              <div className="mt-2.5 flex flex-col gap-2">
                <Btn tone={myImpact === 'good' ? 'green' : 'cream'} disabled={pending} onClick={() => act({ t: 'NEWS_REACT', reaction: 'pasrah' })} className="text-left">
                  {myImpact === 'good' ? '👍 Terima' : '🙏 Pasrah'}
                  <span className="block text-[11.5px] font-semibold opacity-75">{myImpact === 'good' ? 'Ambil hasilnya apa adanya.' : 'Terima dampaknya apa adanya.'}</span>
                </Btn>
                <Btn tone="yellow" disabled={pending} onClick={() => act({ t: 'NEWS_REACT', reaction: 'viral' })} className="text-left">
                  📢 Viralkan!
                  <span className="block text-[11.5px] font-semibold opacity-75">
                    {myImpact === 'good' ? 'Lempar dadu: 1–2 dihujat (hangus) · 3–4 biasa · 5–6 FYP (dobel).' : `Lempar dadu: 1–2 kena pasal (+${rp(500_000)}) · 3–4 tetap kena · 5–6 lolos.`}
                  </span>
                </Btn>
                {myImpact === 'bad' && (
                  <Btn tone="red" disabled={pending || !canBribe} onClick={() => act({ t: 'NEWS_REACT', reaction: 'pelicin' })} className="text-left">
                    💸 Uang Pelicin {rp(bribe)}
                    <span className="block text-[11.5px] font-semibold opacity-80">{canBribe ? 'Bayar ke Kas Negara, lolos dari dampak. Tidak ada kuitansi.' : 'Uang tunaimu tidak cukup untuk "koordinasi".'}</span>
                  </Btn>
                )}
              </div>
            ) : (
              <div className="mt-2.5 rounded-xl bg-[#EFE8D8] px-3 py-2 text-center text-[13.5px] font-semibold">
                {myReaction ? `Sikapmu: ${REACTION_LABEL[myReaction]} Menunggu warga lain…` : 'Kamu aman. Menunggu warga lain bersikap…'}
              </div>
            )}

            <div className="mt-3 flex flex-wrap gap-1.5">
              {active.map(p => {
                const imp = n.impact[p.id] ?? 'none';
                const r = n.reactions[p.id];
                const label = imp === 'none' ? 'aman' : r ? '✓ bersikap' : 'menimbang…';
                return (
                  <span key={p.id} className={`flex items-center gap-1 rounded-full border-2 border-[#1E2B30] py-0.5 pl-0.5 pr-2 text-[11.5px] font-semibold ${r ? 'bg-[#DDF1E4]' : imp === 'none' ? 'bg-[#EFE8D8] opacity-70' : 'bg-white'}`}>
                    <Avatar pawn={p.pawn} size={20} />{p.name}<span className="opacity-70">· {label}</span>
                  </span>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Tabel rekap hasil berita (dari director). Ketuk untuk menutup. */
export function NewsRecap({ state }: { state: GameState }) {
  const r = useDirector(s => s.newsRecap);
  const card = r ? NEWS_BY_ID.get(r.card) : null;
  const who = (id: string) => state.players.find(p => p.id === id);
  return (
    <AnimatePresence>
      {r && card && (
        <motion.div key={r.key} className="fixed inset-0 z-[126] flex items-center justify-center bg-black/50 px-3" onClick={closeNewsRecap}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="tam-body w-full max-w-[440px] rounded-2xl bg-[#F6F1E4] p-3 text-[#1E2B30]" style={{ border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}` }}
            initial={{ scale: 0.85, rotate: 2 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
            <div className="tam-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#B3261E]">Rekap Berita Nasional</div>
            <div className="font-serif text-[17px] font-black leading-tight">{card.title}</div>
            <div className="mt-2 flex flex-col divide-y divide-dashed divide-[#1E2B30]/25">
              {r.rows.map((row, i) => {
                const p = who(row.player);
                if (!p) return null;
                return (
                  <motion.div key={row.player} className="flex items-center gap-2 py-1.5" initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.12 }}>
                    <Avatar pawn={p.pawn} size={30} dim={p.bankrupt} />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center gap-1.5 text-[13px] font-bold">
                        <span className="truncate">{p.name}</span>
                        {row.reaction && (
                          <span className="tam-mono shrink-0 rounded bg-[#1E2B30] px-1 text-[9px] font-bold uppercase text-white">
                            {REACTION_LABEL[row.reaction]}{row.roll ? ` 🎲${row.roll}` : ''}
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-[#55625F]">{row.note}</div>
                    </div>
                    <span className={`tam-display shrink-0 text-[14px] font-extrabold ${row.delta > 0 ? 'text-[#2E7D4F]' : row.delta < 0 ? 'text-[#B3261E]' : 'text-[#55625F]'}`}>
                      {row.delta === 0 ? '±0' : `${row.delta > 0 ? '+' : '−'}${rp(Math.abs(row.delta))}`}
                    </span>
                  </motion.div>
                );
              })}
            </div>
            <div className="mt-2 text-center text-[11px] text-[#55625F]">Ketuk untuk menutup</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
