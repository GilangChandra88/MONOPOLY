// ─── Kebijakan bot (sederhana tapi masuk akal) ───────────────────────────────

import { PROPERTIES } from '../content/gameContent';
import { PROP_BY_TILE, buildableTiles, cashOf, currentPlayer, isToll } from './queries';
import type { Action, GameState, NewsReaction } from './types';

const SAFETY_CASH = 1_500_000;

export function botAction(s: GameState): Action {
  const p = currentPlayer(s);
  const t = s.turn;
  const cash = cashOf(p);

  switch (t.phase) {
    case 'roll':
      return { t: 'ROLL' };
    case 'jail':
      if (p.keep.includes('orang-dalam')) return { t: 'JAIL_CARD' };
      if (cash >= 4_000_000) return { t: 'JAIL_PAY' };
      return { t: 'ROLL' };
    case 'tikus': {
      // Muncul di tanah kosong termahal yang masih terjangkau; kalau tidak ada, ke Hari Gajian.
      const target = PROPERTIES
        .filter(x => !s.props[x.index].owner && !isToll(s, x.index) && x.price <= cash - SAFETY_CASH)
        .sort((a, b) => b.price - a.price)[0];
      return { t: 'TIKUS_GO', tile: target ? target.index : 0 };
    }
    case 'buy': {
      const prop = PROP_BY_TILE.get(p.position)!;
      return cash - prop.price >= SAFETY_CASH ? { t: 'BUY' } : { t: 'SKIP_BUY' };
    }
    case 'nasib': {
      const ctx = t.nasib;
      if (ctx?.kind === 'razia' && (p.keep.includes('kebal-razia') || p.keep.includes('kebal-hukum'))) return { t: 'USE_KEBAL' };
      if (ctx?.kind === 'meja-hijau' && p.keep.includes('kebal-hukum')) return { t: 'USE_KEBAL' };
      return { t: 'NASIB' };
    }
    case 'choice': {
      const c = t.choice!;
      const best = [...c.options].sort((a, b) => PROP_BY_TILE.get(b)!.price - PROP_BY_TILE.get(a)!.price)[0];
      if (c.kind === 'ibukota' && cash > 6_000_000) return { t: 'CHOOSE', tile: null };
      return { t: 'CHOOSE', tile: best ?? null };
    }
    case 'news': {
      // Giliran bot yang sedang menunggu berita: kirim sikapnya sendiri bila belum.
      if (s.turn.news?.reactions[p.id] === null) return { t: 'NEWS_REACT', reaction: botNewsReaction(s, p.id) };
      return { t: 'TIMEOUT' };
    }
    case 'manage': {
      const target = buildableTiles(s, p.id)
        .filter(x => cash - PROP_BY_TILE.get(x)!.region.buildCost >= SAFETY_CASH * 1.4)
        .sort((a, b) => PROP_BY_TILE.get(b)!.price - PROP_BY_TILE.get(a)!.price)[0];
      if (target !== undefined) return { t: 'BUILD', tile: target };
      return { t: 'END_TURN' };
    }
    default:
      return { t: 'END_TURN' };
  }
}

/**
 * Sikap bot atas Berita Nasional (deterministik dari state, supaya semua klien sepakat).
 * Buruk: bayar pelicin kalau murah dibanding uang tunainya; sesekali nekat memviralkan.
 * Baik: biasanya terima, sesekali viralkan demi bonus dobel.
 */
export function botNewsReaction(s: GameState, playerId: string): NewsReaction {
  const n = s.turn.news;
  const p = s.players.find(x => x.id === playerId);
  if (!n || !p) return 'pasrah';
  const cash = cashOf(p);
  const coin = ((s.seq * 31 + playerId.charCodeAt(playerId.length - 1) * 17) % 100) / 100;
  if (n.impact[playerId] === 'good') return coin < 0.2 ? 'viral' : 'pasrah';
  const bribe = n.bribe[playerId] ?? 0;
  const canBribe = bribe > 0 && bribe <= cash * 0.25 && cash - bribe >= SAFETY_CASH;
  // Bervariasi supaya tidak mudah ditebak: kadang pelicin, kadang nekat viral, kadang pasrah.
  if (canBribe) return coin < 0.55 ? 'pelicin' : coin < 0.8 ? 'viral' : 'pasrah';
  return coin < 0.3 ? 'viral' : 'pasrah';
}

/** Pemain yang masih harus memilih sikap atas berita yang sedang berlangsung. */
export function newsPending(s: GameState): string[] {
  const n = s.turn.phase === 'news' ? s.turn.news : null;
  return n ? Object.entries(n.reactions).filter(([, r]) => r === null).map(([id]) => id) : [];
}
