// ─── Helper gambar teks/tekstur di canvas untuk aset 3D ──────────────────────

import * as THREE from 'three';

export const FONT = {
  display: '"Bricolage Grotesque","Arial Black",sans-serif',
  body: 'Figtree,Arial,sans-serif',
  mono: '"IBM Plex Mono",monospace',
};

export type Ctx = CanvasRenderingContext2D;
export type DrawFn = (c: Ctx, w: number, h: number) => void;

/** Tunggu font kustom siap supaya teks di tekstur tidak jatuh ke font fallback. */
export async function loadAssetFonts(timeoutMs = 2500): Promise<void> {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`800 40px ${FONT.display}`),
        document.fonts.load(`600 40px ${FONT.display}`),
        document.fonts.load(`500 20px ${FONT.body}`),
        document.fonts.load(`600 20px ${FONT.mono}`),
      ]),
      new Promise(resolve => setTimeout(resolve, timeoutMs)),
    ]);
  } catch {
    // font gagal dimuat: tetap lanjut dengan fallback
  }
}

export function roundRect(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Kecilkan ukuran font sampai teks satu baris muat di maxW. Mengatur c.font. */
export function fitFont(c: Ctx, text: string, maxW: number, size: number, weight: number, family: string, min = 10): number {
  let s = Math.round(size);
  while (s > min) {
    c.font = `${weight} ${s}px ${family}`;
    if (c.measureText(text).width <= maxW) break;
    s -= 1;
  }
  c.font = `${weight} ${s}px ${family}`;
  return s;
}

export function wrapLines(c: Ctx, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? `${line} ${word}` : word;
    if (c.measureText(t).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = t;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Cari ukuran font terbesar agar teks muat dalam maxLines baris. Mengatur c.font. */
export function fitBlock(c: Ctx, text: string, maxW: number, maxLines: number, size: number, weight: number, family: string, min = 10): { lines: string[]; size: number } {
  let lines: string[] = [];
  let s = size;
  for (; s >= min; s--) {
    c.font = `${weight} ${s}px ${family}`;
    lines = wrapLines(c, text, maxW);
    if (lines.length <= maxLines && lines.every(l => c.measureText(l).width <= maxW)) break;
  }
  return { lines, size: Math.max(s, min) };
}

/** Ilustrasi SVG yang ditempel di atas gambar dasar, dimuat asinkron. */
export interface ArtOverlay {
  svg: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Gambar dasar (sinkron) + ilustrasi SVG (asinkron, digambar setelah dimuat). */
export interface TextureSpec {
  draw: DrawFn;
  art?: ArtOverlay[];
}

import { svgDataUrl } from '../assets2d/svg';
export { svgDataUrl };

const svgImageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  let p = svgImageCache.get(svg);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = svgDataUrl(svg);
    });
    svgImageCache.set(svg, p);
  }
  return p;
}

export function makeTexture(w: number, h: number, spec: DrawFn | TextureSpec): THREE.CanvasTexture {
  const { draw, art = [] } = typeof spec === 'function' ? { draw: spec } : spec;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  for (const a of art) {
    loadSvgImage(a.svg)
      .then(img => {
        if (!ctx) return;
        const scale = Math.min(a.w / img.width, a.h / img.height); // contain
        const dw = img.width * scale, dh = img.height * scale;
        ctx.drawImage(img, a.x + (a.w - dw) / 2, a.y + (a.h - dh) / 2, dw, dh);
        t.needsUpdate = true;
      })
      .catch(() => { /* ilustrasi gagal dimuat: tekstur tetap tanpa gambar */ });
  }
  return t;
}

export function hexPath(c: Ctx, cx: number, cy: number, r: number): void {
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
}

/** Papan nama sederhana: judul besar + subjudul kecil dengan bingkai. */
export const signDraw = (title: string, sub: string | null, bg: string, fg: string): DrawFn => (c, w, h) => {
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  const lw = Math.max(3, h * 0.035);
  c.strokeStyle = fg;
  c.globalAlpha = 0.85;
  c.lineWidth = lw;
  c.strokeRect(lw * 1.6, lw * 1.6, w - lw * 3.2, h - lw * 3.2);
  c.globalAlpha = 1;
  c.fillStyle = fg;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  fitFont(c, title, w * 0.84, h * (sub ? 0.4 : 0.56), 800, FONT.display);
  c.fillText(title, w / 2, sub ? h * 0.42 : h * 0.53);
  if (sub) {
    fitFont(c, sub, w * 0.78, h * 0.19, 500, FONT.body, 8);
    c.globalAlpha = 0.85;
    c.fillText(sub, w / 2, h * 0.74);
    c.globalAlpha = 1;
  }
};
