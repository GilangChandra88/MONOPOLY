// ─── Avatar 2D pion (bingkai bulat) & ilustrasi halaman depan ────────────────

import type { PawnId } from '../core/types';
import { PAWNS } from '../content/gameContent';
import { C, building, car, cloud, coin, motor, palm, person, rat, sparkle, text, tollGate, tree } from './kit';

const STROKE = `stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const colorOf = (id: PawnId) => PAWNS.find(p => p.id === id)?.color ?? C.gray;

function avatar(id: PawnId, body: string, bg: string): string {
  const ring = colorOf(id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><defs><clipPath id="a"><circle cx="50" cy="50" r="44"/></clipPath></defs>`
    + `<circle cx="50" cy="50" r="48" fill="${ring}"/><circle cx="50" cy="50" r="44" fill="${bg}"/>`
    + `<g clip-path="url(#a)"><g ${STROKE}>${body}</g></g>`
    + `<circle cx="50" cy="50" r="44" fill="none" stroke="${C.ink}" stroke-width="2.5"/></svg>`;
}

const P = (o: Parameters<typeof person>[2]) => person(50, 138, { s: 1.45, ...o });

export const PAWN_AVATARS: Record<PawnId, string> = {
  ojol: avatar('ojol',
    P({ shirt: '#1F8A70', hat: 'helmet', hatColor: '#F4F4F4', mood: 'happy' })
    + `<rect x="35" y="44" width="30" height="7" rx="2" fill="${C.ink}"/><rect x="66" y="74" width="24" height="24" fill="#E8553D"/>`, '#DDF1EA'),
  pns: avatar('pns', P({ shirt: '#B79C6B', hat: 'peci', mood: 'neutral', tie: C.ink }) + `<rect x="12" y="78" width="16" height="22" fill="${C.blue}"/>`, '#F4EBD8'),
  mahasiswa: avatar('mahasiswa',
    P({ shirt: '#E3B23C', mood: 'happy' })
    + `<circle cx="43" cy="53" r="5.5" fill="none" stroke-width="2"/><circle cx="57" cy="53" r="5.5" fill="none" stroke-width="2"/><path d="M48 53 H52" stroke-width="2"/>`
    + `<rect x="64" y="76" width="22" height="16" fill="${C.white}" transform="rotate(-10 75 84)"/>`, '#FBF0CF'),
  emak: avatar('emak', P({ shirt: '#7A1E48', hat: 'hijab', hair: '#C2185B', mood: 'smug' }) + `<circle cx="16" cy="40" r="6" fill="#FF9F1C"/>`, '#F8DDE8'),
  buzzer: avatar('buzzer',
    P({ shirt: '#3D3D4E', hair: C.ink, mood: 'smug' })
    + `<rect x="64" y="58" width="14" height="24" rx="3" fill="${C.ink}"/><rect x="66" y="61" width="10" height="17" fill="#5BC0EB" stroke="none"/>`
    + `<rect x="18" y="64" width="12" height="20" rx="3" fill="${C.ink}"/>`, '#DDE1FA'),
  sultan: avatar('sultan',
    P({ shirt: '#D4AF37', mood: 'smug' })
    + `<rect x="35" y="48" width="30" height="8" rx="3" fill="${C.ink}"/><path d="M38 82 Q50 92 62 82" stroke="#E8C547" stroke-width="3" fill="none"/>`
    + `<circle cx="50" cy="50" r="40" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".6"/>`, '#F7EDC8'),
};

export const pawnAvatar = (id: PawnId) => PAWN_AVATARS[id];

/** Ilustrasi lebar halaman depan: kota satir, tol, Kas Negara, tikus. */
export const HERO_SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 170" width="800" height="340"><g ${STROKE}>`
  + `<rect x="-5" y="-5" width="410" height="180" fill="#CFE6EE" stroke="none"/>`
  + `<circle cx="340" cy="34" r="16" fill="${C.yellow}"/>` + cloud(70, 30, 1.2) + cloud(220, 22, 0.9)
  + building(20, 130, 30, 70, '#B9C2C4') + building(54, 130, 24, 52, '#A7B0B2') + building(300, 130, 34, 82, '#B9C2C4') + building(338, 130, 26, 60, '#A7B0B2') + building(368, 130, 28, 74, '#C4CCCE')
  + `<rect x="178" y="112" width="44" height="18" fill="${C.cream}"/><path d="M192 112 L196 44 H204 L208 112 Z" fill="${C.white}"/><rect x="192" y="40" width="16" height="6" fill="${C.gray}"/><path d="M200 40 Q190 28 200 18 Q210 28 200 40" fill="${C.yellow}"/>`
  + `<path d="M-5 130 H405 V175 H-5 Z" fill="#8E979A" stroke="none"/><path d="M0 150 H40 M70 150 H110 M140 150 H180 M210 150 H250 M280 150 H320 M350 150 H390" stroke="${C.white}" stroke-width="3"/>`
  + tollGate(110, 132, 0.8) + car(60, 160, 0.9, C.red) + motor(250, 162, 1, C.blue)
  + person(250, 150, { shirt: '#7A1E48', hat: 'hijab', hair: '#C2185B', s: 0.45, arms: 'forward' })
  + rat(330, 160, 0.7) + palm(390, 130, 0.8) + tree(160, 130, 0.7)
  + coin(150, 60, 6) + coin(166, 50, 5) + coin(236, 64, 6) + sparkle(256, 50, 0.7) + sparkle(140, 40, 0.6)
  + text(200, 166, '', 6)
  + `</g></svg>`;
