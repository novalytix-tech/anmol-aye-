import React, { useId } from 'react';

interface EyeLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'color';
  withRing?: boolean;
}

/**
 * Anmol Eye Clinic mark: a liquid-glass Cornflower tile holding a stylised eye.
 * The sparkle in the iris nods to "Anmol" (precious) and doubles as the catch-light.
 */
export const EyeLogo: React.FC<EyeLogoProps> = ({
  className = "w-10 h-10",
  variant = 'color',
  withRing = false
}) => {
  // Unique gradient ids so several logos on one page don't clash
  const uid = useId().replace(/:/g, '');
  const bg = `logo-bg-${uid}`;
  const iris = `logo-iris-${uid}`;
  const gloss = `logo-gloss-${uid}`;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform ${
        variant === 'light'
          ? 'rounded-[30%] ring-1 ring-white/25'
          : withRing
            ? 'rounded-[30%] ring-2 ring-teal/30'
            : ''
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full select-none" role="presentation">
        <defs>
          <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7FA8FF" />
            <stop offset="0.45" stopColor="#548CFF" />
            <stop offset="1" stopColor="#1E4FBF" />
          </linearGradient>
          <radialGradient id={iris} cx="0.38" cy="0.34" r="0.78">
            <stop offset="0" stopColor="#7FA8FF" />
            <stop offset="0.5" stopColor="#2F6BF0" />
            <stop offset="1" stopColor="#0B2A78" />
          </radialGradient>
          <linearGradient id={gloss} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Glass tile */}
        <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${bg})`} />
        <path d="M2 22 Q2 2 20 2 H44 Q62 2 62 22 V25 Q32 35 2 25 Z" fill={`url(#${gloss})`} />
        <rect x="2.5" y="2.5" width="59" height="59" rx="17.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" />

        {/* Eye */}
        <path d="M9 32 C17 19.5 47 19.5 55 32 C47 44.5 17 44.5 9 32 Z" fill="#FFFFFF" />
        <circle cx="32" cy="32" r="10.5" fill={`url(#${iris})`} />
        <circle cx="32" cy="32" r="4.6" fill="#050505" />
        <path d="M9 32 C17 19.5 47 19.5 55 32" fill="none" stroke="#050505" strokeWidth="2.4" strokeLinecap="round" />

        {/* Gem sparkle catch-light */}
        <path d="M36.4 23.9 L37.35 26.85 L40.3 27.8 L37.35 28.75 L36.4 31.7 L35.45 28.75 L32.5 27.8 L35.45 26.85 Z" fill="#FFFFFF" />
        <circle cx="28.4" cy="35.6" r="1.1" fill="#FFFFFF" fillOpacity="0.7" />
      </svg>
    </span>
  );
};
