// ─── Model 3D prosedural "Tanah Air Mata" ────────────────────────────────────
// Semua builder mengembalikan THREE.Group biasa, sehingga bisa dipakai di
// galeri (Three murni) maupun di scene game (react-three-fiber: <primitive object={...} />).
// Konvensi: alas model berada di y = 0, bagian depan menghadap +z.

import * as THREE from 'three';
import {
  BOARD_TILES, PAWNS,
  type Corner, type FateCard, type PawnInfo, type Property, type SideKind,
} from '../content/gameContent';
import {
  CARD_TEX, KEEP_TEX, NOTE_TEX, banknoteBack, banknoteFrontSpec, deedSpec, drawBarrierStripes, drawBoardCenter, drawCornerTile, drawDeedBack, drawDieFace,
  drawFateBack, drawKeepBack, drawShutter, drawSpecialTile, fateCardSpec, keepCardSpec, propertyTileSpec,
  type DeckKind,
} from './art';
import { makeTexture, signDraw, type DrawFn, type TextureSpec } from './canvas';
import { denomination } from '../content/money';

// ── Helper mesh ──────────────────────────────────────────────────────────────
type ColorOrMat = string | THREE.Material;
type MatParams = THREE.MeshStandardMaterialParameters;

const M = (color: string, o: MatParams = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const matOf = (c: ColorOrMat, o?: MatParams): THREE.Material => (typeof c === 'string' ? M(c, o) : c);
const GOLD: MatParams = { metalness: 0.65, roughness: 0.28 };
const SKIN = '#C68A5B';

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const box = (w: number, h: number, d: number, c: ColorOrMat, x = 0, y = 0, z = 0, o?: MatParams) => mesh(new THREE.BoxGeometry(w, h, d), matOf(c, o), x, y, z);
const cyl = (rt: number, rb: number, h: number, c: ColorOrMat, x = 0, y = 0, z = 0, seg = 24, o?: MatParams) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), matOf(c, o), x, y, z);
const sph = (r: number, c: ColorOrMat, x = 0, y = 0, z = 0, o?: MatParams) => mesh(new THREE.SphereGeometry(r, 24, 16), matOf(c, o), x, y, z);

function prism(span: number, h: number, len: number, c: ColorOrMat, o?: MatParams): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(-span / 2, 0);
  s.lineTo(span / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  g.translate(0, 0, -len / 2);
  return mesh(g, matOf(c, o));
}

function label(w: number, h: number, draw: DrawFn, cw = 512, doubleSided = false): THREE.Mesh {
  const t = makeTexture(cw, Math.round((cw * h) / w), draw);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: doubleSided ? THREE.DoubleSide : THREE.FrontSide }),
  );
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ── Bangunan ─────────────────────────────────────────────────────────────────
export function createVacantLot(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(1.8, 0.08, 1.8, '#7FA65A', 0, 0.04, 0));
  g.add(box(0.8, 0.02, 0.55, '#9C7B55', 0.35, 0.09, 0.35));
  for (const [x, z] of [[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]]) g.add(box(0.06, 0.32, 0.06, '#ECE6D8', x, 0.24, z));
  g.add(box(1.7, 0.016, 0.016, '#D9433A', 0, 0.36, -0.85));
  g.add(box(1.7, 0.016, 0.016, '#D9433A', 0, 0.36, 0.85));
  g.add(box(0.016, 0.016, 1.7, '#D9433A', -0.85, 0.36, 0));
  g.add(box(0.016, 0.016, 1.7, '#D9433A', 0.85, 0.36, 0));
  g.add(box(0.05, 0.72, 0.05, '#6B4A2F', -0.4, 0.44, 0.15));
  const sign = label(0.74, 0.44, signDraw('DIJUAL', 'tanpa perantara*', '#FFFFFF', '#C2392C'));
  sign.position.set(-0.4, 0.74, 0.18);
  g.add(sign);
  const rnd = seededRandom(3);
  for (let i = 0; i < 14; i++) g.add(mesh(new THREE.ConeGeometry(0.035, 0.13, 5), M('#5C8A3E'), (rnd() - 0.5) * 1.5, 0.145, (rnd() - 0.5) * 1.5));
  return g;
}

export function createKontrakan(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(2.0, 0.06, 1.35, '#B9B2A4', 0, 0.03, 0.05));
  ['#E8C07D', '#9FC2B5', '#E3A3A0'].forEach((c, i) => {
    const x = (i - 1) * 0.62;
    g.add(box(0.6, 0.62, 0.85, c, x, 0.37, 0));
    g.add(box(0.17, 0.34, 0.02, '#7A5233', x - 0.11, 0.23, 0.435));
    g.add(box(0.17, 0.15, 0.02, '#CFE6EE', x + 0.13, 0.4, 0.435));
    g.add(box(0.21, 0.025, 0.03, '#FFFFFF', x + 0.13, 0.49, 0.44));
  });
  const roof = prism(1.06, 0.36, 2.0, '#B5523B');
  roof.rotation.y = Math.PI / 2;
  roof.position.y = 0.68;
  g.add(roof);
  g.add(cyl(0.11, 0.11, 0.26, '#E8812B', 0.62, 0.95, -0.08));
  g.add(box(0.26, 0.04, 0.26, '#CFC8B9', 0.62, 0.81, -0.08));
  g.add(box(0.04, 0.5, 0.04, '#6B4A2F', -0.92, 0.3, 0.6));
  const sign = label(0.46, 0.26, signDraw('TERIMA KOS', 'bulanan · no debat', '#F7F3E8', '#1E2B30'));
  sign.position.set(-0.92, 0.58, 0.63);
  g.add(sign);
  return g;
}

