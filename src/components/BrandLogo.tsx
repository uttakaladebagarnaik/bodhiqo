import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, size = 'md' }) => {
  const iconClass = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`relative flex ${iconClass} shrink-0 items-center justify-center rounded-xl bg-obsidian-900 border border-cyan-400/30 shadow-cyanGlow`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="bodhiqo-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00E5FF" />
              <stop offset="1" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <path
            d="M8 6.5h8.2c3.5 0 5.8 1.9 5.8 4.7 0 1.8-1 3.1-2.7 3.7 2.1.5 3.4 2.1 3.4 4.2 0 3.1-2.4 5.1-6.2 5.1H8V6.5Zm3.8 7h3.9c1.6 0 2.4-.7 2.4-1.8 0-1.2-.8-1.8-2.4-1.8h-3.9v3.6Zm0 7.4h4.3c1.7 0 2.7-.7 2.7-2 0-1.3-1-2-2.7-2h-4.3v4Z"
            fill="url(#bodhiqo-grad)"
          />
          <circle cx="25" cy="7.5" r="2" fill="#00E5FF" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Bodhiqo
            </span>
          </div>
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-cyan-400/80 leading-none">
            Study Workspace
          </p>
        </div>
      )}
    </div>
  );
};
