// ─── Papan 3D permainan (react-three-fiber) ──────────────────────────────────

import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  JALUR_TIKUS_POSITION, createBoard, createPawn, createTollGate, disposeObject, pawnSlotPosition, tileLocalToBoard,
  type BoardModel,
} from '../../assets3d/models';
import { loadAssetFonts } from '../../assets3d/canvas';
import type { GameState, PlayerState } from '../../core/types';
import { useDirector, type Walk } from '../director';
import { BuildSite } from './BuildSite';

const PERMANENT_TOLLS = [12, 36];
const JAIL_TILE = 8;
const PAWN_SCALE = 0.44;

/** Kualitas grafis otomatis: HP kelas bawah tanpa bayangan & resolusi lebih rendah. */
function detectQuality(): 'low' | 'high' {
  const cores = navigator.hardwareConcurrency ?? 4;
  const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  return mobile && cores <= 6 ? 'low' : 'high';
}

interface GameBoardProps {
  state: GameState;
  onTileTap: (tile: number) => void;
  followMode: boolean;
  /** Hentikan render (mis. saat nampan dadu terbuka) supaya GPU HP tidak kerja dua kali. */
  paused?: boolean;
  /** Tinggi HUD yang menutupi kanvas (px), agar papan tampil di tengah area yang terlihat. */
  topInset?: number;
  bottomInset?: number;
}

export default function GameBoard({ state, onTileTap, followMode, paused = false, topInset = 0, bottomInset = 0 }: GameBoardProps) {
  const quality = useMemo(detectQuality, []);
  return (
    <Canvas
      dpr={quality === 'low' ? [1, 1.4] : [1, 2]}
      shadows={quality === 'high' ? 'percentage' : false}
      camera={{ fov: 38, position: [0, 24, 18], near: 0.5, far: 120 }}
      frameloop={paused ? 'never' : 'always'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'none' }}
    >
      <hemisphereLight args={[0xffffff, 0x47664f, 1.75]} />
      <directionalLight
        position={[7, 18, 9]}
        intensity={2.3}
        castShadow={quality === 'high'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
      />
      <Scene state={state} onTileTap={onTileTap} followMode={followMode} topInset={topInset} bottomInset={bottomInset} />
    </Canvas>
  );
}

