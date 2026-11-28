// ─── Room online (Firebase Realtime Database) ────────────────────────────────
// Struktur data (semua di bawah /tam):
//   rooms/{roomId}/meta       info room (kode, host, status, pengaturan)
//   rooms/{roomId}/seats/{id} kursi pemain (manusia: id = uid; bot: id = bot-xxxx)
//   rooms/{roomId}/presence   siapa yang sedang online
//   rooms/{roomId}/game       state game sebagai STRING JSON (aman dari normalisasi array RTDB)
//   codes/{kode}              kode room → roomId
//   users/{uid}/rooms/{id}    daftar room milik pengguna
//
// Setiap aksi game dijalankan dengan runTransaction: baca state terbaru → engine → tulis.
// Dua pemain yang menekan tombol bersamaan tidak saling menimpa.

import {
  get, onDisconnect, onValue, push, ref, remove, runTransaction, serverTimestamp, set, update, type Unsubscribe,
} from 'firebase/database';
import { rtdb } from '../firebase';
import { DEFAULT_MAX_ROUNDS, PAWNS } from '../content/gameContent';
import { RuleError, applyAction, createGame } from '../core/engine';
import type { Action, GameState, PawnId, SeatInfo, Settings } from '../core/types';
import { LOCAL_UID, isLocalRoom, local } from './localBackend';

export { LOCAL_UID, isLocalRoom };

/** Room offline lawan bot (tanpa Firebase). */
export function createLocalRoom(playerName: string, bots = 2, uid = LOCAL_UID): string {
  return local.createRoom(playerName, 'Latihan lawan bot', bots, uid).roomId;
}

const ROOT = 'tam';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type RoomStatus = 'lobby' | 'playing' | 'ended';

export interface RoomMeta {
  code: string;
  name: string;
  hostUid: string;
  status: RoomStatus;
  createdAt: number;
  settings: Settings;
}

export interface Seat {
  uid: string | null;
  name: string;
  pawn: PawnId;
  isBot: boolean;
  joinedAt: number;
}

export interface RoomSnapshot {
  id: string;
  meta: RoomMeta | null;
  seats: Record<string, Seat>;
  presence: Record<string, boolean>;
  game: GameState | null;
}

export interface MyRoom {
  id: string;
  code: string;
  name: string;
  joinedAt: number;
}

export class RoomError extends Error {}

const roomRef = (id: string, path = '') => ref(rtdb, `${ROOT}/rooms/${id}${path ? '/' + path : ''}`);

// ── Waktu server ─────────────────────────────────────────────────────────────
let serverOffset = 0;
onValue(ref(rtdb, '.info/serverTimeOffset'), snap => { serverOffset = Number(snap.val()) || 0; });
export const serverNow = () => Date.now() + serverOffset;

// ── Kesalahan izin → pesan yang jelas ────────────────────────────────────────
function explain(err: unknown): never {
  const msg = err instanceof Error ? err.message : String(err);
  if (/permission/i.test(msg)) {
    throw new RoomError('Akses database ditolak. Perbarui aturan Firebase Realtime Database (lihat database.rules.json di proyek).');
  }
  if (err instanceof RoomError || err instanceof RuleError) throw err;
  throw new RoomError(msg || 'Koneksi bermasalah. Coba lagi.');
}

function randomCode(): string {
  let c = '';
  for (let i = 0; i < 5; i++) c += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  return c;
}

function freePawn(seats: Record<string, Seat>): PawnId | null {
  const used = new Set(Object.values(seats).map(s => s.pawn));
  return PAWNS.find(p => !used.has(p.id))?.id ?? null;
}

// ── Room ─────────────────────────────────────────────────────────────────────
export async function createRoom(uid: string, playerName: string, roomName: string): Promise<{ roomId: string; code: string }> {
  try {
    const roomId = push(ref(rtdb, `${ROOT}/rooms`)).key!;
    let code = '';
    for (let attempt = 0; attempt < 8 && !code; attempt++) {
      const candidate = randomCode();
      const r = await runTransaction(ref(rtdb, `${ROOT}/codes/${candidate}`), cur => (cur === null ? roomId : undefined));
      if (r.committed) code = candidate;
    }
    if (!code) throw new RoomError('Gagal membuat kode room. Coba lagi.');
    const now = Date.now();
    const meta: RoomMeta = { code, name: roomName, hostUid: uid, status: 'lobby', createdAt: now, settings: { maxRounds: DEFAULT_MAX_ROUNDS, turnSeconds: 45 } };
    const seat: Seat = { uid, name: playerName, pawn: PAWNS[0].id, isBot: false, joinedAt: now };
    await set(roomRef(roomId), { meta, seats: { [uid]: seat } });
    await set(ref(rtdb, `${ROOT}/users/${uid}/rooms/${roomId}`), { code, name: roomName, joinedAt: now });
    return { roomId, code };
  } catch (e) { explain(e); }
}

