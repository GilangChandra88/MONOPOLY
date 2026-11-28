// ─── "Server" lokal untuk mode Main Offline lawan Bot ────────────────────────
// Meniru API room online persis, tapi semuanya di memori browser (disimpan ke
// localStorage supaya bisa dilanjutkan). Dipakai juga untuk uji otomatis.

import { DEFAULT_MAX_ROUNDS, PAWNS } from '../content/gameContent';
import { applyAction, createGame } from '../core/engine';
import type { Action, GameState, PawnId, SeatInfo, Settings } from '../core/types';
import type { RoomMeta, RoomSnapshot, Seat } from './rooms';

export const LOCAL_PREFIX = 'local-';
export const LOCAL_UID = 'local-player';
export const isLocalRoom = (id: string) => id.startsWith(LOCAL_PREFIX);

interface LocalRoom { meta: RoomMeta; seats: Record<string, Seat>; game: GameState | null }

const STORE_KEY = 'tam-local-rooms';
const rooms = new Map<string, LocalRoom>();
const listeners = new Map<string, Set<(r: RoomSnapshot) => void>>();

(function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) for (const [id, r] of Object.entries(JSON.parse(raw) as Record<string, LocalRoom>)) rooms.set(id, r);
  } catch { /* abaikan */ }
})();

function persist() {
  try {
    // Simpan room terbaru saja agar localStorage tidak penuh.
    const recent = [...rooms.entries()].sort((a, b) => b[1].meta.createdAt - a[1].meta.createdAt).slice(0, 3);
    localStorage.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(recent)));
  } catch { /* abaikan */ }
}

function snapshot(id: string): RoomSnapshot {
  const r = rooms.get(id);
  if (!r) return { id, meta: null, seats: {}, presence: {}, game: null };
  return { id, meta: structuredClone(r.meta), seats: structuredClone(r.seats), presence: { [r.meta.hostUid]: true }, game: r.game ? structuredClone(r.game) : null };
}

function emit(id: string) {
  persist();
  const snap = snapshot(id);
  listeners.get(id)?.forEach(cb => cb(snap));
}

function room(id: string): LocalRoom {
  const r = rooms.get(id);
  if (!r) throw new Error('Room offline tidak ditemukan.');
  return r;
}

const BOT_NAMES = ['Pak Joko', 'Bu Tejo', 'Mas Bro', 'Cik Lina', 'Bang Ucok'];

export const local = {
  createRoom(playerName: string, roomName: string, bots = 2, uid = LOCAL_UID): { roomId: string; code: string } {
    const roomId = LOCAL_PREFIX + Math.random().toString(36).slice(2, 9);
    const now = Date.now();
    const seats: Record<string, Seat> = { [uid]: { uid, name: playerName, pawn: PAWNS[0].id, isBot: false, joinedAt: now } };
    for (let i = 0; i < bots; i++) seats[`bot-${i}`] = { uid: null, name: BOT_NAMES[i], pawn: PAWNS[i + 1].id, isBot: true, joinedAt: now + i + 1 };
    rooms.set(roomId, { meta: { code: 'OFFLN', name: roomName, hostUid: uid, status: 'lobby', createdAt: now, settings: { maxRounds: DEFAULT_MAX_ROUNDS, turnSeconds: 60 } }, seats, game: null });
    emit(roomId);
    return { roomId, code: 'OFFLN' };
  },

  subscribe(id: string, cb: (r: RoomSnapshot) => void): () => void {
    if (!listeners.has(id)) listeners.set(id, new Set());
    listeners.get(id)!.add(cb);
    queueMicrotask(() => cb(snapshot(id)));
    return () => listeners.get(id)?.delete(cb);
  },

  changePawn(id: string, seatId: string, pawn: PawnId) {
    const r = room(id);
    if (Object.entries(r.seats).some(([sid, s]) => sid !== seatId && s.pawn === pawn)) throw new Error('Pion itu sudah dipakai.');
    r.seats[seatId].pawn = pawn;
    emit(id);
  },

  renameSeat(id: string, seatId: string, name: string) {
    room(id).seats[seatId].name = name.slice(0, 18);
    emit(id);
  },

  addBot(id: string) {
    const r = room(id);
    const n = Object.keys(r.seats).length;
    if (n >= 6) throw new Error('Room sudah penuh.');
    const used = new Set(Object.values(r.seats).map(s => s.pawn));
    const pawn = PAWNS.find(p => !used.has(p.id))!.id;
    const names = new Set(Object.values(r.seats).map(s => s.name));
    r.seats[`bot-${Math.random().toString(36).slice(2, 7)}`] = { uid: null, name: BOT_NAMES.find(x => !names.has(x)) ?? `Bot ${n}`, pawn, isBot: true, joinedAt: Date.now() };
    emit(id);
  },

  removeSeat(id: string, seatId: string) {
    delete room(id).seats[seatId];
    emit(id);
  },

  updateSettings(id: string, settings: Settings) {
    room(id).meta.settings = { maxRounds: settings.maxRounds ?? 0, turnSeconds: settings.turnSeconds } as Settings;
    emit(id);
  },

  startGame(id: string, settings: Settings) {
    const r = room(id);
    const seats = Object.entries(r.seats);
    if (seats.length < 2) throw new Error('Butuh minimal 2 pemain.');
    const infos: SeatInfo[] = seats.map(([sid, s]) => ({ id: sid, uid: s.uid, name: s.name, pawn: s.pawn, isBot: s.isBot }));
    r.game = createGame(infos, settings, Math.floor(Math.random() * 2 ** 31), Date.now());
    r.meta.status = 'playing';
    emit(id);
  },

  async dispatch(id: string, actorId: string, action: Action) {
    await new Promise(res => setTimeout(res, 40)); // tiru jeda jaringan kecil
    const r = room(id);
    if (!r.game) throw new Error('Permainan belum dimulai.');
    r.game = applyAction(r.game, actorId, action, Date.now());
    if (r.game.winner) r.meta.status = 'ended';
    emit(id);
  },
};
