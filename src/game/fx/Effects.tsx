// ─── Efek 2D di atas papan: dadu, nasib, kartu, cap, konfeti, uang terbang ─

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { ALL_CARDS, CardFace } from '../../components/gallery/CardCatalog';
import { denomination } from '../../content/money';
import { PROPERTIES } from '../../content/gameContent';
import { anchorCenter } from '../anchors';
import { useDirector, type FlightFx } from '../director';

const INK = '#1E2B30';

// ── Dadu (kubus CSS 3D) ──────────────────────────────────────────────────────
const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[27, 27], [50, 50], [73, 73]],
  4: [[27, 27], [73, 27], [27, 73], [73, 73]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[27, 25], [73, 25], [27, 50], [73, 50], [27, 75], [73, 75]],
};
// Rotasi (x, y) supaya angka v menghadap penonton.
const FACE_ROT: Record<number, [number, number]> = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
const FACE_TRANSFORM: Record<number, string> = {
  1: 'translateZ(var(--h))', 6: 'rotateY(180deg) translateZ(var(--h))', 2: 'rotateY(90deg) translateZ(var(--h))',
  5: 'rotateY(-90deg) translateZ(var(--h))', 3: 'rotateX(90deg) translateZ(var(--h))', 4: 'rotateX(-90deg) translateZ(var(--h))',
};

interface DieProps { value: number; size?: number; pipColor?: string | ((v: number) => string); face?: string; delay?: number; rolling?: boolean }

