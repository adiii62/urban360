import React from 'react';

interface Logo360Props {
  className?: string;
  size?: number;
}

export const Logo360: React.FC<Logo360Props> = ({ className = "w-10 h-10", size = 40 }) => {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm transition-transform duration-300 hover:scale-105 select-none"
      >
        <defs>
          {/* Gradient for 360 degree orbit ring: Dark Blue to Light Blue */}
          <linearGradient id="orbit360Grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="45%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>

          {/* Clean badge surface */}
          <linearGradient id="badgeWhiteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>

          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#0284C7" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Clean White Rounded Shield/Emblem Container with Dual Tone Border */}
        <rect
          x="1.5"
          y="1.5"
          width="45"
          height="45"
          rx="12"
          fill="url(#badgeWhiteGrad)"
          stroke="#BAE6FD"
          strokeWidth="1.5"
        />

        {/* Outer Orbit Guide Track (Delicate Light Blue) */}
        <circle
          cx="24"
          cy="24"
          r="19"
          stroke="#E0F2FE"
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        {/* 360-Degree Panoramic Circular Orbit (Dark Blue into Light Blue) */}
        <path
          d="M 24 5 A 19 19 0 1 1 7 27"
          stroke="url(#orbit360Grad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Dynamic Light Blue Orbit Direction Arrow at 360° Crest */}
        <polygon
          points="27,2 27,8 32,5"
          fill="#38BDF8"
        />

        {/* Starting Dot in Dark Blue */}
        <circle cx="7" cy="27" r="1.6" fill="#1E3A8A" />

        {/* Central '360' Typography */}
        {/* '3' in Dark Blue */}
        <text
          x="15"
          y="29.5"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="14"
          fill="#1E3A8A"
          textAnchor="middle"
        >
          3
        </text>

        {/* '6' in Dark Blue */}
        <text
          x="23.5"
          y="29.5"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="14"
          fill="#1E3A8A"
          textAnchor="middle"
        >
          6
        </text>

        {/* '0' in Light Blue */}
        <text
          x="32.5"
          y="29.5"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="14"
          fill="#0284C7"
          textAnchor="middle"
        >
          0
        </text>

        {/* Degree Symbol '°' in Sky Blue */}
        <circle cx="39" cy="18" r="2.2" stroke="#38BDF8" strokeWidth="1.4" fill="none" />
        <circle cx="39" cy="18" r="0.8" fill="#0284C7" />
      </svg>
    </div>
  );
};
