// ─── Beranda: buat room, gabung pakai kode, room saya ────────────────────────

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { HERO_SCENE } from '../../assets2d/pawnArt';
import { svgDataUrl } from '../../assets2d/svg';
import GuideCharacter from '../../components/guide/GuideCharacter';
import { InfoButtonInline } from '../../components/gallery/InfoButton';
import { PAWNS } from '../../content/gameContent';
import { createLocalRoom, createRoom, forgetRoom, joinRoomByCode, listMyRooms, type MyRoom } from '../../online/rooms';
import { Avatar, Btn, Card, Stamp, Toast } from '../ui';

interface HomeScreenProps {
  user: { uid: string; displayName: string | null };
  offline: boolean;
  name: string;
  onName: (n: string) => void;
  onEnterRoom: (roomId: string) => void;
  onLogout: () => void;
  pendingJoin: string | null;
  clearPendingJoin: () => void;
}

const field = 'w-full rounded-xl border-[3px] border-[#1E2B30] bg-white px-3 py-2.5 text-[15px] font-semibold text-[#1E2B30] outline-none focus:border-[#C2392C]';

export default function HomeScreen({ user, offline, name, onName, onEnterRoom, onLogout, pendingJoin, clearPendingJoin }: HomeScreenProps) {
  const [bots, setBots] = useState(2);
  const [code, setCode] = useState(pendingJoin ?? '');
  const [roomName, setRoomName] = useState('');
  const [rooms, setRooms] = useState<MyRoom[]>([]);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => { if (!offline) listMyRooms(user.uid).then(setRooms).catch(e => setToast(e.message)); }, [user.uid, offline]);

  const guard = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e) { setToast(e instanceof Error ? e.message : 'Gagal.'); } finally { setBusy(false); }
  };

  const join = (c: string) => guard(async () => {
    if (c.trim().length < 5) throw new Error('Kode room berisi 5 karakter.');
    const id = await joinRoomByCode(user.uid, name || 'Warga', c);
    clearPendingJoin();
    onEnterRoom(id);
  });

  useEffect(() => {
    if (pendingJoin && !offline) void join(pendingJoin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingJoin]);

  const create = () => guard(async () => {
    const { roomId } = await createRoom(user.uid, name || 'Warga', roomName.trim() || `Room ${name || 'Warga'}`);
    onEnterRoom(roomId);
  });

  return (
    <div className="tam-paper tam-body min-h-[100dvh] text-[#1E2B30]">
      <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-12 pt-[max(16px,env(safe-area-inset-top))]">
        <header className="flex items-center justify-between gap-2">
          <div className="leading-none">
            <Stamp className="text-[#C2392C]">Beranda</Stamp>
            <div className="tam-display mt-1 text-2xl font-extrabold">Tanah Air Mata</div>
          </div>
          <Btn size="sm" onClick={onLogout}>{offline ? 'Ke halaman masuk' : 'Keluar akun'}</Btn>
        </header>

        <motion.div className="relative" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <img src={svgDataUrl(HERO_SCENE)} alt="" className="tam-card w-full rounded-2xl" />
          <div className="absolute -bottom-3 left-3 flex -space-x-2">
            {PAWNS.map((p, i) => (
              <motion.div key={p.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.07, type: 'spring' }} className="fx-float" style={{ animationDelay: `${i * 0.3}s` }}>
                <Avatar pawn={p.id} size={42} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="mt-2">
          <GuideCharacter speaker="rt" message={offline ? `Halo, ${name || 'Warga'}! Ini mode offline. Main lawan bot dulu buat belajar aturan. Kalau mau main online bareng teman, masuk pakai akun di halaman masuk.` : `Halo, ${name || 'Warga'}! Buat room lalu bagikan kodenya ke teman. Belum ada teman? Tenang, ada bot yang siap jadi tetangga.`} />
        </div>

        <Card className="flex flex-col gap-2 p-4">
          <label htmlFor="tam-name" className="tam-display text-lg font-extrabold">Nama kamu</label>
          <input id="tam-name" className={field} value={name} maxLength={18} onChange={e => onName(e.target.value)} placeholder="Misalnya: Pak Budi" />
        </Card>

        <Card className="flex flex-col gap-2 p-4">
          <h2 className="tam-display text-lg font-extrabold">Latihan lawan bot</h2>
          <p className="text-[13px] text-[#55625F]">Main sendiri tanpa internet. Cocok untuk belajar aturan.</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[13px] font-bold">Jumlah bot</span>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => setBots(n)} className={`h-9 w-9 rounded-lg border-[3px] border-[#1E2B30] font-bold ${bots === n ? 'bg-[#1E2B30] text-white' : 'bg-white'}`}>{n}</button>
            ))}
          </div>
          <Btn tone="yellow" size="lg" disabled={busy} onClick={() => onEnterRoom(createLocalRoom(name || 'Warga', bots, user.uid))}>Main lawan Bot</Btn>
        </Card>

        {!offline && <Card className="flex flex-col gap-2 p-4">
          <h2 className="tam-display text-lg font-extrabold">Buat room baru</h2>
          <input id="tam-room-name" className={field} value={roomName} maxLength={30} onChange={e => setRoomName(e.target.value)} placeholder={`Room ${name || 'Warga'}`} />
          <Btn tone="red" size="lg" disabled={busy} onClick={create}>Buat Room</Btn>
        </Card>}

        {!offline && <Card className="flex flex-col gap-2 p-4">
          <h2 className="tam-display text-lg font-extrabold">Gabung pakai kode</h2>
          <div className="flex gap-2">
            <input id="tam-code" className={`${field} tam-mono text-center text-xl uppercase tracking-[0.3em]`} value={code} maxLength={5}
              onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABCDE" />
            <Btn tone="blue" disabled={busy || code.length < 5} onClick={() => join(code)}>Gabung</Btn>
          </div>
        </Card>}

        {rooms.length > 0 && (
          <Card className="flex flex-col gap-2 p-4">
            <h2 className="tam-display text-lg font-extrabold">Room kamu</h2>
            {rooms.map(r => (
              <div key={r.id} className="flex items-center gap-2 rounded-xl border-2 border-[#1E2B30] bg-white px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{r.name}</div>
                  <div className="tam-mono text-[12px] tracking-widest text-[#55625F]">{r.code}</div>
                </div>
                <Btn size="sm" tone="green" onClick={() => onEnterRoom(r.id)}>Masuk</Btn>
                <button className="px-1 text-xl font-bold text-[#55625F]" aria-label={`Hapus ${r.name} dari daftar`}
                  onClick={() => guard(async () => { await forgetRoom(user.uid, r.id); setRooms(rs => rs.filter(x => x.id !== r.id)); })}>×</button>
              </div>
            ))}
          </Card>
        )}

        <div className="grid grid-cols-2 gap-2">
          <InfoButtonInline initialTab="panduan" label="Buku Panduan" />
          <InfoButtonInline label="Gudang Aset" />
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
