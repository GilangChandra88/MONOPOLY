// ─── HUD permainan ───────────────────────────────────────────────────────────

import { NEWS_SECONDS } from '../../core/engine';
import { getSfxPrefs, onSfxPrefs, playSfx, setSfxPrefs } from '../audio/sfx';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { landmarkArt } from '../../assets2d/landmarks';
import { svgDataUrl } from '../../assets2d/svg';
import { InfoButtonInline } from '../../components/gallery/InfoButton';
import {
  BOARD_TILES, BUILDING_LEVELS, CORNERS, JALUR_TIKUS, PROPERTIES, SIDE_SPECIALS, formatRupiah, rentFor,
} from '../../content/gameContent';
import { BREAK_RULES, DENOMINATIONS, denomination } from '../../content/money';
import {
  PROP_BY_TILE, buildableTiles, cardTitle, cashOf, currentPlayer, isToll, kasTotal, netWorth, ownedTiles, rentAt, tollFee, hasDinasti,
} from '../../core/queries';
import type { Action, GameState, PlayerState } from '../../core/types';
import { serverNow, type RoomSnapshot } from '../../online/rooms';
import { anchorRef } from '../anchors';
import { useDirector } from '../director';
import { Avatar, Btn, Card, MoneyCounter, Sheet, Stamp } from '../ui';

const rp = formatRupiah;
const INK = '#1E2B30';

export function tileLabel(s: GameState, tile: number): string {
  if (tile === -1) return 'Kas Negara';
  if (tile === -2) return JALUR_TIKUS.name;
  const t = BOARD_TILES[tile];
  if (t.kind === 'property') return isToll(s, tile) ? `Tol (bekas ${t.property.name})` : t.property.name;
  if (t.kind === 'corner') return t.corner.name;
  return SIDE_SPECIALS[t.special].name;
}

// ── Timer giliran ────────────────────────────────────────────────────────────
/** Lama waktu berpikir fase sekarang: fase berita punya jatah sendiri. */
const thinkSeconds = (s: GameState) => (s.turn.phase === 'news' ? NEWS_SECONDS : s.settings.turnSeconds);

function useRemaining(deadline: number | null, cap?: number): number {
  const [now, setNow] = useState(serverNow());
  useEffect(() => {
    const id = setInterval(() => setNow(serverNow()), 250);
    return () => clearInterval(id);
  }, []);
  const left = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0;
  // Deadline sudah termasuk waktu animasi; yang ditampilkan cukup waktu berpikirnya.
  return cap ? Math.min(cap, left) : left;
}