function Scene({ state, onTileTap, followMode, topInset = 0, bottomInset = 0 }: GameBoardProps) {
  const boardRef = useRef<BoardModel | null>(null);
  const group = useRef<THREE.Group>(null);
  if (!boardRef.current) boardRef.current = createBoard();
  const board = boardRef.current;
  const visual = useDirector(s => s.visual);
  const pop = useDirector(s => s.pop);
  const [boardVersion, setBoardVersion] = useState(0);

  // Teks pada tekstur memakai font kustom: tunggu fontnya, lalu buat ulang papan sekali.
  useEffect(() => {
    let alive = true;
    loadAssetFonts().then(() => {
      if (!alive || !group.current) return;
      const fresh = createBoard();
      group.current.remove(board.group);
      disposeObject(board.group);
      boardRef.current = fresh;
      group.current.add(fresh.group);
      levelsApplied.current = {};
      setBoardVersion(v => v + 1);
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    group.current?.add(board.group);
    return () => { disposeObject(boardRef.current!.group); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bangunan mengikuti state yang terlihat; bangunan baru "muncul" memantul.
  const levelsApplied = useRef<Record<number, number>>({});
  const popAnims = useRef<{ obj: THREE.Object3D; start: number }[]>([]);
  const sinkAnims = useRef<{ obj: THREE.Object3D; start: number; done: () => void }[]>([]);
  useEffect(() => {
    const b = boardRef.current!;
    for (const [tileStr, level] of Object.entries(visual.level)) {
      const tile = +tileStr;
      const model = b.propertyTiles.get(tile);
      if (!model || levelsApplied.current[tile] === level) continue;
      const prev = levelsApplied.current[tile] ?? 0;
      const grew = level > prev;
      levelsApplied.current[tile] = level;
      const old = model.slot.children[0];
      if (!grew && old && level < prev) {
        // Bangunan menyusut, berputar, lalu amblas sebelum diganti level barunya.
        sinkAnims.current.push({ obj: old, start: performance.now(), done: () => model.setLevel(visual.tolls.includes(tile) ? 0 : levelsApplied.current[tile] ?? 0) });
        continue;
      }
      model.setLevel(visual.tolls.includes(tile) ? 0 : level);
      // Bangunan di lokasi proyek dinaikkan oleh BuildSite, bukan dipantulkan.
      if (grew && model.slot.children[0] && useDirector.getState().site?.tile !== tile) popAnims.current.push({ obj: model.slot.children[0], start: performance.now() });
    }
  }, [visual.level, visual.tolls, boardVersion]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8) return; // itu geseran kamera, bukan ketukan
    let o: THREE.Object3D | null = e.object;
    while (o && o.userData.tileIndex === undefined) o = o.parent;
    if (o) {
      e.stopPropagation();
      onTileTap(o.userData.tileIndex as number);
    }
  };

  useFrame(() => {
    const now = performance.now();
    sinkAnims.current = sinkAnims.current.filter(({ obj, start, done }) => {
      const k = Math.min(1, (now - start) / 550);
      const base = (obj.userData.baseScale ??= obj.scale.x);
      obj.scale.setScalar(base * Math.max(0.02, 1 - k));
      obj.position.y = -k * 0.5;
      obj.rotation.y += 0.25;
      if (k >= 1) { done(); return false; }
      return true;
    });
    popAnims.current = popAnims.current.filter(({ obj, start }) => {
      const k = Math.min(1, (now - start) / 520);
      const s = elasticOut(k);
      obj.scale.setScalar((obj.userData.baseScale ??= obj.scale.x) * Math.max(0.05, s));
      return k < 1;
    });
  });

  return (
    <group>
      <group ref={group} onClick={handleClick} />
      <OwnerFlags board={board} state={state} popTile={pop} />
      <ExtraTolls board={board} tolls={visual.tolls} />
      <BuildSite board={board} />
      {state.players.map((p, i) => <Pawn key={p.id} player={p} index={i} state={state} board={board} />)}
      <CameraRig board={board} state={state} followMode={followMode} topInset={topInset} bottomInset={bottomInset} />
    </group>
  );
}

function elasticOut(k: number): number {
  if (k === 0 || k === 1) return k;
  return Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
}

// ── Bendera kepemilikan ──────────────────────────────────────────────────────
function OwnerFlags({ board, state, popTile }: { board: BoardModel; state: GameState; popTile: { tile: number; key: number } | null }) {
  const owner = useDirector(s => s.visual.owner);
  const root = useRef<THREE.Group>(null);
  const flags = useRef(new Map<number, THREE.Group>());
  const anims = useRef<{ obj: THREE.Object3D; start: number }[]>([]);
  const falls = useRef<{ obj: THREE.Object3D; start: number }[]>([]);
  const colorOf = useMemo(() => Object.fromEntries(state.players.map(p => [p.id, p.color])), [state.players]);

  useEffect(() => {
    if (!root.current) return;
    for (const t of board.layout) {
      if (t.isCorner) continue;
      const pid = owner[t.index];
      let flag = flags.current.get(t.index);
      if (!pid) {
        if (flag?.visible && !flag.userData.falling) { flag.userData.falling = true; falls.current.push({ obj: flag, start: performance.now() }); }
        continue;
      }
      if (flag) { flag.userData.falling = false; flag.rotation.z = 0; flag.scale.setScalar(1); }
      if (!flag) {
        flag = makeFlag();
        flag.position.copy(tileLocalToBoard(t, 0.3, -0.62));
        flag.rotation.y = t.rotationY;
        root.current.add(flag);
        flags.current.set(t.index, flag);
      }
      flag.visible = true;
      ((flag.children[1] as THREE.Mesh).material as THREE.MeshStandardMaterial).color.set(colorOf[pid] ?? '#888');
    }
  }, [owner, board, colorOf]);

  useEffect(() => {
    if (!popTile) return;
    const f = flags.current.get(popTile.tile);
    if (f) anims.current.push({ obj: f, start: performance.now() });
  }, [popTile]);

  useFrame(() => {
    const now = performance.now();
    falls.current = falls.current.filter(({ obj, start }) => {
      if (!obj.userData.falling) return false;
      const k = Math.min(1, (now - start) / 600);
      obj.rotation.z = -k * (Math.PI / 2);
      obj.scale.setScalar(Math.max(0.02, 1 - k * k));
      if (k >= 1) { obj.visible = false; obj.userData.falling = false; obj.rotation.z = 0; obj.scale.setScalar(1); return false; }
      return true;
    });
    anims.current = anims.current.filter(({ obj, start }) => {
      const k = Math.min(1, (now - start) / 600);
      obj.scale.setScalar(Math.max(0.05, elasticOut(k)));
      obj.position.y = 0.12 + (1 - k) * 0.9;
      return k < 1;
    });
  });

  return <group ref={root} />;
}

function makeFlag(): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 6), new THREE.MeshStandardMaterial({ color: '#3A3F44' }));
  pole.position.y = 0.275;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.015), new THREE.MeshStandardMaterial({ color: '#888' }));
  cloth.position.set(0.13, 0.46, 0);
  cloth.castShadow = true;
  g.add(pole, cloth);
  g.position.y = 0.12;
  return g;
}

