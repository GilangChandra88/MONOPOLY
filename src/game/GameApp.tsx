// ─── Aplikasi "Tanah Air Mata": masuk → beranda → room → permainan ──────────

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../firebase';
import { LOCAL_UID } from '../online/rooms';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import RoomScreen from './screens/RoomScreen';

const NAME_KEY = 'tam-name';
const ROOM_KEY = 'tam-room';

function readLocal(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeLocal(key: string, value: string | null) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* abaikan */ }
}

export default function GameApp() {
  const [user, setUser] = useState<User | null>(null);
  const [offline, setOffline] = useState(() => readLocal('tam-offline') === '1');
  const [authReady, setAuthReady] = useState(false);
  const [roomId, setRoomId] = useState<string | null>(() => readLocal(ROOM_KEY));
  const [name, setName] = useState(() => readLocal(NAME_KEY) ?? '');
  const [pendingJoin, setPendingJoin] = useState<string | null>(() => new URLSearchParams(window.location.search).get('join'));

  useEffect(() => onAuthStateChanged(auth, u => {
    setUser(u);
    setAuthReady(true);
    if (u && !readLocal(NAME_KEY)) setName(u.displayName?.split(' ')[0] ?? '');
  }), []);

  useEffect(() => { writeLocal(NAME_KEY, name || null); }, [name]);
  useEffect(() => { writeLocal(ROOM_KEY, roomId); }, [roomId]);
  useEffect(() => { writeLocal('tam-offline', offline ? '1' : null); }, [offline]);

  const clearPendingJoin = () => {
    setPendingJoin(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('join');
    window.history.replaceState(null, '', url.toString());
  };

  if (!authReady) {
    return <div className="tam-paper tam-display grid min-h-[100dvh] place-items-center text-2xl font-extrabold text-[#1E2B30]">Tanah Air Mata…</div>;
  }
  const appUser = user ?? (offline ? { uid: LOCAL_UID, displayName: null } : null);
  if (!appUser) return <LoginScreen onOffline={() => setOffline(true)} />;
  if (roomId) return <RoomScreen key={roomId} roomId={roomId} user={appUser} onExit={() => setRoomId(null)} />;
  return (
    <HomeScreen
      user={appUser}
      offline={!user}
      name={name}
      onName={setName}
      onEnterRoom={setRoomId}
      onLogout={() => { setRoomId(null); setOffline(false); if (user) void signOut(auth); }}
      pendingJoin={pendingJoin}
      clearPendingJoin={clearPendingJoin}
    />
  );
}
