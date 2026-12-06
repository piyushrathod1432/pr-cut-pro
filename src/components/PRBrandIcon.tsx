import React, { useId } from 'react';

interface PRBrandIconProps {
  className?: string;
}

export const PRBrandIcon: React.FC<PRBrandIconProps> = ({ className = 'w-7 h-7' }) => {
  const rawId = useId().replace(/:/g, '');
  const bgId = `pr-bg-${rawId}`;
  const glossId = `pr-gloss-${rawId}`;
  const borderId = `pr-border-${rawId}`;
  const auraId = `pr-aura-${rawId}`;
  const neonId = `pr-neon-${rawId}`;
  const playId = `pr-play-${rawId}`;
  const glowFilterId = `pr-glow-${rawId}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      aria-label="PR Cut Pro Icon"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#141418" />
          <stop offset="45%" stopColor="#0A0A0A" />
          <stop offset="100%" stopColor="#050507" />
        </linearGradient>
        <linearGradient id={glossId} x1="256" y1="8" x2="256" y2="235" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={borderId} x1="24" y1="24" x2="488" y2="488" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#6366F1" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#A855F7" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id={auraId} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0A0A0A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={neonId} x1="96" y1="150" x2="416" y2="370" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="48%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id={playId} x1="164" y1="176" x2="228" y2="244" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="55%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="8" y="8" width="496" height="496" rx="116" fill={`url(#${bgId})`} />
      <rect x="8" y="8" width="496" height="496" rx="116" fill={`url(#${auraId})`} />
      <path
        d="M124 14 H388 C448 14 498 64 498 124 V196 C375 242 137 242 14 196 V124 C14 64 64 14 124 14 Z"
        fill={`url(#${glossId})`}
      />
      <rect x="10" y="10" width="492" height="492" rx="114" stroke={`url(#${borderId})`} strokeWidth="8" />

      <g
        filter={`url(#${glowFilterId})`}
        stroke={`url(#${neonId})`}
        strokeWidth="32"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M114 364 V154 H212 C252 154 274 176 274 210 C274 244 252 266 212 266 H114" />
        <path d="M212 266 H282" />
        <path d="M282 364 V154 H348 C384 154 404 176 404 210 C404 244 384 266 348 266 H282" />
        <path d="M334 266 L402 364" />
      </g>

      <path
        d="M170 182 C170 177.5 174.8 174.8 178.7 177.1 L226 205 C229.8 207.2 229.8 212.8 226 215 L178.7 242.9 C174.8 245.2 170 242.5 170 238 Z"
        fill={`url(#${playId})`}
      />
    </svg>
  );
};
