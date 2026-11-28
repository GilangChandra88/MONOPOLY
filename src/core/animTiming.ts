// ─── Perkiraan lama animasi per kejadian ─────────────────────────────────────
// Batas waktu giliran baru mulai dihitung setelah semua pemain selesai menonton
// animasi. Engine menambahkan perkiraan ini ke deadline. Angkanya mengikuti
// tempo di src/game/director.ts (dibulatkan sedikit ke atas).

import type { GameEvent } from './types';

const BUFFER_MS = 1500;
const MAX_ALLOWANCE_MS = 45_000;

export function estimateAnimMs(e: GameEvent): number {
  switch (e.k) {
    case 'start': return 1300;
    case 'turn': return 900;
    case 'dice': return 1800 + (e.doubles ? 650 : 0);
    case 'move': {
      const steps = Math.max(0, e.path.length - 1);
      return e.mode === 'walk' || e.mode === 'back' ? steps * 260 + 900 : 1500;
    }
    case 'money': return 1000;
    case 'salary': return 1000;
    case 'buy': return 1200;
    case 'build': return e.level === 3 ? 4400 : 3900; // lokasi proyek: kamera mendekat, bangunan naik, perancah dibongkar
    case 'demolish': return 1100;
    case 'sell': return e.forced ? 950 : 700;
    case 'lose-land': return 1200;
    case 'card': return 1500;
    case 'nasib': return 4300;
    case 'jail': return 1300;
    case 'free': return 800;
    case 'tol-new': return 1500;
    case 'keep': return 850;
    case 'skip': return 900;
    case 'bankrupt': return 3200 + Math.min(1800, e.tiles.length * 250);
    case 'win': return 1200;
    case 'say': return Math.min(11000, 1200 + e.text.length * 70); // cukup untuk suara emosional (lebih lambat + jeda antarfrasa)
    case 'news': return 2600;
    case 'news-react': return 0;
    case 'news-result': return 5200 + e.rows.length * 300; // rekap dibaca semua pemain
  }
}

export function animAllowance(events: GameEvent[]): number {
  if (events.length === 0) return 0;
  return Math.min(MAX_ALLOWANCE_MS, events.reduce((sum, e) => sum + estimateAnimMs(e), 0) + BUFFER_MS);
}