export function createRuko(): THREE.Group {
  const g = new THREE.Group();
  const W = 1.9, D = 1.1;
  g.add(box(W, 1.5, D, '#E3DED2', 0, 0.75, 0));
  g.add(box(W + 0.04, 0.08, D + 0.04, '#CFC8B9', 0, 1.54, 0));
  g.add(box(W + 0.02, 0.05, D + 0.02, '#CFC8B9', 0, 0.78, 0));
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.6;
    const shutter = label(0.5, 0.56, drawShutter, 256);
    shutter.position.set(x, 0.32, D / 2 + 0.006);
    g.add(shutter);
    g.add(box(0.36, 0.32, 0.02, '#BFDDE6', x, 1.1, D / 2 + 0.01));
    g.add(box(0.42, 0.03, 0.05, '#FFFFFF', x, 0.93, D / 2 + 0.02));
  }
  const awning = box(W + 0.06, 0.035, 0.36, '#2F7D6D', 0, 0.72, D / 2 + 0.15);
  awning.rotation.x = 0.28;
  g.add(awning);
  const sign = label(1.66, 0.26, signDraw('TOKO SEJAHTERA ABADI', 'buka tutup sesuka hati', '#C2392C', '#FFFFFF'));
  sign.position.set(0, 1.38, D / 2 + 0.012);
  g.add(sign);
  g.add(box(0.28, 0.2, 0.14, '#F2F2F2', W / 2 + 0.08, 1.1, 0.1));
  g.add(cyl(0.06, 0.06, 0.02, '#9AA3A6', W / 2 + 0.08, 1.1, 0.18, 16).rotateX(Math.PI / 2));
  return g;
}

export function createRumahSultan(): THREE.Group {
  const g = new THREE.Group();
  const wall = '#F6F0E4';
  g.add(box(2.4, 0.12, 2.0, '#EDE8DF', 0, 0.06, 0));
  g.add(box(1.9, 1.0, 1.1, wall, 0, 0.62, -0.25));
  g.add(box(1.2, 0.5, 0.8, wall, 0, 1.37, -0.3));
  for (const x of [-0.75, -0.25, 0.25, 0.75]) {
    g.add(cyl(0.06, 0.07, 1.0, '#FFFFFF', x, 0.62, 0.48, 16));
    g.add(box(0.16, 0.05, 0.16, '#E7D8A8', x, 1.14, 0.48));
  }
  g.add(box(1.8, 0.06, 0.46, wall, 0, 1.17, 0.42));
  const pediment = prism(1.9, 0.32, 0.44, '#D4AF37', GOLD);
  pediment.position.set(0, 1.2, 0.42);
  g.add(pediment);
  g.add(mesh(new THREE.SphereGeometry(0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M('#D4AF37', GOLD), 0, 1.62, -0.3));
  g.add(cyl(0.02, 0.02, 0.26, '#D4AF37', 0, 2.06, -0.3, 8, GOLD));
  for (const x of [-0.62, 0.62]) g.add(box(0.24, 0.36, 0.02, '#9CC7D6', x, 0.66, 0.306));
  g.add(box(0.32, 0.52, 0.02, '#8C5A2B', 0, 0.38, 0.306));
  g.add(box(0.36, 0.03, 0.03, '#D4AF37', 0, 0.66, 0.315, GOLD));
  for (let i = 0; i < 12; i++) g.add(cyl(0.014, 0.014, 0.3, '#D4AF37', -1.1 + i * 0.2, 0.27, 0.93, 6, GOLD));
  g.add(box(2.24, 0.03, 0.03, '#D4AF37', 0, 0.41, 0.93, GOLD));
  for (const x of [-1.0, 1.0]) {
    g.add(box(0.18, 0.16, 0.18, '#E8E2D6', x, 0.2, 0.68));
    g.add(sph(0.09, '#D4AF37', x, 0.37, 0.68, GOLD));
  }
  const car = new THREE.Group();
  car.add(box(0.52, 0.1, 0.25, '#B3122E', 0, 0.13, 0, { metalness: 0.5, roughness: 0.3 }));
  car.add(box(0.26, 0.08, 0.21, '#1B1B1B', -0.04, 0.22, 0));
  for (const [x, z] of [[0.17, 0.13], [-0.17, 0.13], [0.17, -0.13], [-0.17, -0.13]]) car.add(cyl(0.055, 0.055, 0.04, '#111', x, 0.08, z, 16).rotateX(Math.PI / 2));
  car.position.set(0.5, 0.06, 0.7);
  car.rotation.y = -0.25;
  g.add(car);
  return g;
}

/** Level 0 = tanah kosong, 1 = Kontrakan, 2 = Ruko, 3 = Rumah Sultan. */
export function createBuilding(level: number): THREE.Group {
  return [createVacantLot, createKontrakan, createRuko, createRumahSultan][level]();
}

export function createTollGate(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(2.7, 0.04, 1.7, '#3A3F44', 0, 0.02, 0));
  for (let z = -0.7; z <= 0.7; z += 0.35) {
    g.add(box(0.05, 0.006, 0.18, '#F2F2F2', 0, 0.045, z));
    g.add(box(0.05, 0.006, 0.18, '#F2F2F2', 0.9, 0.045, z));
  }
  const stripes = new THREE.MeshStandardMaterial({ map: makeTexture(256, 16, drawBarrierStripes), roughness: 0.6 });
  for (const bx of [-0.45, 0.45]) {
    g.add(box(0.38, 0.08, 1.1, '#E5C85A', bx, 0.08, 0));
    g.add(box(0.3, 0.56, 0.5, '#E7E2D3', bx, 0.4, 0));
    g.add(box(0.02, 0.2, 0.32, '#9CC7D6', bx + 0.16, 0.5, 0));
    g.add(box(0.34, 0.04, 0.54, '#1F6F50', bx, 0.7, 0));
    const pivot = new THREE.Group();
    pivot.position.set(bx + 0.2, 0.42, 0.38);
    pivot.add(box(0.78, 0.035, 0.035, stripes, 0.39, 0, 0));
    pivot.rotation.z = 0.08;
    g.add(pivot);
  }
  for (const [x, z] of [[-1.25, -0.35], [-1.25, 0.35], [1.25, -0.35], [1.25, 0.35]]) g.add(cyl(0.05, 0.05, 1.12, '#B9B9B9', x, 0.6, z, 12));
  g.add(box(2.8, 0.1, 1.0, '#1F6F50', 0, 1.2, 0));
  const sign = label(1.7, 0.24, signDraw('GERBANG TOL', 'tarif naik tiap tahun', '#1F6F50', '#FFFFFF'));
  sign.position.set(0, 1.2, 0.506);
  g.add(sign);
  return g;
}

