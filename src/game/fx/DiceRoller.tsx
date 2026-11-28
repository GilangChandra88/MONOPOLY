// ─── Nampan dadu fisik ───────────────────────────────────────────────────────
// Pemain menahan & menggoyang dadu (dadu ikut berputar), lalu melepasnya.
// Fisika Rapier yang menentukan angka: sisi yang menghadap ke atas saat diam.

import { playSfx } from '../audio/sfx';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { motion } from 'framer-motion';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { createDie, type DieKind } from '../../assets3d/models';

const FACE_VALUES = [3, 4, 1, 6, 2, 5]; // urutan sisi BoxGeometry: +x, -x, +y, -y, +z, -z
const FACE_NORMALS = [
  new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1),
];
const DIE = 0.95;
const TRAY = { w: 5.2, d: 6.4 };
const UP = new THREE.Vector3(0, 1, 0);
const HOLD_HEIGHT = 2.2;

function topFace(q: { x: number; y: number; z: number; w: number }): { value: number; flat: number } {
  const quat = new THREE.Quaternion(q.x, q.y, q.z, q.w);
  let best = -2, value = 1;
  FACE_NORMALS.forEach((n, i) => {
    const d = n.clone().applyQuaternion(quat).dot(UP);
    if (d > best) { best = d; value = FACE_VALUES[i]; }
  });
  return { value, flat: best };
}

/** Input sentuhan dari div pembungkus (diteruskan ke fisika tiap frame). */
interface DiceInput { active: boolean; ndc: THREE.Vector2; released: boolean }

type Stage = 'ready' | 'holding' | 'rolling' | 'done';

interface DiceRollerProps {
  count: 1 | 2;
  kind: DieKind;
  title: string;
  hint?: string;
  onResult: (values: number[]) => void;
  onCancel?: () => void;
}

export default function DiceRoller({ count, kind, title, hint, onResult, onCancel }: DiceRollerProps) {
  const [stage, setStage] = useState<Stage>('ready');
  const [values, setValues] = useState<number[] | null>(null);
  const [autoThrow, setAutoThrow] = useState(0);
  const sent = useRef(false);
  const input = useRef<DiceInput>({ active: false, ndc: new THREE.Vector2(), released: false });
  const stageNow = useRef(stage);
  stageNow.current = stage;

  const ndcOf = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stageNow.current !== 'ready') return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* abaikan */ }
    input.current = { active: true, ndc: ndcOf(e), released: false };
    setStage('holding');
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (input.current.active) input.current.ndc.copy(ndcOf(e));
  };
  const onUp = () => {
    if (!input.current.active) return;
    input.current.active = false;
    input.current.released = true;
  };

  const finish = (v: number[]) => {
    if (sent.current) return;
    sent.current = true;
    playSfx(v.length === 2 && v[0] === v[1] ? 'double' : 'diceResult');
    setValues(v);
    setStage('done');
    setTimeout(() => onResult(v), 850);
  };

  return (
    <motion.div className="fixed inset-0 z-[170] flex flex-col bg-black/70 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="tam-body px-4 pb-2 pt-[max(14px,env(safe-area-inset-top))] text-center text-white">
        <div className="tam-display text-2xl font-extrabold">{title}</div>
        <div className="text-[14px] text-white/80">
          {stage === 'ready' && (hint ?? 'Tahan dadunya, goyang-goyangkan, lalu lepas untuk melempar!')}
          {stage === 'holding' && 'Kocok terus… lepas kalau sudah yakin!'}
          {stage === 'rolling' && 'Dadu bergulir…'}
          {stage === 'done' && values && (count === 2 ? `${values[0]} + ${values[1]} = ${values[0] + values[1]}` : `Angka ${values[0]}`)}
        </div>
      </div>
      <div className="relative min-h-0 flex-1" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} style={{ touchAction: 'none' }}>
        <Canvas shadows="percentage" camera={{ position: [0, 10.5, 5.2], fov: 42 }} dpr={[1, 1.75]} style={{ touchAction: 'none' }}>
          <color attach="background" args={['#173B33']} />
          <hemisphereLight args={[0xffffff, 0x3b5a4a, 1.6]} />
          <directionalLight position={[3, 10, 4]} intensity={2.4} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
          {/* Rapier memuat WASM lewat Suspense: batasnya harus di dalam kanvas, kalau tidak seluruh nampan ikut tersembunyi. */}
          <Suspense fallback={null}>
          <Physics gravity={[0, -32, 0]}>
            <Tray />
            <DiceSet count={count} kind={kind} stage={stage} setStage={setStage} onSettled={finish} autoThrow={autoThrow} input={input} />
          </Physics>
          </Suspense>
        </Canvas>
        {stage === 'done' && values && (
          <motion.div className="tam-display pointer-events-none absolute inset-x-0 top-6 text-center text-5xl font-extrabold text-white"
            style={{ textShadow: '3px 3px 0 #1E2B30' }} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
            {count === 2 ? values[0] + values[1] : values[0]}{count === 2 && values[0] === values[1] ? ' · KEMBAR!' : ''}
          </motion.div>
        )}
      </div>
      <div className="tam-body flex justify-center gap-2 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-2">
        <button disabled={stage !== 'ready'} onClick={() => setAutoThrow(k => k + 1)}
          className="tam-btn rounded-xl bg-[#FBF8F0] px-4 py-2.5 text-[14px] font-extrabold text-[#1E2B30] disabled:opacity-40">Lempar otomatis</button>
        {onCancel && stage === 'ready' && (
          <button onClick={onCancel} className="tam-btn rounded-xl bg-[#FBF8F0] px-4 py-2.5 text-[14px] font-extrabold text-[#1E2B30]">Nanti dulu</button>
        )}
      </div>
    </motion.div>
  );
}

