import { useEffect, useReducer, useRef, useState } from 'react';
import { ASSET_CATEGORIES, GALLERY_GREETING } from '../../assets3d/catalog';
import { svgDataUrl } from '../../assets3d/canvas';
import { FATE_CARD_FLOW, MONEY_FLOW_NOTE, cardMechanic } from '../../content/cardRules';
import { BUILDING_LEVELS } from '../../content/gameContent';
import type { SpeakerId } from '../../content/characters';
import GuideCharacter from '../guide/GuideCharacter';
import { AssetGalleryScene, type DragMode, type GalleryItem } from './AssetGalleryScene';
import CardCatalog, { CardFace, type CardEntry, type CardFilter } from './CardCatalog';
import { MoneySimScene } from './MoneySimScene';
import MoneySimulator, { SIM_PLAYERS } from './MoneySimulator';
import Rulebook from './Rulebook';
import { RULEBOOK, RULEBOOK_VERSION, type RuleSection } from '../../content/rulebook';

interface AssetGalleryProps {
  onClose: () => void;
  /** Tab yang dibuka pertama kali (mis. 'panduan'). */
  initialTab?: string;
}

type TabKind = '3d' | 'cards' | 'sim' | 'rules';
interface Tab { id: string; name: string; kind: TabKind }

// Tab 2D/simulasi disisipkan tepat setelah kategori 3D yang berkaitan.
const TABS: Tab[] = [{ id: 'panduan', name: 'Buku Panduan', kind: 'rules' as TabKind }, ...ASSET_CATEGORIES.flatMap((c): Tab[] => {
  const tab: Tab = { id: c.id, name: c.name, kind: '3d' };
  if (c.id === 'kartu') return [tab, { id: 'daftar-kartu', name: 'Daftar Kartu', kind: 'cards' }];
  if (c.id === 'uang') return [tab, { id: 'simulasi-uang', name: 'Simulasi Uang', kind: 'sim' }];
  return [tab];
})];

const CARDS_INTRO = 'Ini daftar semua kartu, Warga. Takdir, Musibah, dan kartu simpan. Klik satu kartu, nanti saya jelaskan cara kerjanya.';
const SIM_INTRO = 'Selamat datang di simulasi transaksi, Kak. Pilih siapa yang bayar, ke siapa, dan berapa. Uangnya pindah lembar demi lembar, lengkap dengan kembalian.';

