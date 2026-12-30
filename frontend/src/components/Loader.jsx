import React from 'react';

export default function Loader({ fullScreen = false, label = 'Loading...' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${fullScreen ? 'min-h-screen bg-slate-50 dark:bg-navy-950' : 'py-14'}`}>
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-white/10" />
        <div className="absolute inset-0 rounded-full border-4 border-t-brand-purple border-r-brand-blue border-transparent animate-spin" />
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
