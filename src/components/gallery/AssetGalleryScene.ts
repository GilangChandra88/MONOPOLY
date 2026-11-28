// ─── Scene Three.js untuk galeri aset (Info) ─────────────────────────────────
// Imperatif & mandiri: React hanya memegang UI (tab, inspector). Seret aset untuk
// menggeser / memutar, seret area kosong untuk memutar kamera.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { AssetCategory, AssetInfo } from '../../assets3d/catalog';
import { loadAssetFonts } from '../../assets3d/canvas';
import { collectBlinkMaterials, disposeObject } from '../../assets3d/models';

export type DragMode = 'move' | 'rotate';

export interface GalleryItem {
  root: THREE.Group;
  info: AssetInfo;
  radius: number;
  footprint: number;
  targetQuat: THREE.Quaternion;
  homeQuat: THREE.Quaternion;
  home: THREE.Vector3;
  restY: number;
  lifted: boolean;
  spinning: boolean;
}

interface CategoryState {
  group: THREE.Group;
  items: GalleryItem[];
  blink: THREE.MeshStandardMaterial[];
}

const UP = new THREE.Vector3(0, 1, 0);
const COLORS = { scene: '#0D1416', table: '#172326', grid: '#8EA0A2', ring: '#EA6050' };

export class AssetGalleryScene {
  mode: DragMode = 'move';
  selected: GalleryItem | null = null;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
  private controls: OrbitControls | null = null;
  private ring: THREE.Mesh | null = null;
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private ground = new THREE.Plane(UP, 0);
  private states = new Map<string, CategoryState>();
  private current: CategoryState | null = null;
  private drag: { item: GalleryItem; pointerId: number; x: number; y: number; mode: DragMode; offset: THREE.Vector3 } | null = null;
  private press: { x: number; y: number } | null = null;
  private camGoal: { target: THREE.Vector3; position: THREE.Vector3 } | null = null;
  private raf = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private userMovedCamera = false;
  private paused = false;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private host: HTMLElement,
    private categories: AssetCategory[],
    private onSelect: (item: GalleryItem | null) => void,
  ) {}

  /** Muat font lalu siapkan renderer. Resolve false jika sudah di-dispose duluan. */
  async init(): Promise<boolean> {
    await loadAssetFonts();
    if (this.disposed) return false;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.display = 'block';
    this.host.prepend(renderer.domElement);
    this.renderer = renderer;

    const controls = new OrbitControls(this.camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 2;
    controls.maxDistance = 70;
    this.controls = controls;
    // Pemain memutar/zoom sendiri: jangan bingkai ulang otomatis saat ukuran layar berubah.
    controls.addEventListener('start', () => { this.userMovedCamera = true; });

    this.scene.background = new THREE.Color(COLORS.scene);
    this.scene.fog = new THREE.Fog(COLORS.scene, 45, 110);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x6d7d70, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(9, 16, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 });
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: COLORS.table, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new THREE.GridHelper(200, 200, COLORS.grid, COLORS.grid);
    const gridMat = grid.material as THREE.LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = 0.08;
    grid.position.y = 0.002;
    this.scene.add(grid);

    this.ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.06, 64), new THREE.MeshBasicMaterial({ color: COLORS.ring, transparent: true, opacity: 0.9 }));
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.01;
    this.ring.visible = false;
    this.scene.add(this.ring);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.host);
    this.resize();

    this.host.addEventListener('pointerdown', this.onPointerDown, true);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    this.raf = requestAnimationFrame(this.loop);
    return true;
  }

  /** Hentikan render saat tab lain (2D / simulasi) sedang tampil. */
  setPaused(p: boolean): void {
    this.paused = p;
  }

  getItems(): GalleryItem[] {
    return this.current?.items ?? [];
  }

  openCategory(id: string): void {
    const cat = this.categories.find(c => c.id === id) ?? this.categories[0];
    if (this.current) this.current.group.visible = false;
    let state = this.states.get(cat.id);
    if (!state) {
      state = this.buildCategory(cat);
      this.states.set(cat.id, state);
    }
    state.group.visible = true;
    this.current = state;
    this.select(null);
    this.fitCamera();
  }

  select(item: GalleryItem | null, focus = false): void {
    this.selected = item;
    if (this.ring) this.ring.visible = !!item;
    if (item && focus) this.focus(item);
    this.onSelect(item);
  }

  rotateSelected(direction: 1 | -1): void {
    const it = this.selected;
    if (!it) return;
    this.setTargetQuat(it, it.targetQuat.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(UP, (direction * Math.PI) / 4)));
  }

  flipSelected(): void {
    const it = this.selected;
    if (!it) return;
    const axis = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).setY(0).normalize();
    this.setTargetQuat(it, it.targetQuat.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(axis, Math.PI)));
  }

  uprightSelected(): void {
    if (this.selected) this.setTargetQuat(this.selected, this.selected.homeQuat);
  }

  focusSelected(): void {
    if (this.selected) this.focus(this.selected);
  }

  /** Hitung ulang posisi diam setelah bentuk objek berubah (mis. bangunan dipasang). */
  resettleSelected(): void {
    if (this.selected) this.setTargetQuat(this.selected, this.selected.targetQuat);
  }

  resetLayout(): void {
    for (const it of this.getItems()) {
      it.root.position.x = it.home.x;
      it.root.position.z = it.home.z;
      this.setTargetQuat(it, it.homeQuat);
    }
    this.fitCamera();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    this.host.removeEventListener('pointerdown', this.onPointerDown, true);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.controls?.dispose();
    disposeObject(this.scene);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }
  }

  // ── Internal ───────────────────────────────────────────────────────────────
  private buildCategory(cat: AssetCategory): CategoryState {
    const group = new THREE.Group();
    const entries = cat.build();
    const rows = Math.ceil(entries.length / cat.cols);
    const items = entries.map((entry, i): GalleryItem => {
      const obj = entry.object;
      obj.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(obj);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      obj.position.sub(center); // putar di sekitar titik tengah objek
      const root = new THREE.Group();
      root.add(obj);
      const col = i % cat.cols, row = Math.floor(i / cat.cols);
      root.position.set((col - (cat.cols - 1) / 2) * cat.dx, size.y / 2, (row - (rows - 1) / 2) * cat.dz);
      group.add(root);
      const item: GalleryItem = {
        root, info: entry.info,
        radius: size.length() / 2,
        footprint: Math.max(size.x, size.z) / 2,
        targetQuat: new THREE.Quaternion(),
        homeQuat: new THREE.Quaternion(),
        home: root.position.clone(),
        restY: size.y / 2,
        lifted: false,
        spinning: false,
      };
      root.userData.galleryItem = item;
      return item;
    });
    this.scene.add(group);
    return { group, items, blink: collectBlinkMaterials(group) };
  }

  private setTargetQuat(it: GalleryItem, q: THREE.Quaternion): void {
    it.targetQuat.copy(q);
    const saved = it.root.quaternion.clone();
    it.root.quaternion.copy(q);
    it.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(it.root);
    it.restY = it.root.position.y - b.min.y;
    it.root.quaternion.copy(saved);
    it.root.updateMatrixWorld(true);
  }

  private fitCamera(): void {
    if (!this.current || !this.controls) return;
    const b = new THREE.Box3();
    for (const it of this.current.items) b.expandByObject(it.root);
    const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const rx = s.x / 2 + 0.35, rz = s.z / 2 + 0.35;
    const vf = (this.camera.fov * Math.PI) / 360;
    const hf = Math.atan(Math.tan(vf) * this.camera.aspect);
    // Sedikit ruang untuk tombol di atas & bawah area 3D, tapi aset tetap besar.
    const dist = Math.max((rz * 1.3) / Math.tan(vf), rx / Math.tan(hf), Math.max(rx, rz) * 1.2) + 0.8;
    this.camGoal = null;
    this.userMovedCamera = false;
    this.controls.target.copy(c);
    this.camera.position.copy(c).addScaledVector(new THREE.Vector3(0, 0.95, 1).normalize(), dist);
    this.controls.update();
  }

  private focus(it: GalleryItem): void {
    if (!this.controls) return;
    const target = it.root.position.clone();
    const offset = this.camera.position.clone().sub(this.controls.target).setLength(Math.max(3.5, it.radius * 3.2));
    this.camGoal = { target, position: target.clone().add(offset) };
  }

  private resize(): void {
    if (!this.renderer) return;
    const r = this.host.getBoundingClientRect();
    this.renderer.setSize(r.width, r.height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = r.width / Math.max(1, r.height);
    this.camera.updateProjectionMatrix();
    // Area 3D berubah ukuran (mis. panel bawah muncul): bingkai ulang selama belum diutak-atik.
    if (!this.userMovedCamera && !this.selected) this.fitCamera();
  }

  private setRay(e: PointerEvent): void {
    if (!this.renderer) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
  }

  private pick(e: PointerEvent): GalleryItem | null {
    if (!this.current) return null;
    this.setRay(e);
    const hits = this.raycaster.intersectObjects(this.current.items.map(i => i.root), true);
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.galleryItem) o = o.parent;
      if (o) return o.userData.galleryItem as GalleryItem;
    }
    return null;
  }

  private groundHit(e: PointerEvent): THREE.Vector3 | null {
    this.setRay(e);
    const p = new THREE.Vector3();
    return this.raycaster.ray.intersectPlane(this.ground, p) ? p : null;
  }

  private onPointerDown = (e: PointerEvent) => {
    const canvas = this.renderer?.domElement;
    if (!canvas || e.target !== canvas || this.drag) return;
    const item = this.pick(e);
    if (!item) {
      this.press = { x: e.clientX, y: e.clientY };
      return; // biarkan OrbitControls memutar kamera
    }
    e.stopPropagation(); // OrbitControls tidak ikut menerima event ini
    e.preventDefault();
    if (this.selected !== item) this.select(item);
    const hit = this.mode === 'move' ? this.groundHit(e) : null;
    this.drag = {
      item, pointerId: e.pointerId, x: e.clientX, y: e.clientY, mode: this.mode,
      offset: hit ? item.root.position.clone().sub(hit) : new THREE.Vector3(),
    };
    if (this.mode === 'move') item.lifted = true;
    else item.spinning = true;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* abaikan */ }
    canvas.style.cursor = 'grabbing';
  };

  private onPointerMove = (e: PointerEvent) => {
    const canvas = this.renderer?.domElement;
    if (!canvas) return;
    const d = this.drag;
    if (d && e.pointerId === d.pointerId) {
      const root = d.item.root;
      if (d.mode === 'move') {
        const p = this.groundHit(e);
        if (p) {
          root.position.x = THREE.MathUtils.clamp(p.x + d.offset.x, -40, 40);
          root.position.z = THREE.MathUtils.clamp(p.z + d.offset.z, -40, 40);
        }
      } else {
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        d.x = e.clientX;
        d.y = e.clientY;
        const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
        root.quaternion
          .premultiply(new THREE.Quaternion().setFromAxisAngle(UP, dx * 0.012))
          .premultiply(new THREE.Quaternion().setFromAxisAngle(right, dy * 0.012));
        d.item.targetQuat.copy(root.quaternion);
      }
      return;
    }
    if (e.target === canvas && e.pointerType === 'mouse' && !e.buttons) {
      canvas.style.cursor = this.pick(e) ? (this.mode === 'move' ? 'grab' : 'alias') : 'default';
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const d = this.drag;
    if (d && e.pointerId === d.pointerId) {
      d.item.lifted = false;
      d.item.spinning = false;
      this.setTargetQuat(d.item, d.item.root.quaternion);
      this.drag = null;
      if (this.renderer) this.renderer.domElement.style.cursor = 'default';
      return;
    }
    if (this.press && e.type === 'pointerup' && Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) < 5 && this.selected) {
      this.select(null);
    }
    this.press = null;
  };

  private loop = (t: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.renderer || !this.controls || this.paused) return;
    const k = this.reducedMotion ? 1 : 0.12;
    if (this.camGoal) {
      this.controls.target.add(this.camGoal.target.clone().sub(this.controls.target).multiplyScalar(k));
      this.camera.position.lerp(this.camGoal.position, k);
      if (this.camera.position.distanceTo(this.camGoal.position) < 0.02) this.camGoal = null;
    }
    this.controls.update();

    if (this.current) {
      for (const it of this.current.items) {
        const goalY = it.spinning ? it.radius + 0.25 : it.lifted ? it.restY + 0.45 : it.restY;
        it.root.position.y += (goalY - it.root.position.y) * (this.reducedMotion ? 1 : 0.22);
        if (!it.spinning) it.root.quaternion.slerp(it.targetQuat, this.reducedMotion ? 1 : 0.2);
      }
      const on = this.reducedMotion || Math.floor(t / 420) % 2 === 0;
      for (const m of this.current.blink) m.emissiveIntensity = on ? 1.1 : 0;
    }
    if (this.selected && this.ring) {
      this.ring.position.x = this.selected.root.position.x;
      this.ring.position.z = this.selected.root.position.z;
      this.ring.scale.setScalar(this.selected.footprint * 1.12 + 0.12);
    }
    this.renderer.render(this.scene, this.camera);
  };
}
