// ─── Tata letak canvas untuk kartu & petak (tekstur 3D) ──────────────────────
// Fungsi *Spec mengembalikan gambar dasar + posisi ilustrasi SVG.

import { PORTRAITS } from '../assets2d/banknoteArt';
import { cardArt } from '../assets2d/cardArt';
import type { Denomination } from '../content/money';
import { landmarkArt } from '../assets2d/landmarks';
import {
  BUILDING_LEVELS, SIDE_SPECIALS, formatRupiah, rentFor,
  type Corner, type FateCard, type Property, type SideKind,
} from '../content/gameContent';
import { FONT, fitBlock, fitFont, hexPath, roundRect, wrapLines, type DrawFn, type TextureSpec } from './canvas';

export type DeckKind = 'takdir' | 'musibah';

export const DECK_STYLE: Record<DeckKind, { color: string; tiers: [string, string, string]; label: string; word: string }> = {
  takdir: { color: '#2F6FB0', tiers: ['#8FB2D9', '#4F86C2', '#2F6FB0'], label: 'KARTU TAKDIR', word: 'TAKDIR' },
  musibah: { color: '#D9572B', tiers: ['#A8301E', '#D9572B', '#EDA47A'], label: 'KARTU MUSIBAH', word: 'MUSIBAH' },
};

const INK = '#1E2B30';
const TIER_LABELS = ['1–2', '3–4', '5–6'];

/** Ukuran canvas kartu besar (Takdir/Musibah/Sertifikat) dan kartu simpan. */
export const CARD_TEX = { w: 512, h: 748 };
export const KEEP_TEX = { w: 400, h: 568 };

// ── Kartu Takdir / Musibah ───────────────────────────────────────────────────
// Kop (judul) · ilustrasi · 3 tingkat dampak · catatan kaki
export function fateCardSpec(kind: DeckKind, card: FateCard): TextureSpec {
  const d = DECK_STYLE[kind];
  const ART = { x: 34, y: 162, w: 444, h: 212 };
  const draw: DrawFn = (c, w, h) => {
    c.fillStyle = '#FBF8F0';
    c.fillRect(0, 0, w, h);
    c.fillStyle = d.color;
    roundRect(c, 18, 18, w - 36, 136, 20);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.font = `600 19px ${FONT.mono}`;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(d.label, 40, 52);
    c.fillStyle = '#FFFFFF';
    const title = fitBlock(c, card.title, w - 80, 2, 46, 800, FONT.display, 26);
    const firstY = title.lines.length === 1 ? 112 : 92;
    title.lines.forEach((l, i) => c.fillText(l, 40, firstY + i * title.size * 1.02));

    c.fillStyle = '#EFE8D8';
    roundRect(c, ART.x, ART.y, ART.w, ART.h, 14);
    c.fill();
    // Lore satir (miring) di bawah ilustrasi
    c.fillStyle = '#55625F';
    const lore = fitBlock(c, card.lore, w - 80, 2, 19, 500, FONT.body, 13);
    c.font = `italic 500 ${lore.size}px ${FONT.body}`;
    c.textAlign = 'center';
    lore.lines.forEach((l, i) => c.fillText(l, w / 2, 400 + i * lore.size * 1.2 - (lore.lines.length - 1) * lore.size * 0.3));
    c.textAlign = 'left';

    for (let i = 0; i < 3; i++) {
      const y = 446 + i * 88;
      c.fillStyle = d.tiers[i];
      roundRect(c, 34, y, 74, 76, 14);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.textAlign = 'center';
      c.font = `800 27px ${FONT.display}`;
      c.fillText(TIER_LABELS[i], 71, y + 48);
      c.textAlign = 'left';
      c.fillStyle = INK;
      const body = fitBlock(c, card.tiers[i], w - 160, 3, 24, 500, FONT.body, 15);
      const top = y + 44 - (body.lines.length - 1) * body.size * 0.58;
      body.lines.forEach((l, j) => c.fillText(l, 124, top + j * body.size * 1.16));
    }
    c.fillStyle = '#6B7A7D';
    c.textAlign = 'center';
    c.font = `500 15px ${FONT.mono}`;
    c.fillText('LEMPAR 1 DADU · MAKIN TINGGI MAKIN UNTUNG', w / 2, h - 14);
  };
  return { draw, art: [{ svg: cardArt(card.id), ...ART }] };
}

