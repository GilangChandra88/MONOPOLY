// ─── Buku Panduan: tampilan buklet ───────────────────────────────────────────

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { SPEAKERS } from '../../content/characters';
import { CharacterArt } from '../guide/characters';
import { CARD_MECHANICS } from '../../content/cardRules';
import { KEEP_CARDS, MUSIBAH_CARDS, TAKDIR_CARDS } from '../../content/gameContent';
import { PROPOSAL_TAG, RULEBOOK, RULEBOOK_VERSION, type RuleBlock, type RuleSection } from '../../content/rulebook';

const INK = '#1E2B30';
const displayFont = { fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' };

/** Ganti penanda [usulan] dengan badge kecil. */
function rich(text: string): ReactNode {
  const parts = text.split(PROPOSAL_TAG);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && (
        <span className="mx-0.5 inline-block rounded bg-[#F2C14E] px-1.5 py-px align-middle font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#5A4310]">usulan</span>
      )}
    </Fragment>
  ));
}

const TIER = ['1–2', '3–4', '5–6'];

function CardRules({ deck }: { deck: 'takdir' | 'musibah' | 'simpan' }) {
  if (deck === 'simpan') {
    return (
      <div className="flex flex-col gap-2">
        {KEEP_CARDS.map((k, i) => (
          <div key={k.code} className="rounded-lg border border-[#E2D9C3] bg-white px-3 py-2.5">
            <div className="font-bold">S{i + 1}. {k.name}</div>
            <div className="text-[13.5px]">{k.effect}</div>
            <div className="mt-1 text-[13px] text-[#55625F]">{CARD_MECHANICS[k.code]}</div>
          </div>
        ))}
      </div>
    );
  }
  const cards = deck === 'takdir' ? TAKDIR_CARDS : MUSIBAH_CARDS;
  const color = deck === 'takdir' ? '#2F6FB0' : '#D9572B';
  return (
    <div className="flex flex-col gap-2">
      {cards.map((c, i) => (
        <div key={c.id} className="rounded-lg border border-[#E2D9C3] bg-white px-3 py-2.5">
          <div className="font-bold" style={{ color }}>{deck === 'takdir' ? 'T' : 'M'}{i + 1}. {c.title}</div>
          <div className="text-[13px] italic text-[#55625F]">{c.lore}</div>
          <div className="mt-1 grid gap-0.5 text-[13.5px]">
            {c.tiers.map((t, j) => (
              <div key={j} className="flex gap-2"><span className="w-9 shrink-0 font-mono text-[12px] font-bold" style={{ color }}>{TIER[j]}</span><span>{t}</span></div>
            ))}
          </div>
          <div className="mt-1.5 border-t border-dashed border-[#E2D9C3] pt-1.5 text-[13px] text-[#55625F]">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest">Mekanisme · </span>{rich(CARD_MECHANICS[c.id] ?? '')}
          </div>
        </div>
      ))}
    </div>
  );
}