export function createKasNegara(): THREE.Group {
  const g = new THREE.Group();
  const steel = M('#2F4F45', { metalness: 0.5, roughness: 0.42 });
  for (const [x, z] of [[-0.45, -0.38], [0.45, -0.38], [-0.45, 0.38], [0.45, 0.38]]) g.add(box(0.1, 0.06, 0.1, '#1E2B30', x, 0.03, z));
  g.add(box(1.1, 1.2, 1.0, steel, 0, 0.66, 0));
  g.add(box(0.92, 1.02, 0.03, '#3A6152', 0, 0.66, 0.515, { metalness: 0.5, roughness: 0.4 }));
  g.add(cyl(0.15, 0.15, 0.06, '#C9A227', 0.16, 0.74, 0.55, 32, GOLD).rotateX(Math.PI / 2));
  g.add(box(0.02, 0.1, 0.02, '#1E2B30', 0.16, 0.8, 0.585));
  g.add(box(0.05, 0.32, 0.06, '#C9A227', -0.28, 0.62, 0.56, GOLD));
  const sign = label(0.62, 0.16, signDraw('KAS NEGARA', 'isi tidak dijamin', '#C9A227', '#1E2B30'));
  sign.position.set(0, 1.06, 0.532);
  g.add(sign);
  const bill = box(0.3, 0.006, 0.14, '#8CC084', 0.47, 0.36, 0.56);
  bill.rotation.z = -0.4;
  g.add(bill);
  const stack = (x: number, z: number, n: number) => {
    for (let i = 0; i < n; i++) {
      g.add(box(0.34, 0.07, 0.17, '#8CC084', x, 0.035 + i * 0.072, z));
      g.add(box(0.06, 0.072, 0.175, '#F4F1E8', x, 0.035 + i * 0.072, z));
    }
  };
  stack(0.85, 0.2, 4);
  stack(0.8, -0.15, 2);
  return g;
}

/** Jalur Tikus: lubang gorong-gorong dengan tikus mengintip (di tengah papan, di luar lintasan). */
export function createJalurTikus(): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(1.0, 1.05, 0.1, '#7D8588', 0, 0.05, 0, 40));
  g.add(cyl(0.56, 0.56, 0.03, '#3A3F44', 0, 0.115, 0, 32));
  g.add(cyl(0.48, 0.48, 0.035, '#0E1214', 0, 0.12, 0, 32));
  // Tutup gorong-gorong yang digeser
  const cover = new THREE.Group();
  cover.add(cyl(0.42, 0.42, 0.05, '#5F6669', 0, 0.125, 0, 32, { metalness: 0.4, roughness: 0.5 }));
  for (let i = -2; i <= 2; i++) cover.add(box(0.6 - Math.abs(i) * 0.1, 0.012, 0.04, '#4B5154', 0, 0.156, i * 0.13));
  cover.position.set(0.55, 0.02, 0.55);
  cover.rotation.set(0.12, 0.4, -0.1);
  g.add(cover);
  // Tikus mengintip dari lubang
  const ratGray = '#8A8F93', ratPink = '#E98FA6';
  const rat = new THREE.Group();
  const body = sph(0.2, ratGray, 0, 0.12, 0);
  body.scale.set(1, 0.8, 1.3);
  rat.add(body);
  rat.add(sph(0.13, ratGray, 0, 0.24, 0.2));
  rat.add(sph(0.06, ratPink, -0.08, 0.36, 0.17));
  rat.add(sph(0.06, ratPink, 0.08, 0.36, 0.17));
  rat.add(sph(0.025, '#111', -0.05, 0.27, 0.32));
  rat.add(sph(0.025, '#111', 0.05, 0.27, 0.32));
  rat.add(sph(0.03, ratPink, 0, 0.23, 0.34));
  const tail = mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 24, Math.PI), M(ratPink), 0, 0.12, -0.25);
  tail.rotation.y = Math.PI / 2;
  rat.add(tail);
  rat.position.set(-0.05, 0.08, -0.05);
  rat.rotation.y = 0.5;
  g.add(rat);
  // Papan petunjuk
  g.add(box(0.05, 0.9, 0.05, '#6B4A2F', -0.62, 0.55, -0.45));
  const sign = label(0.8, 0.3, signDraw('JALUR TIKUS', 'bebas turun di mana saja', '#F2C14E', '#1E2B30'));
  sign.position.set(-0.62, 0.92, -0.42);
  g.add(sign);
  return g;
}

