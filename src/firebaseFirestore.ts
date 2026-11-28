// Firestore hanya dipakai kode game lama (tidak dimuat oleh game baru).
import { initializeFirestore } from 'firebase/firestore';
import { app } from './firebase';

export const db = initializeFirestore(app, { ignoreUndefinedProperties: true });