export function drawFateBack(kind: DeckKind): DrawFn {
  const d = DECK_STYLE[kind];
  return (c, w, h) => {
    c.fillStyle = d.color;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,.16)';
    c.lineWidth = 6;
    for (let r = 40; r < 520; r += 34) {
      c.beginPath();
      c.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,.7)';
    c.lineWidth = 5;
    roundRect(c, 26, 26, w - 52, h - 52, 22);
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    fitFont(c, d.word, w * 0.78, 104, 800, FONT.display);
    c.fillText(d.word, w / 2, h / 2);
    c.font = `600 20px ${FONT.mono}`;
    c.globalAlpha = 0.85;
    c.fillText('TANAH AIR MATA', w / 2, h / 2 + 84);
    c.globalAlpha = 1;
  };
}

// ── Sertifikat tanah ─────────────────────────────────────────────────────────
export function deedSpec(p: Property): TextureSpec {
  const ART = { x: 34, y: 160, w: 444, h: 170 };
  const draw: DrawFn = (c, w, h) => {
    const r = p.region;
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, w, h);
    c.fillStyle = r.color;
    roundRect(c, 18, 18, w - 36, 130, 20);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = `600 19px ${FONT.mono}`;
    c.fillText(r.name.toUpperCase(), w / 2, 54);
    c.fillStyle = '#FFFFFF';
    fitFont(c, p.name, w - 80, 56, 800, FONT.display, 28);
    c.fillText(p.name, w / 2, 122);
    c.fillStyle = '#6B7A7D';
    c.font = `600 17px ${FONT.mono}`;
    c.fillText('SERTIFIKAT TANAH*', w / 2, 360);
    c.fillStyle = INK;
    c.font = `600 27px ${FONT.body}`;
    c.fillText(`Harga tanah ${formatRupiah(p.price)}`, w / 2, 396);
    for (let i = 0; i < 4; i++) {
      const y = 448 + i * 52;
      c.fillStyle = i % 2 ? '#FFFFFF' : '#F2EFE6';
      c.fillRect(34, y - 33, w - 68, 48);
      c.textAlign = 'left';
      c.fillStyle = INK;
      c.font = `500 24px ${FONT.body}`;
      c.fillText(BUILDING_LEVELS[i], 52, y);
      c.textAlign = 'right';
      c.font = `600 24px ${FONT.mono}`;
      c.fillText(formatRupiah(rentFor(p, i)), w - 52, y);
    }
    c.textAlign = 'center';
    c.fillStyle = INK;
    c.font = `500 22px ${FONT.body}`;
    c.fillText(`Biaya bangunan ${formatRupiah(r.buildCost)} / level`, w / 2, 664);
    c.fillStyle = '#6B7A7D';
    c.font = `500 19px ${FONT.body}`;
    c.fillText('Bonus Dinasti: sewa tanah kosong 2×', w / 2, 696);
    c.font = `500 15px ${FONT.mono}`;
    c.fillText('*berlaku sampai digusur', w / 2, h - 16);
  };
  return { draw, art: [{ svg: landmarkArt(p.name), ...ART }] };
}

export const drawDeedBack: DrawFn = (c, w, h) => {
  c.fillStyle = '#E9E3D3';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#8A7F68';
  c.textAlign = 'center';
  c.font = `800 64px ${FONT.display}`;
  c.fillText('SERTIFIKAT', w / 2, h / 2);
  c.font = `600 20px ${FONT.mono}`;
  c.fillText('TANAH AIR MATA', w / 2, h / 2 + 50);
};