// ── Pion ─────────────────────────────────────────────────────────────────────
// group.userData.blink berisi material yang perlu berkedip (lampu sein emak-emak).

function pawnBase(g: THREE.Group, color: string): void {
  g.add(cyl(0.42, 0.46, 0.1, color, 0, 0.05, 0, 40, { roughness: 0.4 }));
  g.add(cyl(0.35, 0.35, 0.012, '#F7F4EC', 0, 0.106, 0, 40));
}

function person(g: THREE.Group, top: ColorOrMat, opt: { hair?: boolean; hairColor?: string } = {}): number {
  const y = 0.11;
  g.add(mesh(new THREE.CapsuleGeometry(0.2, 0.32, 6, 16), matOf(top), 0, y + 0.36, 0));
  const hy = y + 0.86;
  g.add(sph(0.17, SKIN, 0, hy, 0));
  if (opt.hair !== false) {
    g.add(mesh(new THREE.SphereGeometry(0.178, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), M(opt.hairColor ?? '#2A2320'), 0, hy + 0.012, -0.012));
  }
  g.add(sph(0.022, '#1B1B1B', -0.06, hy + 0.02, 0.156));
  g.add(sph(0.022, '#1B1B1B', 0.06, hy + 0.02, 0.156));
  return hy;
}

function pawnOjol(c: string): THREE.Group {
  const g = new THREE.Group();
  pawnBase(g, c);
  const hy = person(g, c, { hair: false });
  g.add(cyl(0.207, 0.207, 0.035, '#E9F07A', 0, 0.47, 0));
  g.add(mesh(new THREE.SphereGeometry(0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), M('#F4F4F4', { roughness: 0.3 }), 0, hy + 0.01, 0));
  g.add(box(0.25, 0.07, 0.04, '#1B1B1B', 0, hy + 0.035, 0.165));
  g.add(box(0.38, 0.38, 0.32, '#E8553D', 0, 0.63, -0.34));
  g.add(box(0.39, 0.02, 0.33, '#B83A26', 0, 0.83, -0.34));
  return g;
}

function pawnPNS(c: string): THREE.Group {
  const g = new THREE.Group();
  pawnBase(g, c);
  const hy = person(g, '#B79C6B');
  g.add(cyl(0.13, 0.14, 0.11, '#1B1B1B', 0, hy + 0.17, 0));
  g.add(box(0.05, 0.22, 0.02, '#1B1B1B', 0, 0.66, 0.2));
  g.add(box(0.08, 0.03, 0.01, '#FFFFFF', 0.11, 0.74, 0.196));
  g.add(box(0.04, 0.3, 0.24, '#2F6FB0', 0.25, 0.46, 0.06));
  g.add(cyl(0.05, 0.06, 0.07, '#3A2A20', -0.26, 0.15, 0.12, 16));
  g.add(cyl(0.025, 0.025, 0.08, '#3A2A20', -0.26, 0.23, 0.12, 8));
  return g;
}

function pawnMahasiswa(c: string): THREE.Group {
  const g = new THREE.Group();
  pawnBase(g, c);
  const hy = person(g, c);
  g.add(box(0.3, 0.38, 0.16, '#34495E', 0, 0.56, -0.25));
  for (let i = 0; i < 6; i++) {
    const paper = box(0.27, 0.012, 0.35, '#FFFFFF', 0, 0.5 + i * 0.016, 0.3);
    paper.rotation.y = i % 2 ? 0.05 : -0.04;
    g.add(paper);
  }
  g.add(box(0.12, 0.003, 0.02, '#D9433A', 0.03, 0.6, 0.32));
  for (const x of [-0.065, 0.065]) g.add(mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 20), M('#1B1B1B'), x, hy + 0.02, 0.165));
  g.add(box(0.04, 0.01, 0.01, '#1B1B1B', 0, hy + 0.025, 0.17));
  return g;
}

function pawnEmak(c: string): THREE.Group {
  const g = new THREE.Group();
  pawnBase(g, c);
  const gamis = '#7A1E48';
  for (const z of [0.3, -0.3]) g.add(cyl(0.12, 0.12, 0.07, '#1B1B1B', 0, 0.22, z, 20).rotateZ(Math.PI / 2));
  g.add(box(0.22, 0.08, 0.6, '#EDE6DA', 0, 0.27, 0));
  g.add(box(0.26, 0.17, 0.32, c, 0, 0.36, -0.17));
  g.add(box(0.24, 0.06, 0.34, '#2B2B2B', 0, 0.47, -0.15));
  g.add(box(0.26, 0.44, 0.07, c, 0, 0.5, 0.26));
  g.add(cyl(0.025, 0.025, 0.3, '#555', 0, 0.78, 0.29, 8));
  g.add(box(0.44, 0.03, 0.03, '#2B2B2B', 0, 0.93, 0.29));
  g.add(sph(0.05, '#FFF7D6', 0, 0.64, 0.3, { emissive: '#FFF2B0', emissiveIntensity: 0.4 }));
  const sein = new THREE.MeshStandardMaterial({ color: '#FF9F1C', emissive: '#FF8A00', emissiveIntensity: 1 });
  g.add(sph(0.035, sein, -0.17, 0.9, 0.3));
  g.add(sph(0.035, '#5A4630', 0.17, 0.9, 0.3));
  g.userData.blink = [sein];
  g.add(mesh(new THREE.CapsuleGeometry(0.16, 0.24, 6, 16), M(gamis), 0, 0.78, -0.1));
  for (const x of [-0.17, 0.17]) g.add(box(0.06, 0.06, 0.36, gamis, x, 0.9, 0.1));
  g.add(mesh(new THREE.ConeGeometry(0.24, 0.32, 24), M(c), 0, 0.98, -0.1));
  g.add(sph(0.19, c, 0, 1.13, -0.11));
  g.add(sph(0.145, SKIN, 0, 1.13, -0.03));
  g.add(sph(0.02, '#1B1B1B', -0.05, 1.15, 0.105));
  g.add(sph(0.02, '#1B1B1B', 0.05, 1.15, 0.105));
  return g;
}