export async function joinRoomByCode(uid: string, playerName: string, rawCode: string): Promise<string> {
  try {
    const code = rawCode.trim().toUpperCase();
    const codeSnap = await get(ref(rtdb, `${ROOT}/codes/${code}`));
    if (!codeSnap.exists()) throw new RoomError('Kode room tidak ditemukan.');
    const roomId = String(codeSnap.val());
    const metaSnap = await get(roomRef(roomId, 'meta'));
    const meta = metaSnap.val() as RoomMeta | null;
    if (!meta) throw new RoomError('Room sudah tidak ada.');

    let reason = '';
    const r = await runTransaction(roomRef(roomId, 'seats'), (cur: Record<string, Seat> | null) => {
      const seats = cur ?? {};
      if (seats[uid]) return seats; // sudah punya kursi (masuk lagi)
      if (meta.status !== 'lobby') { reason = 'Permainan sudah dimulai.'; return undefined; }
      if (Object.keys(seats).length >= 6) { reason = 'Room sudah penuh (6 pemain).'; return undefined; }
      const pawn = freePawn(seats);
      if (!pawn) { reason = 'Semua pion sudah dipakai.'; return undefined; }
      seats[uid] = { uid, name: playerName, pawn, isBot: false, joinedAt: Date.now() };
      return seats;
    });
    if (!r.committed) throw new RoomError(reason || 'Gagal bergabung.');
    await set(ref(rtdb, `${ROOT}/users/${uid}/rooms/${roomId}`), { code, name: meta.name, joinedAt: Date.now() });
    return roomId;
  } catch (e) { explain(e); }
}

export async function listMyRooms(uid: string): Promise<MyRoom[]> {
  try {
    const snap = await get(ref(rtdb, `${ROOT}/users/${uid}/rooms`));
    const val = (snap.val() ?? {}) as Record<string, Omit<MyRoom, 'id'>>;
    return Object.entries(val).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.joinedAt - a.joinedAt);
  } catch (e) { explain(e); }
}

export async function forgetRoom(uid: string, roomId: string): Promise<void> {
  try { await remove(ref(rtdb, `${ROOT}/users/${uid}/rooms/${roomId}`)); } catch (e) { explain(e); }
}

export function subscribeRoom(roomId: string, cb: (room: RoomSnapshot) => void, onError: (e: Error) => void): Unsubscribe {
  if (isLocalRoom(roomId)) return local.subscribe(roomId, cb);
  return onValue(roomRef(roomId), snap => {
    const v = snap.val() ?? {};
    let game: GameState | null = null;
    if (typeof v.game === 'string') {
      try { game = JSON.parse(v.game) as GameState; } catch { game = null; }
    }
    cb({ id: roomId, meta: v.meta ?? null, seats: v.seats ?? {}, presence: v.presence ?? {}, game });
  }, err => onError(err));
}

/** Tandai diri online; otomatis hilang saat koneksi putus. */
export function trackPresence(roomId: string, uid: string): () => void {
  if (isLocalRoom(roomId)) return () => {};
  const r = roomRef(roomId, `presence/${uid}`);
  const connected = ref(rtdb, '.info/connected');
  const off = onValue(connected, snap => {
    if (snap.val() === true) {
      onDisconnect(r).remove().then(() => set(r, true)).catch(() => {});
    }
  });
  return () => { off(); remove(r).catch(() => {}); };
}

// ── Lobi (kursi & pengaturan) ────────────────────────────────────────────────
export async function changePawn(roomId: string, seatId: string, pawn: PawnId): Promise<void> {
  if (isLocalRoom(roomId)) return local.changePawn(roomId, seatId, pawn);
  try {
    let reason = '';
    const r = await runTransaction(roomRef(roomId, 'seats'), (cur: Record<string, Seat> | null) => {
      if (!cur?.[seatId]) return cur;
      if (Object.entries(cur).some(([id, s]) => id !== seatId && s.pawn === pawn)) { reason = 'Pion itu sudah dipakai.'; return undefined; }
      cur[seatId].pawn = pawn;
      return cur;
    });
    if (!r.committed && reason) throw new RoomError(reason);
  } catch (e) { explain(e); }
}

export async function renameSeat(roomId: string, seatId: string, name: string): Promise<void> {
  if (isLocalRoom(roomId)) return local.renameSeat(roomId, seatId, name);
  try { await update(roomRef(roomId, `seats/${seatId}`), { name: name.slice(0, 18) }); } catch (e) { explain(e); }
}

