import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Pastikan hanya ada satu salinan Three.js (R3F, drei, dan Rapier memakai yang sama).
    dedupe: ['three'],
  },
  optimizeDeps: {
    // Didaftarkan sejak awal supaya dev server tidak me-reload halaman
    // saat nampan dadu (lazy) pertama kali dibuka.
    include: ['three', '@react-three/fiber', '@react-three/rapier', 'three/examples/jsm/controls/OrbitControls.js'],
  },
});
