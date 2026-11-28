// ─── Kit ilustrasi SVG (gaya kartun datar, garis tinta tebal) ────────────────
// Semua ilustrasi memakai viewBox 200×120 dan dibangun dari primitif di sini
// agar gayanya seragam. Hasilnya string SVG: bisa dipakai di <img> (UI 2D)
// maupun digambar ke canvas untuk tekstur 3D.

export const C = {
  ink: '#1E2B30',
  skin: '#E3A97E',
  skinDark: '#B97B52',
  red: '#D9433A',
  blue: '#2F6FB0',
  yellow: '#F2C14E',
  green: '#3E9B5F',
  money: '#8CC084',
  cream: '#FBF3E0',
  white: '#FFFFFF',
  gray: '#A7B0B2',
  dark: '#3A4549',
  orange: '#E8812B',
  purple: '#6A4C93',
  teal: '#00798C',
  sky: '#CFE6EE',
  sea: '#5BB5C8',
  brown: '#8C5A2B',
  pink: '#E98FA6',
  smog: '#B9A98F',
} as const;

const W = 200, H = 120;
const STROKE = `stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

/** Bungkus isi menjadi SVG lengkap dengan latar dan (opsional) tanah. */
export function scene(bg: string, body: string, ground?: string, groundY = 96): string {
  const g = ground ? `<path d="M0 ${groundY} Q100 ${groundY - 8} 200 ${groundY} V120 H0Z" fill="${ground}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}"><defs><clipPath id="r"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${bg}"/>${g}<g ${STROKE}>${body}</g></g></svg>`;
}

const tf = (x: number, y: number, s = 1, r = 0) => `transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}"`;

// ── Orang ────────────────────────────────────────────────────────────────────
export type Mood = 'happy' | 'sad' | 'shock' | 'smug' | 'neutral' | 'angry' | 'sleep' | 'cry';
export type Hat = 'none' | 'peci' | 'helmet' | 'hijab' | 'cap' | 'bald';
export type Arms = 'down' | 'up' | 'forward' | 'wave' | 'hips' | 'hold' | 'pray';

export interface PersonOpt {
  s?: number;
  skin?: string;
  shirt?: string;
  pants?: string;
  hair?: string;
  mood?: Mood;
  hat?: Hat;
  arms?: Arms;
  flip?: boolean;
  tie?: string;
  hatColor?: string;
}

const ARMS: Record<Arms, string> = {
  down: 'M-13 -40 L-17 -22 M13 -40 L17 -22',
  up: 'M-13 -40 L-22 -60 M13 -40 L22 -60',
  forward: 'M-13 -40 L-8 -30 M13 -40 L25 -34',
  wave: 'M-13 -40 L-17 -22 M13 -40 L24 -58',
  hips: 'M-13 -40 L-21 -31 L-13 -25 M13 -40 L21 -31 L13 -25',
  hold: 'M-13 -40 L-18 -30 L-8 -28 M13 -40 L18 -30 L8 -28',
  pray: 'M-13 -40 L-4 -34 L0 -44 M13 -40 L4 -34 L0 -44',
};

function face(mood: Mood): string {
  const dot = (x: number, r = 1.7) => `<circle cx="${x}" cy="-59" r="${r}" fill="${C.ink}" stroke="none"/>`;
  switch (mood) {
    case 'happy': return dot(-5) + dot(5) + '<path d="M-5 -53 Q0 -48 5 -53" fill="none"/>';
    case 'sad': return dot(-5) + dot(5) + '<path d="M-5 -50 Q0 -55 5 -50" fill="none"/>';
    case 'shock': return dot(-5, 2.4) + dot(5, 2.4) + `<ellipse cx="0" cy="-51" rx="3" ry="4" fill="${C.ink}"/>`;
    case 'smug': return '<path d="M-8 -59 H-3 M3 -59 H8" fill="none"/><path d="M-4 -52 Q2 -50 6 -55" fill="none"/>';
    case 'angry': return dot(-5) + dot(5) + '<path d="M-9 -65 L-3 -62 M9 -65 L3 -62 M-5 -51 H5" fill="none"/>';
    case 'sleep': return '<path d="M-8 -58 Q-5 -56 -3 -58 M3 -58 Q5 -56 8 -58" fill="none"/><circle cx="0" cy="-51" r="2" fill="none"/>';
    case 'cry': return dot(-5) + dot(5) + `<path d="M-5 -50 Q0 -55 5 -50" fill="none"/><path d="M-6 -56 V-48 M6 -56 V-48" stroke="${C.sea}" stroke-width="2"/>`;
    default: return dot(-5) + dot(5) + '<path d="M-4 -52 H4" fill="none"/>';
  }
}