// ── Gerbang tol hasil gusuran ────────────────────────────────────────────────
function ExtraTolls({ board, tolls }: { board: BoardModel; tolls: number[] }) {
  const root = useRef<THREE.Group>(null);
  const made = useRef(new Map<number, THREE.Group>());
  const anims = useRef<{ obj: THREE.Object3D; start: number; y: number }[]>([]);

  useEffect(() => {
    if (!root.current) return;
    for (const tile of tolls) {
      if (PERMANENT_TOLLS.includes(tile) || made.current.has(tile)) continue;
      const t = board.layout.find(x => x.index === tile);
      if (!t) continue;
      const g = new THREE.Group();
      const asphalt = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 1.46), new THREE.MeshStandardMaterial({ color: '#4A5054', roughness: 0.9 }));
      asphalt.position.y = 0.135;
      g.add(asphalt);
      const gate = createTollGate();
      gate.scale.setScalar(0.27);
      gate.rotation.y = Math.PI / 2;
      gate.position.y = 0.15;
      g.add(gate);
      g.position.copy(t.position);
      g.rotation.y = t.rotationY;
      g.userData.tileIndex = tile;
      root.current.add(g);
      made.current.set(tile, g);
      anims.current.push({ obj: g, start: performance.now(), y: 0 });
    }
  }, [tolls, board]);

  useFrame(() => {
    const now = performance.now();
    anims.current = anims.current.filter(({ obj, start, y }) => {
      const k = Math.min(1, (now - start) / 700);
      const bounce = k < 0.7 ? Math.pow(k / 0.7, 2) : 1 - Math.sin(((k - 0.7) / 0.3) * Math.PI) * 0.08;
      obj.position.y = y + (1 - bounce) * 4;
      return k < 1;
    });
  });

  return <group ref={root} />;
}

// ── Pion ─────────────────────────────────────────────────────────────────────
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();

function restingPosition(board: BoardModel, state: GameState, player: PlayerState, visual: ReturnType<typeof useDirector.getState>['visual']): THREE.Vector3 {
  if (visual.tikus[player.id]) {
    const others = state.players.filter(p => visual.tikus[p.id]);
    const i = others.findIndex(p => p.id === player.id);
    return JALUR_TIKUS_POSITION.clone().add(new THREE.Vector3((i - (others.length - 1) / 2) * 0.45, 0.1, 0.55));
  }
  const tile = visual.pos[player.id] ?? 0;
  const t = board.layout.find(x => x.index === tile)!;
  const here = state.players.filter(p => !visual.tikus[p.id] && (visual.pos[p.id] ?? 0) === tile && !visual.bankrupt[p.id]);
  const slot = Math.max(0, here.findIndex(p => p.id === player.id));
  const pos = pawnSlotPosition(t, slot, Math.max(1, here.length));
  pos.y = t.isCorner ? 0.14 : 0.12;
  return pos;
}

function tileCenter(board: BoardModel, tile: number): THREE.Vector3 {
  if (tile < 0) return JALUR_TIKUS_POSITION.clone();
  const t = board.layout.find(x => x.index === tile)!;
  const p = pawnSlotPosition(t, 0, 1);
  p.y = t.isCorner ? 0.14 : 0.12;
  return p;
}

