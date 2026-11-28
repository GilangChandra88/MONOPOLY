// ─── Hook online: berlangganan room & "driver" (bot + batas waktu) ──────────

import { useEffect, useRef, useState } from 'react';
import { botAction, botNewsReaction, newsPending } from '../core/bot';
import { useDirector } from '../game/director';
import { dispatchAction, serverNow, subscribeRoom, trackPresence, type RoomSnapshot } from './rooms';

export function useRoom(roomId: string | null) {
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!roomId) return;
    setRoom(null);
    return subscribeRoom(roomId, setRoom, e => setError(e.message));
  }, [roomId]);
  return { room, error };
}

export function usePresence(roomId: string | null, uid: string | null) {
  useEffect(() => {
    if (!roomId || !uid) return;
    return trackPresence(roomId, uid);
  }, [roomId, uid]);
}

/**
 * Satu klien manusia yang online (uid terkecil) menjadi "driver":
 * menjalankan giliran bot dan menekan TIMEOUT bila pemain kehabisan waktu.
 * Kalau driver keluar, klien berikutnya otomatis mengambil alih.
 */
export function useDriver(room: RoomSnapshot | null, myUid: string | null) {
  const inflight = useRef(false);
  const lastSeq = useRef(-1);
  const idleSince = useRef(0);

  useEffect(() => {
    if (!room?.game || !myUid) return;
    const id = window.setInterval(() => {
      const s = room.game;
      if (!s || s.winner || inflight.current) return;
      const humans = Object.entries(room.seats).filter(([, seat]) => !seat.isBot && seat.uid && room.presence[seat.uid]).map(([, seat]) => seat.uid!).sort();
      if (humans[0] !== myUid) return;

      const busy = useDirector.getState().busy;
      if (busy) { idleSince.current = 0; return; }
      if (!idleSince.current) idleSince.current = performance.now();
      const cur = s.players.find(p => p.id === s.turn.player);
      if (!cur || lastSeq.current === s.seq) return;

      const mySeat = Object.entries(room.seats).find(([, seat]) => seat.uid === myUid)?.[0];
      if (!mySeat) return;

      if (s.turn.phase === 'news') {
        const botPending = newsPending(s).map(id => s.players.find(p => p.id === id)).find(p => p?.isBot);
        if (botPending) {
          if (performance.now() - idleSince.current < 900) return; // bot "menimbang" sebentar
          inflight.current = true;
          lastSeq.current = s.seq;
          dispatchAction(room.id, botPending.id, { t: 'NEWS_REACT', reaction: botNewsReaction(s, botPending.id) })
            .catch(() => { lastSeq.current = -1; }).finally(() => { inflight.current = false; });
          return;
        }
        if (s.deadline && serverNow() > s.deadline + 800) {
          inflight.current = true;
          lastSeq.current = s.seq;
          dispatchAction(room.id, mySeat, { t: 'TIMEOUT' }).catch(() => { lastSeq.current = -1; }).finally(() => { inflight.current = false; });
        }
        return;
      }
      if (cur.isBot) {
        if (performance.now() - idleSince.current < 650) return; // beri jeda supaya terlihat "berpikir"
        inflight.current = true;
        lastSeq.current = s.seq;
        dispatchAction(room.id, cur.id, botAction(s)).catch(() => { lastSeq.current = -1; }).finally(() => { inflight.current = false; });
        return;
      }
      if (s.deadline && serverNow() > s.deadline + 800) {
        inflight.current = true;
        lastSeq.current = s.seq;
        dispatchAction(room.id, mySeat, { t: 'TIMEOUT' }).catch(() => { lastSeq.current = -1; }).finally(() => { inflight.current = false; });
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [room, myUid]);
}
