// ─── Scene 3D simulasi transaksi uang ────────────────────────────────────────
// Setiap pemain punya tumpukan uang per pecahan di meja. Langkah transaksi
// (MoneyStep dari core/money) dianimasikan sebagai lembaran yang terbang.
// Dirancang supaya bisa dipakai lagi sebagai lapisan animasi uang di game.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadAssetFonts, makeTexture, roundRect, FONT } from '../../assets3d/canvas';
import { NOTE_SIZE, createBankCounter, createBanknote, createMoneyBundle, createPawn, disposeObject } from '../../assets3d/models';
import { DENOMINATIONS, denomination } from '../../content/money';
import { formatRupiah, type PawnInfo } from '../../content/gameContent';
import { BANK, walletTotal, type MoneyStep, type Wallets } from '../../core/money';

export interface SimPlayer {
  id: string;
  name: string;
  color: string;
  pawn: PawnInfo['id'];
}

interface Zone {
  id: string;
  origin: THREE.Vector3;
  piles: THREE.Group;
  label: THREE.Mesh | null;
}

interface Flight {
  mesh: THREE.Mesh;
  from: THREE.Vector3;
  to: THREE.Vector3;
  start: number;
  duration: number;
  spin: number;
  resolve: () => void;
}

// Urutan tumpukan: baris belakang pecahan besar, baris depan pecahan kecil.
const PILE_ORDER = [5_000_000, 2_000_000, 1_000_000, 500_000, 200_000, 100_000, 50_000];
const MAX_VISIBLE = 14;
const STACK_GAP = NOTE_SIZE.t * 1.5;
const FLIGHT_MS = 650;
const STAGGER_MS = 90;

function pileLocal(value: number): THREE.Vector3 {
  const i = PILE_ORDER.indexOf(value);
  const row = i < 4 ? 0 : 1;
  const col = row === 0 ? i : i - 4;
  const cols = row === 0 ? 4 : 3;
  return new THREE.Vector3((col - (cols - 1) / 2) * 0.82, 0, row * 1.55 - 0.78);
}

export class MoneySimScene {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  private controls: OrbitControls | null = null;
  private zones = new Map<string, Zone>();
  private wallets: Wallets = {};
  private flights: Flight[] = [];
  private raf = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private userMovedCamera = false;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private paused = false;

  constructor(private host: HTMLElement, private players: SimPlayer[]) {}

  async init(): Promise<boolean> {
    await loadAssetFonts();
    if (this.disposed) return false;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    this.host.prepend(renderer.domElement);
    this.renderer = renderer;

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 60;
    this.controls.target.set(0, 0, 0.4);
    this.camera.position.set(0, 13, 11.5);
    this.controls.addEventListener('start', () => { this.userMovedCamera = true; });

    this.scene.background = new THREE.Color('#0D1416');
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x6d7d70, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 2.3);
    sun.position.set(6, 14, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);