// ── Bar atas ─────────────────────────────────────────────────────────────────
export function TopBar({ state, onMenu, onLog }: { state: GameState; onMenu: () => void; onLog: () => void }) {
  const shownKas = useDirector(s => s.visual.kas);
  const remaining = useRemaining(state.deadline, thinkSeconds(state));
  const cur = currentPlayer(state);
  const urgent = remaining <= 10 && !cur.isBot && !state.winner;
  // Tik-tak di 10 detik terakhir (lebih nyaring di 3 detik terakhir).
  const lastTick = useRef(-1);
  useEffect(() => {
    if (!urgent || remaining <= 0 || remaining === lastTick.current) return;
    lastTick.current = remaining;
    playSfx(remaining <= 3 ? 'tickUrgent' : 'tick');
  }, [remaining, urgent]);
  return (
    <div className="tam-body flex items-center gap-1.5 px-2.5 pb-2 pt-[max(10px,env(safe-area-inset-top))] text-white">
      <button onClick={onMenu} className="tam-btn grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FBF8F0] text-[#1E2B30]" aria-label="Menu">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4h14M2 9h14M2 14h14" stroke={INK} strokeWidth="2.6" strokeLinecap="round" /></svg>
      </button>
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="tam-mono whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-[#F2C14E]">Ronde {state.round}{state.settings.maxRounds ? `/${state.settings.maxRounds}` : ''}</span>
        <span className="tam-display truncate text-[15px] font-extrabold">{cur.name}</span>
      </div>
      {!state.winner && (
        <div className={`tam-mono shrink-0 rounded-lg px-1.5 py-1 text-[13px] font-bold ${urgent ? 'fx-pulse-red bg-[#C2392C]' : 'bg-black/30'}`} aria-label="Sisa waktu">
          {cur.isBot ? 'BOT' : `${remaining}s`}
        </div>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <div ref={anchorRef('kas')} className="rounded-lg border-2 border-[#1E2B30] bg-[#C9A227] px-1.5 py-1 text-[#1E2B30]">
          <div className="tam-mono whitespace-nowrap text-[8px] font-bold uppercase leading-none tracking-wider">Kas Negara</div>
          <MoneyCounter value={shownKas ?? kasTotal(state)} className="tam-display text-[13px] font-extrabold leading-tight" />
        </div>
        <div ref={anchorRef('bank')} className="rounded-lg border-2 border-[#1E2B30] bg-[#2B4C7E] px-1.5 py-1 text-white" title="Bank Patungan">
          <div className="tam-mono text-[8px] font-bold uppercase leading-none tracking-wider">Bank</div>
          <div className="tam-display text-[13px] font-extrabold leading-tight">∞</div>
        </div>
        <button onClick={onLog} className="tam-btn grid h-10 w-10 place-items-center rounded-xl bg-[#FBF8F0] text-[#1E2B30]" aria-label="Riwayat kejadian">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3h12v12H3zM6 7h6M6 10h6M6 13h3" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
        </button>
      </div>
    </div>
  );
}

// ── Deretan pemain ───────────────────────────────────────────────────────────
export function PlayerStrip({ state, room, meId, onPick }: { state: GameState; room: RoomSnapshot; meId: string | null; onPick: (p: PlayerState) => void }) {
  const focus = useDirector(s => s.focus);
  const shownCash = useDirector(s => s.visual.cash);
  const remaining = useRemaining(state.deadline, thinkSeconds(state));
  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2 [scrollbar-width:none]">
      {state.players.map(p => {
        const isCur = p.id === state.turn.player && !state.winner;
        const offline = !p.isBot && p.uid && !room.presence[p.uid];
        const pct = isCur && !p.isBot ? Math.min(100, (remaining / thinkSeconds(state)) * 100) : 0;
        return (
          <button key={p.id} ref={anchorRef(p.id)} onClick={() => onPick(p)}
            className={`tam-body relative flex h-[62px] w-[150px] shrink-0 items-center gap-2 overflow-hidden rounded-xl border-[3px] px-2 py-1.5 text-left transition-transform ${isCur ? 'scale-[1.03] border-[#F2C14E] bg-[#FBF8F0]' : 'border-[#1E2B30] bg-[#FBF8F0]/90'} ${p.bankrupt ? 'opacity-55' : ''}`}
            style={{ boxShadow: `3px 3px 0 ${INK}` }}>
            <div className={focus === p.id && !p.bankrupt ? 'fx-wobble' : ''}><Avatar pawn={p.pawn} size={32} dim={p.bankrupt} /></div>
            <div className="min-w-0 flex-1 leading-tight text-[#1E2B30]">
              <div className="flex items-center gap-1 whitespace-nowrap text-[12.5px] font-bold">
                <span className="truncate">{p.name}</span>{p.id === meId && <span className="tam-mono shrink-0 rounded bg-[#1E2B30] px-1 text-[8.5px] text-white">KAMU</span>}
              </div>
              <MoneyCounter value={shownCash[p.id] ?? cashOf(p)} className="tam-display block text-[13.5px] font-extrabold" />
              <div className="flex h-[14px] gap-1 overflow-hidden">
                {p.bankrupt && <Tag c="#D9433A">BANGKRUT</Tag>}
                {p.inJail && <Tag c="#4B5563">PRODEO</Tag>}
                {p.inTikus && <Tag c="#8E979A">TIKUS</Tag>}
                {p.isBot && <Tag c="#2F6FB0">BOT</Tag>}
                {offline && <Tag c="#A86B1C">OFFLINE</Tag>}
                {p.keep.length > 0 && <Tag c="#C9A227">{`KARTU ${p.keep.length}`}</Tag>}
              </div>
            </div>
            {isCur && !p.isBot && <div className="absolute bottom-0 left-0 h-1 bg-[#C2392C] transition-[width] duration-200" style={{ width: `${pct}%` }} />}
          </button>
        );
      })}
    </div>
  );
}

const Tag = ({ c, children }: { c: string; children: string }) => (
  <span className="tam-mono rounded px-1 text-[8px] font-bold leading-[14px] text-white" style={{ background: c }}>{children}</span>
);

// ── Panel aksi ───────────────────────────────────────────────────────────────
function DieIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="-mt-0.5 mr-1.5 inline-block">
      <rect x="2" y="2" width="18" height="18" rx="4" fill="#FBF8F0" stroke={INK} strokeWidth="2.5" />
      {[[7, 7], [15, 7], [11, 11], [7, 15], [15, 15]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill={INK} />)}
    </svg>
  );
}

