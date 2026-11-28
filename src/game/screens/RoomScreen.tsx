// ─── Lobi room (menunggu pemain) → berubah jadi layar permainan ─────────────

import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useState } from 'react';
import type { User } from 'firebase/auth';
import GuideCharacter from '../../components/guide/GuideCharacter';
import { PAWNS } from '../../content/gameContent';
import type { PawnId } from '../../core/types';
import { usePresence, useRoom } from '../../online/hooks';
import { addBot, changePawn, isLocalRoom, readSettings, removeSeat, renameSeat, startGame, updateSettings } from '../../online/rooms';
import { Avatar, Btn, Card, Stamp, Toast } from '../ui';
// Layar permainan (Three.js) baru diunduh saat permainan dimulai.
const GameScreen = lazy(() => import('./GameScreen'));

interface RoomScreenProps {
  roomId: string;
  user: Pick<User, 'uid'>;
  onExit: () => void;
}

const ROUND_OPTIONS: { label: string; value: number | null }[] = [
  { label: '15', value: 15 }, { label: '20', value: 20 }, { label: '30', value: 30 }, { label: 'Tanpa batas', value: null },
];
const TIME_OPTIONS = [30, 45, 60];

export default function RoomScreen({ roomId, user, onExit }: RoomScreenProps) {
  const { room, error } = useRoom(roomId);
  usePresence(roomId, user.uid);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const guard = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e) { setToast(e instanceof Error ? e.message : 'Gagal.'); } finally { setBusy(false); }
  };

  if (error) return <CenterMessage text={error} onExit={onExit} />;
  if (!room) return <CenterMessage text="Membuka room…" />;
  if (!room.meta) return <CenterMessage text="Room ini sudah tidak ada." onExit={onExit} />;

  if (room.meta.status !== 'lobby' && room.game) {
    return (
      <Suspense fallback={<CenterMessage text="Menyiapkan papan permainan…" />}>
        <GameScreen room={room} uid={user.uid} onExit={onExit} />
      </Suspense>
    );
  }

  const meta = room.meta;
  const isHost = meta.hostUid === user.uid;
  const seats = Object.entries(room.seats).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
  const mySeat = room.seats[user.uid];
  const settings = readSettings(meta);
  const usedPawns = new Set(seats.map(([, s]) => s.pawn));
  const shareUrl = `${window.location.origin}${window.location.pathname}?join=${meta.code}`;

  const copy = async (text: string, okMsg: string) => {
    try { await navigator.clipboard.writeText(text); setToast(okMsg); } catch { setToast(text); }
  };
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Main Tanah Air Mata', text: `Ayo main Tanah Air Mata! Kode room: ${meta.code}`, url: shareUrl }); return; } catch { /* dibatalkan */ }
    }
    void copy(shareUrl, 'Link undangan disalin.');
  };

  const guide = isHost
    ? seats.length < 2
      ? 'Kamu host-nya, Warga. Bagikan kode room ke teman, atau tambahkan bot dulu. Minimal dua pemain.'
      : 'Pemain sudah cukup! Atur jumlah ronde dan waktu, lalu tekan Mulai. Bismillah.'
    : 'Tunggu host memulai permainan ya. Sambil menunggu, pilih pion favoritmu.';

  return (
    <div className="tam-paper tam-body min-h-[100dvh] text-[#1E2B30]">
      <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-12 pt-[max(16px,env(safe-area-inset-top))]">
        <header className="flex items-center gap-2">
          <Btn size="sm" onClick={onExit}>← Beranda</Btn>
          <div className="min-w-0 flex-1 text-right leading-tight">
            <Stamp className="text-[#C2392C]">Lobi room</Stamp>
            <div className="tam-display truncate text-xl font-extrabold">{meta.name}</div>
          </div>
        </header>

        {/* Tiket kode room */}
        {!isLocalRoom(roomId) && <motion.div initial={{ rotate: -3, scale: 0.95 }} animate={{ rotate: -1, scale: 1 }} className="tam-card relative overflow-hidden rounded-2xl bg-[#F2C14E]">
          <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-[3px] border-[#1E2B30] bg-[#F3EBD6]" />
          <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-[3px] border-[#1E2B30] bg-[#F3EBD6]" />
          <div className="flex flex-col items-center gap-1 px-6 py-4">
            <div className="tam-mono text-[11px] font-semibold uppercase tracking-[0.2em]">Kode room</div>
            <div className="tam-mono text-[44px] font-semibold leading-none tracking-[0.25em]">{meta.code}</div>
            <div className="mt-2 flex gap-2">
              <Btn size="sm" onClick={() => copy(meta.code, 'Kode room disalin.')}>Salin kode</Btn>
              <Btn size="sm" tone="green" onClick={share}>Bagikan link</Btn>
            </div>
          </div>
        </motion.div>}

        <GuideCharacter speaker="rt" message={isLocalRoom(roomId) ? 'Mode latihan, Warga. Lawannya bot, jadi santai saja. Atur jumlah bot dan ronde, lalu mulai!' : guide} />

        {/* Kursi */}
        <Card className="flex flex-col gap-2 p-4">
          <h2 className="tam-display text-lg font-extrabold">Pemain ({seats.length}/6)</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <AnimatePresence>
              {seats.map(([id, s]) => {
                const online = s.isBot || (s.uid && room.presence[s.uid]);
                return (
                  <motion.div key={id} layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                    className="relative flex flex-col items-center gap-1 rounded-xl border-[3px] border-[#1E2B30] bg-white px-2 py-2.5 text-center">
                    {s.uid === meta.hostUid && <span className="tam-mono absolute -top-2.5 rounded bg-[#C2392C] px-1.5 text-[9px] font-bold text-white">HOST</span>}
                    <div className="fx-float"><Avatar pawn={s.pawn} size={54} /></div>
                    <div className="w-full truncate text-[13.5px] font-bold">{s.name}</div>
                    <div className="flex items-center gap-1 text-[10.5px] font-semibold">
                      <span className={`h-2 w-2 rounded-full ${online ? 'bg-[#3E9B5F]' : 'bg-[#A7B0B2]'}`} />
                      {s.isBot ? 'Bot' : online ? 'Online' : 'Offline'}
                    </div>
                    {isHost && (s.isBot || id !== user.uid) && (
                      <button onClick={() => guard(() => removeSeat(roomId, id))} className="absolute right-1 top-1 px-1 text-lg font-bold text-[#55625F]" aria-label={`Keluarkan ${s.name}`}>×</button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {Array.from({ length: Math.max(0, 6 - seats.length) }, (_, i) => (
              <div key={`empty-${i}`} className="grid min-h-[118px] place-items-center rounded-xl border-[3px] border-dashed border-[#1E2B30]/30 text-[12.5px] font-semibold text-[#55625F]">Kursi kosong</div>
            ))}
          </div>
          {isHost && <Btn tone="blue" disabled={busy || seats.length >= 6} onClick={() => guard(() => addBot(roomId))}>+ Tambah Bot</Btn>}
        </Card>

        {/* Pion & nama saya */}
        {mySeat && (
          <Card className="flex flex-col gap-3 p-4">
            <h2 className="tam-display text-lg font-extrabold">Pion kamu</h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {PAWNS.map(p => {
                const mine = mySeat.pawn === p.id;
                const taken = usedPawns.has(p.id) && !mine;
                return (
                  <button key={p.id} disabled={taken || busy} onClick={() => guard(() => changePawn(roomId, user.uid, p.id as PawnId))}
                    className={`flex flex-col items-center gap-1 rounded-xl border-[3px] p-1.5 text-[11px] font-bold transition-transform ${mine ? 'scale-105 border-[#C2392C] bg-[#FFF3CF]' : 'border-[#1E2B30] bg-white'} disabled:opacity-35`}>
                    <Avatar pawn={p.id} size={46} />
                    <span className="leading-tight">{p.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12.5px] text-[#55625F]">{PAWNS.find(p => p.id === mySeat.pawn)?.bio}</p>
            <label htmlFor="tam-seat-name" className="text-[13px] font-bold">Nama di permainan</label>
            <input id="tam-seat-name" defaultValue={mySeat.name} maxLength={18}
              onBlur={e => { const v = e.target.value.trim(); if (v && v !== mySeat.name) void guard(() => renameSeat(roomId, user.uid, v)); }}
              className="w-full rounded-xl border-[3px] border-[#1E2B30] bg-white px-3 py-2 font-semibold outline-none focus:border-[#C2392C]" />
          </Card>
        )}

        {/* Pengaturan */}
        <Card className="flex flex-col gap-3 p-4">
          <h2 className="tam-display text-lg font-extrabold">Pengaturan {isHost ? '' : '(diatur host)'}</h2>
          <div>
            <div className="mb-1 text-[13px] font-bold">Batas ronde</div>
            <div className="flex flex-wrap gap-1.5">
              {ROUND_OPTIONS.map(o => (
                <button key={o.label} disabled={!isHost || busy} onClick={() => guard(() => updateSettings(roomId, { ...settings, maxRounds: o.value }))}
                  className={`rounded-lg border-[3px] border-[#1E2B30] px-3 py-1.5 text-[13px] font-bold ${settings.maxRounds === o.value ? 'bg-[#1E2B30] text-white' : 'bg-white'} disabled:cursor-default`}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 text-[13px] font-bold">Waktu berpikir per keputusan</div>
            <div className="flex gap-1.5">
              {TIME_OPTIONS.map(t => (
                <button key={t} disabled={!isHost || busy} onClick={() => guard(() => updateSettings(roomId, { ...settings, turnSeconds: t }))}
                  className={`rounded-lg border-[3px] border-[#1E2B30] px-3 py-1.5 text-[13px] font-bold ${settings.turnSeconds === t ? 'bg-[#1E2B30] text-white' : 'bg-white'} disabled:cursor-default`}>
                  {t} detik
                </button>
              ))}
            </div>
          </div>
        </Card>

        {isHost ? (
          <Btn tone="red" size="lg" disabled={busy || seats.length < 2} onClick={() => guard(() => startGame(roomId, user.uid, settings))}>
            {seats.length < 2 ? 'Butuh minimal 2 pemain' : 'Mulai Permainan!'}
          </Btn>
        ) : (
          <div className="flex flex-col gap-2">
            <Card className="p-4 text-center font-bold">Menunggu host memulai…</Card>
            <Btn onClick={() => guard(async () => { await removeSeat(roomId, user.uid); onExit(); })}>Keluar dari room</Btn>
          </div>
        )}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

function CenterMessage({ text, onExit }: { text: string; onExit?: () => void }) {
  return (
    <div className="tam-paper tam-body grid min-h-[100dvh] place-items-center p-6 text-[#1E2B30]">
      <Card className="flex max-w-sm flex-col items-center gap-3 p-5 text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }} className="h-10 w-10 rounded-lg border-[3px] border-[#1E2B30] bg-[#F2C14E]" />
        <p className="font-semibold">{text}</p>
        {onExit && <Btn onClick={onExit}>Kembali ke Beranda</Btn>}
      </Card>
    </div>
  );
}
