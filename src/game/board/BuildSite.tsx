// ─── Lokasi proyek: animasi pembangunan di petak properti ────────────────────
// Saat pemain membangun, petaknya berubah jadi lokasi proyek: pagar seng, papan
// proyek, perancah, crane yang mengayun muatan, dan debu. Bangunan naik lantai demi
// lantai, lalu perancah dibongkar dan bangunan jadi. Tempo diatur director (site).

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createBuilding, disposeObject, type BoardModel } from '../../assets3d/models';
import { makeTexture, signDraw } from '../../assets3d/canvas';
import { useDirector, type SiteFx } from '../director';

/** Ukuran bangunan per level (di ruang slot petak), diukur sekali dari modelnya. */
const sizeCache = new Map<number, THREE.Vector3>();
function buildingSize(level: number, scale: number): THREE.Vector3 {
  const key = level * 1000 + Math.round(scale * 1000);
  let v = sizeCache.get(key);
  if (!v) {
    const b = createBuilding(level);
    b.scale.setScalar(scale);
    b.updateMatrixWorld(true);
    v = new THREE.Box3().setFromObject(b).getSize(new THREE.Vector3());
    disposeObject(b);
    sizeCache.set(key, v);
  }
  return v;
}

const SIGNS: [string, string][] = [
  ['PROYEK STRATEGIS', 'selesai: kapan-kapan'],
  ['SEDANG DIBANGUN', 'mohon maaf, rakyat terganggu'],
  ['PROYEK RAKYAT', 'dana: rahasia negara'],
  ['DIBANGUN DENGAN CINTA', 'dan sedikit markup'],
];

interface Site {
  root: THREE.Group;
  scaffold: THREE.Group;
  fence: THREE.Group;
  sign: THREE.Group;
  crane: THREE.Group;
  jib: THREE.Group;
  trolley: THREE.Group;
  cable: THREE.Mesh;
  load: THREE.Mesh;
  puffs: { m: THREE.Mesh; born: number; x: number; z: number; big: boolean }[];
  lastPuff: number;
  burst: boolean;
  height: number;
  half: number;
  craneH: number;
}

