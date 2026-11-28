// ─── Ilustrasi kartu Takdir, Musibah, dan Kartu Simpan ───────────────────────
// Kunci = id kartu di content/gameContent.ts.

import {
  C, arrow, bill, bubble, building, bus, car, cardboard, chart, cloud, coin, crowd, doc, flag, gavel,
  handcuffs, heart, hole, house, key, laptop, moneyStack, motor, person, phone, pump, rain, rat, scene,
  shield, sign, smoke, sparkle, suitcase, sun, text, tollGate, tree, waves,
} from './kit';

const TAKDIR_BG = '#DCEAF7';
const MUSIBAH_BG = '#FBE3D6';
const GRASS = '#BFD99A';
const ROAD = '#8E979A';

export const CARD_ART: Record<string, string> = {
  // ── Takdir ────────────────────────────────────────────────────────────────
  't-orang-dalam': scene(TAKDIR_BG,
    `<rect x="118" y="18" width="50" height="78" fill="${C.brown}"/><rect x="118" y="18" width="18" height="78" fill="#6E4422"/>`
    + text(143, 34, 'STAF', 8, C.cream) + text(143, 44, 'SAJA', 8, C.cream)
    + `<path d="M136 62 L112 60" stroke-width="7" fill="none"/><path d="M136 62 L112 60" stroke="${C.skin}" stroke-width="3.5" fill="none"/>`
    + key(100, 58, 0.8, -10)
    + person(62, 96, { shirt: C.green, mood: 'smug', arms: 'forward' }) + sparkle(96, 36, 0.8) + sparkle(80, 26, 0.5),
    GRASS),

  't-viral': scene(TAKDIR_BG,
    phone(118, 58, 1.35, C.white, 0, heart(0, -4, 1.2) + text(0, 12, '+1 JT', 7, C.red))
    + person(62, 100, { shirt: C.pink, mood: 'smug', arms: 'wave', hair: C.brown })
    + heart(158, 26, 0.8) + heart(170, 50, 0.6) + heart(150, 84, 0.7) + sparkle(30, 26, 0.7),
    GRASS),

  't-thr': scene(TAKDIR_BG,
    `<path d="M108 52 H168 V92 H108 Z" fill="${C.green}"/><path d="M108 52 L138 74 L168 52" fill="${C.green}"/>`
    + bill(126, 42, -14) + bill(150, 38, 12) + bill(138, 30, 0)
    + person(64, 100, { shirt: C.yellow, mood: 'happy', arms: 'up' })
    + text(138, 86, 'THR', 10, C.white) + sparkle(178, 24, 0.7) + sparkle(98, 26, 0.5),
    GRASS),

  't-saham': scene(TAKDIR_BG,
    `<path d="M40 70 H150 Q150 100 95 100 Q40 100 40 70 Z" fill="${C.dark}"/><path d="M150 76 H186" stroke-width="6" fill="none"/>`
    + chart(52, 66, 90, 48, [0.1, 0.4, 0.2, 0.7, 0.5, 1], C.green)
    + arrow(158, 30, 'up', 0.9) + smoke(60, 60, 0.4, '#E9D9B5') + smoke(110, 56, 0.35, '#E9D9B5')
    + text(32, 22, 'IHSG', 10, C.blue, 'start')),

  't-csr': scene(TAKDIR_BG,
    `<path d="M40 98 V14 H150" fill="none" stroke-width="4"/><path d="M40 30 L60 14" fill="none"/><path d="M128 14 V40" fill="none"/>`
    + house(128, 70, 0.9, C.cream, C.blue)
    + `<rect x="74" y="80" width="40" height="14" rx="3" fill="${C.red}"/>` + text(94, 91, 'CSR', 9, C.white)
    + sparkle(170, 46, 0.7),
    GRASS),

  't-pemutihan': scene(TAKDIR_BG,
    doc(76, 58, 64, 78, -4, 'PAJAK')
    + `<rect x="44" y="58" width="64" height="30" fill="${C.white}" stroke="none" transform="rotate(-4 76 58)"/>`
    + `<path d="M150 22 V44 H112" fill="none" stroke-width="4"/><rect x="104" y="40" width="16" height="44" rx="5" fill="${C.white}"/>`
    + person(162, 100, { shirt: C.blue, mood: 'smug', arms: 'forward', flip: true, s: 0.9 })),

  't-mudik': scene(TAKDIR_BG,
    bus(96, 98, 1.1, C.yellow)
    + cardboard(76, 60, 22, 14) + cardboard(98, 60, 18, 12) + `<rect x="108" y="48" width="18" height="12" fill="${C.red}"/>`
    + [74, 90, 106, 128].map(x => `<circle cx="${x - 7}" cy="70" r="4" fill="${C.skin}" stroke-width="1.5"/>`).join('')
    + text(160, 24, 'GRATIS', 12, C.red)
    + tree(178, 96, 0.8) + tree(18, 96, 0.7),
    GRASS),

  't-mobil-dinas': scene(TAKDIR_BG,
    `<rect x="0" y="92" width="200" height="28" fill="${ROAD}" stroke="none"/>` + tollGate(128, 92, 1)
    + car(72, 92, 1.1, C.red)
    + `<path d="M24 70 H44 M14 80 H40 M28 60 H46" stroke-width="3" fill="none"/>` + sparkle(168, 30, 0.7)),

  't-komisaris': scene(TAKDIR_BG,
    `<rect x="120" y="44" width="40" height="50" rx="6" fill="${C.red}"/><rect x="116" y="76" width="48" height="10" rx="3" fill="#A8302A"/>`
    + person(80, 100, { shirt: C.dark, mood: 'smug', arms: 'hips', tie: C.red })
    + `<rect x="72" y="62" width="16" height="10" rx="2" fill="${C.white}"/>` + text(80, 70, 'SK', 6)
    + bill(150, 28, 10, 0.8) + bill(178, 44, -20, 0.7) + coin(28, 36) + coin(42, 22, 5),
    '#E7DCCB'),

  't-proyek': scene(TAKDIR_BG,
    building(118, 80, 18, 44, C.gray) + building(140, 80, 22, 60, '#C7CDD0') + building(166, 80, 16, 36, C.gray)
    + tree(20, 98, 1) + tree(44, 100, 0.8)
    + `<path d="M64 100 V70" fill="none"/><rect x="50" y="56" width="40" height="18" fill="${C.white}"/>` + text(70, 69, 'DIJUAL', 8, C.red)
    + arrow(98, 52, 'up', 0.7),
    GRASS),

  't-jalur-tikus': scene(TAKDIR_BG,
    `<rect x="0" y="84" width="200" height="36" fill="${ROAD}" stroke="none"/>`
    + `<ellipse cx="92" cy="94" rx="36" ry="10" fill="${C.ink}"/>`
    + person(92, 112, { shirt: C.dark, mood: 'smug', arms: 'up', s: 0.85 })
    + `<path d="M56 94 A36 10 0 0 0 128 94 V120 H56 Z" fill="${ROAD}" stroke="none"/><path d="M56 94 A36 10 0 0 0 128 94" fill="none"/>`
    + `<ellipse cx="150" cy="104" rx="22" ry="6" fill="${C.gray}"/>`
    + rat(28, 92, 0.8)
    + `<path d="M172 84 V30" stroke-width="3" fill="none"/><path d="M148 30 H192 L198 38 L192 46 H148 Z" fill="${C.yellow}"/>` + text(171, 42, 'JALUR TIKUS', 7)),

  'jalur-tikus': scene('#D8DEE0',
    `<rect x="0" y="70" width="200" height="50" fill="${ROAD}" stroke="none"/>`
    + `<ellipse cx="100" cy="88" rx="44" ry="13" fill="${C.ink}"/><ellipse cx="100" cy="88" rx="44" ry="13" fill="none" stroke="${C.gray}" stroke-width="4"/>`
    + rat(98, 86, 1.2) + `<ellipse cx="160" cy="104" rx="26" ry="7" fill="${C.gray}"/>`
    + `<path d="M40 70 V22" stroke-width="3" fill="none"/><path d="M14 18 H66 L74 27 L66 36 H14 Z" fill="${C.yellow}"/>` + text(42, 31, 'JALUR TIKUS', 8)
    + text(150, 40, 'BEBAS', 13, C.green) + text(150, 54, 'TURUN!', 13, C.green)),

  't-warisan': scene(TAKDIR_BG,
    `<rect x="26" y="20" width="44" height="54" fill="${C.brown}"/><rect x="31" y="25" width="34" height="44" fill="${C.cream}"/>`
    + person(48, 68, { shirt: C.gray, mood: 'happy', hat: 'peci', s: 0.55 })
    + doc(124, 62, 74, 52, 4, 'SERTIFIKAT', C.red)
    + `<rect x="100" y="66" width="48" height="16" fill="${GRASS}"/>` + sparkle(174, 26, 0.7),
    '#E7DCCB'),

  't-aparat': scene(TAKDIR_BG,
    person(100, 100, { shirt: C.dark, mood: 'smug', arms: 'hips', tie: C.yellow })
    + shield(100, 58, 2.6, 'rgba(47,111,176,.25)')
    + gavel(36, 40, 0.8, -50) + `<path d="M52 52 L64 58 M50 62 L62 64" stroke-width="2" fill="none"/>`
    + `<path d="M166 18 L156 40 H168 L158 62" stroke="${C.yellow}" stroke-width="4" fill="none"/>`,
    GRASS),

  // ── Musibah ───────────────────────────────────────────────────────────────
  'm-phk': scene(MUSIBAH_BG,
    building(120, 96, 64, 80, C.gray)
    + person(70, 100, { shirt: C.blue, mood: 'sad', arms: 'hold', tie: C.red })
    + cardboard(70, 74, 30, 18) + `<rect x="62" y="48" width="6" height="10" fill="${C.green}"/>`
    + text(152, 30, 'PHK', 11, C.red),
    '#D8D2C4'),

  'm-pinjol': scene(MUSIBAH_BG,
    phone(62, 60, 1.2, '#FDE8E4', -8, bubble(0, -6, '!!!', 18, C.red, 8) + bubble(0, 12, 'BAYAR', 22, C.white, 6))
    + person(140, 100, { shirt: C.ink, mood: 'angry', arms: 'hips', hat: 'bald', s: 1.15 })
    + `<rect x="118" y="34" width="44" height="6" fill="${C.ink}"/>`),

  'm-banjir': scene('#D6E3EA',
    cloud(60, 20, 1.2, C.gray) + cloud(140, 18, 1.4, C.gray) + rain(30, 180, 30, 50)
    + house(100, 92, 1.2) + waves(80, C.sea)
    + `<path d="M150 90 h14 l-4 6 h-8 z" fill="${C.red}"/>`),

  'm-ott': scene(MUSIBAH_BG,
    suitcase(72, 92, 1.4) + moneyStack(72, 62, 2) + handcuffs(134, 70, 1.3)
    + `<path d="M168 16 L176 30 L190 30 L180 40 L184 54 L168 46 L152 54 L156 40 L146 30 L160 30 Z" fill="${C.white}"/>`
    + text(36, 26, 'OTT', 14, C.red)),

  'm-data-bocor': scene(MUSIBAH_BG,
    `<ellipse cx="84" cy="26" rx="34" ry="10" fill="${C.blue}"/><path d="M50 26 V76 Q84 92 118 76 V26" fill="${C.blue}"/><path d="M50 44 Q84 58 118 44 M50 60 Q84 74 118 60" fill="none"/>`
    + `<path d="M84 86 V96" stroke="${C.sea}" stroke-width="4" fill="none"/>`
    + `<rect x="74" y="96" width="22" height="14" rx="2" fill="${C.white}"/><rect x="128" y="88" width="22" height="14" rx="2" fill="${C.white}" transform="rotate(14 139 95)"/>`
    + `<rect x="150" y="40" width="24" height="20" rx="3" fill="${C.yellow}"/><path d="M154 40 V32 Q162 22 170 30" fill="none" stroke-width="3"/>`),

  'm-jalan-berlubang': scene(MUSIBAH_BG,
    `<rect x="0" y="84" width="200" height="36" fill="${ROAD}" stroke="none"/><path d="M0 102 H40 M70 102 H110 M140 102 H180" stroke="${C.white}" stroke-width="3" fill="none"/>`
    + hole(108, 92, 30, 8) + `<g transform="rotate(-18 80 86)">${motor(80, 86, 1.1, C.red)}</g>`
    + sign(166, 84, '!', C.yellow, 1) + text(110, 30, 'ADUH!', 14, C.red)),

  'm-macet': scene(MUSIBAH_BG,
    `<rect x="0" y="80" width="200" height="40" fill="${ROAD}" stroke="none"/>`
    + car(30, 104, 0.8, C.blue) + car(80, 104, 0.8, C.yellow) + car(130, 104, 0.8, C.green) + car(180, 104, 0.8, C.red)
    + car(55, 84, 0.7, C.gray) + car(110, 84, 0.7, C.purple) + car(162, 84, 0.7, C.orange)
    + `<circle cx="100" cy="36" r="20" fill="${C.white}"/><path d="M100 24 V36 L110 42" fill="none"/>`),

  'm-mafia-tanah': scene(MUSIBAH_BG,
    doc(70, 46, 40, 48, -8, 'SHM', C.red) + doc(130, 46, 40, 48, 8, 'SHM', C.red)
    + `<rect x="74" y="84" width="52" height="12" fill="${GRASS}"/>`
    + person(36, 104, { shirt: C.blue, mood: 'angry', arms: 'forward', s: 0.85 })
    + person(164, 104, { shirt: C.red, mood: 'angry', arms: 'forward', flip: true, s: 0.85 }),
    '#D8D2C4'),

  'm-kena-gusur': scene(MUSIBAH_BG,
    house(140, 92, 1.1) + `<path d="M120 60 L114 54 M158 56 L166 50" fill="none"/>`
    + `<rect x="34" y="62" width="50" height="24" rx="3" fill="${C.yellow}"/><rect x="50" y="44" width="24" height="20" fill="${C.yellow}"/><path d="M84 72 L104 66 L108 92 H84" fill="${C.gray}"/>`
    + `<circle cx="44" cy="90" r="7" fill="${C.ink}"/><circle cx="74" cy="90" r="7" fill="${C.ink}"/>`
    + `<rect x="160" y="22" width="34" height="14" fill="${C.green}"/>` + text(177, 33, 'TOL', 9, C.white),
    '#CDBE9E'),

  'm-bpjs': scene(MUSIBAH_BG,
    building(122, 96, 70, 70, C.white, C.sky) + `<rect x="150" y="30" width="14" height="4" fill="${C.red}" stroke="none"/><rect x="155" y="25" width="4" height="14" fill="${C.red}" stroke="none"/>`
    + crowd(12, 112, 104, 6)
    + `<rect x="20" y="20" width="34" height="22" rx="3" fill="${C.white}"/>` + text(37, 36, '999', 11, C.red),
    '#D8D2C4'),

  'm-saudara': scene(MUSIBAH_BG,
    person(64, 100, { shirt: C.green, mood: 'cry', arms: 'pray' })
    + `<path d="M120 60 H170 V92 H120 Z" fill="${C.brown}"/><path d="M120 60 Q145 76 170 60" fill="none"/>`
    + `<path d="M150 40 q6 -8 12 0 q6 -8 12 0" fill="none"/><circle cx="162" cy="44" r="3" fill="${C.gray}"/>`
    + text(145, 82, 'Rp 0', 9, C.cream),
    '#D8D2C4'),

  'm-robot-trading': scene(MUSIBAH_BG,
    `<rect x="20" y="86" width="90" height="12" fill="${C.purple}"/>`
    + person(64, 86, { shirt: C.yellow, mood: 'smug', arms: 'up', tie: C.purple })
    + chart(120, 70, 60, 46, [0, 0.3, 0.6, 1], C.green) + text(150, 90, '1000%', 10, C.green)
    + `<g transform="translate(150 30)">${bill(0, 0, -10, 0.8)}<path d="M-14 -4 q-8 -10 -14 -2 M14 -4 q8 -10 14 -2" fill="none"/></g>`),

  't-cpns': scene(TAKDIR_BG,
    building(122, 98, 66, 64, C.cream, C.sky) + `<path d="M118 34 L155 18 L192 34 Z" fill="${C.red}"/>` + flag(186, 34, 0.6)
    + person(64, 100, { shirt: '#B79C6B', hat: 'peci', mood: 'happy', arms: 'up' })
    + doc(100, 46, 30, 38, -12, 'SK', C.red) + sparkle(30, 30, 0.7),
    GRASS),

  't-giveaway': scene(TAKDIR_BG,
    phone(70, 62, 1.35, C.white, 0, text(0, -6, 'MENANG!', 6, C.green) + text(0, 6, 'TRANSFER', 5, C.red) + text(0, 13, 'ADMIN DULU', 5, C.red))
    + `<rect x="118" y="58" width="44" height="36" fill="${C.red}"/><rect x="114" y="48" width="52" height="12" fill="${C.red}"/><path d="M140 48 V94" stroke="${C.yellow}" stroke-width="5" fill="none"/><path d="M140 48 q-14 -16 -18 -2 q12 4 18 2 q6 2 18 -2 q-4 -14 -18 2" fill="${C.yellow}"/>`
    + text(166, 30, '?', 22, C.red) + sparkle(24, 24, 0.7) + sparkle(176, 98, 0.5)),

  't-sarjana': scene(TAKDIR_BG,
    person(64, 102, { shirt: C.ink, mood: 'neutral', arms: 'hold' })
    + `<path d="M44 34 L64 26 L84 34 L64 42 Z" fill="${C.ink}"/><path d="M80 35 V48" stroke="${C.yellow}" stroke-width="2" fill="none"/>`
    + `<rect x="54" y="66" width="22" height="9" rx="4" fill="${C.cream}"/>`
    + `<rect x="114" y="22" width="70" height="66" fill="${C.cream}"/>` + text(149, 38, 'LOWONGAN', 9, C.ink)
    + `<path d="M124 50 H174 M124 60 H164" stroke-width="2" fill="none"/>` + text(149, 80, 'Min. 5 thn', 7, C.red),
    GRASS),

  'm-slot': scene(MUSIBAH_BG,
    `<rect x="40" y="22" width="80" height="80" rx="8" fill="${C.red}"/><rect x="50" y="34" width="60" height="26" rx="3" fill="${C.white}"/>`
    + text(60, 53, '7', 16, C.red) + text(80, 53, '7', 16, C.red) + text(100, 53, 'X', 16, C.ink)
    + `<rect x="54" y="70" width="52" height="10" rx="3" fill="${C.yellow}"/><path d="M120 44 H132 V24" stroke-width="3" fill="none"/><circle cx="132" cy="20" r="6" fill="${C.red}"/>`
    + person(160, 104, { shirt: C.blue, mood: 'cry', arms: 'down', s: 0.9 })
    + coin(140, 92, 5) + coin(150, 84, 4) + text(80, 16, 'RUNGKAD', 10, C.red)),

  'm-gas-melon': scene(MUSIBAH_BG,
    `<ellipse cx="160" cy="70" rx="22" ry="26" fill="${C.green}"/><rect x="150" y="38" width="20" height="10" rx="2" fill="${C.gray}"/><rect x="146" y="90" width="28" height="8" rx="2" fill="${C.green}"/>`
    + text(160, 74, '3kg', 9, C.white)
    + crowd(14, 124, 104, 6) + `<rect x="118" y="20" width="68" height="14" fill="${C.white}"/>` + text(152, 31, 'HABIS', 9, C.red),
    '#D8D2C4'),

  'm-kondangan': scene(MUSIBAH_BG,
    `<path d="M120 100 V40 Q150 10 180 40 V100" fill="none" stroke="${C.yellow}" stroke-width="5"/><path d="M126 46 L132 30 M174 46 L168 30 M150 22 V8" stroke="${C.green}" stroke-width="3" fill="none"/>`
    + person(150, 104, { shirt: C.pink, mood: 'happy', hat: 'hijab', hair: C.yellow, s: 0.75 })
    + person(56, 104, { shirt: C.dark, mood: 'sad', arms: 'forward', tie: C.red })
    + `<rect x="80" y="54" width="20" height="13" rx="2" fill="${C.white}"/><rect x="98" y="38" width="20" height="13" rx="2" fill="${C.white}"/><rect x="84" y="26" width="20" height="13" rx="2" fill="${C.white}"/>`
    + text(30, 24, 'x7', 14, C.red),
    '#D8D2C4'),

  'm-ukt': scene(MUSIBAH_BG,
    building(110, 98, 80, 56, C.cream, C.sky) + `<path d="M104 42 L150 18 L196 42 Z" fill="${C.blue}"/>` + text(150, 38, 'KAMPUS', 7, C.white)
    + person(56, 102, { shirt: C.yellow, mood: 'shock', arms: 'down' }) + `<rect x="34" y="56" width="10" height="26" rx="3" fill="${C.dark}"/>`
    + `<rect x="64" y="18" width="40" height="20" rx="3" fill="${C.white}"/>` + text(84, 32, 'UKT', 10, C.red) + arrow(112, 26, 'up', 0.55, C.red),
    '#D8D2C4'),

  // ── Kartu Simpan ──────────────────────────────────────────────────────────
  'BMN-KS-01': scene('#FFF3CF',
    key(100, 60, 2, -15)
    + `<path d="M60 18 L84 52" stroke="${C.red}" stroke-width="4" fill="none"/><rect x="40" y="10" width="34" height="20" rx="3" fill="${C.white}"/>` + text(57, 24, 'ORDAL', 7)
    + sparkle(160, 30, 0.9) + sparkle(36, 90, 0.6)),

  'BMN-KS-02': scene('#FFF3CF',
    shield(100, 60, 2.4, C.blue) + gavel(100, 52, 0.9, 0)
    + `<path d="M40 30 L54 40 M160 30 L146 40 M34 80 L50 74 M166 80 L150 74" stroke="${C.yellow}" stroke-width="4" fill="none"/>`),

  'BMN-KS-03': scene('#FFF3CF',
    `<rect x="46" y="30" width="108" height="64" rx="8" fill="${C.green}"/><rect x="58" y="44" width="22" height="16" rx="3" fill="${C.yellow}"/>`
    + text(124, 58, 'E-TOL', 13, C.white) + text(100, 82, 'SALDO PENUH', 9, C.cream)
    + sparkle(166, 24, 0.8)),
};

export const FALLBACK_ART = scene(TAKDIR_BG, text(100, 70, '?', 40, C.blue) + tree(30, 100) + tree(170, 100), GRASS);

export function cardArt(id: string): string {
  return CARD_ART[id] ?? FALLBACK_ART;
}
