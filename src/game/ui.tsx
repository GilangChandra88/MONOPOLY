// ─── Komponen UI dasar bergaya kartun ────────────────────────────────────────

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { pawnAvatar } from '../assets2d/pawnArt';
import { svgDataUrl } from '../assets2d/svg';
import type { PawnId } from '../core/types';
import { playSfx } from './audio/sfx';

type Tone = 'red' | 'cream' | 'green' | 'yellow' | 'blue' | 'ink';
const TONES: Record<Tone, string> = {
  red: 'bg-[#C2392C] text-white',
  cream: 'bg-[#FBF8F0] text-[#1E2B30]',
  green: 'bg-[#3E9B5F] text-white',
  yellow: 'bg-[#F2C14E] text-[#1E2B30]',
  blue: 'bg-[#2F6FB0] text-white',
  ink: 'bg-[#1E2B30] text-white',
};

export function Btn({ tone = 'cream', size = 'md', className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'lg' ? 'px-5 py-3.5 text-lg' : size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2.5 text-[15px]';
  return (
    <button {...rest} className={`tam-btn tam-display rounded-xl font-extrabold tracking-tight ${TONES[tone]} ${sz} ${className}`}>
      {children}
    </button>
  );
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`tam-card rounded-2xl bg-[#FBF8F0] text-[#1E2B30] ${className}`}>{children}</div>;
}

export function Avatar({ pawn, size = 44, dim = false, className = '' }: { pawn: PawnId; size?: number; dim?: boolean; className?: string }) {
  return (
    <img
      src={svgDataUrl(pawnAvatar(pawn))}
      alt=""
      width={size}
      height={size}
      className={`shrink-0 select-none ${dim ? 'opacity-40 grayscale' : ''} ${className}`}
      draggable={false}
    />
  );
}

export function Stamp({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`tam-mono inline-block -rotate-2 rounded-sm border-2 border-current px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${className}`}>
      {children}
    </span>
  );
}

/** Angka uang yang "berhitung" saat berubah. */
export function MoneyCounter({ value, className = '' }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current, b = value;
    if (a === b) return;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      const v = a + (b - a) * (1 - Math.pow(1 - k, 3));
      setShown(Math.round(v / 50_000) * 50_000);
      if (k < 1) raf = requestAnimationFrame(tick);
      else { from.current = b; setShown(b); }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = b; };
  }, [value]);
  const txt = shown >= 1e6 ? `${(shown / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt` : `${Math.round(shown / 1000)} rb`;
  return <span className={`whitespace-nowrap tabular-nums ${className}`}>Rp {txt}</span>;
}

/** Lembar bawah (bottom sheet) untuk HP; jadi dialog di layar lebar. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open !== wasOpen.current) playSfx(open ? 'open' : 'close');
    wasOpen.current = open;
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/45 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-label={title}
            className="tam-card tam-body flex max-h-[82dvh] w-full max-w-lg flex-col rounded-t-3xl bg-[#FBF8F0] text-[#1E2B30] sm:rounded-3xl"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-[#1E2B30]/10 px-5 pb-3 pt-4">
              <h2 className="tam-display text-xl font-extrabold">{title}</h2>
              <button onClick={onClose} className="tam-btn grid h-9 w-9 place-items-center rounded-full bg-white text-lg font-bold" aria-label="Tutup">×</button>
            </div>
            <div className="min-h-0 overflow-y-auto px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    playSfx('error');
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [message, onDone]);
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className="tam-card tam-body fixed left-1/2 top-4 z-[300] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#FBF8F0] px-4 py-2.5 text-sm font-semibold text-[#1E2B30]"
          initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
          role="status"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
