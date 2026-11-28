// ─── Utilitas SVG ringan (tanpa Three.js, aman untuk halaman depan) ─────────

export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