function pawnBuzzer(c: string): THREE.Group {
  const g = new THREE.Group();
  pawnBase(g, c);
  const hy = person(g, '#3D3D4E', { hairColor: '#1B1B1B' });
  g.add(mesh(new THREE.SphereGeometry(0.2, 24, 16, Math.PI * 0.15, Math.PI * 1.7, 0, Math.PI * 0.62), M('#3D3D4E'), 0, hy + 0.01, -0.02).rotateY(Math.PI / 2));
  const screen = new THREE.MeshStandardMaterial({ color: '#112233', emissive: '#5BC0EB', emissiveIntensity: 0.8 });
  const phone = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
    const body = box(0.13, 0.22, 0.02, '#1B1B1B', x, y, z);
    body.rotation.set(rx, ry, rz);
    g.add(body);
    const s = mesh(new THREE.PlaneGeometry(0.11, 0.19), screen, x, y, z);
    s.rotation.set(rx, ry, rz);
    s.translateZ(0.011);
    g.add(s);
  };
  phone(0.17, 0.76, 0.24, -0.3, 0.2, 0);
  phone(-0.2, 0.58, 0.22, -0.3, -0.35, 0);
  phone(0.32, 1.18, 0, 0, 0, 0.3);
  const bubble = label(0.66, 0.2, signDraw('1.000 AKUN', 'semua bot', c, '#FFFFFF'), 512, true);
  bubble.position.set(-0.05, 1.46, 0);
  g.add(bubble);
  return g;
}

function pawnSultan(c: string): THREE.Group {
  const g = new THREE.Group();
  pawnBase(g, c);
  const hy = person(g, M(c, GOLD));
  g.add(box(0.3, 0.06, 0.04, '#111', 0, hy + 0.025, 0.16));
  const chain = mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 32), M('#E8C547', GOLD), 0, 0.8, 0.02);
  chain.rotation.x = Math.PI / 2 - 0.35;
  g.add(chain);
  g.add(cyl(0.014, 0.014, 0.42, '#2B2B2B', 0, 0.32, -0.33, 8));
  g.add(mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 48), new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.9 }), 0, 0.95, -0.33));
  return g;
}

const PAWN_BUILDERS: Record<PawnInfo['id'], (color: string) => THREE.Group> = {
  ojol: pawnOjol, pns: pawnPNS, mahasiswa: pawnMahasiswa, emak: pawnEmak, buzzer: pawnBuzzer, sultan: pawnSultan,
};

export function createPawn(id: PawnInfo['id']): THREE.Group {
  const info = PAWNS.find(p => p.id === id);
  if (!info) throw new Error(`Pion ${id} tidak dikenal`);
  return PAWN_BUILDERS[id](info.color);
}

/** Material yang perlu dikedipkan per frame (mis. lampu sein). */
export function collectBlinkMaterials(root: THREE.Object3D): THREE.MeshStandardMaterial[] {
  const out: THREE.MeshStandardMaterial[] = [];
  root.traverse(o => {
    const blink = o.userData.blink as THREE.MeshStandardMaterial[] | undefined;
    if (blink) out.push(...blink);
  });
  return out;
}

// ── Dadu ─────────────────────────────────────────────────────────────────────
export type DieKind = 'jalan' | 'nasib';

/** Dadu 0,7 unit. Muka +y menampilkan angka 1. Dadu Nasib: warna titik = tingkat dampak. */
export function createDie(kind: DieKind): THREE.Group {
  const g = new THREE.Group();
  const faceOrder = [3, 4, 1, 6, 2, 5]; // +x, -x, +y, -y, +z, -z
  const mats = faceOrder.map(v => {
    let bg = '#FBFAF6', pip = '#1E2B30';
    if (kind === 'nasib') {
      bg = '#1E2B30';
      pip = v <= 2 ? '#EA6050' : v <= 4 ? '#F2C14E' : '#5FBF77';
    }
    return new THREE.MeshStandardMaterial({ roughness: 0.35, map: makeTexture(256, 256, drawDieFace(v, bg, pip)) });
  });
  const m = mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), mats, 0, 0.35, 0);
  g.add(m);
  return g;
}

// ── Kartu ────────────────────────────────────────────────────────────────────
export interface CardModel {
  group: THREE.Group;
  /** Ganti gambar muka kartu. */
  setFace: (face: TextureSpec) => void;
}

