// ─── Layar permainan ─────────────────────────────────────────────────────────

import { AnimatePresence } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import GuideCharacter from '../../components/guide/GuideCharacter';
import { RuleError } from '../../core/engine';
import type { Action, GameState, PlayerState } from '../../core/types';
import { useDriver } from '../../online/hooks';
import { dispatchAction, type RoomSnapshot } from '../../online/rooms';
import GameBoard, { ZOOM_MAX, ZOOM_MIN, cameraInput } from '../board/GameBoard';
import { ingest, markPhysicalRoll, reportSpeechDone, resetDirector, useDirector } from '../director';
import { cardTitle } from '../../core/queries';

// Nampan dadu fisik (Rapier) baru dimuat saat pertama kali dibutuhkan.
const DiceRoller = lazy(() => import('../fx/DiceRoller'));
import { BannerFx, CardOverlay, Confetti, DiceOverlay, MoneyFlights, NasibOverlay, SaleReceipt, TensionVignette } from '../fx/Effects';
import { ActionPanel, AssetsSheet, LogSheet, MenuSheet, PlayerStrip, TikusPicker, TileSheet, TopBar, WinOverlay } from '../hud/Hud';
import { Toast } from '../ui';
import { NewsFlash, NewsPanel, NewsRecap } from '../hud/News';

const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

interface GameScreenProps {
  room: RoomSnapshot;
  uid: string;
  onExit: () => void;
}

