import React from 'react';

export default function BrandLogo({ size = 38, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 drop-shadow-sm">
        <defs>
          <linearGradient id="nitmLogoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563EB" />
            <stop offset="0.55" stopColor="#6D28D9" />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#nitmLogoGrad)" />
        <path d="M24 10L40 18L24 26L8 18L24 10Z" fill="white" fillOpacity="0.96" />
        <path d="M13 21.5V30.5C13 30.5 17.5 35 24 35C30.5 35 35 30.5 35 30.5V21.5L24 27L13 21.5Z" fill="white" fillOpacity="0.82" />
        <circle cx="38" cy="27" r="2.2" fill="#38BDF8" />
      </svg>
      <div className="leading-tight">
        <span className={`block font-display font-bold text-base tracking-tight ${light ? 'text-white' : 'text-navy-900 dark:text-white'}`}>
          Nexora Institute
        </span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.16em] ${light ? 'text-sky-300' : 'text-brand-purple dark:text-sky-400'}`}>
          Smart College ERP
        </span>
      </div>
    </div>
  );
}