function createCard(w: number, h: number, face: TextureSpec, back: DrawFn, texW: number, texH: number): CardModel {
  const side = M('#F4F1E8', { roughness: 0.6 });
  const faceMat = new THREE.MeshStandardMaterial({ map: makeTexture(texW, texH, face), roughness: 0.55 });
  const backMat = new THREE.MeshStandardMaterial({ map: makeTexture(texW, texH, back), roughness: 0.55 });
  const m = mesh(new THREE.BoxGeometry(w, 0.03, h), [side, side, faceMat, backMat, side, side], 0, 0.015, 0);
  const group = new THREE.Group();
  group.add(m);
  return {
    group,
    setFace: next => {
      faceMat.map?.dispose();
      faceMat.map = makeTexture(texW, texH, next);
      faceMat.needsUpdate = true;
    },
  };
}

export function createFateCard(kind: DeckKind, card: FateCard): CardModel {
  return createCard(1.3, 1.9, fateCardSpec(kind, card), drawFateBack(kind), CARD_TEX.w, CARD_TEX.h);
}

export function createDeedCard(p: Property): CardModel {
  return createCard(1.3, 1.9, deedSpec(p), drawDeedBack, CARD_TEX.w, CARD_TEX.h);
}

export function createKeepCard(code: string, name: string, effect: string): CardModel {
  return createCard(0.95, 1.35, keepCardSpec(code, name, effect), drawKeepBack, KEEP_TEX.w, KEEP_TEX.h);
}

// ── Uang kertas ──────────────────────────────────────────────────────────────
export const NOTE_SIZE = { w: 1.4, h: 0.64, t: 0.008 };

const noteMaterialCache = new Map<number, THREE.Material[]>();

/**
 * Material uang kertas per pecahan, dipakai bersama oleh semua lembar
 * (tumpukan ratusan lembar tetap ringan). Ditandai `shared` agar tidak ikut di-dispose.
 */
export function banknoteMaterials(value: number): THREE.Material[] {
  let mats = noteMaterialCache.get(value);
  if (!mats) {
    const d = denomination(value);
    const edge = M(d.color, { roughness: 0.8 });
    const front = new THREE.MeshStandardMaterial({ map: makeTexture(NOTE_TEX.w, NOTE_TEX.h, banknoteFrontSpec(d)), roughness: 0.75 });
    const back = new THREE.MeshStandardMaterial({ map: makeTexture(NOTE_TEX.w, NOTE_TEX.h, banknoteBack(d)), roughness: 0.75 });
    mats = [edge, edge, front, back, edge, edge];
    for (const m of mats) m.userData.shared = true;
    noteMaterialCache.set(value, mats);
  }
  return mats;
}

const noteGeometry = new THREE.BoxGeometry(NOTE_SIZE.w, NOTE_SIZE.t, NOTE_SIZE.h);
noteGeometry.userData.shared = true;

/** Satu lembar uang (panjang di sumbu x), alas di y = 0. */
export function createBanknote(value: number): THREE.Mesh {
  const m = new THREE.Mesh(noteGeometry, banknoteMaterials(value));
  m.position.y = NOTE_SIZE.t / 2;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Segepok uang dengan kertas pengikat. */
export function createMoneyBundle(value: number, count = 20): THREE.Group {
  const g = new THREE.Group();
  const d = denomination(value);
  const h = count * NOTE_SIZE.t;
  g.add(box(NOTE_SIZE.w * 0.995, h - NOTE_SIZE.t, NOTE_SIZE.h * 0.995, d.color, 0, (h - NOTE_SIZE.t) / 2, 0, { roughness: 0.9 }));
  const top = createBanknote(value);
  top.position.y = h - NOTE_SIZE.t / 2;
  g.add(top);
  g.add(box(0.22, h + 0.012, NOTE_SIZE.h + 0.012, '#F4F1E8', 0, h / 2, 0));
  const tag = label(0.2, 0.1, signDraw(`${d.numeral} ${d.unit}`, null, '#F4F1E8', d.ink), 256);
  tag.rotation.x = -Math.PI / 2;
  tag.position.set(0, h + 0.008, 0);
  g.add(tag);
  return g;
}

/** Loket teller Bank Patungan (tempat bayar ke bank & tukar uang). */
export function createBankCounter(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(2.2, 0.9, 0.7, '#2B4C7E', 0, 0.45, 0));
  g.add(box(2.3, 0.06, 0.8, '#E7E2D3', 0, 0.93, 0));
  const glass = new THREE.MeshStandardMaterial({ color: '#CFE6EE', transparent: true, opacity: 0.35, roughness: 0.1 });
  g.add(box(2.1, 0.7, 0.03, glass, 0, 1.31, -0.15));
  for (const x of [-1.07, 1.07]) g.add(box(0.05, 0.75, 0.05, '#A7B0B2', x, 1.33, -0.15));
  g.add(box(0.5, 0.12, 0.06, '#F4F1E8', 0, 1.0, 0.2));
  g.add(box(0.05, 0.5, 0.05, '#A7B0B2', -0.9, 1.9, -0.15));
  g.add(box(0.05, 0.5, 0.05, '#A7B0B2', 0.9, 1.9, -0.15));
  const sign = label(2.1, 0.34, signDraw('BANK PATUNGAN', 'biaya admin menyusul', '#2B4C7E', '#FFFFFF'));
  sign.position.set(0, 2.05, -0.12);
  g.add(sign);
  const bell = cyl(0.07, 0.09, 0.06, '#C9A227', 0.7, 0.99, 0.15, 16, GOLD);
  g.add(bell);
  return g;
}

