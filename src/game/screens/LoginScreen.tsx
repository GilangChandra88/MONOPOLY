// ─── Layar masuk ─────────────────────────────────────────────────────────────

import { motion } from 'framer-motion';
import { useState } from 'react';
import { signInAnonymously, signInWithPopup } from 'firebase/auth';
import { HERO_SCENE } from '../../assets2d/pawnArt';
import { svgDataUrl } from '../../assets2d/svg';
import GuideCharacter from '../../components/guide/GuideCharacter';
import { InfoButtonInline } from '../../components/gallery/InfoButton';
import { auth, googleProvider } from '../../firebase';
import { Btn, Card, Stamp } from '../ui';

export default function LoginScreen({ onOffline }: { onOffline: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>, fallback: string) => {
    setLoading(true);
    setError(null);
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : fallback); setLoading(false); }
  };

  return (
    <div className="tam-paper tam-body min-h-[100dvh] text-[#1E2B30]">
      <div className="mx-auto flex max-w-md flex-col gap-5 px-4 pb-10 pt-[max(24px,env(safe-area-inset-top))]">
        <motion.header className="flex flex-col items-center gap-2 text-center" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <Stamp className="text-[#C2392C]">Rp: Rakyat Patungan</Stamp>
          <h1 className="tam-display text-[44px] font-extrabold leading-[0.95] tracking-tight">Tanah<br />Air Mata</h1>
          <p className="text-[15px] text-[#55625F]">Board game satir Indonesia. Beli tanah, bayar pungli, pasrah pada nasib.</p>
        </motion.header>

        <motion.img src={svgDataUrl(HERO_SCENE)} alt="Kota satir dengan gerbang tol, Monas, dan tikus" className="tam-card w-full rounded-2xl"
          initial={{ scale: 0.9, rotate: -2, opacity: 0 }} animate={{ scale: 1, rotate: -1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }} />

        <GuideCharacter speaker="rt" message="Selamat datang, Warga! Masuk dulu ya. Pakai akun Google, atau masuk sebagai tamu juga boleh. Tidak perlu fotokopi KTP." />

        <Card className="flex flex-col gap-3 p-4">
          <Btn tone="red" size="lg" disabled={loading} onClick={() => run(() => signInWithPopup(auth, googleProvider), 'Gagal masuk dengan Google')}>Masuk dengan Google</Btn>
          <Btn size="lg" disabled={loading} onClick={() => run(() => signInAnonymously(auth), 'Gagal masuk sebagai tamu')}>Main sebagai Tamu</Btn>
          <Btn tone="yellow" size="lg" disabled={loading} onClick={onOffline}>Main Offline lawan Bot</Btn>
          {error && <p className="rounded-lg bg-[#FDE8E4] px-3 py-2 text-[13px] font-semibold text-[#A8301E]">{error}</p>}
        </Card>

        <div className="grid grid-cols-2 gap-2">
          <InfoButtonInline initialTab="panduan" label="Panduan" />
          <InfoButtonInline label="Gudang Aset" />
        </div>
      </div>
    </div>
  );
}