function walkPose(board: BoardModel, w: Walk, now: number, out: THREE.Vector3): { done: boolean; squash: number; scale: number; spin: number } {
  const elapsed = now - w.start;
  if (w.mode === 'walk' || w.mode === 'back') {
    let acc = 0;
    for (let i = 0; i < w.stepMs.length; i++) {
      const d = w.stepMs[i];
      if (elapsed < acc + d) {
        const f = (elapsed - acc) / d;
        tmpA.copy(tileCenter(board, w.path[i]));
        tmpB.copy(tileCenter(board, w.path[i + 1]));
        out.lerpVectors(tmpA, tmpB, f);
        out.y += Math.sin(Math.PI * f) * 0.62;
        const squash = f > 0.85 ? 1 - (f - 0.85) * 1.6 : f < 0.15 ? 1 - (0.15 - f) * 1.2 : 1 + Math.sin(Math.PI * f) * 0.12;
        return { done: false, squash, scale: 1, spin: 0 };
      }
      acc += d;
    }
    out.copy(tileCenter(board, w.path[w.path.length - 1]));
    return { done: true, squash: 1, scale: 1, spin: 0 };
  }
  const d = w.stepMs[0];
  const f = Math.min(1, elapsed / d);
  const from = tileCenter(board, w.path[0]);
  const to = w.mode === 'tikus-in' ? from.clone() : w.mode === 'tikus-out' ? tileCenter(board, w.path[1]) : tileCenter(board, w.path[w.path.length - 1]);
  if (w.mode === 'jail') {
    out.lerpVectors(from, to, f);
    out.y += Math.sin(Math.PI * f) * 3.2;
    return { done: f >= 1, squash: 1, scale: 1, spin: f * Math.PI * 4 };
  }
  if (w.mode === 'teleport') {
    if (f < 0.4) { out.copy(from); return { done: false, squash: 1, scale: 1 - f / 0.4, spin: f * 20 }; }
    if (f < 0.6) { out.copy(to); return { done: false, squash: 1, scale: 0.02, spin: 0 }; }
    out.copy(to);
    return { done: f >= 1, squash: 1, scale: (f - 0.6) / 0.4, spin: (1 - f) * 20 };
  }
  if (w.mode === 'tikus-in') {
    out.copy(from);
    out.y -= f * 0.9;
    return { done: f >= 1, squash: 1, scale: 1 - f * 0.9, spin: f * 6 };
  }
  // tikus-out: muncul dari lubang lalu melompat ke tujuan
  const hole = JALUR_TIKUS_POSITION.clone();
  if (f < 0.35) { out.copy(hole); out.y += -0.8 + (f / 0.35) * 0.8; return { done: false, squash: 1, scale: 0.2 + (f / 0.35) * 0.8, spin: 0 }; }
  const g = (f - 0.35) / 0.65;
  out.lerpVectors(hole, to, g);
  out.y += Math.sin(Math.PI * g) * 2.4;
  return { done: f >= 1, squash: 1, scale: 1, spin: 0 };
}

function Pawn({ player, index, state, board }: { player: PlayerState; index: number; state: GameState; board: BoardModel }) {
  const obj = useMemo(() => {
    const g = createPawn(player.pawn);
    g.scale.setScalar(PAWN_SCALE);
    return g;
  }, [player.pawn]);
  const ring = useMemo(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.31, 32), new THREE.MeshBasicMaterial({ color: '#F2C14E', transparent: true, opacity: 0.9 }));
    m.rotation.x = -Math.PI / 2;
    return m;
  }, []);
  const pos = useRef(new THREE.Vector3(0, 0.12, 0));
  const init = useRef(false);
  const blink = useMemo(() => {
    const out: THREE.MeshStandardMaterial[] = [];
    obj.traverse(o => { if (o.userData.blink) out.push(...o.userData.blink); });
    return out;
  }, [obj]);

  useEffect(() => () => disposeObject(obj), [obj]);

  useFrame((_, dt) => {
    const d = useDirector.getState();
    const now = performance.now();
    const active = d.focus === player.id && !state.winner;
    const bankrupt = d.visual.bankrupt[player.id];
    let squash = 1, scale = 1, spin = 0;

    if (d.walk && d.walk.player === player.id) {
      const r = walkPose(board, d.walk, now, tmpA);
      pos.current.copy(tmpA);
      squash = r.squash; scale = r.scale; spin = r.spin;
      if (d.walk.path.length > 1 && (d.walk.mode === 'walk' || d.walk.mode === 'back')) {
        const ahead = tileCenter(board, d.walk.path[Math.min(d.walk.path.length - 1, 1)]);
        obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, Math.atan2(ahead.x - pos.current.x, ahead.z - pos.current.z), 0.15);
      }
      init.current = true;
    } else {
      const target = restingPosition(board, state, player, d.visual);
      if (!init.current) { pos.current.copy(target); init.current = true; }
      pos.current.lerp(target, Math.min(1, dt * 8));
    }

    obj.position.copy(pos.current);
    if (active && !d.walk) obj.position.y += Math.abs(Math.sin(now / 260 + index)) * 0.12;
    obj.scale.set(PAWN_SCALE * scale / Math.sqrt(squash), PAWN_SCALE * scale * squash, PAWN_SCALE * scale / Math.sqrt(squash));
    obj.rotation.z = bankrupt ? THREE.MathUtils.lerp(obj.rotation.z, Math.PI / 2, 0.08) : 0;
    if (spin) obj.rotation.y += spin * dt;

    ring.visible = active && !bankrupt;
    ring.position.set(pos.current.x, pos.current.y + 0.02, pos.current.z);
    ring.scale.setScalar(1 + Math.sin(now / 200) * 0.12);

    const on = Math.floor(now / 420) % 2 === 0;
    for (const m of blink) m.emissiveIntensity = on ? 1.1 : 0;
  });

  return (
    <>
      <primitive object={obj} />
      <primitive object={ring} />
    </>
  );
}