function Die({ value, size = 76, pipColor = INK, face = '#FBFAF6', delay = 0, rolling = true }: DieProps) {
  const [rx, ry] = FACE_ROT[value];
  const spin = useMemo(() => [720 + Math.round(Math.random() * 2) * 360, 720 + Math.round(Math.random() * 2) * 360], [value]);
  const color = typeof pipColor === 'function' ? pipColor : () => pipColor;
  return (
    <div style={{ width: size, height: size, perspective: 600 }}>
      <motion.div
        style={{ width: size, height: size, position: 'relative', transformStyle: 'preserve-3d', ['--h' as string]: `${size / 2}px` }}
        initial={rolling ? { rotateX: rx - spin[0], rotateY: ry + spin[1] } : false}
        animate={{ rotateX: rx, rotateY: ry }}
        transition={{ duration: rolling ? 1.25 : 0, delay, ease: [0.12, 0.8, 0.25, 1] }}
      >
        {[1, 2, 3, 4, 5, 6].map(v => (
          <div key={v} className="absolute inset-0 rounded-[18%]" style={{ transform: FACE_TRANSFORM[v], background: face, border: `3px solid ${INK}`, boxShadow: 'inset 0 -6px 0 rgba(0,0,0,.08)' }}>
            {PIPS[v].map(([x, y], i) => (
              <span key={i} className="absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: '17%', height: '17%', transform: 'translate(-50%,-50%)', background: color(v) }} />
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function DiceOverlay() {
  const dice = useDirector(s => s.dice);
  return (
    <AnimatePresence>
      {dice && (
        <motion.div key={dice.key} className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="flex gap-6">
            {dice.dice.map((v, i) => (
              <motion.div key={i}
                initial={{ y: 260, x: i ? 80 : -80, scale: 0.6 }}
                animate={{ y: [260, -70, 18, -10, 0], x: 0, scale: 1 }}
                transition={{ duration: 1.25, times: [0, 0.35, 0.65, 0.85, 1], delay: i * 0.06, ease: 'easeOut' }}
              >
                <Die value={v} delay={i * 0.06} />
              </motion.div>
            ))}
          </div>
          <motion.div className="tam-display absolute top-[58%] rounded-full bg-[#1E2B30] px-4 py-1.5 text-2xl font-extrabold text-white"
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.25 }}>
            {dice.dice[0] + dice.dice[1]}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Lempar Nasib ─────────────────────────────────────────────────────────────
const TIER = [
  { label: 'APES!', color: '#D9433A' },
  { label: 'LUMAYAN', color: '#E0A526' },
  { label: 'HOKI!', color: '#3E9B5F' },
];
const tierPip = (v: number) => (v <= 2 ? TIER[0].color : v <= 4 ? TIER[1].color : TIER[2].color);
const CONTEXT_LABEL = { card: 'Lempar Nasib', 'meja-hijau': 'Vonis Meja Hijau', bansos: 'Undian Bansos', razia: 'Nasib Razia' } as const;

/** Dadu yang angkanya terus berganti selama diundi. */
function ShufflingDie() {
  const [v, setV] = useState(1);
  useEffect(() => {
    const id = setInterval(() => setV(x => (x % 6) + 1), 95);
    return () => clearInterval(id);
  }, []);
  return <Die value={v} size={96} face="#1E2B30" pipColor={tierPip} rolling={false} />;
}

export function NasibOverlay() {
  const n = useDirector(s => s.nasib);
  const hasCard = useDirector(s => !!s.card);
  return (
    <AnimatePresence>
      {n && (
        <motion.div key={n.key} className={`pointer-events-none fixed inset-0 z-[125] flex flex-col items-center ${hasCard ? 'justify-end pb-[18vh]' : 'justify-center'}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="tam-mono mb-3 rounded-full bg-[#1E2B30] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F2C14E]">{CONTEXT_LABEL[n.context.kind]}</div>
          {!n.revealed ? (
            <motion.div animate={{ rotate: [0, -14, 12, -10, 16, -8, 10, 0], scale: [1, 1.08, 0.96, 1.1, 1] }} transition={{ duration: 0.55, repeat: Infinity }}>
              <ShufflingDie />
            </motion.div>
          ) : (
            <motion.div initial={{ scale: 1.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }}>
              <Die value={n.value} size={96} face="#1E2B30" pipColor={tierPip} rolling={false} />
            </motion.div>
          )}
          <AnimatePresence>
            {n.revealed && (
              <motion.div className="tam-display mt-4 rounded-xl px-5 py-2 text-4xl font-extrabold text-white"
                style={{ background: TIER[n.tier].color, border: `3px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}` }}
                initial={{ scale: 2.4, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 16 }}>
                {TIER[n.tier].label}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Kartu Takdir / Musibah ───────────────────────────────────────────────────
export function CardOverlay() {
  const c = useDirector(s => s.card);
  const entry = c ? ALL_CARDS.find(x => x.id === c.card) : null;
  return (
    <AnimatePresence>
      {c && entry && (
        <motion.div key={c.key} className="pointer-events-none fixed inset-0 z-[118] flex items-start justify-center pt-[9vh]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }}>
          <div className="absolute inset-x-0 top-0" style={{ bottom: 'var(--hud-bottom, 0px)', background: 'linear-gradient(to bottom, rgba(0,0,0,.42) 0%, rgba(0,0,0,.42) 82%, rgba(0,0,0,0) 100%)' }} />
          <motion.div style={{ perspective: 1000 }} initial={{ y: -300, rotate: -25 }} animate={{ y: 0, rotate: -2 }} exit={{ y: 400, rotate: 18, opacity: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}>
            <motion.div className="w-[min(300px,78vw)] overflow-hidden rounded-2xl bg-[#FBF8F0]" style={{ border: `3px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, transformStyle: 'preserve-3d' }}
              initial={{ rotateY: 180 }} animate={{ rotateY: 0 }} transition={{ delay: 0.45, duration: 0.7, ease: 'easeInOut' }}>
              <CardFace card={entry} compact highlight={c.highlight} />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Cap teks besar ───────────────────────────────────────────────────────────
export function BannerFx() {
  const b = useDirector(s => s.banner);
  const [visible, setVisible] = useState<typeof b>(null);
  useEffect(() => {
    if (!b) return;
    setVisible(b);
    const t = setTimeout(() => setVisible(v => (v?.key === b.key ? null : v)), 1250);
    return () => clearTimeout(t);
  }, [b]);
  const bg = visible?.tone === 'bad' ? '#D9433A' : visible?.tone === 'good' ? '#3E9B5F' : '#2F6FB0';
  return (
    <AnimatePresence>
      {visible && (
        <motion.div key={visible.key} className="pointer-events-none fixed inset-x-0 top-[30%] z-[130] flex flex-col items-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }}>
          <motion.div className="tam-display rounded-2xl px-6 py-3 text-center text-[clamp(28px,8vw,52px)] font-extrabold leading-none text-white"
            style={{ background: bg, border: `4px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}` }}
            initial={{ scale: 2.6, rotate: -14 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: 'spring', stiffness: 520, damping: 15 }}>
            {visible.text}
          </motion.div>
          {visible.sub && (
            <motion.div className="tam-body mt-3 rounded-lg bg-[#FBF8F0] px-3 py-1 text-sm font-bold text-[#1E2B30]" style={{ border: `2px solid ${INK}` }}
              initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
              {visible.sub}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Konfeti ──────────────────────────────────────────────────────────────────
const CONFETTI_COLORS = ['#D9433A', '#F2C14E', '#3E9B5F', '#2F6FB0', '#E98FA6', '#FBF8F0'];
export function Confetti() {
  const key = useDirector(s => s.confetti);
  const pieces = useMemo(() => Array.from({ length: 46 }, (_, i) => ({
    i, x: (Math.random() - 0.5) * 120, rot: Math.random() * 720 - 360, delay: Math.random() * 0.15,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length], w: 6 + Math.random() * 8, drift: (Math.random() - 0.5) * 40,
  })), [key]);
  if (!key) return null;
  return (
    <div key={key} className="pointer-events-none fixed inset-0 z-[128] overflow-hidden">
      {pieces.map(p => (
        <motion.span key={p.i} className="absolute left-1/2 top-[38%] block rounded-[2px]"
          style={{ width: p.w, height: p.w * 0.55, background: p.color, border: `1px solid ${INK}` }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: `${p.x}vw`, y: ['0vh', '-22vh', '70vh'], rotate: p.rot, opacity: [1, 1, 0] }}
          transition={{ duration: 1.9, delay: p.delay, ease: 'easeOut', times: [0, 0.3, 1] }} />
      ))}
    </div>
  );
}

// ── Uang terbang & angka melayang ────────────────────────────────────────────
function Note({ value }: { value: number }) {
  const d = denomination(value);
  return (
    <div className="tam-mono grid h-[22px] w-[44px] place-items-center rounded-[3px] text-[9px] font-bold" style={{ background: d.color, color: d.ink, border: `2px solid ${INK}` }}>
      {d.numeral}{d.unit === 'JUTA' ? 'jt' : 'rb'}
    </div>
  );
}

function Flight({ f }: { f: FlightFx }) {
  const a = anchorCenter(f.from) ?? { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
  const b = anchorCenter(f.to) ?? { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
  const notes = f.notes.slice(0, 8);
  return (
    <>
      {notes.map((v, i) => {
        const lift = Math.min(160, 60 + Math.abs(b.x - a.x) * 0.25);
        return (
          <motion.div key={i} className="pointer-events-none fixed left-0 top-0 z-[140]"
            initial={{ x: a.x - 22, y: a.y - 11, rotate: -20, scale: 0.6, opacity: 0 }}
            animate={{ x: [a.x - 22, (a.x + b.x) / 2 - 22, b.x - 22], y: [a.y - 11, Math.min(a.y, b.y) - lift, b.y - 11], rotate: [-20, 15, 0], scale: [0.6, 1.15, 0.7], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.8, delay: i * 0.07, ease: 'easeInOut' }}>
            <Note value={v} />
          </motion.div>
        );
      })}
    </>
  );
}

export function MoneyFlights() {
  const flights = useDirector(s => s.flights);
  const floats = useDirector(s => s.floats);
  return (
    <>
      {flights.map(f => <Flight key={f.key} f={f} />)}
      <AnimatePresence>
        {floats.map(f => {
          const p = anchorCenter(f.player);
          if (!p) return null;
          return (
            <motion.div key={f.key} className="tam-display pointer-events-none fixed left-0 top-0 z-[141] whitespace-nowrap text-lg font-extrabold"
              style={{ color: f.tone === 'good' ? '#7CE29A' : '#FF8A7A', textShadow: `2px 2px 0 ${INK}, -1px -1px 0 ${INK}` }}
              initial={{ x: p.x - 30, y: p.y - 30, opacity: 0, scale: 0.6 }} animate={{ y: p.y - 80, opacity: [0, 1, 1, 0], scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}>
              {f.text}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}

// ── Suasana tegang ───────────────────────────────────────────────────────────
export function TensionVignette() {
  const tension = useDirector(s => s.tension);
  return (
    <AnimatePresence>
      {tension && (
        <motion.div className="fx-heartbeat pointer-events-none fixed inset-0 z-[110]"
          style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(80,0,0,.55) 100%)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      )}
    </AnimatePresence>
  );
}

// ── Nota penjualan / penyitaan aset ──────────────────────────────────────────
const LEVEL_NAMES = ['Tanah kosong', 'Kontrakan', 'Ruko', 'Rumah Sultan'];
const rpS = (n: number) => (Math.abs(n) >= 1e6 ? `Rp ${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt` : `Rp ${Math.round(n / 1000)} rb`);

export function SaleReceipt({ names }: { names: Record<string, string> }) {
  const sale = useDirector(s => s.sale);
  const title = sale?.mode === 'seized' ? 'BERITA ACARA SITA' : 'NOTA PENJUALAN ASET';
  const received = sale ? sale.items.reduce((a, i) => a + i.amount, 0) : 0;
  const lost = sale ? sale.items.reduce((a, i) => a + i.lost, 0) : 0;
  return (
    <AnimatePresence>
      {sale && (
        <motion.div key={sale.key} className="pointer-events-none fixed inset-x-0 top-[12vh] z-[127] flex justify-center px-4"
          initial={{ y: -40, opacity: 0, rotate: -3 }} animate={{ y: 0, opacity: 1, rotate: -1.5 }} exit={{ y: 60, opacity: 0, rotate: 6 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
          <div className="tam-mono relative w-[min(340px,92vw)] bg-[#FFFDF6] px-4 pb-5 pt-3 text-[#1E2B30]"
            style={{ border: `3px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, clipPath: 'polygon(0 0,100% 0,100% calc(100% - 8px),95% 100%,90% calc(100% - 8px),85% 100%,80% calc(100% - 8px),75% 100%,70% calc(100% - 8px),65% 100%,60% calc(100% - 8px),55% 100%,50% calc(100% - 8px),45% 100%,40% calc(100% - 8px),35% 100%,30% calc(100% - 8px),25% 100%,20% calc(100% - 8px),15% 100%,10% calc(100% - 8px),5% 100%,0 calc(100% - 8px))' }}>
            <div className="text-center text-[11px] font-semibold tracking-[0.2em]">BANK PATUNGAN</div>
            <div className="tam-display text-center text-lg font-extrabold leading-tight">{title}</div>
            <div className="mb-2 border-b-2 border-dashed border-[#1E2B30]/40 pb-1 text-center text-[11px]">
              a.n. {names[sale.player] ?? sale.player}{sale.mode === 'seized' && sale.creditor ? ` → ${names[sale.creditor] ?? (sale.creditor === 'kas' ? 'Kas Negara' : 'Bank')}` : ''}
            </div>
            <ul className="flex flex-col gap-1">
              <AnimatePresence initial={false}>
                {sale.items.map(i => {
                  const city = PROPERTIES.find(p => p.index === i.tile)?.name ?? `Petak ${i.tile}`;
                  const label = sale.mode === 'seized'
                    ? `${city} · ${LEVEL_NAMES[i.level]}`
                    : i.what === 'building' ? `${city}: ${LEVEL_NAMES[i.level + 1]} → ${LEVEL_NAMES[i.level]}` : `Tanah ${city}`;
                  return (
                    <motion.li key={i.key} className="text-[12px] leading-snug" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 24 }}>
                      <div className="flex justify-between gap-2">
                        <span className="min-w-0 truncate font-semibold">{label}</span>
                        {sale.mode !== 'seized' && <span className="shrink-0 font-semibold text-[#2E7D5B]">+{rpS(i.amount)}</span>}
                      </div>
                      {sale.mode === 'seized'
                        ? <motion.div className="text-[11px] font-bold text-[#C2392C]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>DISITA</motion.div>
                        : i.lost > 0 && (
                          <motion.div className="relative w-fit text-[11px] text-[#C2392C]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                            hangus {rpS(i.lost)}
                            <motion.span className="absolute left-0 top-1/2 h-[2px] bg-[#C2392C]" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ delay: 0.35, duration: 0.3 }} />
                          </motion.div>
                        )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {sale.mode === 'seized' && sale.cash !== undefined && sale.cash > 0 && (
                <li className="flex justify-between text-[12px] font-semibold"><span>Uang tunai</span><span className="text-[#C2392C]">{rpS(sale.cash)}</span></li>
              )}
              {sale.mode === 'seized' && sale.items.length === 0 && !sale.cash && <li className="text-[12px] italic">Tidak ada yang bisa disita. Ironis.</li>}
            </ul>
            {sale.mode !== 'seized' && (
              <div className="mt-2 border-t-2 border-dashed border-[#1E2B30]/40 pt-1 text-[12px]">
                <div className="flex justify-between font-bold"><span>Diterima</span><span>{rpS(received)}</span></div>
                {lost > 0 && <div className="flex justify-between font-bold text-[#C2392C]"><span>Total hangus</span><span>{rpS(lost)}</span></div>}
              </div>
            )}
            {(sale.mode === 'forced' || sale.mode === 'seized') && (
              <motion.div className="tam-display absolute right-3 top-9 rounded-md border-[3px] border-[#C2392C] px-2 py-0.5 text-[15px] font-extrabold text-[#C2392C]"
                initial={{ scale: 2.4, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: -14, opacity: 0.9 }} transition={{ type: 'spring', stiffness: 500, damping: 14, delay: 0.15 }}>
                {sale.mode === 'forced' ? 'DIJUAL PAKSA' : 'DISITA'}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
