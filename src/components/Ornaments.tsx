import React from 'react';

interface OrnamentProps {
  className?: string;
  color?: string;
}

/**
 * Eight-point Islamic star (Rub el Hizb) divider rendered cleanly with hairline geometry.
 */
export const GeometricDivider: React.FC<OrnamentProps> = ({
  className = '',
  color = 'currentColor',
}) => (
  <div
    className={`flex items-center justify-center gap-4 ${className}`}
    aria-hidden="true"
  >
    <span
      className="h-px flex-1 max-w-[140px] opacity-40"
      style={{
        background: `linear-gradient(to right, transparent, ${color})`,
      }}
    />
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      className="shrink-0 opacity-90"
    >
      <rect
        x="8"
        y="8"
        width="16"
        height="16"
        stroke={color}
        strokeWidth="1.15"
      />
      <rect
        x="8"
        y="8"
        width="16"
        height="16"
        transform="rotate(45 16 16)"
        stroke={color}
        strokeWidth="1.15"
      />
      <circle cx="16" cy="16" r="2.2" fill={color} />
    </svg>
    <span
      className="h-px flex-1 max-w-[140px] opacity-40"
      style={{
        background: `linear-gradient(to left, transparent, ${color})`,
      }}
    />
  </div>
);

/**
 * Delicate repeating geometric border strip for the Welcome screen.
 */
export const GeometricBorderBand: React.FC<OrnamentProps> = ({
  className = '',
  color = 'currentColor',
}) => (
  <svg
    viewBox="0 0 360 22"
    fill="none"
    className={`w-full max-w-[340px] h-5 mx-auto opacity-80 ${className}`}
    aria-hidden="true"
  >
    <line x1="0" y1="11" x2="112" y2="11" stroke={color} strokeWidth="0.75" opacity="0.55" />
    <line x1="248" y1="11" x2="360" y2="11" stroke={color} strokeWidth="0.75" opacity="0.55" />
    <path d="M122 11 L130 5 L138 11 L130 17 Z" stroke={color} strokeWidth="0.9" />
    <path d="M222 11 L230 5 L238 11 L230 17 Z" stroke={color} strokeWidth="0.9" />
    <path d="M148 11 L160 2 L172 11 L160 20 Z" stroke={color} strokeWidth="0.9" opacity="0.75" />
    <path d="M188 11 L200 2 L212 11 L200 20 Z" stroke={color} strokeWidth="0.9" opacity="0.75" />
    <path d="M170 11 L180 1 L190 11 L180 21 Z" stroke={color} strokeWidth="1.1" />
    <circle cx="180" cy="11" r="2.2" fill={color} />
    <circle cx="116" cy="11" r="1.3" fill={color} opacity="0.8" />
    <circle cx="244" cy="11" r="1.3" fill={color} opacity="0.8" />
  </svg>
);

/**
 * Corner flourish used on Traditional, Royal, and Floral framed cards.
 */
export const CornerFlourish: React.FC<{
  position: 'tl' | 'tr' | 'bl' | 'br';
  color?: string;
}> = ({ position, color = 'currentColor' }) => {
  const rotation =
    position === 'tl'
      ? ''
      : position === 'tr'
        ? 'scale-x-[-1]'
        : position === 'bl'
          ? 'scale-y-[-1]'
          : 'scale-[-1]';
  const placement =
    position === 'tl'
      ? 'top-3 left-3'
      : position === 'tr'
        ? 'top-3 right-3'
        : position === 'bl'
          ? 'bottom-3 left-3'
          : 'bottom-3 right-3';

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 28 28"
      fill="none"
      className={`pointer-events-none absolute ${placement} ${rotation} opacity-55`}
      aria-hidden="true"
    >
      <path d="M2 26V8C2 4.68629 4.68629 2 8 2H26" stroke={color} strokeWidth="1" />
      <path d="M7 22V10C7 8.34315 8.34315 7 10 7H22" stroke={color} strokeWidth="0.6" opacity="0.65" />
      <circle cx="5" cy="5" r="1.4" fill={color} />
    </svg>
  );
};