export function person(x: number, y: number, o: PersonOpt = {}): string {
  const { s = 1, skin = C.skin, shirt = C.blue, pants = C.dark, hair = C.ink, mood = 'happy', hat = 'none', arms = 'down', flip = false, tie, hatColor } = o;
  const arm = ARMS[arms];
  let head = '';
  if (hat === 'hijab') {
    head = `<path d="M-16 -55 Q-17 -77 0 -77 Q17 -77 16 -55 Q16 -40 0 -40 Q-16 -40 -16 -55Z" fill="${hair}"/><ellipse cx="0" cy="-57" rx="10" ry="11.5" fill="${skin}"/>`;
  } else {
    head = `<circle cx="0" cy="-58" r="13" fill="${skin}"/>`;
    if (hat === 'none' || hat === 'cap') head += `<path d="M-13 -60 Q-13 -74 0 -73 Q13 -74 13 -60 Q6 -66 0 -65 Q-6 -66 -13 -60Z" fill="${hair}"/>`;
    if (hat === 'peci') head += `<path d="M-11 -66 L-10 -76 H10 L11 -66 Z" fill="${C.ink}"/>`;
    if (hat === 'helmet') head += `<path d="M-15 -57 Q-15 -77 0 -77 Q15 -77 15 -57 Z" fill="${hatColor ?? C.white}"/><path d="M-13 -60 H13"/>`;
    if (hat === 'cap') head += `<path d="M-13 -64 Q0 -79 13 -64 Z" fill="${hatColor ?? C.red}"/><path d="M9 -65 H21" stroke-width="3.5"/>`;
  }
  const tieSvg = tie ? `<path d="M0 -45 L-3 -38 L0 -26 L3 -38 Z" fill="${tie}"/>` : '';
  return `<g ${tf(x, y)}><g transform="scale(${flip ? -s : s} ${s})">`
    + `<rect x="-11" y="-20" width="9" height="20" rx="3" fill="${pants}"/><rect x="2" y="-20" width="9" height="20" rx="3" fill="${pants}"/>`
    + `<path d="${arm}" stroke-width="7" fill="none"/>`
    + `<rect x="-14" y="-46" width="28" height="30" rx="9" fill="${shirt}"/>`
    + `<path d="${arm}" stroke="${shirt}" stroke-width="3.2" fill="none"/>`
    + tieSvg + head + face(mood)
    + '</g></g>';
}

/** Kepala-kepala kerumunan (antrean, penonton). */
export function crowd(x0: number, x1: number, y: number, n: number, colors: string[] = [C.blue, C.red, C.green, C.yellow, C.purple]): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / Math.max(1, n - 1);
    out += `<rect x="${x - 9}" y="${y - 12}" width="18" height="22" rx="7" fill="${colors[i % colors.length]}"/><circle cx="${x}" cy="${y - 19}" r="8" fill="${C.skin}"/>`;
  }
  return out;
}

// ── Benda ────────────────────────────────────────────────────────────────────
export const text = (x: number, y: number, t: string, size = 12, fill: string = C.ink, anchor: 'start' | 'middle' | 'end' = 'middle') =>
  `<text x="${x}" y="${y}" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="none" text-anchor="${anchor}">${t}</text>`;

export const bill = (x: number, y: number, r = 0, s = 1) =>
  `<g ${tf(x, y, s, r)}><rect x="-14" y="-8" width="28" height="16" rx="2" fill="${C.money}"/><circle cx="0" cy="0" r="4" fill="none"/></g>`;

export const coin = (x: number, y: number, r = 7) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.yellow}"/><path d="M${x} ${y - r * 0.45} V${y + r * 0.45}" fill="none"/>`;

export const moneyStack = (x: number, y: number, n = 3) => {
  let out = '';
  for (let i = 0; i < n; i++) out += `<rect x="${x - 16}" y="${y - 8 - i * 7}" width="32" height="8" rx="1.5" fill="${C.money}"/>`;
  return out;
};

