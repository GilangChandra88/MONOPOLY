// ─── Potret tokoh di uang kertas (SVG, bingkai oval) ─────────────────────────

import type { PortraitId } from '../content/money';
import { C, person } from './kit';

const STROKE = `stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

function portrait(bg: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="200" height="240"><defs><clipPath id="o"><ellipse cx="50" cy="60" rx="46" ry="56"/></clipPath></defs>`
    + `<ellipse cx="50" cy="60" rx="46" ry="56" fill="${bg}"/>`
    + `<g clip-path="url(#o)"><g ${STROKE}>${body}</g></g>`
    + `<ellipse cx="50" cy="60" rx="46" ry="56" fill="none" stroke="${C.ink}" stroke-width="2.5"/></svg>`;
}

// Tokoh digambar besar (skala 1.65) sehingga yang terlihat dada ke atas.
const P = (o: Parameters<typeof person>[2]) => person(50, 156, { s: 1.65, ...o });

export const PORTRAITS: Record<PortraitId, string> = {
  parkir: portrait('#F3E3CC',
    P({ shirt: C.orange, hat: 'cap', hatColor: C.orange, mood: 'happy' })
    + `<rect x="58" y="64" width="12" height="6" rx="2" fill="${C.yellow}"/><path d="M30 104 H70 M34 112 H66" stroke="${C.yellow}" stroke-width="4"/>`),
  gorengan: portrait('#F6D8D2',
    P({ shirt: C.white, hair: C.ink, mood: 'happy' })
    + `<path d="M30 92 Q50 104 70 92 V120 H30 Z" fill="${C.red}"/><rect x="62" y="100" width="18" height="10" rx="4" fill="#C9883E"/>`),
  guru: portrait('#DCEEDB',
    P({ shirt: C.brown, hair: '#555', mood: 'neutral' })
    + `<circle cx="42" cy="61" r="6" fill="none" stroke-width="2"/><circle cx="58" cy="61" r="6" fill="none" stroke-width="2"/><path d="M48 61 H52" stroke-width="2"/>`
    + `<path d="M38 100 l4 4 l4 -4 M54 100 l4 4 l4 -4" stroke="${C.yellow}" stroke-width="2" fill="none"/>`),
  buruh: portrait('#D9E6F5',
    P({ shirt: C.blue, hat: 'helmet', hatColor: C.yellow, mood: 'sad' })
    + `<path d="M34 96 V120 M66 96 V120" stroke="${C.orange}" stroke-width="5"/>`),
  selebgram: portrait('#EADDF5',
    P({ shirt: C.pink, hair: C.brown, mood: 'smug' })
    + `<rect x="34" y="56" width="32" height="8" rx="3" fill="${C.ink}"/>`
    + `<rect x="68" y="80" width="14" height="24" rx="3" fill="${C.ink}" transform="rotate(14 75 92)"/>`),
  pejabat: portrait('#F6E7C4',
    P({ shirt: C.dark, hat: 'peci', mood: 'smug', tie: C.red })),
  konglomerat: portrait('#D3ECE9',
    P({ shirt: C.ink, hat: 'bald', mood: 'smug', tie: C.yellow })
    + `<circle cx="58" cy="60" r="6" fill="none" stroke="${C.yellow}" stroke-width="2"/><path d="M64 60 Q70 70 66 82" stroke="${C.yellow}" stroke-width="1.5" fill="none"/>`
    + `<path d="M36 90 Q50 100 64 90" stroke="${C.yellow}" stroke-width="2.5" fill="none"/>`),
};