const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
function bx(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

function buildSite(fx: SiteFx, slotScale: number): Site {
  const size = buildingSize(fx.level, slotScale);
  const half = Math.max(size.x, size.z) / 2 + 0.035;
  const height = Math.max(0.18, size.y);
  const root = new THREE.Group();

  // Pagar seng belang oranye–putih, sisi depan terbuka sedikit untuk gerbang proyek.
  const fence = new THREE.Group();
  const orange = mat('#E8833A'), white = mat('#F1EEE6'), steel = mat('#8A9096', { metalness: 0.4, roughness: 0.5 });
  const seg = 0.07;
  const hf = half + 0.03;
  let n = 0;
  for (const side of [0, 1, 2, 3]) {
    for (let s = -hf; s < hf - 0.001; s += seg) {
      if (side === 0 && Math.abs(s + seg / 2) < seg * 1.1) continue; // gerbang di depan
      const len = Math.min(seg, hf - s);
      const c = s + len / 2;
      const m = n++ % 2 ? orange : white;
      const panel = side < 2
        ? bx(len, 0.075, 0.008, m, c, 0.0375, side === 0 ? hf : -hf)
        : bx(0.008, 0.075, len, m, side === 2 ? hf : -hf, 0.0375, c);
      fence.add(panel);
    }
  }
  root.add(fence);

  // Perancah: tiang di sudut dan tengah sisi, palang tiap "lantai", papan pijakan.
  const scaffold = new THREE.Group();
  const hs = half + 0.008;
  const pole = new THREE.CylinderGeometry(0.006, 0.006, 1, 5);
  const top = height + 0.05;
  const posts: [number, number][] = [[-hs, -hs], [hs, -hs], [-hs, hs], [hs, hs], [0, hs], [0, -hs], [hs, 0], [-hs, 0]];
  for (const [x, z] of posts) {
    const p = new THREE.Mesh(pole, steel);
    p.scale.y = top;
    p.position.set(x, top / 2, z);
    scaffold.add(p);
  }
  const plank = mat('#B98A52');
  for (let y = 0.1; y < top; y += 0.1) {
    scaffold.add(bx(hs * 2, 0.006, 0.006, steel, 0, y, hs), bx(hs * 2, 0.006, 0.006, steel, 0, y, -hs));
    scaffold.add(bx(0.006, 0.006, hs * 2, steel, hs, y, 0), bx(0.006, 0.006, hs * 2, steel, -hs, y, 0));
    scaffold.add(bx(hs * 2, 0.005, 0.03, plank, 0, y - 0.004, hs + 0.012));
  }
  // Jaring hijau proyek di sisi belakang dan samping (setengah transparan).
  const net = mat('#2E7D4F', { transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const netBack = new THREE.Mesh(new THREE.PlaneGeometry(hs * 2, top), net);
  netBack.position.set(0, top / 2, -hs - 0.002);
  const netSide = new THREE.Mesh(new THREE.PlaneGeometry(hs * 2, top), net);
  netSide.rotation.y = Math.PI / 2;
  netSide.position.set(-hs - 0.002, top / 2, 0);
  scaffold.add(netBack, netSide);
  root.add(scaffold);

  // Papan proyek di sudut depan kanan, rendah supaya bangunan tetap terlihat.
  const sign = new THREE.Group();
  const [title, sub] = SIGNS[fx.key % SIGNS.length];
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.13), new THREE.MeshStandardMaterial({ map: makeTexture(384, 166, signDraw(title, sub, '#1F4E79', '#FFFFFF')), roughness: 0.8 }));
  board.position.set(0, 0.16, 0.004);
  sign.add(board, bx(0.32, 0.14, 0.006, mat('#1E2B30'), 0, 0.16, 0));
  sign.add(bx(0.01, 0.12, 0.01, steel, -0.12, 0.05, -0.004), bx(0.01, 0.12, 0.01, steel, 0.12, 0.05, -0.004));
  sign.position.set(hf * 0.55, 0, hf + 0.07);
  sign.rotation.y = -0.25;
  root.add(sign);

  // Crane menara di sudut belakang kiri, lengannya mengayun muatan ke atas bangunan.
  const crane = new THREE.Group();
  const yellow = mat('#F2C14E', { roughness: 0.55 });
  const craneH = Math.max(0.55, height * 1.7);
  crane.add(bx(0.03, craneH, 0.03, yellow, 0, craneH / 2, 0));
  for (let y = 0.06; y < craneH - 0.03; y += 0.07) crane.add(bx(0.034, 0.006, 0.034, mat('#C99A2E'), 0, y, 0));
  crane.add(bx(0.06, 0.02, 0.06, mat('#3A3F44'), 0, 0.01, 0));
  const jib = new THREE.Group();
  jib.position.y = craneH;
  const reach = half * 2 + 0.12;
  jib.add(bx(reach, 0.022, 0.022, yellow, reach / 2, 0, 0));
  jib.add(bx(0.2, 0.02, 0.02, yellow, -0.1, 0, 0));
  jib.add(bx(0.07, 0.05, 0.05, mat('#55625F'), -0.17, -0.02, 0));
  jib.add(bx(0.05, 0.045, 0.045, mat('#1E2B30'), 0.01, 0.03, 0)); // kabin
  jib.add(bx(0.012, 0.09, 0.012, yellow, 0, 0.06, 0));
  const trolley = new THREE.Group();
  trolley.position.x = reach * 0.6;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 4), mat('#1E2B30'));
  const load = bx(0.07, 0.035, 0.05, mat('#B5522F'), 0, 0, 0); // tumpukan bata
  trolley.add(bx(0.03, 0.012, 0.03, mat('#3A3F44'), 0, -0.016, 0), cable, load);
  jib.add(trolley);
  crane.add(jib);
  crane.position.set(-hf - 0.06, 0, -hf + 0.02);
  root.add(crane);

  // Debu proyek.
  const puffs: Site['puffs'] = [];
  const dust = new THREE.SphereGeometry(1, 8, 6);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(dust, new THREE.MeshStandardMaterial({ color: '#D9CFB8', transparent: true, opacity: 0, roughness: 1, depthWrite: false }));
    m.visible = false;
    root.add(m);
    puffs.push({ m, born: -1e9, x: 0, z: 0, big: false });
  }

  return { root, scaffold, fence, sign, crane, jib, trolley, cable, load, puffs, lastPuff: 0, burst: false, height, half, craneH };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };

export function BuildSite({ board }: { board: BoardModel }) {
  const fx = useDirector(s => s.site);
  const site = useRef<Site | null>(null);
  const building = useRef<{ obj: THREE.Object3D; base: number } | null>(null);

  useEffect(() => {
    if (!fx) return;
    const model = board.propertyTiles.get(fx.tile);
    if (!model) return;
    const s = buildSite(fx, 0.36 * (model.group.userData.tileW ?? 1));
    s.root.position.copy(model.slot.position);
    model.group.add(s.root);
    site.current = s;
    return () => {
      model.group.remove(s.root);
      disposeObject(s.root);
      site.current = null;
      const b = building.current;
      if (b) b.obj.scale.setScalar(b.base);
      building.current = null;
    };
  }, [fx, board]);

  useFrame(() => {
    const s = site.current;
    if (!fx || !s) return;
    const now = performance.now();
    const t = now - fx.start;
    const p = clamp01(t / fx.dur);
    const after = clamp01((t - fx.dur) / 650); // pembongkaran perancah

    // Pagar, papan, crane berdiri lebih dulu (selama kamera mendekat).
    const intro = clamp01((now - fx.created) / 450);
    const outro = 1 - smooth(after);
    s.fence.scale.set(1, Math.max(0.02, smooth(intro) * outro), 1);
    s.sign.scale.setScalar(Math.max(0.02, smooth(intro * 1.2) * outro));
    s.crane.scale.set(1, Math.max(0.02, smooth(intro) * (1 - smooth((t - fx.dur - 150) / 500))), 1);
    // Perancah naik mendahului bangunan, lalu dibongkar dari atas.
    s.scaffold.scale.set(1, Math.max(0.02, Math.min(1, 0.25 + p * 1.6) * outro), 1);
    s.scaffold.visible = intro >= 1;

    // Crane mengayun: angkat bata dari luar pagar, ayun ke atas bangunan, turunkan.
    const swing = Math.sin(now / 520);
    s.jib.rotation.y = -0.15 + swing * 0.75;
    s.trolley.position.x = (s.half * 2 + 0.12) * (0.55 + Math.sin(now / 410) * 0.18);
    const maxDrop = Math.max(0.1, s.craneH - s.height * p - 0.08);
    const drop = 0.06 + (0.5 + 0.5 * Math.sin(now / 300)) * (maxDrop - 0.06) * 0.8;
    s.cable.scale.y = drop;
    s.cable.position.y = -0.02 - drop / 2;
    s.load.position.y = -0.04 - drop;
    s.load.visible = p < 1;

    // Bangunan baru naik lantai demi lantai dengan hentakan kecil tiap lantai.
    if (t >= 0) {
      const model = board.propertyTiles.get(fx.tile);
      const obj = model?.slot.children[0];
      if (obj && building.current?.obj !== obj) building.current = { obj, base: (obj.userData.baseScale ??= obj.scale.x) };
      const b = building.current;
      if (b) {
        const floors = 2 + fx.level * 2;
        const q = p * floors;
        const i = Math.floor(q);
        const fr = q - i;
        const rise = p >= 1 ? 1 : (i + smooth(fr * 1.6)) / floors;
        const settle = after > 0 ? 1 + Math.sin(after * Math.PI) * 0.1 : 1;
        b.obj.scale.set(b.base, b.base * Math.max(0.03, rise) * settle, b.base);
      }
    }

    // Debu: kepulan kecil saat bekerja, satu ledakan besar saat perancah dibongkar.
    if (t > 0 && p < 1 && now - s.lastPuff > 170) {
      s.lastPuff = now;
      const puff = s.puffs.find(x => now - x.born > 800);
      if (puff) {
        const a = Math.random() * Math.PI * 2;
        Object.assign(puff, { born: now, x: Math.cos(a) * s.half * 0.9, z: Math.sin(a) * s.half * 0.9, big: false });
      }
    }
    if (after > 0 && !s.burst) {
      s.burst = true;
      s.puffs.forEach((puff, k) => {
        const a = (k / s.puffs.length) * Math.PI * 2;
        Object.assign(puff, { born: now + k * 15, x: Math.cos(a) * s.half * 1.1, z: Math.sin(a) * s.half * 1.1, big: true });
      });
    }
    for (const puff of s.puffs) {
      const age = (now - puff.born) / (puff.big ? 900 : 700);
      const live = age >= 0 && age < 1;
      puff.m.visible = live;
      if (!live) continue;
      const r = (puff.big ? 0.05 : 0.025) + age * (puff.big ? 0.09 : 0.05);
      puff.m.scale.setScalar(r);
      puff.m.position.set(puff.x * (1 + age * (puff.big ? 0.8 : 0.3)), 0.02 + age * (puff.big ? 0.12 : 0.18), puff.z * (1 + age * (puff.big ? 0.8 : 0.3)));
      (puff.m.material as THREE.MeshStandardMaterial).opacity = (1 - age) * (puff.big ? 0.75 : 0.55);
    }
  });

  return null;
}