interface ActionPanelProps {
  state: GameState;
  meId: string | null;
  busy: boolean;
  pending: boolean;
  act: (a: Action) => void;
  onPickTikus: () => void;
  onAssets: () => void;
  onPhysicalRoll: (kind: 'move' | 'jail' | 'nasib') => void;
}

const PHASE_WAIT: Record<string, string> = {
  roll: 'sedang bersiap mengocok dadu', jail: 'sedang mikir cara kabur dari Hotel Prodeo', tikus: 'sedang memilih jalan keluar dari Jalur Tikus',
  buy: 'sedang menimbang beli tanah', nasib: 'sedang komat-kamit sebelum lempar dadu nasib', choice: 'sedang memilih', news: 'membuka Berita Nasional, warga sedang bersikap', manage: 'sedang mengatur aset', over: '',
};

export function ActionPanel({ state, meId, busy, pending, act, onPickTikus, onAssets, onPhysicalRoll }: ActionPanelProps) {
  const t = state.turn;
  const cur = currentPlayer(state);
  const me = state.players.find(p => p.id === meId);
  if (state.winner) return null;
  const myTurn = !!me && cur.id === me.id && !me.bankrupt;
  const disabled = busy || pending;

  const shell = (children: React.ReactNode) => (
    <Card className="tam-body mx-3 mb-[max(10px,env(safe-area-inset-bottom))] flex flex-col gap-2.5 p-3">{children}</Card>
  );

  if (!myTurn) {
    return shell(
      <div className="flex items-center gap-3">
        <Avatar pawn={cur.pawn} size={40} />
        <div className="min-w-0 flex-1 text-[14px] leading-snug">
          <b>{cur.name}</b> {PHASE_WAIT[t.phase]}
          <span className="inline-flex w-6 justify-start"><motion.span animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.2 }}>…</motion.span></span>
        </div>
        {me && !me.bankrupt && <Btn size="sm" onClick={onAssets}>Aset</Btn>}
      </div>,
    );
  }

  const cash = cashOf(me);
  const header = (title: string, sub?: string) => (
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="tam-display text-[17px] font-extrabold leading-tight">{title}</div>
        {sub && <div className="text-[12.5px] text-[#55625F]">{sub}</div>}
      </div>
      <Btn size="sm" onClick={onAssets}>Aset</Btn>
    </div>
  );

  switch (t.phase) {
    case 'roll':
      return shell(<>
        {header('Giliranmu!', `Uang tunai ${rp(cash)}`)}
        <Btn tone="red" size="lg" disabled={disabled} onClick={() => onPhysicalRoll('move')} className="fx-glow w-full"><DieIcon />Kocok Dadu</Btn>
      </>);

    case 'jail':
      return shell(<>
        {header('Di Hotel Prodeo', `Percobaan kabur ${me.jailTries}/3${me.selMewah ? ' · Sel Mewah aktif' : ''}`)}
        <div className="grid grid-cols-2 gap-2">
          <Btn tone="red" disabled={disabled} onClick={() => onPhysicalRoll('jail')} className="fx-glow"><DieIcon />Coba Kembar</Btn>
          <Btn tone="yellow" disabled={disabled || cash < 1_000_000} onClick={() => act({ t: 'JAIL_PAY' })}>Bayar {rp(1_000_000)}</Btn>
          {me.keep.includes('orang-dalam') && <Btn tone="green" disabled={disabled} onClick={() => act({ t: 'JAIL_CARD' })}>Pakai Orang Dalam</Btn>}
          {!me.selMewah && <Btn disabled={disabled || cash < 500_000} onClick={() => act({ t: 'SEL_MEWAH' })}>Sel Mewah {rp(500_000)}</Btn>}
        </div>
      </>);

    case 'tikus':
      return shell(<>
        {header('Keluar dari Jalur Tikus', 'Pilih petak mana saja, tanpa kocok dadu.')}
        <Btn tone="red" size="lg" disabled={disabled} onClick={onPickTikus} className="w-full">Pilih Petak Tujuan</Btn>
      </>);

    case 'buy': {
      const prop = PROP_BY_TILE.get(me.position)!;
      return shell(<>
        <div className="flex gap-3">
          <img src={svgDataUrl(landmarkArt(prop.name))} alt="" className="h-20 w-[120px] shrink-0 rounded-lg border-2 border-[#1E2B30] object-cover" />
          <div className="min-w-0 flex-1">
            <div className="tam-mono text-[10px] font-semibold uppercase tracking-wider" style={{ color: prop.region.color }}>{prop.region.name}</div>
            <div className="tam-display text-xl font-extrabold leading-tight">{prop.name}</div>
            <div className="text-[13px]">Harga <b>{rp(prop.price)}</b> · sewa {rp(rentFor(prop, 0))}–{rp(rentFor(prop, 3))}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Btn tone="green" size="lg" disabled={disabled || cash < prop.price} onClick={() => act({ t: 'BUY' })}>Beli</Btn>
          <Btn size="lg" disabled={disabled} onClick={() => act({ t: 'SKIP_BUY' })}>Lewati</Btn>
        </div>
        {cash < prop.price && <div className="text-center text-[12.5px] font-semibold text-[#C2392C]">Uang tunai kurang {rp(prop.price - cash)}. Jual aset dulu kalau mau beli.</div>}
      </>);
    }

    case 'nasib': {
      const ctx = t.nasib!;
      const title = ctx.kind === 'card' ? cardTitle(ctx.deck, ctx.card) : ctx.kind === 'meja-hijau' ? 'Sidang di Meja Hijau' : ctx.kind === 'bansos' ? 'Undian Posko Bansos' : 'Razia!';
      const canKebal = (ctx.kind === 'razia' && (me.keep.includes('kebal-razia') || me.keep.includes('kebal-hukum'))) || (ctx.kind === 'meja-hijau' && me.keep.includes('kebal-hukum'));
      return shell(<>
        {header(title, 'Makin tinggi angkanya, makin beruntung.')}
        <Btn tone="red" size="lg" disabled={disabled} onClick={() => onPhysicalRoll('nasib')} className="fx-glow w-full"><DieIcon />Lempar Dadu Nasib</Btn>
        {canKebal && <Btn tone="blue" disabled={disabled} onClick={() => act({ t: 'USE_KEBAL' })}>Pakai Kartu Kebal Hukum</Btn>}
      </>);
    }

    case 'choice': {
      const c = t.choice!;
      const title = c.kind === 'csr' ? `Bangun gratis (${c.remaining}×)` : c.kind === 'warisan' ? 'Pilih tanah warisan' : `Jual ke pembeli ibu kota (${c.mult}× harga)`;
      return shell(<>
        {header(title)}
        <div className="flex max-h-44 flex-col gap-1.5 overflow-y-auto">
          {c.options.map(tile => {
            const prop = PROP_BY_TILE.get(tile)!;
            const extra = c.kind === 'ibukota' ? rp(prop.price * (c.mult ?? 1) + state.props[tile].level * prop.region.buildCost / 2) : c.kind === 'csr' ? `→ ${BUILDING_LEVELS[state.props[tile].level + 1]}` : rp(prop.price);
            return (
              <button key={tile} disabled={disabled} onClick={() => act({ t: 'CHOOSE', tile })}
                className="flex items-center justify-between rounded-lg border-2 border-[#1E2B30] bg-white px-3 py-2 text-left text-[14px] font-semibold disabled:opacity-50">
                <span><span className="mr-2 inline-block h-3 w-3 rounded-sm" style={{ background: prop.region.color }} />{prop.name}</span>
                <span className="tam-mono text-[12px]">{extra}</span>
              </button>
            );
          })}
        </div>
        {c.optional && <Btn disabled={disabled} onClick={() => act({ t: 'CHOOSE', tile: null })}>Tolak</Btn>}
      </>);
    }

    case 'news':
      return shell(<>
        {header('Berita Nasional', 'Semua warga sedang menentukan sikap. Tunggu sebentar.')}
      </>);

    case 'manage': {
      const buildable = buildableTiles(state, me.id);
      return shell(<>
        {header(t.permit ? 'Izin Bangun aktif!' : 'Selesai bergerak', t.permit ? 'Bangun sebelum giliran berakhir.' : `Uang tunai ${rp(cash)}`)}
        {t.permit && buildable.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {buildable.map(tile => {
              const prop = PROP_BY_TILE.get(tile)!;
              return (
                <button key={tile} disabled={disabled} onClick={() => act({ t: 'BUILD', tile })}
                  className="tam-btn flex shrink-0 flex-col rounded-lg bg-[#F2C14E] px-2.5 py-1.5 text-left text-[12px] font-bold disabled:opacity-50">
                  <span>{prop.name}</span>
                  <span className="font-semibold">→ {BUILDING_LEVELS[state.props[tile].level + 1]} · {rp(prop.region.buildCost)}</span>
                </button>
              );
            })}
          </div>
        )}
        {t.permit && buildable.length === 0 && <div className="text-[12.5px] text-[#55625F]">Belum ada properti yang bisa dibangun (atau uang belum cukup).</div>}
        <Btn tone={t.extra && !me.inJail && !me.inTikus ? 'yellow' : 'ink'} size="lg" disabled={disabled} onClick={() => act({ t: 'END_TURN' })} className="w-full">
          {t.extra && !me.inJail && !me.inTikus ? 'Kocok Lagi (Kembar!)' : 'Akhiri Giliran'}
        </Btn>
      </>);
    }
    default:
      return null;
  }
}

