// ─── Gambar karakter 2D (SVG) ────────────────────────────────────────────────
// Mulut membuka/menutup lewat prop `mouthOpen`; mata berkedip lewat CSS (.guide-blink).

import type { SpeakerId } from '../../content/characters';

const INK = '#1E2B30';
const SKIN = '#E3A97E';

interface CharacterProps {
  mouthOpen: boolean;
  talking: boolean;
  className?: string;
}

export function PakRT({ mouthOpen, talking, className }: CharacterProps) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden="true">
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
        {/* Badan: kemeja batik */}
        <path d="M12 140 Q14 100 60 97 Q106 100 108 140 Z" fill="#8C5A2B" />
        <g fill="#E8C07D" stroke="none" opacity={0.85}>
          {[[26, 120], [40, 108], [36, 132], [84, 108], [96, 122], [86, 134], [60, 136]].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y} Z`} />
          ))}
        </g>
        <path d="M47 99 L60 114 L73 99" fill="#F7F1E3" />
        <path d="M50 103 L57 124 M70 103 L63 124" stroke="#C2392C" strokeWidth={3} fill="none" />
        <rect x="50" y="121" width="20" height="14" rx="2" fill="#FFFFFF" />
        <text x="60" y="132" fontSize="9" fontWeight="900" fontFamily="Arial Black, Arial" textAnchor="middle" fill={INK} stroke="none">RT</text>

        {/* Tangan melambai saat bicara */}
        <g className={talking ? 'guide-wave' : undefined}>
          <path d="M98 112 L108 86" stroke={INK} strokeWidth={10} fill="none" />
          <path d="M98 112 L108 86" stroke="#8C5A2B" strokeWidth={6} fill="none" />
          <circle cx="109" cy="80" r="7" fill={SKIN} />
        </g>

        {/* Kepala */}
        <circle cx="27" cy="67" r="6" fill={SKIN} />
        <circle cx="93" cy="67" r="6" fill={SKIN} />
        <circle cx="60" cy="64" r="33" fill={SKIN} />
        <path d="M31 45 L34 22 Q60 15 86 22 L89 45 Q60 38 31 45 Z" fill={INK} />
        <path d="M39 55 Q46 50 53 55 M67 55 Q74 50 81 55" strokeWidth={4} fill="none" />
        <g className="guide-blink">
          <ellipse cx="46" cy="63" rx="3.2" ry="4" fill={INK} stroke="none" />
          <ellipse cx="74" cy="63" rx="3.2" ry="4" fill={INK} stroke="none" />
        </g>
        <circle cx="38" cy="73" r="5" fill="#E98FA6" stroke="none" opacity={0.5} />
        <circle cx="82" cy="73" r="5" fill="#E98FA6" stroke="none" opacity={0.5} />
        <path d="M60 64 Q55 74 62 75" fill="none" />
        {mouthOpen
          ? <path d="M51 84 Q60 99 69 84 Z" fill="#7A2E2E" />
          : <path d="M53 87 Q60 90 67 87" fill="none" />}
        <path d="M41 80 Q50 71 60 77 Q70 71 79 80 Q70 84 60 80 Q50 84 41 80 Z" fill={INK} />
      </g>
    </svg>
  );
}

export function MbakSari({ mouthOpen, talking, className }: CharacterProps) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden="true">
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
        {/* Rambut belakang + sanggul */}
        <circle cx="60" cy="22" r="13" fill="#3A2620" />
        <path d="M24 70 Q22 26 60 26 Q98 26 96 70 Q96 92 86 98 H34 Q24 92 24 70 Z" fill="#3A2620" />

        {/* Badan: blazer bank */}
        <path d="M12 140 Q14 102 60 98 Q106 102 108 140 Z" fill="#2B4C7E" />
        <path d="M46 100 L60 126 L74 100 Z" fill="#FFFFFF" />
        <path d="M44 100 L60 112 L76 100 L70 98 L60 106 L50 98 Z" fill="#D9433A" />
        <path d="M60 108 L54 122 L60 118 L66 122 Z" fill="#F2C14E" />
        <rect x="76" y="112" width="20" height="9" rx="2" fill="#F2C14E" />
        <text x="86" y="119" fontSize="6" fontWeight="900" fontFamily="Arial Black, Arial" textAnchor="middle" fill={INK} stroke="none">SARI</text>

        {/* Kalkulator di tangan; mengetuk saat bicara */}
        <g className={talking ? 'guide-tap' : undefined}>
          <rect x="14" y="104" width="24" height="32" rx="4" fill="#A7B0B2" />
          <rect x="18" y="108" width="16" height="7" fill="#CFE6EE" />
          {[0, 1, 2].map(r => [0, 1, 2].map(c => (
            <rect key={`${r}${c}`} x={18 + c * 6} y={119 + r * 5} width="4" height="3" fill={INK} stroke="none" />
          )))}
        </g>

        {/* Kepala */}
        <circle cx="28" cy="68" r="5.5" fill={SKIN} />
        <circle cx="92" cy="68" r="5.5" fill={SKIN} />
        <circle cx="28" cy="76" r="2.5" fill="#F2C14E" />
        <circle cx="92" cy="76" r="2.5" fill="#F2C14E" />
        <circle cx="60" cy="65" r="31" fill={SKIN} />
        <path d="M29 60 Q32 32 60 32 Q88 32 91 60 Q78 46 62 50 Q46 44 29 60 Z" fill="#3A2620" />
        <g className="guide-blink">
          <ellipse cx="47" cy="66" rx="3.2" ry="4.2" fill={INK} stroke="none" />
          <ellipse cx="73" cy="66" rx="3.2" ry="4.2" fill={INK} stroke="none" />
          <path d="M42 61 L44 63 M78 61 L76 63" strokeWidth={2} fill="none" />
        </g>
        <path d="M41 56 Q47 53 52 56 M68 56 Q73 53 79 56" strokeWidth={2.5} fill="none" />
        <circle cx="39" cy="76" r="5" fill="#E98FA6" stroke="none" opacity={0.55} />
        <circle cx="81" cy="76" r="5" fill="#E98FA6" stroke="none" opacity={0.55} />
        <path d="M60 68 Q57 75 61 76" fill="none" />
        {mouthOpen
          ? <ellipse cx="60" cy="85" rx="6" ry="5" fill="#7A2E2E" stroke="#C2392C" />
          : <path d="M52 83 Q60 90 68 83" stroke="#C2392C" strokeWidth={3} fill="none" />}
      </g>
    </svg>
  );
}

export function CharacterArt({ speaker, ...props }: CharacterProps & { speaker: SpeakerId }) {
  return speaker === 'bank' ? <MbakSari {...props} /> : <PakRT {...props} />;
}