// ── Kamera: geser untuk memutari papan, otomatis mengikuti pion ─────────────
/**
 * Input kamera dari layar permainan (GameScreen). Disimpan di objek modul agar
 * tidak memicu render React tiap gerakan jari.
 * - dx: geseran horizontal (px) yang belum diproses
 * - zoom: 0.55 (dekat) … 1 (normal, dekat pion) … ZOOM_MAX (seluruh papan)
 * - dragging: jari/mouse sedang menekan papan
 */
export const ZOOM_MIN = 0.55;
export const ZOOM_MAX = 2.4;
export const cameraInput = { dx: 0, zoom: 1, dragging: false, lastUserAt: 0 };

const ANGLE = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const SWIPE_RAD_PER_PX = 0.0075;

function CameraRig({ board, state, followMode, topInset, bottomInset }: { board: BoardModel; state: GameState; followMode: boolean; topInset: number; bottomInset: number }) {
  const { camera, size } = useThree();
  const viewShift = useRef(0);
  const az = useRef(Math.PI * 0.85); // mulai dari sisi Hari Gajian
  const azTarget = useRef(az.current);
  const azVel = useRef(0);           // momentum setelah jari dilepas (rad/detik)
  const ringR = useRef(0);           // jarak titik bidik dari pusat papan
  const dist = useRef(0);
  const override = useRef(false);    // pemain sedang/baru saja memutar sendiri
  const followKey = useRef('');
  const shakeStart = useRef(0);
  const lastShake = useRef(0);
  const look = useRef(new THREE.Vector3());
  const started = useRef(false);
  const centerTarget = useRef(Math.round(az.current / (Math.PI / 3)) * (Math.PI / 3));
  const centerRot = useRef(centerTarget.current);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05); // tab baru aktif lagi: jangan melompat
    const d = useDirector.getState();
    const now = performance.now();
    if (d.shake !== lastShake.current) { lastShake.current = d.shake; shakeStart.current = now; }
    const aspect = size.width / Math.max(1, size.height);

    // 1) Geser jari = kamera berjalan memutari papan (ada momentum saat dilepas).
    if (cameraInput.dx !== 0) {
      const delta = -cameraInput.dx * SWIPE_RAD_PER_PX;
      cameraInput.dx = 0;
      azTarget.current += delta;
      azVel.current = azVel.current * 0.5 + (delta / Math.max(dt, 1 / 120)) * 0.5;
      override.current = true;
    } else if (cameraInput.dragging) {
      azVel.current *= Math.exp(-dt * 12); // jari ditahan diam: tidak ada lemparan
    } else if (azVel.current !== 0) {
      azTarget.current += azVel.current * dt;
      azVel.current *= Math.exp(-dt * 3.2);
      if (Math.abs(azVel.current) < 0.03) azVel.current = 0;
    }

    // 2) Fokus otomatis ke pion yang sedang jalan / sedang giliran.
    let focusPos: THREE.Vector3 | null = null;
    if (d.site) {
      focusPos = tileCenter(board, d.site.tile); // lokasi proyek
    } else if (d.walk) {
      walkPose(board, d.walk, now, tmpB);
      focusPos = tmpB.clone();
    } else if (d.focus) {
      const p = state.players.find(x => x.id === d.focus);
      if (p) focusPos = restingPosition(board, state, p, d.visual);
    }
    // Putaran manual bertahan sampai ada kejadian baru (pion lain / langkah baru).
    const key = `${d.focus ?? ''}|${d.walk?.key ?? ''}|${d.site?.key ?? ''}`;
    if (key !== followKey.current) { followKey.current = key; override.current = false; }
    // Saat pion sedang berjalan, kamera kembali mengikutinya bila jari sudah diam sebentar.
    if (d.walk && !cameraInput.dragging && azVel.current === 0 && now - cameraInput.lastUserAt > 2500) override.current = false;

    const following = (followMode || !!d.site) && !!focusPos && !override.current && !cameraInput.dragging;
    if (following && focusPos) {
      const r = Math.hypot(focusPos.x, focusPos.z);
      if (r > 2) {
        // Berdiri di luar papan, di sisi pion: tulisan petak di dekatnya terbaca tegak.
        azTarget.current = az.current + ANGLE(Math.atan2(focusPos.x, focusPos.z) - az.current);
        // Pertama kali: langsung ke pion (jangan mulai dari tengah papan).
        ringR.current = ringR.current === 0 ? r : ringR.current + (r - ringR.current) * Math.min(1, dt * (d.site ? 4 : 2.5));
        if (!started.current) { az.current = azTarget.current; started.current = true; }
      } else {
        ringR.current += (0 - ringR.current) * Math.min(1, dt * 2.5); // Jalur Tikus di tengah
      }
    }
    const manual = override.current || cameraInput.dragging;
    az.current += ANGLE(azTarget.current - az.current) * Math.min(1, dt * (manual ? 14 : d.site ? 4 : 2.4));

    // 3) Jarak & titik bidik. Zoom kecil = dekat sisi papan, zoom besar = seluruh papan.
    //    Titik bidik selalu di garis pusat→kamera, jadi geseran = berjalan memutari papan.
    // Lokasi proyek disorot dari dekat, lalu kembali ke zoom pemain.
    const zoom = d.site ? Math.min(cameraInput.zoom, 0.72) : cameraInput.zoom;
    // zoom 1 → bidik sisi pion; makin dicubit keluar, bidikan bergeser ke tengah papan (zoom ≥ 1.9).
    const closeness = Math.min(1, Math.max(0, (1.9 - zoom) / 0.9));
    const base = aspect < 0.75 ? 25 : aspect < 1.1 ? 21 : 18;
    const wantDist = base * 0.52 * zoom * (d.tension ? 0.85 : 1);
    dist.current = dist.current === 0 ? wantDist : dist.current + (wantDist - dist.current) * Math.min(1, dt * 4);

    const r = ringR.current * closeness;
    const sin = Math.sin(az.current), cos = Math.cos(az.current);
    look.current.set(sin * r, 0, cos * r);
    // Langsung dihitung dari sudut (tanpa lerp posisi), jadi kamera bergerak melingkar, bukan memotong papan.
    camera.position.set(look.current.x + sin * dist.current * 0.72, dist.current * 0.78, look.current.z + cos * dist.current * 0.72);
    const shakeAge = now - shakeStart.current;
    if (shakeAge < 450) {
      const amp = (1 - shakeAge / 450) * 0.35;
      camera.position.x += (Math.random() - 0.5) * amp;
      camera.position.y += (Math.random() - 0.5) * amp;
    }
    camera.lookAt(look.current);

    // 4) Geser bidikan ke tengah area yang tidak tertutup HUD (dihaluskan, tanpa resize kanvas).
    const wantShift = (bottomInset - topInset) / 2;
    if (Math.abs(viewShift.current - wantShift) > 0.5) {
      viewShift.current += (wantShift - viewShift.current) * Math.min(1, dt * 4);
      const cam = camera as THREE.PerspectiveCamera;
      cam.setViewOffset(size.width, size.height, 0, viewShift.current, size.width, size.height);
      cam.updateProjectionMatrix();
    }

    // 5) Judul di tengah papan menempel di papan (ikut berputar saat digeser), lalu
    //    berbalik per 60° ke sisi yang dilihat kamera. Segi enam simetris tiap 60°, jadi
    //    pelatnya tetap pas dengan bingkai papan dan tulisannya tidak pernah terbalik.
    const SECTOR = Math.PI / 3;
    const off = ANGLE(az.current - centerTarget.current);
    if (Math.abs(off) > SECTOR / 2 + 0.14) centerTarget.current += Math.round(off / SECTOR) * SECTOR;
    centerRot.current += (centerTarget.current - centerRot.current) * Math.min(1, dt * 6);
    board.center.rotation.z = centerRot.current;
  });
  return null;
}

export const JAIL_TILE_INDEX = JAIL_TILE;