export const house = (x: number, y: number, s = 1, wall: string = C.cream, roof: string = C.red) =>
  `<g ${tf(x, y, s)}><rect x="-18" y="-24" width="36" height="24" fill="${wall}"/><path d="M-23 -24 L0 -43 L23 -24Z" fill="${roof}"/><rect x="-5" y="-14" width="10" height="14" fill="${C.brown}"/><rect x="8" y="-19" width="7" height="7" fill="${C.sky}"/></g>`;

export const building = (x: number, y: number, w: number, h: number, fill: string = C.gray, win: string = C.sky) => {
  let out = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${fill}"/>`;
  for (let wy = y - h + 7; wy < y - 8; wy += 11) for (let wx = x + 5; wx < x + w - 6; wx += 10) out += `<rect x="${wx}" y="${wy}" width="5" height="6" fill="${win}" stroke="none"/>`;
  return out;
};

export const phone = (x: number, y: number, s = 1, screen: string = C.sky, r = 0, inner = '') =>
  `<g ${tf(x, y, s, r)}><rect x="-14" y="-26" width="28" height="52" rx="5" fill="${C.ink}"/><rect x="-11" y="-21" width="22" height="40" rx="2" fill="${screen}" stroke="none"/>${inner}</g>`;

export const cloud = (x: number, y: number, s = 1, fill: string = C.white) =>
  `<path ${tf(x, y, s)} d="M-20 6 Q-27 -6 -12 -8 Q-8 -20 6 -14 Q18 -19 20 -4 Q28 0 20 8 Z" fill="${fill}"/>`;

export const sun = (x: number, y: number, r = 12, fill: string = C.yellow) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

export const heart = (x: number, y: number, s = 1, fill: string = C.red) =>
  `<path ${tf(x, y, s)} d="M0 6 C-12 -2 -8 -12 0 -6 C8 -12 12 -2 0 6Z" fill="${fill}"/>`;

export const sparkle = (x: number, y: number, s = 1, fill: string = C.yellow) =>
  `<path ${tf(x, y, s)} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="${fill}"/>`;

export const car = (x: number, y: number, s = 1, body: string = C.red, flip = false) =>
  `<g ${tf(x, y)}><g transform="scale(${flip ? -s : s} ${s})"><path d="M-24 -6 V-14 Q-22 -18 -14 -18 L-8 -26 H10 L16 -18 Q24 -18 24 -12 V-6Z" fill="${body}"/><path d="M-6 -23 H8 L12 -18 H-9Z" fill="${C.sky}"/><circle cx="-13" cy="-5" r="5" fill="${C.ink}"/><circle cx="13" cy="-5" r="5" fill="${C.ink}"/></g></g>`;

export const motor = (x: number, y: number, s = 1, body: string = C.red, flip = false) =>
  `<g ${tf(x, y)}><g transform="scale(${flip ? -s : s} ${s})"><circle cx="-14" cy="-6" r="6" fill="${C.ink}"/><circle cx="14" cy="-6" r="6" fill="${C.ink}"/><path d="M-14 -6 L-6 -16 H8 L14 -6" fill="none"/><path d="M-10 -14 Q0 -22 10 -16 L6 -10 H-8Z" fill="${body}"/><path d="M10 -16 L14 -26 H19" fill="none"/></g></g>`;

export const bus = (x: number, y: number, s = 1, body: string = C.yellow) =>
  `<g ${tf(x, y, s)}><rect x="-40" y="-34" width="80" height="28" rx="6" fill="${body}"/><rect x="-34" y="-29" width="12" height="10" fill="${C.sky}"/><rect x="-18" y="-29" width="12" height="10" fill="${C.sky}"/><rect x="-2" y="-29" width="12" height="10" fill="${C.sky}"/><rect x="14" y="-29" width="20" height="10" fill="${C.sky}"/><circle cx="-24" cy="-5" r="6" fill="${C.ink}"/><circle cx="24" cy="-5" r="6" fill="${C.ink}"/></g>`;

export const cardboard = (x: number, y: number, w = 30, h = 22, label = '') =>
  `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#C99A5B"/><path d="M${x - w / 2} ${y - h + 6} H${x + w / 2}" fill="none"/>${label ? text(x, y - 5, label, 8) : ''}`;