// ── Petak ────────────────────────────────────────────────────────────────────
const TILE_HEIGHT = 0.12;

function flatTile(texture: THREE.Texture, W: number, D: number): THREE.Group {
  const g = new THREE.Group();
  g.add(box(W, TILE_HEIGHT, D, '#E6DFCD', 0, TILE_HEIGHT / 2, 0));
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, D * 0.97), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.75 }));
  top.rotation.x = -Math.PI / 2; // atas kanvas menghadap -z (ke tengah papan)
  top.position.y = TILE_HEIGHT + 0.002;
  top.receiveShadow = true;
  g.add(top);
  return g;
}

export interface PropertyTileModel {
  group: THREE.Group;
  /** Wadah bangunan (dipakai untuk animasi muncul). */
  slot: THREE.Group;
  level: number;
  setLevel: (level: number) => void;
}

export function createPropertyTile(p: Property, W = 1, D = 1.55): PropertyTileModel {
  const texH = Math.round((256 * D) / W);
  const group = flatTile(makeTexture(256, texH, propertyTileSpec(p, 256, texH)), W, D);
  group.userData.tileW = W;
  const slot = new THREE.Group();
  slot.position.set(0, TILE_HEIGHT, -D / 2 + D * 0.13); // di atas pita warna wilayah
  group.add(slot);
  const model: PropertyTileModel = {
    group,
    slot,
    level: 0,
    setLevel(level) {
      slot.clear();
      if (level > 0) {
        const b = createBuilding(level);
        b.scale.setScalar(0.36 * W);
        slot.add(b);
      }
      model.level = level;
    },
  };
  return model;
}

export function createSpecialTile(kind: SideKind, W = 1, D = 1.55): THREE.Group {
  return flatTile(makeTexture(256, Math.round((256 * D) / W), drawSpecialTile(kind)), W, D);
}

export function createCornerTile(corner: Corner, R = 1.05): THREE.Group {
  const H = 0.14;
  const g = new THREE.Group();
  g.add(cyl(R, R, H, corner.color, 0, H / 2, 0, 6));
  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(R * 2, R * 2),
    new THREE.MeshStandardMaterial({ map: makeTexture(512, 512, drawCornerTile(corner)), transparent: true, alphaTest: 0.5, roughness: 0.75 }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = H + 0.003;
  top.receiveShadow = true;
  g.add(top);
  return g;
}

// ── Papan ────────────────────────────────────────────────────────────────────
export const BOARD_RADIUS = 9;
const TILE_W = 0.86;
const TILE_D = 1.5;
/** Jarak dari titik sudut heksagon ke awal petak pertama di sisi itu. */
const CORNER_ALLOWANCE = 1.3;
/** Pusat petak sudut, diukur dari titik sudut heksagon ke arah tengah papan. */
const CORNER_INSET = TILE_D / 2 / Math.sin(Math.PI / 3);
/**
 * Radius petak sudut. Proyeksi pusatnya ke sisi papan = CORNER_INSET·cos60°,
 * jadi sudut aman tidak menyentuh petak sisi selama proyeksi + radius < CORNER_ALLOWANCE.
 */
const CORNER_RADIUS = CORNER_ALLOWANCE - CORNER_INSET * 0.5 - 0.04;

/** Posisi Jalur Tikus di tengah papan (di luar lintasan); pion yang masuk ditaruh di sini. */
export const JALUR_TIKUS_POSITION = new THREE.Vector3(2.6, 0.004, 1.9);

export interface TileTransform {
  index: number;
  position: THREE.Vector3; // pusat petak, di permukaan papan (y = 0)
  rotationY: number;       // +z lokal menghadap keluar papan
  isCorner: boolean;
}

/**
 * Posisi & orientasi ke-48 petak pada papan heksagon (searah jarum jam dari Hari Gajian).
 * Dipakai papan 3D dan nanti juga untuk menaruh/menggerakkan pion di game.
 */
export function computeBoardLayout(R = BOARD_RADIUS): TileTransform[] {
  const w = (R - 2 * CORNER_ALLOWANCE) / 7;
  const vertex = (i: number) => {
    const a = ((210 - 60 * i) * Math.PI) / 180;
    return new THREE.Vector3(R * Math.cos(a), 0, -R * Math.sin(a));
  };
  const out: TileTransform[] = [];
  for (let s = 0; s < 6; s++) {
    const v0 = vertex(s), v1 = vertex(s + 1);
    const dir = v1.clone().sub(v0).normalize();
    const mid = v0.clone().add(v1).multiplyScalar(0.5);
    const inward = new THREE.Vector3(-dir.z, 0, dir.x);
    if (inward.dot(mid) > 0) inward.negate();
    let phi = Math.atan2(-dir.z, dir.x);
    if (new THREE.Vector3(Math.sin(phi), 0, Math.cos(phi)).dot(inward) > 0) phi += Math.PI;

    const outward = v0.clone().normalize();
    out.push({
      index: s * 8,
      position: v0.clone().addScaledVector(outward, -CORNER_INSET),
      rotationY: Math.atan2(outward.x, outward.z),
      isCorner: true,
    });
    for (let k = 0; k < 7; k++) {
      out.push({
        index: s * 8 + 1 + k,
        position: v0.clone().addScaledVector(dir, CORNER_ALLOWANCE + w * (k + 0.5)).addScaledVector(inward, TILE_D / 2),
        rotationY: phi,
        isCorner: false,
      });
    }
  }
  return out;
}

/** Ubah titik lokal petak (x sepanjang sisi, z keluar papan) ke koordinat papan. */
export function tileLocalToBoard(t: TileTransform, x: number, z: number): THREE.Vector3 {
  return new THREE.Vector3(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), t.rotationY).add(t.position);
}