// ── Lembar: aset saya ────────────────────────────────────────────────────────
/**
 * Lembar aset seorang pemain. Untuk diri sendiri: bisa jual aset & tukar uang.
 * Untuk lawan: hanya-baca (lihat properti, sewa, dompet, kartu simpan).
 */
export function AssetsSheet({ open, onClose, state, meId, playerId, canAct, act, onLocate }: {
  open: boolean; onClose: () => void; state: GameState; meId: string | null; playerId: string | null; canAct: boolean; act: (a: Action) => void;
  onLocate?: (p: PlayerState) => void;
}) {
  const me = state.players.find(p => p.id === (playerId ?? meId));
  const own = !!me && me.id === meId;
  canAct = canAct && own;
  const tiles = me ? ownedTiles(state, me.id) : [];
  const title = !me ? 'Aset' : own ? 'Aset Saya' : `Aset ${me.name}`;
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {!me ? <p>Kamu sedang menonton.</p> : (
        <div className="flex flex-col gap-4">
          {!own && (
            <div className="flex items-center gap-3">
              <Avatar pawn={me.pawn} size={44} dim={me.bankrupt} />
              <div className="min-w-0 flex-1 text-[13px] leading-snug">
                <div className="tam-display text-[17px] font-extrabold">{me.name}{me.isBot && <span className="tam-mono ml-1.5 rounded bg-[#2F6FB0] px-1 align-middle text-[9px] text-white">BOT</span>}</div>
                <div className="text-[#55625F]">
                  {me.bankrupt ? 'Sudah bangkrut.' : me.inTikus ? 'Sedang di Jalur Tikus.' : me.inJail ? `Di Hotel Prodeo · ${tileLabel(state, me.position)}` : `Posisi: ${tileLabel(state, me.position)}`}
                </div>
              </div>
              {onLocate && !me.bankrupt && <Btn size="sm" onClick={() => onLocate(me)}>Lihat di papan</Btn>}
            </div>
          )}
          <div className="flex items-center justify-between rounded-xl bg-[#1E2B30] px-4 py-3 text-white">
            <div><div className="tam-mono text-[10px] uppercase tracking-wider text-[#F2C14E]">Kekayaan bersih</div><div className="tam-display text-2xl font-extrabold">{rp(netWorth(state, me.id))}</div></div>
            <div className="text-right"><div className="tam-mono text-[10px] uppercase tracking-wider text-[#F2C14E]">Tunai</div><div className="tam-display text-lg font-extrabold">{rp(cashOf(me))}</div></div>
          </div>
          {own && !canAct && <p className="text-[12.5px] text-[#55625F]">Menjual aset dan tukar uang hanya bisa di giliranmu.</p>}

          <section>
            <h3 className="tam-display mb-2 text-lg font-extrabold">Properti ({tiles.length})</h3>
            {tiles.length === 0 && <p className="text-[13px] text-[#55625F]">{own ? 'Belum punya tanah. Ayo beli, Warga!' : 'Belum punya tanah. Masih ngontrak.'}</p>}
            <div className="flex flex-col gap-2">
              {tiles.map(tile => {
                const prop = PROP_BY_TILE.get(tile)!;
                const lvl = state.props[tile].level;
                return (
                  <div key={tile} className="flex gap-3 rounded-xl border-2 border-[#1E2B30] bg-white p-2">
                    <img src={svgDataUrl(landmarkArt(prop.name))} alt="" className="h-14 w-20 shrink-0 rounded-md object-cover" />
                    <div className="min-w-0 flex-1 text-[13px]">
                      <div className="tam-mono text-[9.5px] font-semibold uppercase tracking-wider" style={{ color: prop.region.color }}>
                        {prop.region.name}{hasDinasti(state, me.id, tile) && <span className="ml-1.5 rounded bg-[#C9A227] px-1 text-white">DINASTI</span>}
                      </div>
                      <div className="font-bold">{prop.name} <span className="font-normal text-[#55625F]">· {BUILDING_LEVELS[lvl]}</span></div>
                      <div>Sewa sekarang <b>{rp(rentAt(state, tile))}</b></div>
                      {own && <div className="mt-1 flex flex-wrap gap-1.5">
                        {lvl > 0
                          ? <Btn size="sm" disabled={!canAct} onClick={() => act({ t: 'SELL_BUILDING', tile })}>Jual bangunan +{rp(prop.region.buildCost / 2)}</Btn>
                          : <Btn size="sm" disabled={!canAct} onClick={() => act({ t: 'SELL_LAND', tile })}>Jual tanah +{rp(prop.price / 2)}</Btn>}
                      </div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="tam-display mb-2 text-lg font-extrabold">Dompet</h3>
            <div className="flex flex-col">
              {[...DENOMINATIONS].reverse().map(d => (
                <div key={d.value} className="flex items-center gap-2 border-b border-dashed border-[#1E2B30]/15 py-1.5 text-[13.5px]">
                  <span className="h-4 w-7 rounded-sm border-2 border-[#1E2B30]" style={{ background: d.color }} />
                  <span className="flex-1">{rp(d.value)}</span>
                  <span className="tam-mono w-8 text-right">×{me.wallet[d.value] ?? 0}</span>
                  {own && <Btn size="sm" disabled={!canAct || !BREAK_RULES[d.value] || !(me.wallet[d.value] > 0)} onClick={() => act({ t: 'EXCHANGE', note: d.value })}>Tukar</Btn>}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="tam-display mb-2 text-lg font-extrabold">Kartu simpan</h3>
            {me.keep.length === 0 ? <p className="text-[13px] text-[#55625F]">Belum punya.</p> : (
              <ul className="flex flex-wrap gap-1.5">
                {me.keep.map((k, i) => <li key={i} className="rounded-lg border-2 border-[#1E2B30] bg-[#FFF3CF] px-2 py-1 text-[13px] font-semibold">{{ 'orang-dalam': 'Orang Dalam', 'kebal-razia': 'Kebal Hukum (Razia)', 'kebal-hukum': 'Kebal Hukum', 'gratis-tol': 'Gratis Tol' }[k]}</li>)}
              </ul>
            )}
          </section>
        </div>
      )}
    </Sheet>
  );
}

// ── Lembar: info petak ───────────────────────────────────────────────────────
export function TileSheet({ tile, onClose, state }: { tile: number | null; onClose: () => void; state: GameState }) {
  if (tile === null) return <Sheet open={false} onClose={onClose} title="">{null}</Sheet>;
  const title = tileLabel(state, tile);
  let body: React.ReactNode = null;
  const here = state.players.filter(p => !p.bankrupt && !p.inTikus && p.position === tile);
  if (tile === -1) body = <p className="text-[14px]">Tumpukan denda, pajak, dan pungutan. Isi sekarang <b>{rp(kasTotal(state))}</b>. Diambil lewat Posko Bansos (dadu 5–6) dan kartu Pemutihan Pajak.</p>;
  else if (tile === -2) body = <p className="text-[14px]">{JALUR_TIKUS.rule}</p>;
  else if (isToll(state, tile)) body = <p className="text-[14px]">Gerbang tol. Tarif sekarang <b>{rp(tollFee(state))}</b> ({state.tolls.length} tol × {rp(300_000)}), dibayar ke bank, lalu teleport ke tol berikutnya.</p>;
  else {
    const prop = PROP_BY_TILE.get(tile);
    const corner = CORNERS.find(c => c.index === tile);
    const t = BOARD_TILES[tile];
    if (prop) {
      const st = state.props[tile];
      const owner = state.players.find(p => p.id === st.owner);
      body = (
        <div className="flex flex-col gap-2 text-[14px]">
          <img src={svgDataUrl(landmarkArt(prop.name))} alt="" className="w-full rounded-xl border-2 border-[#1E2B30]" />
          <div className="tam-mono text-[11px] uppercase tracking-wider" style={{ color: prop.region.color }}>{prop.region.name}</div>
          <div>Pemilik: <b>{owner ? owner.name : 'belum ada (dijual bank)'}</b>{owner && ` · ${BUILDING_LEVELS[st.level]}`}</div>
          {owner && <div>Sewa sekarang: <b>{rp(rentAt(state, tile))}</b></div>}
          <table className="w-full text-[13px]">
            <tbody>
              <tr><td>Harga tanah</td><td className="text-right font-semibold">{rp(prop.price)}</td></tr>
              {BUILDING_LEVELS.map((l, i) => <tr key={l} className={owner && st.level === i ? 'bg-[#FFE9A8]' : ''}><td>Sewa · {l}</td><td className="text-right font-semibold">{rp(rentFor(prop, i))}</td></tr>)}
              <tr><td>Biaya bangun / level</td><td className="text-right font-semibold">{rp(prop.region.buildCost)}</td></tr>
            </tbody>
          </table>
        </div>
      );
    } else if (corner) body = <p className="text-[14px]">{corner.rule}</p>;
    else if (t.kind === 'special') body = <p className="text-[14px]">{SIDE_SPECIALS[t.special].desc}</p>;
  }
  return (
    <Sheet open onClose={onClose} title={title}>
      <div className="flex flex-col gap-3">
        {body}
        {here.length > 0 && <div className="flex items-center gap-1.5 text-[13px]">Di sini: {here.map(p => <Avatar key={p.id} pawn={p.pawn} size={26} />)}</div>}
      </div>
    </Sheet>
  );
}

// ── Lembar: pilih tujuan Jalur Tikus ─────────────────────────────────────────
export function TikusPicker({ open, onClose, state, onPick }: { open: boolean; onClose: () => void; state: GameState; onPick: (tile: number) => void }) {
  const sides = useMemo(() => Array.from({ length: 6 }, (_, s) => Array.from({ length: 8 }, (_, k) => s * 8 + k)), []);
  return (
    <Sheet open={open} onClose={onClose} title="Muncul di mana?">
      <div className="flex flex-col gap-3">
        {sides.map((tiles, s) => (
          <div key={s}>
            <div className="tam-mono mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#55625F]">Sisi {s + 1}{PROPERTIES.find(p => p.index === s * 8 + 1) ? ` · ${PROPERTIES.find(p => p.index === s * 8 + 1)!.region.name}` : ''}</div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {tiles.map(tile => {
                const st = state.props[tile];
                const owner = st?.owner ? state.players.find(p => p.id === st.owner) : null;
                return (
                  <button key={tile} onClick={() => onPick(tile)} className="flex items-center gap-1.5 rounded-lg border-2 border-[#1E2B30] bg-white px-2 py-1.5 text-left text-[12.5px] font-semibold active:translate-y-px">
                    {owner && <span className="h-3 w-3 shrink-0 rounded-full border border-[#1E2B30]" style={{ background: owner.color }} />}
                    <span className="truncate">{tileLabel(state, tile)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

// ── Lembar: riwayat ──────────────────────────────────────────────────────────
export function LogSheet({ open, onClose, state }: { open: boolean; onClose: () => void; state: GameState }) {
  const events = [...state.events].reverse();
  return (
    <Sheet open={open} onClose={onClose} title="Riwayat Kejadian">
      <ol className="flex flex-col gap-1.5">
        {events.map(e => (
          <li key={e.id} className={`rounded-lg px-2.5 py-1.5 text-[13px] ${e.k === 'say' ? 'bg-[#FFF3CF]' : e.k === 'turn' ? 'bg-[#1E2B30] font-bold text-white' : 'bg-white'}`}>
            {e.k === 'say' && <b>{e.speaker === 'bank' ? 'Mbak Sari: ' : 'Pak Bowo: '}</b>}{e.msg}
          </li>
        ))}
      </ol>
    </Sheet>
  );
}

// ── Lembar: menu ─────────────────────────────────────────────────────────────
export function MenuSheet({ open, onClose, canResign, onResign, onExit }: { open: boolean; onClose: () => void; canResign: boolean; onResign: () => void; onExit: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <Sheet open={open} onClose={() => { setConfirm(false); onClose(); }} title="Menu">
      <div className="flex flex-col gap-2.5">
        <SoundSettings />
        <InfoButtonInline initialTab="panduan" label="Buku Panduan" />
        <InfoButtonInline label="Gudang Aset (Info)" />
        <Btn onClick={onExit}>Keluar ke Beranda</Btn>
        {canResign && (!confirm
          ? <Btn tone="red" onClick={() => setConfirm(true)}>Menyerah</Btn>
          : <div className="flex flex-col gap-2 rounded-xl border-2 border-[#C2392C] bg-[#FDE8E4] p-3">
              <p className="text-[13.5px] font-semibold">Yakin menyerah? Semua asetmu kembali ke bank dan kamu keluar dari permainan.</p>
              <div className="grid grid-cols-2 gap-2"><Btn onClick={() => setConfirm(false)}>Batal</Btn><Btn tone="red" onClick={() => { setConfirm(false); onResign(); }}>Ya, menyerah</Btn></div>
            </div>)}
      </div>
    </Sheet>
  );
}

/** Efek suara: nyala/mati + volume (tersimpan di perangkat). */
export function SoundSettings() {
  const [prefs, setPrefs] = useState(getSfxPrefs);
  useEffect(() => onSfxPrefs(() => setPrefs(getSfxPrefs())), []);
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-[#1E2B30] bg-white px-3 py-2.5">
      <button onClick={() => setSfxPrefs({ on: !prefs.on })} aria-pressed={prefs.on}
        className={`tam-btn shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-extrabold ${prefs.on ? 'bg-[#3E9B5F] text-white' : 'bg-[#E9E2D0] text-[#1E2B30]'}`}>
        {prefs.on ? '🔊 Suara ON' : '🔇 Suara OFF'}
      </button>
      <input type="range" min={0} max={1} step={0.05} value={prefs.vol} disabled={!prefs.on} aria-label="Volume efek suara"
        onChange={e => setSfxPrefs({ vol: Number(e.target.value) })}
        onPointerUp={() => playSfx('coin')}
        className="min-w-0 flex-1 accent-[#C2392C] disabled:opacity-40" />
    </div>
  );
}

// ── Layar kemenangan ─────────────────────────────────────────────────────────
export function WinOverlay({ state, onExit }: { state: GameState; onExit: () => void }) {
  const ranking = [...state.players].sort((a, b) => Number(a.bankrupt) - Number(b.bankrupt) || netWorth(state, b.id) - netWorth(state, a.id));
  const winner = state.players.find(p => p.id === state.winner)!;
  return (
    <motion.div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div initial={{ scale: 0.6, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} className="w-full max-w-md">
        <Card className="tam-body flex flex-col items-center gap-3 p-5 text-center">
          <Stamp className="text-[#C2392C]">Hasil akhir</Stamp>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}><Avatar pawn={winner.pawn} size={96} /></motion.div>
          <h2 className="tam-display text-3xl font-extrabold leading-tight">{winner.name} menang!</h2>
          <ol className="flex w-full flex-col gap-1.5">
            {ranking.map((p, i) => (
              <li key={p.id} className={`flex items-center gap-2 rounded-xl border-2 border-[#1E2B30] px-2.5 py-1.5 text-left ${i === 0 ? 'bg-[#F2C14E]' : 'bg-white'}`}>
                <span className="tam-display w-6 text-lg font-extrabold">{i + 1}</span>
                <Avatar pawn={p.pawn} size={30} dim={p.bankrupt} />
                <span className="flex-1 font-bold">{p.name}</span>
                <span className="tam-mono text-[12.5px]">{p.bankrupt ? 'bangkrut' : rp(netWorth(state, p.id))}</span>
              </li>
            ))}
          </ol>
          <Btn tone="red" size="lg" onClick={onExit} className="w-full">Kembali ke Beranda</Btn>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export { denomination };