// ── Kartu simpan ─────────────────────────────────────────────────────────────
export function keepCardSpec(code: string, name: string, effect: string): TextureSpec {
  const ART = { x: 40, y: 108, w: 320, h: 192 };
  const draw: DrawFn = (c, w, h) => {
    c.fillStyle = '#FFFBEF';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#C9A227';
    c.lineWidth = 10;
    roundRect(c, 14, 14, w - 28, h - 28, 18);
    c.stroke();
    c.fillStyle = '#C9A227';
    c.fillRect(14, 14, w - 28, 82);
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = `600 19px ${FONT.mono}`;
    c.fillText('KARTU SIMPAN', w / 2, 64);
    fitFont(c, name, w - 70, 44, 800, FONT.display, 24);
    c.fillText(name, w / 2, 352);
    c.font = `500 23px ${FONT.body}`;
    c.fillStyle = '#3A4A4E';
    wrapLines(c, effect, w - 90).forEach((l, i) => c.fillText(l, w / 2, 396 + i * 30));
    c.fillStyle = '#8A7A4A';
    c.font = `500 14px ${FONT.mono}`;
    c.fillText('SIMPAN SAMPAI DIBUTUHKAN', w / 2, h - 34);
  };
  return { draw, art: [{ svg: cardArt(code), ...ART }] };
}

export const drawKeepBack: DrawFn = (c, w, h) => {
  c.fillStyle = '#C9A227';
  c.fillRect(0, 0, w, h);
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.font = `800 40px ${FONT.display}`;
  c.fillText('SIMPAN', w / 2, h / 2);
};

// ── Petak ────────────────────────────────────────────────────────────────────
/** Petak properti: pita wilayah · landmark · nama kota · harga. */
export function propertyTileSpec(p: Property, w: number, h: number): TextureSpec {
  const bh = h * 0.19;
  const ART = { x: w * 0.07, y: bh + h * 0.03, w: w * 0.86, h: h * 0.3 };
  const draw: DrawFn = (c) => {
    c.fillStyle = '#F7F4EC';
    c.fillRect(0, 0, w, h);
    c.fillStyle = p.region.color;
    c.fillRect(0, 0, w, bh);
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    fitFont(c, p.region.short, w * 0.84, 21, 600, FONT.mono, 10);
    c.fillText(p.region.short, w / 2, bh / 2);
    c.fillStyle = INK;
    const b = fitBlock(c, p.name, w * 0.86, 2, 40, 800, FONT.display, 20);
    const mid = h * 0.67;
    b.lines.forEach((l, i) => c.fillText(l, w / 2, mid + (i - (b.lines.length - 1) / 2) * b.size * 1.05));
    c.fillStyle = '#4A5A5D';
    c.font = `600 24px ${FONT.mono}`;
    c.fillText(formatRupiah(p.price), w / 2, h * 0.89);
    c.strokeStyle = 'rgba(30,43,48,.22)';
    c.lineWidth = 4;
    c.strokeRect(2, 2, w - 4, h - 4);
  };
  return { draw, art: [{ svg: landmarkArt(p.name), ...ART }] };
}

export function drawSpecialTile(kind: SideKind): DrawFn {
  const s = SIDE_SPECIALS[kind];
  return (c, w, h) => {
    c.fillStyle = s.color;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = s.fg;
    c.globalAlpha = 0.25;
    c.lineWidth = 4;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.globalAlpha = 1;
    c.fillStyle = s.fg;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(w / 2, h * 0.36, w * 0.28, 0, Math.PI * 2);
    c.stroke();
    fitFont(c, s.glyph, w * 0.42, s.glyph.length > 1 ? 52 : 96, 800, FONT.display, 20);
    c.fillText(s.glyph, w / 2, h * 0.37);
    const name = fitBlock(c, s.name, w * 0.84, 2, 34, 800, FONT.display, 18);
    name.lines.forEach((l, i) => c.fillText(l, w / 2, h * 0.7 + i * name.size));
    c.globalAlpha = 0.85;
    const rule = fitBlock(c, s.rule, w * 0.8, 3, 17, 500, FONT.body, 11);
    rule.lines.forEach((l, i) => c.fillText(l, w / 2, h * 0.7 + name.lines.length * name.size + 8 + i * rule.size * 1.15));
    c.globalAlpha = 1;
  };
}

