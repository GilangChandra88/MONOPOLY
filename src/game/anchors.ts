// ─── Titik jangkar di layar untuk animasi uang terbang ───────────────────────
// Setiap chip pemain, Kas Negara, dan Bank mendaftarkan elemennya di sini.

const anchors = new Map<string, HTMLElement>();

export function anchorRef(id: string) {
  return (el: HTMLElement | null) => {
    if (el) anchors.set(id, el);
    else if (anchors.get(id) && !anchors.get(id)!.isConnected) anchors.delete(id);
  };
}

export function anchorCenter(id: string): { x: number; y: number } | null {
  const el = anchors.get(id);
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