/**
 * Posisi pion ke-`slot` dari `total` pion yang berdiri di satu petak, tanpa saling tumpuk.
 * Petak sisi: grid 2 kolom di bagian luar petak (pita warna tetap terlihat).
 * Petak sudut: melingkar.
 */
export function pawnSlotPosition(t: TileTransform, slot: number, total: number): THREE.Vector3 {
  if (t.isCorner) {
    if (total === 1) return t.position.clone();
    const a = (slot / total) * Math.PI * 2;
    return tileLocalToBoard(t, Math.cos(a) * CORNER_RADIUS * 0.5, Math.sin(a) * CORNER_RADIUS * 0.5);
  }
  const cols = total === 1 ? 1 : 2;
  const rows = Math.ceil(total / cols);
  const col = slot % cols, row = Math.floor(slot / cols);
  const x = cols === 1 ? 0 : (col - 0.5) * TILE_W * 0.45;
  const z = TILE_D * 0.12 + (row - (rows - 1) / 2) * TILE_D * 0.22;
  return tileLocalToBoard(t, x, z);
}

export interface BoardModel {
  group: THREE.Group;
  layout: TileTransform[];
  propertyTiles: Map<number, PropertyTileModel>; // index petak → model (untuk pasang bangunan)
  /** Pelat judul di tengah (bisa diputar menghadap kamera). */
  center: THREE.Mesh;
}

export function createBoard(options: { withPawns?: boolean } = {}): BoardModel {
  const R = BOARD_RADIUS;
  const g = new THREE.Group();
  g.add(cyl(R + 0.45, R + 0.55, 0.24, '#E3D9C0', 0, -0.12, 0, 6));

  const apothem = R * Math.cos(Math.PI / 6) - TILE_D - 0.18;
  const centerR = apothem / Math.cos(Math.PI / 6);
  const center = new THREE.Mesh(
    new THREE.PlaneGeometry(centerR * 2, centerR * 2),
    new THREE.MeshStandardMaterial({ map: makeTexture(1024, 1024, drawBoardCenter), transparent: true, alphaTest: 0.5, roughness: 0.8 }),
  );
  center.rotation.x = -Math.PI / 2;
  center.position.y = 0.004;
  center.receiveShadow = true;
  g.add(center);

  const layout = computeBoardLayout(R);
  const propertyTiles = new Map<number, PropertyTileModel>();
  for (const t of layout) {
    const tile = BOARD_TILES[t.index];
    let obj: THREE.Group;
    if (tile.kind === 'corner') obj = createCornerTile(tile.corner, CORNER_RADIUS);
    else if (tile.kind === 'property') {
      const m = createPropertyTile(tile.property, TILE_W, TILE_D);
      propertyTiles.set(t.index, m);
      obj = m.group;
    } else obj = createSpecialTile(tile.special, TILE_W, TILE_D);
    obj.position.copy(t.position);
    obj.rotation.y = t.rotationY;
    obj.userData.tileIndex = t.index;
    g.add(obj);

    if (tile.kind === 'special' && tile.special === 'tol') {
      // Gerbang berdiri di atas lingkaran ikon (bagian dalam petak); nama petak tetap terbaca.
      const gate = createTollGate();
      gate.scale.setScalar(0.26);
      gate.position.copy(tileLocalToBoard(t, 0, -TILE_D * 0.14)).setY(TILE_HEIGHT);
      gate.rotation.y = t.rotationY + Math.PI / 2; // jalan tol searah lintasan
      g.add(gate);
    }
  }

  const kas = createKasNegara();
  kas.scale.setScalar(0.75);
  kas.position.set(0, 0, 0.7);
  kas.userData.tileIndex = -1;
  g.add(kas);

  const tikus = createJalurTikus();
  tikus.scale.setScalar(0.85);
  tikus.position.copy(JALUR_TIKUS_POSITION);
  tikus.userData.tileIndex = -2;
  g.add(tikus);

  if (options.withPawns) {
    // Antre di dalam papan, tepat di depan Hari Gajian (tidak menutupi petak).
    const start = layout[0];
    const inward = start.position.clone().normalize().negate();
    const side = new THREE.Vector3(-inward.z, 0, inward.x);
    PAWNS.forEach((p, i) => {
      const pawn = createPawn(p.id);
      pawn.scale.setScalar(0.4);
      const row = Math.floor(i / 3), col = (i % 3) - 1;
      pawn.position.copy(start.position)
        .addScaledVector(inward, CORNER_RADIUS + 0.55 + row * 0.5)
        .addScaledVector(side, col * 0.5);
      pawn.rotation.y = Math.atan2(-inward.x, -inward.z);
      g.add(pawn);
    });
  }

  return { group: g, layout, propertyTiles, center };
}


/** Bebaskan geometri, material, dan tekstur sebuah objek beserta anak-anaknya. */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (!m.geometry.userData.shared) m.geometry.dispose();
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      if (mat.userData.shared) continue;
      const map = (mat as THREE.MeshStandardMaterial).map;
      map?.dispose();
      mat.dispose();
    }
  });
}