export const doc = (x: number, y: number, w = 30, h = 38, r = 0, title = '', stamp: string | null = null) => {
  let lines = '';
  for (let ly = 14; ly < h - 6; ly += 6) lines += `<path d="M${-w / 2 + 5} ${-h / 2 + ly} H${w / 2 - 5}" stroke-width="1.5" fill="none"/>`;
  return `<g ${tf(x, y, 1, r)}><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="2" fill="${C.white}"/>${title ? text(0, -h / 2 + 10, title, 6.5) : ''}${lines}${stamp ? `<circle cx="${w / 2 - 8}" cy="${h / 2 - 8}" r="6" fill="none" stroke="${stamp}"/>` : ''}</g>`;
};

export const arrow = (x: number, y: number, dir: 'up' | 'down', s = 1, fill: string = C.green) =>
  `<path ${tf(x, y, s, dir === 'down' ? 180 : 0)} d="M-8 12 V-2 H-16 L0 -18 L16 -2 H8 V12 Z" fill="${fill}"/>`;

export const chart = (x: number, y: number, w: number, h: number, pts: number[], color: string = C.green) => {
  const step = w / (pts.length - 1);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x + i * step} ${y - p * h}`).join(' ');
  return `<path d="M${x} ${y - h - 4} V${y} H${x + w}" fill="none" stroke-width="2"/><path d="${d}" fill="none" stroke="${color}" stroke-width="4"/>`;
};

export const tree = (x: number, y: number, s = 1, leaf: string = C.green) =>
  `<g ${tf(x, y, s)}><rect x="-3" y="-16" width="6" height="16" fill="${C.brown}"/><circle cx="0" cy="-24" r="12" fill="${leaf}"/></g>`;

export const palm = (x: number, y: number, s = 1) =>
  `<g ${tf(x, y, s)}><path d="M0 0 Q-3 -20 2 -40" fill="none" stroke="${C.brown}" stroke-width="4"/><path d="M2 -40 Q-14 -46 -22 -36 M2 -40 Q16 -48 24 -36 M2 -40 Q-6 -54 -16 -54 M2 -40 Q10 -54 20 -52" fill="none" stroke="${C.green}" stroke-width="4"/></g>`;

export const waves = (y: number, fill: string = C.sea) =>
  `<path d="M0 ${y} Q12 ${y - 6} 25 ${y} T50 ${y} T75 ${y} T100 ${y} T125 ${y} T150 ${y} T175 ${y} T200 ${y} V120 H0Z" fill="${fill}"/>`;

export const rain = (x0: number, x1: number, y0: number, y1: number) => {
  let out = '';
  for (let x = x0; x < x1; x += 12) {
    for (let y = y0; y < y1; y += 14) out += `<path d="M${x + ((y * 3) % 7)} ${y + ((x * 7) % 10)} l-3 8" stroke="${C.sea}" stroke-width="2.5" fill="none"/>`;
  }
  return out;
};

export const bars = (x: number, y: number, w: number, h: number) => {
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke-width="3.5"/>`;
  for (let bx = x + 9; bx < x + w; bx += 9) out += `<path d="M${bx} ${y} V${y + h}" stroke-width="3.5" fill="none"/>`;
  return out;
};

export const gavel = (x: number, y: number, s = 1, r = -30) =>
  `<g ${tf(x, y, s, r)}><rect x="-3" y="-4" width="6" height="34" rx="2" fill="${C.brown}"/><rect x="-14" y="-14" width="28" height="13" rx="3" fill="${C.brown}"/></g>`;

export const handcuffs = (x: number, y: number, s = 1) =>
  `<g ${tf(x, y, s)}><circle cx="-11" cy="0" r="9" fill="none" stroke="${C.gray}" stroke-width="5"/><circle cx="11" cy="0" r="9" fill="none" stroke="${C.gray}" stroke-width="5"/><path d="M-2 0 H2" stroke-width="3"/></g>`;

export const suitcase = (x: number, y: number, s = 1, fill: string = C.dark) =>
  `<g ${tf(x, y, s)}><rect x="-20" y="-24" width="40" height="26" rx="3" fill="${fill}"/><path d="M-6 -24 V-30 H6 V-24" fill="none"/></g>`;

export const shield = (x: number, y: number, s = 1, fill: string = C.blue) =>
  `<path ${tf(x, y, s)} d="M0 -22 L18 -15 Q18 8 0 20 Q-18 8 -18 -15 Z" fill="${fill}"/>`;

