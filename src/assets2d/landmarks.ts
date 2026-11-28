// ─── Ilustrasi landmark 24 kota (petak properti & sertifikat) ────────────────
// Kunci = nama properti di content/gameContent.ts.

import { C, building, cloud, motor, palm, person, scene, sun, text, tree, waves } from './kit';

const SKY = '#DCEBF2';
const GRASS = '#BFD99A';
const SAND = '#EAD7A8';

const hills = (fill = '#9CC27A') => `<path d="M0 90 Q40 62 80 86 Q120 60 160 84 Q180 76 200 82 V120 H0Z" fill="${fill}" stroke="none"/>`;

export const LANDMARKS: Record<string, string> = {
  // Sumatra
  Bengkulu: scene(SKY,
    `<path d="M30 96 V56 H52 V48 H62 V56 H138 V48 H148 V56 H170 V96 Z" fill="#C9B79A"/><path d="M86 96 V74 Q100 60 114 74 V96" fill="${C.dark}"/>`
    + `<path d="M100 56 V26" fill="none"/><rect x="100" y="26" width="18" height="6" fill="${C.red}"/><rect x="100" y="32" width="18" height="6" fill="${C.white}"/>`
    + cloud(40, 24, 0.8), GRASS),

  Jambi: scene(SKY,
    `<path d="M56 96 V78 H144 V96 Z M66 78 V62 H134 V78 Z M78 62 V46 H122 V62 Z M90 46 V32 H110 V46 Z" fill="#B5603E"/><path d="M96 32 L100 20 L104 32" fill="#B5603E"/>`
    + tree(28, 96, 0.9) + tree(174, 96, 0.8), GRASS),

  Padang: scene(SKY,
    `<rect x="44" y="64" width="112" height="32" fill="${C.brown}"/><path d="M40 66 Q50 30 30 22 Q62 36 72 52 Q100 30 128 52 Q138 36 170 22 Q150 30 160 66 Z" fill="${C.dark}"/>`
    + `<path d="M96 54 Q100 30 104 54" fill="${C.dark}"/>` + [60, 84, 116, 140].map(x => `<rect x="${x - 6}" y="72" width="12" height="12" fill="${C.yellow}"/>`).join(''),
    GRASS),

  Medan: scene(SKY,
    `<rect x="30" y="58" width="140" height="38" fill="${C.yellow}"/><path d="M84 58 Q100 30 116 58 Z" fill="${C.green}"/><path d="M100 36 V28" fill="none"/>`
    + `<path d="M30 58 Q40 46 50 58 M150 58 Q160 46 170 58" fill="${C.green}"/>`
    + [46, 70, 130, 154].map(x => `<path d="M${x - 8} 96 V78 Q${x} 68 ${x + 8} 78 V96" fill="${C.cream}"/>`).join('')
    + `<path d="M90 96 V76 Q100 66 110 76 V96" fill="${C.cream}"/>`, GRASS),

  // Kalimantan
  'Palangka Raya': scene(SKY,
    `<rect x="20" y="58" width="160" height="22" fill="${C.brown}"/><path d="M14 60 L100 36 L186 60 Z" fill="#6E4422"/>`
    + [30, 60, 90, 120, 150, 172].map(x => `<path d="M${x} 80 V98" stroke-width="3" fill="none"/>`).join('')
    + waves(100, C.sea), undefined),

  Banjarmasin: scene(SKY,
    waves(76, '#7DBFCC')
    + `<path d="M30 82 H90 L82 94 H38 Z" fill="${C.brown}"/><path d="M110 92 H170 L162 104 H118 Z" fill="${C.brown}"/>`
    + `<circle cx="48" cy="78" r="5" fill="${C.orange}"/><circle cx="60" cy="78" r="5" fill="${C.green}"/><circle cx="72" cy="78" r="5" fill="${C.yellow}"/>`
    + person(140, 92, { shirt: C.red, hat: 'cap', s: 0.5, arms: 'forward' }) + sun(170, 24, 10)),

  Pontianak: scene(SKY,
    `<rect x="94" y="40" width="12" height="56" fill="${C.cream}"/><rect x="84" y="90" width="32" height="6" fill="${C.gray}"/>`
    + `<circle cx="100" cy="30" r="14" fill="${C.sky}"/><path d="M86 30 H114 M100 16 V44" fill="none"/><path d="M70 30 H130" stroke="${C.red}" stroke-width="3" fill="none"/>`
    + text(160, 60, '0°', 16, C.red), GRASS),

  Balikpapan: scene(SKY,
    `<rect x="40" y="40" width="14" height="56" fill="${C.gray}"/><path d="M47 40 Q44 28 50 20 Q54 30 47 40" fill="${C.orange}"/>`
    + `<rect x="74" y="60" width="40" height="36" rx="18" fill="${C.white}"/><rect x="122" y="66" width="30" height="30" rx="14" fill="${C.white}"/>`
    + `<path d="M54 76 H74 M114 82 H122" fill="none"/>` + waves(100, C.sea), undefined),

  // Sulawesi
  Kendari: scene(SKY,
    waves(88, C.sea)
    + `<path d="M10 72 H190" stroke-width="5" fill="none"/><path d="M70 72 V24 M130 72 V24" stroke-width="5" fill="none"/>`
    + `<path d="M70 24 L20 72 M70 24 L100 72 M130 24 L100 72 M130 24 L180 72 M70 34 L36 72 M130 34 L164 72" stroke-width="1.5" fill="none"/>`),

  Palu: scene(SKY,
    waves(88, C.sea) + `<path d="M20 74 H180" stroke-width="5" fill="none"/>`
    + `<path d="M40 74 Q100 4 160 74" stroke="${C.yellow}" stroke-width="7" fill="none"/>`
    + [60, 80, 100, 120, 140].map(x => `<path d="M${x} ${x === 100 ? 40 : x === 80 || x === 120 ? 44 : 56} V74" stroke-width="1.5" fill="none"/>`).join('')),

  Manado: scene('#7DC4D2',
    `<path d="M0 100 Q30 90 50 104 Q70 92 100 106 V120 H0Z" fill="${C.pink}"/><path d="M140 120 Q150 92 160 120 M170 120 Q176 100 184 120" fill="${C.orange}"/>`
    + `<path d="M60 50 Q76 40 92 50 Q76 60 60 50 Z M92 50 L100 44 V56 Z" fill="${C.yellow}"/><path d="M120 30 Q132 24 144 30 Q132 36 120 30 Z M144 30 L150 26 V34 Z" fill="${C.orange}"/>`
    + `<circle cx="40" cy="30" r="3" fill="none"/><circle cx="46" cy="20" r="2" fill="none"/>`),

  Makassar: scene(SKY,
    waves(86, C.sea) + `<path d="M40 82 H160 L148 96 H52 Z" fill="${C.brown}"/>`
    + `<path d="M90 82 V16 M120 82 V24" fill="none"/><path d="M90 20 L60 70 H90 Z M120 28 L148 70 H120 Z M92 24 L116 64 H92Z" fill="${C.cream}"/>`
    + sun(170, 22, 10)),

  // Bali & Nusa Tenggara
  Kupang: scene(SKY,
    palm(40, 96, 1.1) + palm(164, 96, 0.9)
    + `<ellipse cx="100" cy="66" rx="26" ry="30" fill="${C.yellow}"/><rect x="96" y="30" width="8" height="66" fill="${C.brown}"/>`
    + [88, 94, 100, 106, 112].map(x => `<path d="M${x} 42 V90" stroke-width="1" fill="none"/>`).join(''), SAND),

  'Labuan Bajo': scene(SKY,
    hills('#A9C98A') + waves(92, C.sea)
    + `<path d="M40 88 Q60 70 100 76 Q130 72 150 80 L176 74 L160 86 Q120 96 60 94 Z" fill="#7C8F5A"/><circle cx="148" cy="78" r="2" fill="${C.ink}"/>`
    + `<path d="M176 74 L186 70 M176 74 L186 78" stroke="${C.red}" stroke-width="2" fill="none"/>`),

  Mandalika: scene(SKY,
    `<path d="M0 120 V96 Q60 70 120 92 Q160 106 200 80 V120 Z" fill="${C.dark}" stroke="none"/><path d="M0 104 Q60 78 120 100 Q160 114 200 88" stroke="${C.white}" stroke-width="2" stroke-dasharray="8 6" fill="none"/>`
    + `<g transform="rotate(-12 100 80)">${motor(100, 84, 1.3, C.red)}</g>` + person(100, 70, { shirt: C.red, hat: 'helmet', s: 0.5, arms: 'forward' })
    + `<rect x="20" y="20" width="8" height="8" fill="${C.ink}"/><rect x="28" y="28" width="8" height="8" fill="${C.ink}"/><rect x="28" y="20" width="8" height="8" fill="${C.white}"/><rect x="20" y="28" width="8" height="8" fill="${C.white}"/>`),

  Denpasar: scene('#F4DCC0',
    `<path d="M40 96 V40 L50 30 L60 40 L66 30 L76 40 V96 Z" fill="#8E5A3C"/><path d="M124 96 V40 L134 30 L140 40 L150 30 L160 40 V96 Z" fill="#8E5A3C"/>`
    + `<path d="M76 96 V60 H124 V96" fill="none" stroke-width="1"/><rect x="84" y="88" width="32" height="8" fill="${C.gray}"/>`
    + palm(180, 96, 0.7) + sun(100, 30, 12, C.orange), SAND),

  // Maluku & Papua
  Ternate: scene(SKY,
    `<path d="M20 100 L90 26 Q100 18 110 26 L180 100 Z" fill="#6F7F5A"/><path d="M90 26 Q100 18 110 26 L104 34 L96 30 Z" fill="${C.dark}"/>`
    + `<circle cx="100" cy="14" r="6" fill="${C.smog}" stroke="none"/>` + waves(100, C.sea)
    + `<path d="M160 50 l6 -10 l6 10 M166 40 V56" stroke="${C.brown}" stroke-width="2.5" fill="none"/>`),

  Ambon: scene(SKY,
    `<rect x="40" y="88" width="120" height="8" fill="${C.gray}"/><path d="M50 88 V20 M150 88 V20 M44 20 H156" stroke="${C.brown}" stroke-width="6" fill="none"/>`
    + `<circle cx="100" cy="54" r="28" fill="${C.yellow}"/><circle cx="100" cy="54" r="10" fill="#D9A93A"/><circle cx="100" cy="54" r="20" fill="none" stroke-width="1.5"/>`, GRASS),

  Jayapura: scene(SKY,
    hills('#7FAE6B') + waves(90, C.sea) + `<path d="M10 80 H190" stroke-width="5" fill="none"/>`
    + `<path d="M30 80 Q65 30 100 80 Q135 30 170 80" stroke="${C.red}" stroke-width="7" fill="none"/>`),

  'Raja Ampat': scene('#BFE5EE',
    waves(70, '#46B3C4')
    + `<path d="M30 76 Q32 40 52 36 Q66 40 62 76 Z M80 74 Q86 50 100 48 Q112 54 108 74 Z M130 76 Q134 30 156 28 Q174 36 168 76 Z" fill="#5E9B52"/>`
    + `<path d="M0 100 Q50 94 100 100 T200 100" stroke="${C.white}" stroke-width="2" fill="none"/>` + sun(178, 18, 9)),

  // Jawa
  Yogyakarta: scene(SKY,
    `<rect x="70" y="90" width="60" height="8" fill="${C.gray}"/><rect x="80" y="74" width="40" height="16" fill="${C.cream}"/>`
    + `<path d="M86 74 L92 34 H108 L114 74 Z" fill="${C.white}"/><path d="M92 34 Q100 14 108 34 Z" fill="${C.yellow}"/>`
    + cloud(40, 30, 0.8), GRASS),

  Surabaya: scene(SKY,
    `<rect x="70" y="90" width="60" height="8" fill="${C.gray}"/><path d="M88 90 L94 22 Q100 14 106 22 L112 90 Z" fill="${C.white}"/>`
    + [40, 52, 64, 76].map(y => `<path d="M${92 + (90 - y) * 0.02} ${y} H${108 - (90 - y) * 0.02}" stroke-width="1.5" fill="none"/>`).join('')
    + building(10, 96, 34, 40) + building(160, 96, 30, 50), GRASS),

  Bandung: scene(SKY,
    `<rect x="30" y="62" width="140" height="34" fill="${C.cream}"/><rect x="80" y="44" width="40" height="18" fill="${C.cream}"/>`
    + `<path d="M100 44 V14" stroke-width="3" fill="none"/>` + [18, 24, 30, 36].map(y => `<circle cx="100" cy="${y}" r="3" fill="${C.brown}"/>`).join('')
    + [44, 62, 138, 156].map(x => `<rect x="${x - 5}" y="72" width="10" height="14" fill="${C.sky}"/>`).join('')
    + `<path d="M90 96 V78 Q100 68 110 78 V96" fill="${C.brown}"/>` + tree(14, 96, 0.8) + tree(186, 96, 0.8), GRASS),

  Jakarta: scene(SKY,
    building(10, 96, 26, 54) + building(150, 96, 22, 46) + building(172, 96, 26, 62)
    + `<rect x="66" y="84" width="68" height="12" fill="${C.cream}"/><path d="M92 84 L96 26 H104 L108 84 Z" fill="${C.white}"/>`
    + `<rect x="92" y="22" width="16" height="6" fill="${C.gray}"/><path d="M100 22 Q92 12 100 4 Q108 12 100 22" fill="${C.yellow}"/>`, GRASS),
};

export const FALLBACK_LANDMARK = scene(SKY, tree(70, 96) + tree(130, 96) + hills(), GRASS);

export function landmarkArt(propertyName: string): string {
  return LANDMARKS[propertyName] ?? FALLBACK_LANDMARK;
}
