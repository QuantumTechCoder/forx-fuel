import React from 'react';

interface ForxLogoProps {
  className?: string;
}

export const ForxLogo: React.FC<ForxLogoProps> = ({ className = 'h-8 w-8' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fxLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#09090b" />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        stroke="url(#fxLogoGrad)"
        strokeWidth="2.5"
        strokeOpacity="0.5"
      />
      <path d="M21 16H45L39.5 25H29.5V30.5H41L35.5 39.5H29.5V49L21 44V16Z" fill="url(#fxLogoGrad)" />
      <path d="M40 38L46 31H41.5L44 24L37 33H41.5L40 38Z" fill="#ecfdf5" />
    </svg>
  );
};