export const key = (x: number, y: number, s = 1, r = 0) =>
  `<g ${tf(x, y, s, r)}><circle cx="-12" cy="0" r="8" fill="${C.yellow}"/><circle cx="-12" cy="0" r="3" fill="${C.cream}"/><path d="M-4 0 H18 M12 0 V6 M17 0 V5" stroke-width="4" fill="none"/></g>`;

export const tollGate = (x: number, y: number, s = 1) =>
  `<g ${tf(x, y, s)}><rect x="-40" y="-46" width="80" height="9" fill="${C.green}"/>${text(0, -39, 'TOL', 7, C.white)}<rect x="-38" y="-37" width="5" height="37" fill="${C.gray}"/><rect x="33" y="-37" width="5" height="37" fill="${C.gray}"/><rect x="-8" y="-24" width="14" height="24" fill="${C.cream}"/><path d="M6 -14 H30" stroke="${C.red}" stroke-width="4" fill="none"/></g>`;

export const plate = (x: number, y: number, s = 1) =>
  `<g ${tf(x, y, s)}><ellipse cx="0" cy="0" rx="30" ry="10" fill="${C.white}"/><ellipse cx="-8" cy="-3" rx="10" ry="4" fill="${C.cream}"/><circle cx="10" cy="-3" r="3" fill="${C.orange}"/></g>`;

export const laptop = (x: number, y: number, s = 1, screen: string = C.sky) =>
  `<g ${tf(x, y, s)}><rect x="-24" y="-34" width="48" height="30" rx="2" fill="${C.dark}"/><rect x="-20" y="-30" width="40" height="22" fill="${screen}" stroke="none"/><path d="M-30 -4 H30 L26 2 H-26Z" fill="${C.gray}"/></g>`;

export const flag = (x: number, y: number, s = 1) =>
  `<g ${tf(x, y, s)}><path d="M0 0 V-40" fill="none"/><rect x="0" y="-40" width="22" height="7" fill="${C.red}"/><rect x="0" y="-33" width="22" height="7" fill="${C.white}"/></g>`;

export const pump = (x: number, y: number, s = 1) =>
  `<g ${tf(x, y, s)}><rect x="-14" y="-46" width="28" height="46" rx="3" fill="${C.red}"/><rect x="-9" y="-40" width="18" height="12" fill="${C.cream}"/><path d="M14 -30 Q24 -30 24 -18 V-6" fill="none"/></g>`;

export const hole = (x: number, y: number, rx = 26, ry = 7) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.ink}"/>`;

export const sign = (x: number, y: number, t: string, fill: string = C.yellow, s = 1) =>
  `<g ${tf(x, y, s)}><path d="M0 0 V-24" fill="none"/><path d="M0 -44 L14 -26 H-14 Z" fill="${fill}"/>${text(0, -29, t, 9)}</g>`;

export const bubble = (x: number, y: number, t: string, w = 40, fill: string = C.white, size = 9) =>
  `<g ${tf(x, y)}><rect x="${-w / 2}" y="-14" width="${w}" height="20" rx="8" fill="${fill}"/><path d="M-6 6 L-10 13 L0 6" fill="${fill}"/>${text(0, 0, t, size)}</g>`;

export const rat = (x: number, y: number, s = 1, flip = false) =>
  `<g ${tf(x, y)}><g transform="scale(${flip ? -s : s} ${s})"><path d="M-14 -4 Q-30 -2 -34 -14" stroke="${C.pink}" stroke-width="2.5" fill="none"/><ellipse cx="0" cy="-8" rx="15" ry="9" fill="${C.gray}"/><circle cx="13" cy="-13" r="7" fill="${C.gray}"/><circle cx="11" cy="-20" r="4" fill="${C.pink}"/><circle cx="16" cy="-14" r="1.4" fill="${C.ink}" stroke="none"/><circle cx="20" cy="-11" r="1.6" fill="${C.pink}"/></g></g>`;

export const smoke = (x: number, y: number, s = 1, fill: string = C.smog) =>
  `<g ${tf(x, y, s)}><circle cx="0" cy="0" r="10" fill="${fill}"/><circle cx="12" cy="-6" r="12" fill="${fill}"/><circle cx="26" cy="0" r="9" fill="${fill}"/></g>`;