function Tray() {
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8C5A2B', roughness: 0.8 }), []);
  const feltMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2E7D5B', roughness: 1 }), []);
  const h = 1.2, t = 0.3;
  return (
    <RigidBody type="fixed" colliders={false} friction={0.8} restitution={0.25}>
      <mesh receiveShadow position={[0, -0.15, 0]} material={feltMat}><boxGeometry args={[TRAY.w, 0.3, TRAY.d]} /></mesh>
      <CuboidCollider args={[TRAY.w / 2, 0.15, TRAY.d / 2]} position={[0, -0.15, 0]} />
      {([[0, TRAY.d / 2 + t / 2, TRAY.w + t * 2, t], [0, -TRAY.d / 2 - t / 2, TRAY.w + t * 2, t]] as const).map(([x, z, w, d], i) => (
        <group key={`h${i}`}>
          <mesh castShadow receiveShadow position={[x, h / 2, z]} material={wallMat}><boxGeometry args={[w, h, d]} /></mesh>
          <CuboidCollider args={[w / 2, 4, d / 2]} position={[x, 4, z]} />
        </group>
      ))}
      {([[TRAY.w / 2 + t / 2, 0], [-TRAY.w / 2 - t / 2, 0]] as const).map(([x, z], i) => (
        <group key={`v${i}`}>
          <mesh castShadow receiveShadow position={[x, h / 2, z]} material={wallMat}><boxGeometry args={[t, h, TRAY.d]} /></mesh>
          <CuboidCollider args={[t / 2, 4, TRAY.d / 2]} position={[x, 4, z]} />
        </group>
      ))}
      <CuboidCollider args={[TRAY.w / 2, 0.2, TRAY.d / 2]} position={[0, 8, 0]} />
    </RigidBody>
  );
}

interface DiceSetProps {
  count: number;
  kind: DieKind;
  stage: Stage;
  setStage: (s: Stage) => void;
  onSettled: (values: number[]) => void;
  autoThrow: number;
  input: React.MutableRefObject<DiceInput>;
}