    const table = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.8, 0.3, 64), new THREE.MeshStandardMaterial({ color: '#2E5B47', roughness: 0.95 }));
    table.position.y = -0.15;
    table.receiveShadow = true;
    this.scene.add(table);

    // Zona bank: brankas + segepok uang tiap pecahan (persediaan tak terbatas).
    const bankOrigin = new THREE.Vector3(0, 0, -4.2);
    const vault = createBankCounter();
    vault.position.set(bankOrigin.x - 4.1, 0, bankOrigin.z - 0.1);
    vault.rotation.y = 0.35;
    this.scene.add(vault);
    for (const v of PILE_ORDER) {
      const b = createMoneyBundle(v, 24);
      b.rotation.y = Math.PI / 2;
      b.position.copy(bankOrigin).add(pileLocal(v));
      this.scene.add(b);
    }
    this.zones.set(BANK, { id: BANK, origin: bankOrigin, piles: new THREE.Group(), label: null });
    this.addZoneLabel(BANK, 'Bank Patungan', 'persediaan tak terbatas', '#2B4C7E', bankOrigin.clone().add(new THREE.Vector3(0, 0, 1.75)));

    const spots = [new THREE.Vector3(-5.4, 0, 2.2), new THREE.Vector3(0, 0, 3.6), new THREE.Vector3(5.4, 0, 2.2)];
    this.players.forEach((p, i) => {
      const origin = spots[i % spots.length];
      const piles = new THREE.Group();
      this.scene.add(piles);
      const pawn = createPawn(p.pawn);
      pawn.scale.setScalar(0.9);
      pawn.position.copy(origin).add(new THREE.Vector3(-2.35, 0, -0.2));
      pawn.rotation.y = Math.atan2(-origin.x, -origin.z + 6) * 0.3;
      this.scene.add(pawn);
      this.zones.set(p.id, { id: p.id, origin, piles, label: null });
    });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.host);
    this.resize();
    this.raf = requestAnimationFrame(this.loop);
    return true;
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  /** Tampilkan isi dompet tanpa animasi. */
  setWallets(wallets: Wallets): void {
    this.wallets = structuredClone(wallets);
    for (const p of this.players) this.rebuildZone(p.id);
  }

  /** Animasikan langkah-langkah transaksi secara berurutan, mulai dari `start`. */
  async play(steps: MoneyStep[], start: Wallets): Promise<void> {
    this.setWallets(start);
    for (const step of steps) {
      if (this.disposed) return;
      if (step.kind === 'give') await this.give(step.from, step.to, step.notes);
      else {
        await this.give(step.who, BANK, [step.note]);
        await this.give(BANK, step.who, step.into);
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    for (const f of this.flights) f.resolve();
    disposeObject(this.scene);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }
  }

  // ── Internal ───────────────────────────────────────────────────────────────
  private count(zone: string, value: number): number {
    return this.wallets[zone]?.[value] ?? 0;
  }

  /** Posisi lembar ke-`index` (0 = paling bawah) di tumpukan sebuah zona. */
  private stackPos(zone: string, value: number, index: number): THREE.Vector3 {
    const z = this.zones.get(zone)!;
    const base = z.origin.clone().add(pileLocal(value));
    if (zone === BANK) return base.setY(24 * NOTE_SIZE.t + 0.02);
    return base.setY(Math.min(index, MAX_VISIBLE) * STACK_GAP + NOTE_SIZE.t / 2);
  }

  private async give(from: string, to: string, notes: number[]): Promise<void> {
    const sorted = [...notes].sort((a, b) => b - a);
    // Titik awal dihitung sebelum dompet pengirim dikurangi.
    const takenSoFar: Record<number, number> = {};
    const origins = sorted.map(v => {
      takenSoFar[v] = (takenSoFar[v] ?? 0) + 1;
      return this.stackPos(from, v, Math.max(0, this.count(from, v) - takenSoFar[v]));
    });
    if (from !== BANK) {
      for (const v of sorted) this.wallets[from][v] -= 1;
      this.rebuildZone(from);
    }
    const added: Record<number, number> = {};
    const now = performance.now();
    const flights = sorted.map((v, i) => {
      added[v] = (added[v] ?? 0) + 1;
      const target = this.stackPos(to, v, this.count(to, v) + added[v] - 1);
      return this.fly(v, origins[i], target, now + i * STAGGER_MS);
    });
    await Promise.all(flights);
    if (to !== BANK) {
      for (const v of sorted) this.wallets[to][v] = (this.wallets[to][v] ?? 0) + 1;
      this.rebuildZone(to);
    }
  }

  private fly(value: number, from: THREE.Vector3, to: THREE.Vector3, start: number): Promise<void> {
    return new Promise(resolve => {
      const mesh = createBanknote(value);
      mesh.position.copy(from);
      mesh.rotation.y = Math.PI / 2;
      mesh.visible = false;
      this.scene.add(mesh);
      this.flights.push({
        mesh, from, to, start,
        duration: this.reducedMotion ? 1 : FLIGHT_MS,
        spin: (Math.random() - 0.5) * 1.2,
        resolve: () => {
          this.scene.remove(mesh);
          resolve();
        },
      });
    });
  }

  private rebuildZone(id: string): void {
    const zone = this.zones.get(id);
    if (!zone || id === BANK) return;
    disposeObject(zone.piles);
    zone.piles.clear();
    for (const v of PILE_ORDER) {
      const n = this.count(id, v);
      const base = zone.origin.clone().add(pileLocal(v));
      if (n === 0) {
        const slot = new THREE.Mesh(
          new THREE.PlaneGeometry(NOTE_SIZE.h, NOTE_SIZE.w),
          new THREE.MeshBasicMaterial({ color: denomination(v).color, transparent: true, opacity: 0.18 }),
        );
        slot.rotation.x = -Math.PI / 2;
        slot.position.copy(base).setY(0.003);
        zone.piles.add(slot);
        continue;
      }
      const rnd = (k: number) => Math.sin(v * 0.0001 + k * 12.9898) * 0.5;
      for (let k = 0; k < Math.min(n, MAX_VISIBLE); k++) {
        const note = createBanknote(v);
        note.position.copy(base).setY(k * STACK_GAP + NOTE_SIZE.t / 2);
        note.rotation.y = Math.PI / 2 + rnd(k) * 0.12;
        note.position.x += rnd(k + 3) * 0.04;
        zone.piles.add(note);
      }
      const badge = this.badge(`×${n}`, denomination(v).ink);
      badge.position.copy(base).setY(Math.min(n, MAX_VISIBLE) * STACK_GAP + 0.32);
      zone.piles.add(badge);
    }
    const player = this.players.find(p => p.id === id);
    if (player) {
      if (zone.label) {
        this.scene.remove(zone.label);
        disposeObject(zone.label);
      }
      zone.label = this.makeLabel(player.name, formatRupiah(walletTotal(this.wallets[id] ?? {})), player.color, zone.origin.clone().add(new THREE.Vector3(0, 0, 1.75)));
    }
  }

  private badge(text: string, color: string): THREE.Sprite {
    const tex = makeTexture(128, 64, (c, w, h) => {
      c.fillStyle = 'rgba(255,255,255,.92)';
      roundRect(c, 4, 8, w - 8, h - 16, 18);
      c.fill();
      c.fillStyle = color;
      c.font = `800 30px ${FONT.display}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, w / 2, h / 2 + 1);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
    s.scale.set(0.5, 0.25, 1);
    s.renderOrder = 5;
    return s;
  }

  private makeLabel(name: string, sub: string, color: string, pos: THREE.Vector3): THREE.Mesh {
    const tex = makeTexture(512, 128, (c, w, h) => {
      c.fillStyle = color;
      roundRect(c, 4, 4, w - 8, h - 8, 22);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `800 40px ${FONT.display}`;
      c.fillText(name, w / 2, h * 0.38);
      c.font = `600 28px ${FONT.mono}`;
      c.fillText(sub, w / 2, h * 0.74);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    m.rotation.x = -Math.PI / 2;
    m.position.copy(pos).setY(0.01);
    this.scene.add(m);
    return m;
  }

  private addZoneLabel(id: string, name: string, sub: string, color: string, pos: THREE.Vector3): void {
    const zone = this.zones.get(id);
    if (zone) zone.label = this.makeLabel(name, sub, color, pos);
  }

  private resize(): void {
    if (!this.renderer) return;
    const r = this.host.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    this.renderer.setSize(r.width, r.height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = r.width / r.height;
    this.camera.updateProjectionMatrix();
    if (!this.userMovedCamera && this.controls) {
      // Layar sempit (HP tegak): mundurkan kamera supaya dompet kiri-kanan tetap terlihat.
      const vf = (this.camera.fov * Math.PI) / 360;
      const hf = Math.atan(Math.tan(vf) * this.camera.aspect);
      const dist = Math.max(Math.hypot(13, 11.1), 9.2 / Math.tan(hf));
      this.camera.position.copy(this.controls.target).addScaledVector(new THREE.Vector3(0, 13, 11.1).normalize(), dist);
      this.controls.update();
    }
  }

  private loop = (t: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.renderer || !this.controls) return;
    // Animasi tetap berjalan saat dijeda agar janji (promise) transaksi selesai.
    const done: Flight[] = [];
    for (const f of this.flights) {
      const k = (t - f.start) / f.duration;
      if (k < 0) continue;
      f.mesh.visible = true;
      const e = Math.min(1, k);
      const ease = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      f.mesh.position.lerpVectors(f.from, f.to, ease);
      f.mesh.position.y += Math.sin(Math.PI * e) * 1.6;
      f.mesh.rotation.z = Math.sin(Math.PI * e) * f.spin;
      if (k >= 1) done.push(f);
    }
    if (done.length) {
      this.flights = this.flights.filter(f => !done.includes(f));
      done.forEach(f => f.resolve());
    }
    if (this.paused) return;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}

export const DENOM_VALUES_DESC = [...DENOMINATIONS].map(d => d.value).sort((a, b) => b - a);