export function drawCornerTile(corner: Corner): DrawFn {
  return (c, w, h) => {
    c.save();
    hexPath(c, w / 2, h / 2, w / 2);
    c.clip();
    c.fillStyle = corner.color;
    c.fillRect(0, 0, w, h);
    if (corner.bars) {
      c.fillStyle = 'rgba(0,0,0,.22)';
      for (let x = 60; x < w; x += 56) c.fillRect(x, 0, 14, h);
    }
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = 5;
    hexPath(c, w / 2, h / 2, w / 2 - 26);
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const title = fitBlock(c, corner.name.toUpperCase(), 300, 2, 66, 800, FONT.display, 30);
    const top = h * 0.43 - (title.lines.length - 1) * title.size * 0.5;
    title.lines.forEach((l, i) => c.fillText(l, w / 2, top + i * title.size * 1.02));
    c.globalAlpha = 0.9;
    const short = fitBlock(c, corner.short, 290, 2, 26, 500, FONT.body, 16);
    short.lines.forEach((l, i) => c.fillText(l, w / 2, h * 0.43 + title.lines.length * title.size * 0.5 + 34 + i * short.size * 1.2));
    c.globalAlpha = 1;
    c.restore();
  };
}

export const drawBoardCenter: DrawFn = (c, w, h) => {
  c.save();
  hexPath(c, w / 2, h / 2, w / 2);
  c.clip();
  c.fillStyle = '#F3EBD6';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(194,57,44,.35)';
  c.lineWidth = 6;
  hexPath(c, w / 2, h / 2, w / 2 - 40);
  c.stroke();
  c.fillStyle = '#16242A';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  fitFont(c, 'TANAH AIR MATA', w * 0.66, 104, 800, FONT.display);
  c.fillText('TANAH AIR MATA', w / 2, h * 0.3);
  c.fillStyle = '#C2392C';
  c.font = `600 30px ${FONT.mono}`;
  c.fillText('Rp: RAKYAT PATUNGAN', w / 2, h * 0.37);
  c.fillStyle = '#566769';
  c.font = `500 26px ${FONT.mono}`;
  c.fillText('48 PETAK · 6 WILAYAH · 1 NASIB', w / 2, h * 0.79);
  c.restore();
};

// ── Uang kertas ──────────────────────────────────────────────────────────────
export const NOTE_TEX = { w: 512, h: 234 };

