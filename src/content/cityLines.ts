// ─── Komentar khusus per properti (kota) ─────────────────────────────────────
// Setiap kota punya 7 skenario × minimal 6 kalimat. Kalimat kota diprioritaskan
// (varian kontekstual), dicampur dengan kalimat umum supaya tetap bervariasi.

import type { Speaker } from '../core/types';
import { formatRupiah } from './gameContent';
import type { LineCtx, LineOpt } from './lines';
import { CITY_LINES_A } from './cityLinesA';
import { CITY_LINES_B } from './cityLinesB';

export type CityScene = 'tawar' | 'mahal' | 'beli' | 'sewa' | 'milik' | 'bangun' | 'jual';
export type CityScenes = Record<CityScene, string[]>;

export const CITY_LINES: Record<string, CityScenes> = { ...CITY_LINES_A, ...CITY_LINES_B };

/** Kejadian → skenario kota. */
export const CITY_SCENE_OF: Record<string, CityScene> = {
  'land.normal': 'tawar', 'land.tight': 'tawar', 'land.sultan': 'tawar', 'land.dinastiChance': 'tawar',
  'land.cannotAfford': 'mahal',
  'buy.done': 'beli',
  'rent.normal': 'sewa', 'rent.big': 'sewa',
  'land.own': 'milik',
  'build.1': 'bangun', 'build.2': 'bangun', 'build.sultan': 'bangun',
  'sell.land': 'jual', 'sell.building': 'jual', 'choice.ibukota': 'jual',
};

const BUILDING_OF: Record<string, string> = { 'build.1': 'kontrakan', 'build.2': 'ruko', 'build.sultan': 'Rumah Sultan' };

/** Isi placeholder; huruf pertama kalimat dikapitalkan bila diawali placeholder. */
export function fillCityLine(text: string, c: LineCtx, key: string): string {
  const out = text
    .replace(/\{n\}/g, c.n)
    .replace(/\{price\}/g, formatRupiah(c.price ?? 0))
    .replace(/\{cash\}/g, formatRupiah(c.cash))
    .replace(/\{amt\}/g, formatRupiah(c.amt ?? 0))
    .replace(/\{other\}/g, c.other ?? 'pemiliknya')
    .replace(/\{b\}/g, BUILDING_OF[key] ?? 'bangunan');
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Kalimat kota untuk kejadian ini (kosong bila kejadian/kota tidak punya). */
export function cityOptions(key: string, c: LineCtx): LineOpt[] {
  const scene = CITY_SCENE_OF[key];
  const lines = scene && c.city ? CITY_LINES[c.city]?.[scene] : undefined;
  if (!lines) return [];
  return lines.map(raw => {
    const m = raw.match(/^@(rt|bank) /);
    const who = m ? (m[1] as Speaker) : undefined;
    const t = fillCityLine(m ? raw.slice(m[0].length) : raw, c, key);
    return who ? { t, hot: true, who } : { t, hot: true };
  });
}
