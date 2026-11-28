// ─── Kueri state (dipakai engine, bot, dan UI) ───────────────────────────────

import { MUSIBAH_CARDS, PROPERTIES, TAKDIR_CARDS, rentFor } from '../content/gameContent';
import { walletTotal } from './money';
import type { DeckKind, GameState, PlayerState } from './types';

const TOLL_BASE = 300_000;
export const PROP_BY_TILE = new Map(PROPERTIES.map(p => [p.index, p]));
const TITLES = new Map([...TAKDIR_CARDS, ...MUSIBAH_CARDS].map(c => [c.id, c.title]));

export const isToll = (s: GameState, tile: number) => s.tolls.includes(tile);
export const tollFee = (s: GameState) => TOLL_BASE * s.tolls.length;
export const cashOf = (p: PlayerState) => walletTotal(p.wallet);
export const playerById = (s: GameState, id: string) => s.players.find(p => p.id === id);
export const currentPlayer = (s: GameState) => s.players.find(p => p.id === s.turn.player)!;

export const ownedTiles = (s: GameState, pid: string) =>
  PROPERTIES.filter(p => s.props[p.index]?.owner === pid).map(p => p.index);

export function hasDinasti(s: GameState, owner: string, tile: number): boolean {
  const region = PROP_BY_TILE.get(tile)!.region;
  const inRegion = PROPERTIES.filter(p => p.region === region && !isToll(s, p.index));
  return inRegion.length > 0 && inRegion.every(p => s.props[p.index]?.owner === owner);
}

export function rentAt(s: GameState, tile: number): number {
  const prop = PROP_BY_TILE.get(tile);
  const st = s.props[tile];
  if (!prop || !st?.owner) return 0;
  const base = rentFor(prop, st.level);
  return st.level === 0 && hasDinasti(s, st.owner, tile) ? base * 2 : base;
}

export function netWorth(s: GameState, pid: string): number {
  const p = playerById(s, pid)!;
  return cashOf(p) + ownedTiles(s, pid).reduce((sum, t) => {
    const prop = PROP_BY_TILE.get(t)!;
    return sum + prop.price + s.props[t].level * prop.region.buildCost;
  }, 0);
}

export function buildableTiles(s: GameState, pid: string): number[] {
  if (s.turn.player !== pid || s.turn.phase !== 'manage' || !s.turn.permit) return [];
  const p = playerById(s, pid)!;
  return ownedTiles(s, pid).filter(t => s.props[t].level < 3 && !s.turn.built.includes(t)
    && PROP_BY_TILE.get(t)!.region.buildCost <= cashOf(p));
}

export function cardTitle(_deck: DeckKind, id: string): string {
  return TITLES.get(id) ?? id;
}

export const kasTotal = (s: GameState) => walletTotal(s.kas);