function guilloche(c: CanvasRenderingContext2D, w: number, h: number, ink: string): void {
  c.save();
  c.globalAlpha = 0.16;
  c.strokeStyle = ink;
  c.lineWidth = 1.2;
  for (let k = 0; k < 14; k++) {
    c.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const y = h / 2 + Math.sin(x / 26 + k * 0.45) * (h * 0.32) * Math.cos(x / 140 + k * 0.2);
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();
}

function serialOf(value: number): string {
  return `TAM ${String((value / 1000) * 7 + 42069).padStart(7, '0')}`;
}

export function banknoteFrontSpec(d: Denomination): TextureSpec {
  const ART = { x: 20, y: 20, w: 150, h: 194 };
  const draw: DrawFn = (c, w, h) => {
    c.fillStyle = d.color;
    c.fillRect(0, 0, w, h);
    guilloche(c, w, h, d.ink);
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.beginPath();
    c.arc(w - 112, h / 2 + 8, 52, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = d.ink;
    c.globalAlpha = 0.55;
    c.lineWidth = 3;
    roundRect(c, 8, 8, w - 16, h - 16, 10);
    c.stroke();
    c.lineWidth = 1;
    roundRect(c, 14, 14, w - 28, h - 28, 7);
    c.stroke();
    c.globalAlpha = 1;

    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    c.fillStyle = d.ink;
    c.font = `600 15px ${FONT.mono}`;
    c.fillText('BANK PATUNGAN', 184, 40);
    c.textAlign = 'right';
    c.fillStyle = '#B3261E';
    c.font = `600 13px ${FONT.mono}`;
    c.fillText(serialOf(d.value), w - 24, 40);

    c.textAlign = 'left';
    c.fillStyle = d.ink;
    fitFont(c, d.figure, 170, 24, 800, FONT.display, 14);
    c.fillText(d.figure, 184, 76);
    c.font = `600 11px ${FONT.body}`;
    c.globalAlpha = 0.8;
    c.fillText(d.words, 184, h - 44);
    c.font = `600 10px ${FONT.mono}`;
    c.fillText('Rp: RAKYAT PATUNGAN', 184, h - 26);
    c.globalAlpha = 1;

    c.textAlign = 'right';
    c.font = `800 82px ${FONT.display}`;
    fitFont(c, d.numeral, 150, 82, 800, FONT.display, 40);
    c.fillText(d.numeral, w - 26, h - 62);
    c.font = `800 22px ${FONT.display}`;
    c.fillText(d.unit, w - 28, h - 34);
    c.font = `700 18px ${FONT.display}`;
    c.textAlign = 'left';
    c.fillText('Rp', 184, h - 70);
  };
  return { draw, art: [{ svg: PORTRAITS[d.portrait], ...ART }] };
}

export function banknoteBack(d: Denomination): DrawFn {
  return (c, w, h) => {
    c.fillStyle = d.color;
    c.fillRect(0, 0, w, h);
    guilloche(c, w, h, d.ink);
    c.strokeStyle = d.ink;
    c.globalAlpha = 0.55;
    c.lineWidth = 3;
    roundRect(c, 8, 8, w - 16, h - 16, 10);
    c.stroke();
    c.globalAlpha = 0.14;
    c.fillStyle = d.ink;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.font = `800 150px ${FONT.display}`;
    c.fillText(d.numeral, 26, h / 2 + 8);
    c.globalAlpha = 1;
    c.textAlign = 'right';
    c.textBaseline = 'alphabetic';
    c.fillStyle = d.ink;
    c.font = `800 30px ${FONT.display}`;
    c.fillText('TANAH AIR MATA', w - 28, 70);
    c.font = `600 13px ${FONT.mono}`;
    c.fillText(`${d.numeral} ${d.unit} · BANK PATUNGAN`, w - 28, 96);
    c.font = `500 12px ${FONT.body}`;
    c.globalAlpha = 0.8;
    c.fillText('Uang ini sah untuk membayar sewa, pajak,', w - 28, h - 52);
    c.fillText('denda, dan uang pelicin.', w - 28, h - 34);
    c.globalAlpha = 1;
  };
}

const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]],
};

export function drawDieFace(value: number, bg: string, pip: string): DrawFn {
  return (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(0,0,0,.18)';
    c.lineWidth = 10;
    roundRect(c, 5, 5, w - 10, h - 10, 34);
    c.stroke();
    c.fillStyle = pip;
    for (const [x, y] of PIPS[value]) {
      c.beginPath();
      c.arc(x * w, y * h, w * 0.085, 0, Math.PI * 2);
      c.fill();
    }
  };
}

export const drawShutter: DrawFn = (c, w, h) => {
  c.fillStyle = '#9AA3A6';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#7F888B';
  for (let y = 6; y < h; y += 14) c.fillRect(0, y, w, 4);
  c.fillStyle = '#5F6669';
  c.fillRect(w * 0.45, h * 0.86, w * 0.1, h * 0.05);
};

export const drawBarrierStripes: DrawFn = (c, w, h) => {
  c.fillStyle = '#FFFFFF';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#D9433A';
  for (let x = -h; x < w; x += h * 2) {
    c.beginPath();
    c.moveTo(x, h);
    c.lineTo(x + h, 0);
    c.lineTo(x + h * 2, 0);
    c.lineTo(x + h, h);
    c.fill();
  }
};