export default function GameScreen({ room, uid, onExit }: GameScreenProps) {
  const state = room.game as GameState;
  const mySeat = Object.entries(room.seats).find(([, s]) => s.uid === uid)?.[0] ?? null;
  const me = state.players.find(p => p.id === mySeat) ?? null;

  const busy = useDirector(s => s.busy);
  const speech = useDirector(s => s.speech);
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'assets' | 'log' | 'menu' | 'tikus' | null>(null);
  const [tile, setTile] = useState<number | null>(null);
  const [assetsOf, setAssetsOf] = useState<string | null>(null);
  const [follow, setFollow] = useState(true);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  // Tinggi HUD atas/bawah: dipakai kamera untuk menggeser bidikan, tanpa me-resize kanvas.
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [topH, setTopH] = useState(0);
  const [bottomH, setBottomH] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      // Dibulatkan per 24 px supaya perubahan kecil (teks berganti) tidak menggeser kamera.
      setTopH(Math.round((topRef.current?.offsetHeight ?? 0) / 24) * 24);
      setBottomH(Math.round((bottomRef.current?.offsetHeight ?? 0) / 24) * 24);
    });
    if (topRef.current) ro.observe(topRef.current);
    if (bottomRef.current) ro.observe(bottomRef.current);
    return () => ro.disconnect();
  }, []);
  const [roller, setRoller] = useState<{ kind: 'move' | 'jail' | 'nasib'; seq: number } | null>(null);
  const releasePointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) cameraInput.dragging = false;
  };
  // Mouse dilepas di luar jendela: jangan biarkan kamera "tertahan".
  useEffect(() => {
    const up = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size === 0) cameraInput.dragging = false;
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); cameraInput.dragging = false; };
  }, []);

  useEffect(() => { ingest(state, mySeat); }, [state, mySeat]);
  useEffect(() => () => resetDirector(), []);
  // Unduh fisika dadu (Rapier) di latar belakang supaya lemparan pertama tidak menunggu.
  useEffect(() => {
    const t = setTimeout(() => { void import('../fx/DiceRoller'); }, 1500);
    return () => clearTimeout(t);
  }, []);
  useDriver(room, uid);


  const act = useCallback(async (a: Action) => {
    if (!mySeat) return;
    setPending(true);
    try {
      await dispatchAction(room.id, mySeat, a);
      if (a.t === 'TIKUS_GO') setSheet(null);
    } catch (e) {
      setToast(e instanceof RuleError || e instanceof Error ? e.message : 'Aksi gagal.');
    } finally {
      setPending(false);
    }
  }, [room.id, mySeat]);

  // Tutup nampan dadu kalau gilirannya sudah berubah (mis. waktu habis).
  useEffect(() => {
    if (!roller) return;
    const want = roller.kind === 'move' ? 'roll' : roller.kind === 'jail' ? 'jail' : 'nasib';
    if (state.turn.player !== mySeat || state.turn.phase !== want) setRoller(null);
  }, [state.turn.player, state.turn.phase, roller, mySeat]);

  const onRollResult = (values: number[]) => {
    const kind = roller?.kind;
    setRoller(null);
    markPhysicalRoll();
    if (kind === 'nasib') void act({ t: 'NASIB', value: values[0] });
    else void act({ t: 'ROLL', dice: [values[0], values[1]] });
  };

  const ctx = state.turn.nasib;
  const nasibTitle = ctx ? (ctx.kind === 'card' ? cardTitle(ctx.deck, ctx.card) : ctx.kind === 'meja-hijau' ? 'Vonis Meja Hijau' : ctx.kind === 'bansos' ? 'Undian Bansos' : 'Razia!') : 'Lempar Nasib';

  const myTurn = !!me && state.turn.player === me.id && !me.bankrupt && !state.winner;
  const canManage = myTurn && !busy && !pending;

  return (
    <div
      className="tam-felt tam-body relative h-[100dvh] overflow-hidden"
      style={{ '--hud-bottom': `${bottomH}px` } as React.CSSProperties}
      onPointerMove={e => {
          const prev = pointers.current.get(e.pointerId);
          if (!prev) return;
          if (pointers.current.size >= 2) {
            // Cubit dua jari = zoom
            const pts = [...pointers.current.values()];
            const before = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            const now2 = [...pointers.current.values()];
            const after = Math.hypot(now2[0].x - now2[1].x, now2[0].y - now2[1].y);
            if (before > 0) cameraInput.zoom = clampZoom(cameraInput.zoom * (before / Math.max(1, after)));
          } else {
            cameraInput.dx += e.clientX - prev.x;
            pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          }
          cameraInput.lastUserAt = performance.now();
        }}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
    >
      <div
        className="absolute inset-0"
        onPointerDown={e => {
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          cameraInput.dragging = true;
          cameraInput.lastUserAt = performance.now();
        }}
        onWheel={e => { cameraInput.zoom = clampZoom(cameraInput.zoom * (e.deltaY > 0 ? 1.08 : 0.92)); cameraInput.lastUserAt = performance.now(); }}
        style={{ touchAction: 'none' }}
      >
        <GameBoard state={state} onTileTap={setTile} followMode={follow} paused={!!roller} topInset={topH} bottomInset={bottomH} />
      </div>

      <div ref={topRef} className="pointer-events-none absolute inset-x-0 top-0 z-10">
        <div className="pointer-events-auto"><TopBar state={state} onMenu={() => setSheet('menu')} onLog={() => setSheet('log')} /></div>
        <div className="flex justify-end px-3">
          <button onClick={() => setFollow(f => !f)}
            className="tam-btn pointer-events-auto rounded-lg bg-[#FBF8F0] px-2.5 py-1.5 text-[12px] font-bold text-[#1E2B30]">
            {follow ? 'Kamera otomatis: ON' : 'Kamera otomatis: OFF'}
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col">
        {speech && (
          <div className="flex px-2 pb-1">
            <GuideCharacter key={speech.speaker} speaker={speech.speaker} message={speech.text} messageKey={speech.key} mood={speech.mood} onDone={() => reportSpeechDone(speech.key)} />
          </div>
        )}
        <div ref={bottomRef} className="pointer-events-auto">
          <PlayerStrip state={state} room={room} meId={mySeat} onPick={(p: PlayerState) => { setAssetsOf(p.id); setSheet('assets'); }} />
          <ActionPanel state={state} meId={mySeat} busy={busy} pending={pending} act={act} onPickTikus={() => setSheet('tikus')} onAssets={() => { setAssetsOf(mySeat); setSheet('assets'); }}
            onPhysicalRoll={kind => setRoller({ kind, seq: state.seq })} />
        </div>
      </div>

      {/* Efek */}
      <TensionVignette />
      <CardOverlay />
      <DiceOverlay />
      <NasibOverlay />
      <BannerFx />
      <Confetti />
      <MoneyFlights />
      <SaleReceipt names={Object.fromEntries(state.players.map(p => [p.id, p.name]))} />
      <NewsFlash />
      <NewsPanel state={state} meId={mySeat} act={act} pending={pending} />
      <NewsRecap state={state} />

      {/* Lembar */}
      <AssetsSheet open={sheet === 'assets'} onClose={() => setSheet(null)} state={state} meId={mySeat} playerId={assetsOf ?? mySeat} canAct={canManage} act={act}
        onLocate={p => { setSheet(null); setTile(p.inTikus ? -2 : p.position); }} />
      <LogSheet open={sheet === 'log'} onClose={() => setSheet(null)} state={state} />
      <TikusPicker open={sheet === 'tikus'} onClose={() => setSheet(null)} state={state} onPick={t => act({ t: 'TIKUS_GO', tile: t })} />
      <MenuSheet open={sheet === 'menu'} onClose={() => setSheet(null)} canResign={!!me && !me.bankrupt && !state.winner}
        onResign={() => { setSheet(null); void act({ t: 'RESIGN' }); }} onExit={onExit} />
      <TileSheet tile={tile} onClose={() => setTile(null)} state={state} />

      <AnimatePresence>
        {roller && (
          <Suspense fallback={null}>
            <DiceRoller
              key={roller.seq}
              count={roller.kind === 'nasib' ? 1 : 2}
              kind={roller.kind === 'nasib' ? 'nasib' : 'jalan'}
              title={roller.kind === 'move' ? 'Kocok Dadu!' : roller.kind === 'jail' ? 'Coba Dapat Kembar!' : nasibTitle}
              hint={roller.kind === 'nasib' ? 'Tahan, goyang, lepas! Makin tinggi angkanya, makin beruntung.' : undefined}
              onResult={onRollResult}
              onCancel={() => setRoller(null)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {state.winner && !busy && <WinOverlay state={state} onExit={onExit} />}
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