function Block({ block }: { block: RuleBlock }) {
  switch (block.type) {
    case 'p':
      return <p className="max-w-[68ch] text-[15px] leading-relaxed">{rich(block.text)}</p>;
    case 'list': {
      const items = block.items.map((it, i) => <li key={i} className="pl-1">{rich(it)}</li>);
      return block.ordered
        ? <ol className="ml-5 flex max-w-[68ch] list-decimal flex-col gap-1.5 text-[15px] leading-relaxed marker:font-bold">{items}</ol>
        : <ul className="ml-5 flex max-w-[68ch] list-disc flex-col gap-1.5 text-[15px] leading-relaxed">{items}</ul>;
    }
    case 'note':
      return (
        <div className="max-w-[68ch] rounded-lg border-l-4 border-[#C2392C] bg-[#F3ECDC] px-3.5 py-2.5 text-[14.5px] leading-relaxed">
          {block.title && <div className="mb-0.5 font-bold">{rich(block.title)}</div>}
          {rich(block.text)}
        </div>
      );
    case 'table':
      return (
        <>
          {/* HP: tiap baris jadi kartu kecil supaya tidak perlu geser ke samping */}
          <div className="flex flex-col gap-2 sm:hidden">
            {block.rows.map((row, i) => (
              <div key={i} className="rounded-lg border border-[#E2D9C3] bg-white px-3 py-2">
                <div className="text-[14.5px] font-bold leading-snug">{rich(row[0])}</div>
                <dl className="mt-1 flex flex-col gap-0.5">
                  {row.slice(1).map((cell, j) => (
                    <div key={j} className="flex gap-2 text-[13.5px] leading-snug">
                      <dt className="w-[34%] shrink-0 pt-px font-mono text-[10.5px] font-semibold uppercase tracking-wide text-[#8A7F66]">{rich(block.head[j + 1] ?? '')}</dt>
                      <dd className="min-w-0 flex-1 tabular-nums">{rich(cell)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <div className="hidden max-w-full overflow-x-auto rounded-lg border border-[#E2D9C3] bg-white sm:block">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="bg-[#F3ECDC]">{block.head.map((h, i) => <th key={i} className="whitespace-nowrap px-3 py-2 font-semibold">{rich(h)}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-t border-[#EFE8D8]">
                  {row.map((cell, j) => <td key={j} className={`px-3 py-1.5 align-top tabular-nums ${j === 0 ? 'font-semibold' : ''}`}>{rich(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      );
    case 'cards':
      return <CardRules deck={block.deck} />;
  }
}

interface RulebookProps {
  /** Bab yang diminta untuk ditampilkan (nonce memaksa scroll walau id sama). */
  jump: { id: string; nonce: number } | null;
  onSectionChange: (section: RuleSection) => void;
}

/** Kutipan pemandu di awal bab (HP): tidak melayang menutupi teks. */
function GuideQuote({ section }: { section: RuleSection }) {
  const sp = SPEAKERS[section.speaker];
  return (
    <div className="flex items-start gap-2.5 md:hidden">
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 bg-[#F3EBD6]" style={{ borderColor: sp.accent }}>
        <CharacterArt speaker={section.speaker} mouthOpen={false} talking={false} className="h-[58px] w-[58px] -translate-x-[7px] -translate-y-[1px]" />
      </div>
      <div className="min-w-0 flex-1 rounded-xl border-2 bg-white px-3 py-2 text-[13.5px] leading-snug" style={{ borderColor: sp.accent }}>
        <div className="text-[11.5px] font-extrabold" style={{ color: sp.accent, ...displayFont }}>{sp.name}</div>
        {section.guide}
      </div>
    </div>
  );
}

export default function Rulebook({ jump, onSectionChange }: RulebookProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const onChange = useRef(onSectionChange);
  onChange.current = onSectionChange;
  const [current, setCurrent] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);

  const go = (id: string) => {
    setTocOpen(false);
    scrollRef.current?.querySelector(`#bab-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (jump) go(jump.id);
  }, [jump]);

  // Bab yang sedang dibaca = bab teratas yang terlihat (di bawah bilah bab).
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const sections = [...root.querySelectorAll<HTMLElement>('section[id^="bab-"]')];
    let last = -1, raf = 0;
    const update = () => {
      raf = 0;
      const top = root.getBoundingClientRect().top + 90; // tepat di bawah bilah bab
      let idx = 0;
      sections.forEach((el, i) => { if (el.getBoundingClientRect().top <= top) idx = i; });
      // Sudah mentok bawah: bab terakhir yang aktif.
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) idx = sections.length - 1;
      if (idx !== last) { last = idx; setCurrent(idx); onChange.current(RULEBOOK[idx]); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    root.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { root.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const sec = RULEBOOK[current];
  const navBtn = 'grid h-10 w-10 shrink-0 place-items-center rounded-lg border-2 border-[#1E2B30] bg-white text-xl font-bold leading-none disabled:opacity-30';

  return (
    <div ref={scrollRef} className="absolute inset-0 overflow-y-auto overscroll-contain bg-[#E9E2D0]" style={{ color: INK }}>
      {/* HP: bilah bab menempel di atas + daftar isi lipat */}
      <div className="sticky top-0 z-10 md:hidden">
        <div className="flex items-center gap-2 border-b-2 border-[#1E2B30] bg-[#FBF8F0]/95 px-2.5 py-2 backdrop-blur">
          <button className={navBtn} disabled={current === 0} onClick={() => go(RULEBOOK[current - 1].id)} aria-label="Bab sebelumnya">‹</button>
          <button onClick={() => setTocOpen(o => !o)} aria-expanded={tocOpen}
            className="flex h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border-2 border-[#1E2B30] bg-white px-2.5 text-left">
            <span className="min-w-0">
              <span className="block font-mono text-[9.5px] font-bold uppercase leading-none tracking-wider text-[#C2392C]">Bab {current + 1} / {RULEBOOK.length} · Daftar isi</span>
              <span className="mt-0.5 block truncate text-[14px] font-extrabold leading-tight" style={displayFont}>{sec.title}</span>
            </span>
            <span className={`shrink-0 text-[11px] transition-transform ${tocOpen ? 'rotate-180' : ''}`}>▼</span>
          </button>
          <button className={navBtn} disabled={current === RULEBOOK.length - 1} onClick={() => go(RULEBOOK[current + 1].id)} aria-label="Bab berikutnya">›</button>
        </div>
        {tocOpen && (
          <>
            <div className="fixed inset-0 -z-10 bg-black/30" onClick={() => setTocOpen(false)} />
            <nav aria-label="Daftar isi" className="absolute inset-x-0 top-full max-h-[62vh] overflow-y-auto border-b-2 border-[#1E2B30] bg-[#FBF8F0] px-2 py-2 shadow-xl">
              <ol className="flex flex-col">
                {RULEBOOK.map((s2, i) => (
                  <li key={s2.id}>
                    <button onClick={() => go(s2.id)} aria-current={i === current ? 'true' : undefined}
                      className={`flex w-full items-baseline gap-3 rounded-md px-2.5 py-2.5 text-left text-[15px] ${i === current ? 'bg-[#1E2B30] font-bold text-white' : 'active:bg-[#EFE8D8]'}`}>
                      <span className={`w-5 shrink-0 text-right font-mono text-[12px] ${i === current ? 'text-[#F2C14E]' : 'text-[#C2392C]'}`}>{i + 1}</span>
                      {s2.title}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </>
        )}
      </div>

      <article className="mx-auto flex max-w-[860px] flex-col gap-9 bg-[#FBF8F0] px-4 pb-24 pt-6 shadow-xl sm:px-10 sm:pt-8 md:pb-56">
        <header className="flex flex-col gap-2 border-b-2 border-[#1E2B30] pb-5">
          <span className="w-fit -rotate-1 rounded-sm border-[1.5px] border-[#C2392C] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C2392C]">Buku Panduan · {RULEBOOK_VERSION}</span>
          <h1 className="text-[34px] font-extrabold leading-none tracking-tight sm:text-5xl" style={displayFont}>Tanah Air Mata</h1>
          <p className="text-[15px] text-[#55625F]">Aturan lengkap permainan, dari persiapan sampai bangkrut.</p>
          <p className="rounded-lg bg-[#F3ECDC] px-3 py-2 text-[12.5px] leading-snug text-[#55625F] md:hidden">
            Aturan bertanda {rich(PROPOSAL_TAG + ' ')} masih draf dan bisa berubah. Angka di buku ini diambil langsung dari data game.
          </p>
        </header>
        {RULEBOOK.map((s2, i) => (
          <section key={s2.id} id={`bab-${s2.id}`} className="flex scroll-mt-16 flex-col gap-3.5 md:scroll-mt-4">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <span className="font-mono text-[12px] font-bold text-[#C2392C]">BAB {i + 1}</span>
              <h2 className="text-[25px] font-extrabold leading-tight sm:text-[26px]" style={displayFont}>{s2.title}</h2>
            </div>
            <GuideQuote section={s2} />
            {s2.blocks.map((b, j) => <Block key={j} block={b} />)}
          </section>
        ))}
        <div className="flex flex-col items-center gap-2 border-t-2 border-dashed border-[#1E2B30]/20 pt-6 text-center text-[13px] text-[#55625F]">
          Tamat. Semoga hoki, Warga.
          <button onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            className="rounded-lg border-2 border-[#1E2B30] bg-white px-3 py-1.5 text-[13px] font-bold text-[#1E2B30]">Kembali ke atas ↑</button>
        </div>
      </article>
    </div>
  );
}