function DiceSet({ count, kind, stage, setStage, onSettled, autoThrow, input }: DiceSetProps) {
  const bodies = useRef<(RapierRigidBody | null)[]>([]);
  const { camera } = useThree();
  const hand = useRef({ point: new THREE.Vector3(0, HOLD_HEIGHT, 1), velocity: new THREE.Vector3(), heldMs: 0, has: false });
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(UP, -HOLD_HEIGHT), []);
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const stillSince = useRef(0);
  const throwAt = useRef(0);
  const rattleIn = useRef(0);

  // Rotasi awal diacak SEKALI. (Dulu diacak tiap render, jadi saat tahap berubah ke "selesai"
  // dadu tiba-tiba melompat ke sisi lain setelah angkanya terbaca.)
  const startRot = useMemo(() => Array.from({ length: count }, () => [Math.random() * Math.PI, Math.random() * Math.PI, 0] as [number, number, number]), [count]);
  // Bekukan dadu setelah angkanya dibaca: yang terlihat = yang dikirim.
  const freeze = (all: RapierRigidBody[]) => all.forEach(b => {
    b.setLinvel({ x: 0, y: 0, z: 0 }, false);
    b.setAngvel({ x: 0, y: 0, z: 0 }, false);
    b.setBodyType(1 /* Fixed */ as never, false);
  });

  const parts = useMemo(() => {
    const src = createDie(kind).children[0] as THREE.Mesh;
    return { geometry: new THREE.BoxGeometry(DIE, DIE, DIE), material: src.material as THREE.Material[] };
  }, [kind]);

  const throwDice = (vel: THREE.Vector3) => {
    // Lemparan lemah tetap harus menggelinding: beri kecepatan minimum ke arah acak.
    if (vel.length() < 5) vel.add(new THREE.Vector3((Math.random() - 0.5) * 10, 0, -6 - Math.random() * 4));
    vel.clampLength(5, 22);
    bodies.current.forEach((b, i) => {
      if (!b) return;
      b.setLinvel({ x: vel.x * 0.85 + (i - 0.5) * 1.5, y: -3 - Math.random() * 3, z: vel.z * 0.85 }, true);
      b.setAngvel({ x: (Math.random() - 0.5) * 30 + vel.z * 1.3, y: (Math.random() - 0.5) * 24, z: (Math.random() - 0.5) * 30 - vel.x * 1.3 }, true);
    });
    throwAt.current = performance.now();
    stillSince.current = 0;
    playSfx('diceThrow');
    setStage('rolling');
  };

  useEffect(() => {
    if (!autoThrow || stageRef.current !== 'ready') return;
    bodies.current.forEach((b, i) => b?.setTranslation({ x: (i - 0.5) * 1.2, y: HOLD_HEIGHT + 1, z: 1.8 }, true));
    throwDice(new THREE.Vector3((Math.random() - 0.5) * 12, 0, -14 - Math.random() * 6));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoThrow]);

  useFrame((_, dt) => {
    const st = stageRef.current;
    // Posisi "tangan" = titik sentuh diproyeksikan ke bidang di atas nampan.
    if (st === 'holding') {
      ray.setFromCamera(input.current.ndc, camera);
      const p = new THREE.Vector3();
      if (ray.ray.intersectPlane(plane, p)) {
        p.x = THREE.MathUtils.clamp(p.x, -TRAY.w / 2 + 0.7, TRAY.w / 2 - 0.7);
        p.z = THREE.MathUtils.clamp(p.z, -TRAY.d / 2 + 0.7, TRAY.d / 2 - 0.7);
        if (hand.current.has && dt > 0) hand.current.velocity.lerp(p.clone().sub(hand.current.point).divideScalar(dt), 0.35);
        hand.current.point.copy(p);
        hand.current.has = true;
      }
      if (input.current.released) {
        input.current.released = false;
        hand.current.has = false;
        throwDice(hand.current.velocity.clone());
        return;
      }
      hand.current.heldMs += dt * 1000;
      const speed = hand.current.velocity.length();
      rattleIn.current -= dt;
      if (rattleIn.current <= 0) {
        playSfx('diceRattle', { v: Math.min(1, 0.25 + speed / 14) });
        rattleIn.current = Math.max(0.05, 0.17 - speed * 0.012) * (0.8 + Math.random() * 0.4);
      }
      const shake = Math.min(1, hand.current.heldMs / 400);
      bodies.current.forEach((b, i) => {
        if (!b) return;
        const p = b.translation();
        const target = hand.current.point.clone().add(new THREE.Vector3((i - (count - 1) / 2) * 1.15, Math.sin(performance.now() / 70 + i) * 0.25 * shake, 0));
        b.setLinvel({ x: (target.x - p.x) * 14, y: (target.y - p.y) * 14, z: (target.z - p.z) * 14 }, true);
        // Dadu berputar-putar selama dikocok, makin cepat saat tangan bergerak.
        const spin = 8 + hand.current.velocity.length() * 1.6;
        b.setAngvel({ x: Math.sin(performance.now() / 90 + i) * spin, y: Math.cos(performance.now() / 110 + i * 2) * spin, z: Math.sin(performance.now() / 130 + i * 3) * spin }, true);
      });
    } else if (st === 'rolling') {
      const all = bodies.current.filter(Boolean) as RapierRigidBody[];
      const still = all.every(b => {
        const lv = b.linvel(), av = b.angvel();
        return Math.hypot(lv.x, lv.y, lv.z) < 0.06 && Math.hypot(av.x, av.y, av.z) < 0.08;
      });
      const now = performance.now();
      if (still && now - throwAt.current > 500) {
        if (!stillSince.current) stillSince.current = now;
        if (now - stillSince.current > 300) {
          const faces = all.map(b => topFace(b.rotation()));
          const cocked = faces.findIndex(f => f.flat < 0.985);
          if (cocked >= 0) {
            // Dadu miring (bersandar ke dinding/dadu lain): senggol sedikit.
            all[cocked].applyImpulse({ x: (Math.random() - 0.5) * 1.5, y: 2.2, z: (Math.random() - 0.5) * 1.5 }, true);
            all[cocked].applyTorqueImpulse({ x: (Math.random() - 0.5) * 0.6, y: 0, z: (Math.random() - 0.5) * 0.6 }, true);
            stillSince.current = 0;
            throwAt.current = now;
          } else {
            freeze(all);
            setStage('done');
            onSettled(faces.map(f => f.value));
          }
        }
      } else if (!still) stillSince.current = 0;
      // Pengaman: kalau lebih dari 8 detik masih bergerak, hentikan paksa.
      if (now - throwAt.current > 8000 && stageRef.current === 'rolling') {
        freeze(all);
        setStage('done');
        onSettled(all.map(b => topFace(b.rotation()).value));
      }
    }
  });

  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <RigidBody key={i} ref={r => { bodies.current[i] = r; }} colliders={false} position={[(i - (count - 1) / 2) * 1.3, 0.6, 1.2]}
          rotation={startRot[i]}
          onCollisionEnter={({ target }) => {
            if (stageRef.current !== 'rolling' && stageRef.current !== 'holding') return;
            const b = target.rigidBody;
            if (!b) return;
            const lv = b.linvel(), av = b.angvel();
            const v = Math.hypot(lv.x, lv.y, lv.z) / 14 + Math.hypot(av.x, av.y, av.z) / 70;
            if (v > 0.05) playSfx('diceHit', { v: Math.min(1, v) });
          }}
          restitution={0.35} friction={0.55} linearDamping={0.15} angularDamping={0.25}
          ccd canSleep={false}>
          <CuboidCollider args={[DIE / 2, DIE / 2, DIE / 2]} />
          <mesh castShadow geometry={parts.geometry} material={parts.material} />
        </RigidBody>
      ))}
    </>
  );
}