const btn = 'rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/90 transition-colors hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EA6050]';
const displayFont = { fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' };
const eyebrow = 'font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[#8EA0A2]';

/** true di layar lebar (≥ md). Pemandu dirender sekali saja, jadi suaranya tidak dobel. */
function useWide(): boolean {
  const q = '(min-width: 768px)';
  const [wide, setWide] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

export default function AssetGallery({ onClose, initialTab = 'bangunan' }: AssetGalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const simHostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<AssetGalleryScene | null>(null);
  const [ready, setReady] = useState(false);
  const [simScene, setSimScene] = useState<MoneySimScene | null>(null);
  const [tabId, setTabId] = useState(TABS.some(t => t.id === initialTab) ? initialTab : 'bangunan');
  const [ruleSection, setRuleSection] = useState<RuleSection>(RULEBOOK[0]);
  const [ruleJump, setRuleJump] = useState<{ id: string; nonce: number } | null>(null);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [mode, setMode] = useState<DragMode>('move');
  const [greeting, setGreeting] = useState(true);
  const [cardFilter, setCardFilter] = useState<CardFilter>('semua');
  const [selectedCard, setSelectedCard] = useState<CardEntry | null>(null);
  const [simMessage, setSimMessage] = useState(SIM_INTRO);
  const wide = useWide();
  const [, refresh] = useReducer((x: number) => x + 1, 0);

  const tab = TABS.find(t => t.id === tabId) ?? TABS[0];

  // Scene galeri 3D (dibuat sekali).
  useEffect(() => {
    if (!hostRef.current) return;
    const scene = new AssetGalleryScene(hostRef.current, ASSET_CATEGORIES, setSelected);
    sceneRef.current = scene;
    scene.init().then(ok => { if (ok) setReady(true); });
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Scene simulasi uang (dibuat saat tab pertama kali dibuka).
  const wantSim = tab.kind === 'sim' || simScene !== null;
  useEffect(() => {
    if (!wantSim || !simHostRef.current) return;
    const sim = new MoneySimScene(simHostRef.current, SIM_PLAYERS);
    let alive = true;
    sim.init().then(ok => { if (ok && alive) setSimScene(sim); });
    return () => {
      alive = false;
      sim.dispose();
      setSimScene(null);
    };
    // Dibuat sekali; tidak dibuat ulang saat berpindah tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantSim]);

  useEffect(() => {
    sceneRef.current?.setPaused(tab.kind !== '3d');
    simScene?.setPaused(tab.kind !== 'sim');
    if (!ready || tab.kind !== '3d') return;
    sceneRef.current?.openCategory(tab.id);
    refresh();
  }, [ready, tab, simScene]);

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    if (selected) setGreeting(false);
  }, [selected]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, select, textarea')) return;
      const scene = sceneRef.current;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (tab.kind === '3d' && scene?.selected) scene.select(null);
        else if (tab.kind === 'cards' && selectedCard) setSelectedCard(null);
        else onClose();
      } else if (tab.kind === '3d' && scene?.selected) {
        if (k === 'q') scene.rotateSelected(1);
        else if (k === 'e') scene.rotateSelected(-1);
        else if (k === 'f') scene.flipSelected();
        else if (k === 'r') scene.uprightSelected();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, tab, selectedCard]);

  const openTab = (id: string) => {
    setTabId(id);
    setGreeting(false);
  };

  const showCardList = (filter: CardFilter) => {
    setCardFilter(filter);
    setSelectedCard(null);
    openTab('daftar-kartu');
  };

  const scene = sceneRef.current;
  const category = ASSET_CATEGORIES.find(c => c.id === tab.id) ?? ASSET_CATEGORIES[0];
  const items = ready && scene && tab.kind === '3d' ? scene.getItems() : [];
  const info = tab.kind === '3d' ? selected?.info : undefined;
  const art = info?.art?.();

  let guide: { speaker: SpeakerId; message: string };
  if (tab.kind === 'rules') {
    guide = { speaker: ruleSection.speaker, message: ruleSection.guide };
  } else if (tab.kind === 'cards') {
    guide = { speaker: 'rt', message: selectedCard ? `${selectedCard.title}. ${cardMechanic(selectedCard.id)}` : CARDS_INTRO };
  } else if (tab.kind === 'sim') {
    guide = { speaker: 'bank', message: simMessage };
  } else if (info) {
    guide = { speaker: info.speaker ?? 'rt', message: info.guide?.() ?? `${info.name}. ${info.desc}` };
  } else if (greeting) {
    guide = { speaker: 'rt', message: GALLERY_GREETING };
  } else {
    guide = { speaker: category.speaker, message: category.guide };
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col gap-3 bg-[#0B1113]/95 p-3 text-[#E4ECE9] backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri aset"
      style={{ fontFamily: 'Figtree, system-ui, sans-serif' }}
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="w-fit -rotate-1 rounded-sm border-[1.5px] border-[#EA6050] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EA6050]">
            Inventaris Barang Milik Negara
          </span>
          <h1 className="text-[22px] font-extrabold leading-none tracking-tight sm:text-2xl" style={displayFont}>
            Gudang Aset <span className="hidden font-semibold text-[#8EA0A2] sm:inline">Tanah Air Mata</span>
          </h1>
        </div>
        <button onClick={onClose} className={`${btn} shrink-0 px-4`}>Tutup</button>
        <nav className="flex w-full gap-0.5 overflow-x-auto border-b border-white/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Kategori aset">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={t.id === tab.id}
              onClick={() => openTab(t.id)}
              className={`flex items-baseline gap-1.5 whitespace-nowrap border-b-[2.5px] px-3 pb-2 pt-1.5 text-sm font-semibold transition-colors ${t.id === tab.id ? 'border-[#EA6050] text-white' : 'border-transparent text-[#8EA0A2] hover:text-white'}`}
            >
              {t.name}
              <small className="font-mono text-[10px] opacity-70">{String(i + 1).padStart(2, '0')}</small>
            </button>
          ))}
        </nav>
      </header>

      {/* Body */}
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_360px] md:grid-rows-1">
        <div className="relative min-h-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1416]">
          {/* Galeri 3D */}
          <div ref={hostRef} className={`absolute inset-0 ${tab.kind === '3d' ? '' : 'invisible'}`}>
            {!ready && <div className="absolute inset-0 grid place-items-center font-mono text-sm text-[#8EA0A2]">Menyiapkan gudang…</div>}
            <div className="absolute left-3 top-3 flex flex-wrap gap-2">
              <div className="inline-flex rounded-full border border-white/15 bg-[#152024] p-0.5" role="group" aria-label="Mode seret">
                {(['move', 'rotate'] as const).map(m => (
                  <button
                    key={m}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${mode === m ? 'bg-[#E4ECE9] text-[#152024]' : 'text-[#8EA0A2]'}`}
                  >
                    {m === 'move' ? 'Geser' : 'Putar'}
                  </button>
                ))}
              </div>
              <button onClick={() => scene?.resetLayout()} className="rounded-full border border-white/15 bg-[#152024] px-3.5 py-1.5 text-xs font-semibold hover:border-white/50">
                Susun ulang
              </button>
            </div>
            <div className="pointer-events-none absolute right-3 top-3 hidden max-w-[46%] lg:block">
              <span className="inline-block max-w-full rounded-lg border border-white/10 bg-[#152024]/90 px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[#8EA0A2]">
                {mode === 'move'
                  ? 'Seret aset untuk menggeser · seret area kosong untuk memutar kamera · scroll / cubit untuk zoom'
                  : 'Seret aset untuk memutarnya ke segala arah · lepas untuk menaruh kembali di meja'}
              </span>
            </div>
          </div>

          {/* Simulasi uang */}
          <div ref={simHostRef} className={`absolute inset-0 ${tab.kind === 'sim' ? '' : 'invisible'}`}>
            {tab.kind === 'sim' && !simScene && <div className="absolute inset-0 grid place-items-center font-mono text-sm text-[#8EA0A2]">Menyiapkan meja transaksi…</div>}
          </div>

          {/* Buku panduan */}
          {tab.kind === 'rules' && <Rulebook jump={ruleJump} onSectionChange={setRuleSection} />}

          {/* Daftar kartu */}
          {tab.kind === 'cards' && (
            <CardCatalog filter={cardFilter} onFilter={setCardFilter} selectedId={selectedCard?.id ?? null} onSelect={setSelectedCard} />
          )}

          {wide && (
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex">
              <GuideCharacter speaker={guide.speaker} message={guide.message} />
            </div>
          )}

          {/* HP: isi rak sebagai deretan tombol yang bisa digeser, di bawah area 3D */}
          {!wide && tab.kind === '3d' && items.length > 0 && (
            <div className="absolute inset-x-0 bottom-0 flex gap-1.5 overflow-x-auto bg-gradient-to-t from-[#0D1416] via-[#0D1416]/80 to-transparent px-2.5 pb-2.5 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((it, i) => (
                <button
                  key={i}
                  onClick={() => (selected === it ? scene?.select(null) : scene?.select(it, true))}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12.5px] font-semibold ${selected === it ? 'border-[#EA6050] bg-[#EA6050] text-white' : 'border-white/15 bg-[#152024]/95 text-white/90'}`}
                >
                  {it.info.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Inspector */}
        <aside className={`${tab.kind === 'rules' ? 'hidden md:flex' : 'flex'} max-h-[44vh] min-h-0 flex-col gap-3 overflow-auto overscroll-contain rounded-2xl border border-white/10 bg-[#152024] p-3.5 md:max-h-none md:gap-3.5 md:p-5`} aria-live="polite">
          {!wide && tab.kind !== 'rules' && (
            <div className="-mx-1 -mt-1 flex">
              <GuideCharacter speaker={guide.speaker} message={guide.message} className="!max-w-full" />
            </div>
          )}
          {tab.kind === 'sim' && <MoneySimulator scene={simScene} onNarrate={setSimMessage} />}

          {tab.kind === 'rules' && (
            <>
              <div>
                <div className="font-mono text-[11px] font-semibold tracking-wider text-[#EA6050]">BUKU PANDUAN · {RULEBOOK_VERSION.toUpperCase()}</div>
                <h2 className="text-xl font-extrabold leading-tight md:text-2xl" style={displayFont}>Daftar isi</h2>
              </div>
              <nav aria-label="Daftar isi buku panduan">
                <ol className="flex flex-col gap-0.5">
                  {RULEBOOK.map((sec, i) => (
                    <li key={sec.id}>
                      <button
                        onClick={() => { setRuleSection(sec); setRuleJump({ id: sec.id, nonce: Date.now() }); }}
                        aria-current={ruleSection.id === sec.id ? 'true' : undefined}
                        className={`flex w-full items-baseline gap-2.5 rounded-md px-2 py-1.5 text-left text-[13.5px] ${ruleSection.id === sec.id ? 'bg-[#1C2A2E] font-semibold text-white' : 'text-white/75 hover:bg-[#1C2A2E]/60'}`}
                      >
                        <span className="w-5 shrink-0 text-right font-mono text-[11px] text-[#EA6050]">{i + 1}</span>
                        {sec.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="rounded-lg bg-[#1C2A2E] px-3 py-2.5 text-[12.5px] leading-snug text-white/80">
                Aturan bertanda <span className="rounded bg-[#F2C14E] px-1.5 py-px font-mono text-[9.5px] font-bold uppercase text-[#5A4310]">usulan</span> masih draf dan bisa berubah. Angka di buku ini diambil langsung dari data game.
              </div>
            </>
          )}

          {tab.kind === 'cards' && (
            <>
              <div>
                <div className="font-mono text-[11px] font-semibold tracking-wider text-[#EA6050]">ATURAN KARTU</div>
                <h2 className="text-xl font-extrabold leading-tight md:text-2xl" style={displayFont}>Cara kerja kartu</h2>
              </div>
              <ol className="flex flex-col gap-1.5 text-[13.5px] leading-snug">
                {FATE_CARD_FLOW.map((step, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#1C2A2E] font-mono text-[11px] font-bold">{i + 1}</span>
                    <span className="text-white/85">{step}</span>
                  </li>
                ))}
              </ol>
              <div className="rounded-lg bg-[#1C2A2E] px-3 py-2.5 text-[12.5px] leading-snug text-white/80">
                <div className={`${eyebrow} mb-1`}>Aliran uang</div>
                {MONEY_FLOW_NOTE}
              </div>
              <hr className="border-white/10" />
              {selectedCard ? (
                <div className="overflow-hidden rounded-xl bg-[#FBF8F0]">
                  <CardFace card={selectedCard} />
                </div>
              ) : (
                <p className="text-[13px] text-white/60">Klik salah satu kartu di daftar untuk melihat detailnya di sini.</p>
              )}
            </>
          )}

          {tab.kind === '3d' && (info ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[#EA6050]">{info.code}</span>
                <span className="rounded bg-[#1C2A2E] px-1.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8EA0A2]">{info.category}</span>
              </div>
              <h2 className="text-xl font-extrabold leading-tight md:text-2xl" style={displayFont}>{info.name}</h2>
              {art && <img src={svgDataUrl(art)} alt={`Ilustrasi ${info.name}`} className="w-full rounded-xl border border-white/10" />}
              <p className="text-[14px] leading-relaxed text-white/85 md:text-[14.5px]">{info.desc}</p>
              <dl className="flex flex-col">
                {info.stats().map((st, i) => (
                  <div
                    key={i}
                    className={`grid gap-3 border-b border-dashed border-white/10 py-1.5 text-[13.5px] ${st.wide ? 'grid-cols-[76px_minmax(0,1fr)]' : 'grid-cols-[minmax(0,1fr)_auto]'} ${st.highlight ? '-mx-2 rounded-md border-transparent bg-[#1C2A2E] px-2' : ''}`}
                  >
                    <dt className="text-[#8EA0A2]">{st.label}</dt>
                    <dd className={`tabular-nums ${st.wide ? 'font-medium' : 'text-right font-semibold'}`}>{st.value}</dd>
                  </div>
                ))}
              </dl>

              {info.level && (
                <div className="flex flex-col gap-1.5">
                  <div className={eyebrow}>Pasang bangunan</div>
                  <div className="grid grid-cols-4 gap-1" role="group" aria-label="Level bangunan">
                    {BUILDING_LEVELS.map((l, lvl) => (
                      <button
                        key={l}
                        aria-pressed={info.level!.get() === lvl}
                        onClick={() => { info.level!.set(lvl); scene?.resettleSelected(); refresh(); }}
                        className={`rounded-lg border px-1 py-2 text-xs font-semibold ${info.level!.get() === lvl ? 'border-[#E4ECE9] bg-[#E4ECE9] text-[#152024]' : 'border-white/15 hover:border-white/50'}`}
                      >
                        {lvl === 0 ? 'Kosong' : l}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {info.cycle && (
                <div className="flex flex-col gap-1.5">
                  <div className={eyebrow}>Ganti isi</div>
                  <div className="flex items-center gap-2">
                    {[-1, 1].map(d => (
                      <button
                        key={d}
                        aria-label={d < 0 ? 'Sebelumnya' : 'Berikutnya'}
                        onClick={() => { const c = info.cycle!; c.set((c.get() + d + c.count) % c.count); refresh(); }}
                        className={`${btn} w-9 px-0 ${d > 0 ? 'order-3' : ''}`}
                      >
                        {d < 0 ? '‹' : '›'}
                      </button>
                    ))}
                    <span className="order-2 min-w-14 text-center font-mono text-xs font-semibold">{info.cycle.get() + 1} / {info.cycle.count}</span>
                  </div>
                </div>
              )}

              {(info.code === 'BMN-KT-01' || info.code === 'BMN-KT-02') && (
                <button className={`${btn} border-[#EA6050] text-[#EA6050]`} onClick={() => showCardList(info.code === 'BMN-KT-01' ? 'takdir' : 'musibah')}>
                  Lihat daftar semua {info.cycle?.count} kartu {info.code === 'BMN-KT-01' ? 'Takdir' : 'Musibah'} + mekanismenya
                </button>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <button className={btn} onClick={() => scene?.rotateSelected(1)}>Putar kiri</button>
                <button className={btn} onClick={() => scene?.rotateSelected(-1)}>Putar kanan</button>
                <button className={btn} onClick={() => scene?.flipSelected()}>Balik</button>
                <button className={btn} onClick={() => scene?.uprightSelected()}>Tegakkan</button>
                <button className={`${btn} col-span-2`} onClick={() => scene?.focusSelected()}>Dekatkan kamera</button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[#EA6050]">
                  RAK {String(TABS.indexOf(tab) + 1).padStart(2, '0')}
                </span>
                <span className="rounded bg-[#1C2A2E] px-1.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8EA0A2]">{items.length} aset</span>
              </div>
              <h2 className="text-xl font-extrabold leading-tight md:text-2xl" style={displayFont}>{category.name}</h2>
              <p className="text-[14px] leading-relaxed text-white/85 md:text-[14.5px]">{category.desc}</p>
              {category.id === 'kartu' && (
                <button className={`${btn} border-[#EA6050] text-[#EA6050]`} onClick={() => showCardList('semua')}>Lihat daftar semua kartu + mekanismenya</button>
              )}
              {category.id === 'uang' && (
                <button className={`${btn} border-[#EA6050] text-[#EA6050]`} onClick={() => openTab('simulasi-uang')}>Buka simulasi transaksi uang</button>
              )}
              <p className="hidden font-mono text-[11.5px] leading-normal text-[#8EA0A2] md:block">Klik aset untuk detail. Pintasan: Q / E putar, F balik, R tegakkan, Esc batal pilih atau tutup.</p>
              <p className="font-mono text-[11.5px] leading-normal text-[#8EA0A2] md:hidden">Ketuk aset (atau tombol di bawah layar 3D) untuk detail. Seret untuk menggeser, cubit dua jari untuk zoom.</p>
            </>
          ))}

          {tab.kind === '3d' && wide && (
            <>
              <hr className="border-white/10" />
              <div className={eyebrow}>Isi rak</div>
              <div className="flex flex-wrap gap-1.5">
                {items.map((it, i) => (
                  <button
                    key={i}
                    onClick={() => (selected === it ? scene?.select(null) : scene?.select(it, true))}
                    className={`rounded-md border px-2 py-1 text-[12.5px] ${selected === it ? 'border-[#EA6050] font-semibold text-[#EA6050]' : 'border-white/10 bg-[#1C2A2E] hover:border-white/40'}`}
                  >
                    {it.info.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