const BOT_NAMES = ['Pak Joko', 'Bu Tejo', 'Mas Bro', 'Cik Lina', 'Bang Ucok', 'Om Bonar', 'Teh Euis', 'Kang Dadang'];

export async function addBot(roomId: string): Promise<void> {
  if (isLocalRoom(roomId)) return local.addBot(roomId);
  try {
    let reason = '';
    const r = await runTransaction(roomRef(roomId, 'seats'), (cur: Record<string, Seat> | null) => {
      const seats = cur ?? {};
      if (Object.keys(seats).length >= 6) { reason = 'Room sudah penuh.'; return undefined; }
      const pawn = freePawn(seats);
      if (!pawn) { reason = 'Semua pion sudah dipakai.'; return undefined; }
      const used = new Set(Object.values(seats).map(s => s.name));
      const name = BOT_NAMES.find(n => !used.has(n)) ?? `Bot ${Object.keys(seats).length + 1}`;
      seats[`bot-${Math.random().toString(36).slice(2, 8)}`] = { uid: null, name, pawn, isBot: true, joinedAt: Date.now() };
      return seats;
    });
    if (!r.committed && reason) throw new RoomError(reason);
  } catch (e) { explain(e); }
}

export async function removeSeat(roomId: string, seatId: string): Promise<void> {
  if (isLocalRoom(roomId)) return local.removeSeat(roomId, seatId);
  try { await remove(roomRef(roomId, `seats/${seatId}`)); } catch (e) { explain(e); }
}

export async function updateSettings(roomId: string, settings: Settings): Promise<void> {
  if (isLocalRoom(roomId)) return local.updateSettings(roomId, settings);
  try { await set(roomRef(roomId, 'meta/settings'), { maxRounds: settings.maxRounds ?? 0, turnSeconds: settings.turnSeconds }); } catch (e) { explain(e); }
}

/** RTDB tidak menyimpan null di objek; 0 dipakai sebagai "tanpa batas". */
export function readSettings(meta: RoomMeta | null): Settings {
  const s = meta?.settings;
  return { maxRounds: s?.maxRounds ? s.maxRounds : null, turnSeconds: s?.turnSeconds ?? 45 };
}

export async function startGame(roomId: string, hostUid: string, settings?: Settings): Promise<void> {
  if (isLocalRoom(roomId)) return local.startGame(roomId, settings ?? { maxRounds: 20, turnSeconds: 60 });
  try {
    let reason = '';
    const r = await runTransaction(roomRef(roomId), (room: { meta?: RoomMeta; seats?: Record<string, Seat>; game?: string } | null) => {
      if (!room?.meta) return room;
      if (room.meta.hostUid !== hostUid) { reason = 'Hanya host yang bisa memulai.'; return undefined; }
      if (room.meta.status !== 'lobby') return undefined;
      const seats = Object.entries(room.seats ?? {});
      if (seats.length < 2) { reason = 'Butuh minimal 2 pemain (boleh pakai bot).'; return undefined; }
      const infos: SeatInfo[] = seats.map(([id, s]) => ({ id, uid: s.uid ?? null, name: s.name, pawn: s.pawn, isBot: s.isBot }));
      const game = createGame(infos, readSettings(room.meta), Math.floor(Math.random() * 2 ** 31), Date.now());
      room.game = JSON.stringify(game);
      room.meta.status = 'playing';
      return room;
    });
    if (!r.committed && reason) throw new RoomError(reason);
  } catch (e) { explain(e); }
}

// ── Aksi game ────────────────────────────────────────────────────────────────
/**
 * Jalankan satu aksi secara atomik. Engine dijalankan di dalam transaksi,
 * sehingga aksi selalu diterapkan pada state terbaru.
 */
export async function dispatchAction(roomId: string, actorId: string, action: Action): Promise<void> {
  if (isLocalRoom(roomId)) return local.dispatch(roomId, actorId, action);
  let ruleError: Error | null = null;
  let finished = false;
  try {
    const r = await runTransaction(roomRef(roomId, 'game'), (cur: string | null) => {
      if (cur === null) return null; // cache lokal belum siap; RTDB akan mengulang dengan data asli
      ruleError = null;
      try {
        const next = applyAction(JSON.parse(cur) as GameState, actorId, action, serverNow());
        finished = !!next.winner;
        return JSON.stringify(next);
      } catch (e) {
        ruleError = e instanceof Error ? e : new Error(String(e));
        return undefined; // batalkan transaksi
      }
    }, { applyLocally: false });
    if (!r.committed && ruleError) throw ruleError;
    if (r.committed && finished) await update(roomRef(roomId, 'meta'), { status: 'ended', endedAt: serverTimestamp() });
  } catch (e) { explain(e); }
}
