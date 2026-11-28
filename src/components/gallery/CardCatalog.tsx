// ─── Daftar semua kartu (2D): efek per tingkat dadu + mekanisme ──────────────

import { cardArt } from '../../assets2d/cardArt';
import { svgDataUrl } from '../../assets2d/svg';
import { cardMechanic } from '../../content/cardRules';
import { KEEP_CARDS, MUSIBAH_CARDS, TAKDIR_CARDS } from '../../content/gameContent';
import { NEWS_CARDS } from '../../content/newsCards';

export type CardFilter = 'semua' | 'takdir' | 'musibah' | 'berita' | 'simpan';

export interface CardEntry {
  id: string;
  deck: Exclude<CardFilter, 'semua'>;
  number: string;
  title: string;
  tiers?: [string, string, string];
  effect?: string;
  lore?: string;
}

const DECK = {
  takdir: { label: 'Takdir', color: '#2F6FB0', tiers: ['#8FB2D9', '#4F86C2', '#2F6FB0'] },
  musibah: { label: 'Musibah', color: '#D9572B', tiers: ['#A8301E', '#D9572B', '#EDA47A'] },
  berita: { label: 'Berita Nasional', color: '#B3261E', tiers: [] as string[] },
  simpan: { label: 'Kartu simpan', color: '#C9A227', tiers: [] as string[] },
} as const;

export const ALL_CARDS: CardEntry[] = [
  ...TAKDIR_CARDS.map((c, i) => ({ id: c.id, deck: 'takdir' as const, number: `T${i + 1}`, title: c.title, tiers: c.tiers, lore: c.lore })),
  ...MUSIBAH_CARDS.map((c, i) => ({ id: c.id, deck: 'musibah' as const, number: `M${i + 1}`, title: c.title, tiers: c.tiers, lore: c.lore })),
  ...NEWS_CARDS.map((n, i) => ({ id: n.id, deck: 'berita' as const, number: `B${i + 1}`, title: n.title, effect: n.effect, lore: n.lore })),
  ...KEEP_CARDS.map((k, i) => ({ id: k.code, deck: 'simpan' as const, number: `S${i + 1}`, title: k.name, effect: k.effect })),
];

const FILTERS: { id: CardFilter; label: string }[] = [
  { id: 'semua', label: `Semua (${ALL_CARDS.length})` },
  { id: 'takdir', label: `Takdir (${TAKDIR_CARDS.length})` },
  { id: 'musibah', label: `Musibah (${MUSIBAH_CARDS.length})` },
  { id: 'berita', label: `Berita Nasional (${NEWS_CARDS.length})` },
  { id: 'simpan', label: `Kartu simpan (${KEEP_CARDS.length})` },
];

const TIER_LABELS = ['1–2', '3–4', '5–6'];

interface CardCatalogProps {
  filter: CardFilter;
  onFilter: (f: CardFilter) => void;
  selectedId: string | null;
  onSelect: (card: CardEntry) => void;
}

export function CardFace({ card, compact = false, highlight = null }: { card: CardEntry; compact?: boolean; highlight?: 0 | 1 | 2 | null }) {
  const d = DECK[card.deck];
  return (
    <>
      <div className="flex items-start justify-between gap-2 rounded-t-xl px-3 pb-2 pt-2.5 text-white" style={{ background: d.color }}>
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-widest opacity-85">{d.label} · {card.number}</div>
          <div className="text-[17px] font-extrabold leading-tight" style={{ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}>{card.title}</div>
        </div>
      </div>
      {card.deck === 'berita' ? (
        <div className="border-b-2 border-[#1E2B30] bg-[#F6F1E4] px-3 py-2 text-[#1E2B30]">
          <div className="flex items-center justify-between"><span className="font-serif text-[14px] font-black">Kabar Warga</span><span className="font-mono text-[9px] uppercase tracking-widest text-[#55625F]">Edisi Kilat</span></div>
          <div className="mt-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#B3261E]">Berlaku untuk semua warga</div>
        </div>
      ) : <img src={svgDataUrl(cardArt(card.id))} alt="" className="block w-full bg-[#EFE8D8]" loading="lazy" />}
      {card.lore && <p className="px-3 pt-2 text-center text-[12px] italic leading-snug text-[#55625F]">{card.lore}</p>}
      <div className="flex flex-1 flex-col gap-1.5 px-3 py-2.5 text-[#1E2B30]">
        {card.tiers ? card.tiers.map((t, i) => (
          <div key={i} className={`flex items-start gap-2 rounded-md text-[12.5px] leading-snug transition-all duration-300 ${highlight === null ? '' : highlight === i ? 'scale-[1.04] bg-[#FFE9A8] px-1.5 py-1 font-bold ring-2 ring-[#1E2B30]' : 'opacity-35'}`}>
            <span className="mt-px w-9 shrink-0 rounded px-1 py-0.5 text-center font-mono text-[10.5px] font-bold text-white" style={{ background: d.tiers[i] }}>{TIER_LABELS[i]}</span>
            <span>{t}</span>
          </div>
        )) : <div className="text-[12.5px] leading-snug">{card.effect}</div>}
        {!compact && (
          <div className="mt-auto rounded-lg bg-[#F2ECDD] px-2.5 py-2 text-[12px] leading-snug">
            <div className="mb-0.5 font-mono text-[9.5px] font-bold uppercase tracking-widest text-[#6B7A7D]">Mekanisme</div>
            {cardMechanic(card.id)}
          </div>
        )}
      </div>
    </>
  );
}

export default function CardCatalog({ filter, onFilter, selectedId, onSelect }: CardCatalogProps) {
  const cards = filter === 'semua' ? ALL_CARDS : ALL_CARDS.filter(c => c.deck === filter);
  return (
    <div className="absolute inset-0 flex flex-col gap-3 overflow-hidden bg-[#0D1416] p-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Saring kartu">
        {FILTERS.map(f => (
          <button
            key={f.id}
            aria-pressed={filter === f.id}
            onClick={() => onFilter(f.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${filter === f.id ? 'border-[#E4ECE9] bg-[#E4ECE9] text-[#152024]' : 'border-white/15 text-[#C7D2D0] hover:border-white/40'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-40 pr-1">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map(card => (
            <button
              key={card.id}
              onClick={() => onSelect(card)}
              className={`flex h-full flex-col justify-start overflow-hidden rounded-xl border-2 bg-[#FBF8F0] text-left shadow-lg transition-transform hover:-translate-y-0.5 ${selectedId === card.id ? 'border-[#EA6050]' : 'border-transparent'}`}
            >
              <CardFace card={card} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
