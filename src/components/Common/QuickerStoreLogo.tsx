import React from 'react';
import { PLATFORM_BRANDING } from '../../config/branding';

interface QuickerStoreLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  showSubtitle?: boolean;
  inverted?: boolean;
  className?: string;
}

export const QuickerStoreLogo: React.FC<QuickerStoreLogoProps> = ({
  size = 'md',
  showWordmark = true,
  showSubtitle = false,
  inverted = false,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0 drop-shadow-xs`}
        aria-label="Quicker Store Icon"
      >
        <defs>
          <linearGradient id="qsBrandGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#qsBrandGrad)" />
        <path
          d="M21 23C21 20.7909 22.7909 19 25 19H39C41.2091 19 43 20.7909 43 23V43C43 45.2091 41.2091 47 39 47H25C22.7909 47 21 45.2091 21 43V23Z"
          stroke="#FFFFFF"
          strokeWidth="2.75"
          strokeLinejoin="round"
        />
        <path
          d="M27 19V17C27 14.2386 29.2386 12 32 12C34.7614 12 37 14.2386 37 17V19"
          stroke="#FFFFFF"
          strokeWidth="2.75"
          strokeLinecap="round"
        />
        <path
          d="M33.5 25.5L27.5 34H32L30.5 40.5L36.5 32H32L33.5 25.5Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-black tracking-tight truncate ${
                size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-sm' : 'text-base'
              } ${inverted ? 'text-white' : 'text-slate-900 dark:text-[#E7F0EC]'}`}
            >
              {PLATFORM_BRANDING.appName}
            </span>
          </div>
          {showSubtitle && (
            <span
              className={`block text-[11px] font-semibold truncate ${
                inverted ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {PLATFORM_BRANDING.appSubtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
