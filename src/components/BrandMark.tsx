import React from 'react';

export interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="ADHD Kryptonite logo"
    >
      <defs>
        <linearGradient id="glassGlow" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsla(210, 100%, 65%, 0.7)" />
          <stop offset="1" stopColor="hsla(210, 100%, 45%, 0.2)" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="14"
        fill="url(#glassGlow)"
        stroke="hsla(210, 100%, 55%, 0.35)"
        strokeWidth="1.5"
      />
      <circle cx="24" cy="24" r="12.5" stroke="hsla(210, 80%, 25%, 0.55)" strokeWidth="2" />
      <path
        d="M24 14v20M14 24h20"
        stroke="hsla(210, 90%, 95%, 0.85)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M17 31c3-4 10-10 14-14"
        stroke="hsla(210, 100%, 40%, 0.8)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
