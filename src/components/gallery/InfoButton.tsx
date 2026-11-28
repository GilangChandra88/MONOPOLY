import { Suspense, lazy, useState } from 'react';

// Galeri (dan semua model 3D-nya) baru diunduh saat tombol pertama kali diklik.
const AssetGallery = lazy(() => import('./AssetGallery'));

interface InfoButtonProps {
  className?: string;
  /** Tab yang langsung dibuka, mis. 'panduan' untuk Buku Panduan. */
  initialTab?: string;
  label?: string;
  icon?: string;
  title?: string;
}

const DEFAULT_CLASS =
  'flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-black/60';

export default function InfoButton({
  className = DEFAULT_CLASS,
  initialTab,
  label = 'Info',
  icon = 'ⓘ',
  title = 'Lihat semua aset game',
}: InfoButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)} className={className} title={title}>
        <span aria-hidden="true">{icon}</span> {label}
      </button>
      {open && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[200] grid place-items-center bg-[#0B1113]/95 font-mono text-sm text-[#8EA0A2]">
              Memuat…
            </div>
          }
        >
          <AssetGallery onClose={() => setOpen(false)} initialTab={initialTab} />
        </Suspense>
      )}
    </>
  );
}

/** Tombol lebar bergaya kartun (dipakai di menu game & halaman baru). */
export function InfoButtonInline({ initialTab, label }: { initialTab?: string; label: string }) {
  return (
    <InfoButton
      initialTab={initialTab}
      label={label}
      icon={initialTab === 'panduan' ? '▤' : 'ⓘ'}
      className="tam-btn tam-display flex w-full items-center justify-center gap-2 rounded-xl bg-[#FBF8F0] px-4 py-2.5 text-[15px] font-extrabold text-[#1E2B30]"
    />
  );
}

/** Tombol pintas ke Buku Panduan. */
export function RulebookButton({ className }: { className?: string }) {
  return <InfoButton className={className} initialTab="panduan" label="Panduan" icon="▤" title="Buka buku panduan (aturan lengkap)" />;
}
