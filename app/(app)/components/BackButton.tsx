'use client';
import React from 'react';

export interface BackButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export default function BackButton({ 
  onClick, 
  label = 'Retour', 
  className = '' 
}: BackButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        group flex items-center gap-2 px-4 py-2 
        text-slate-600 dark:text-slate-400 
        hover:text-slate-900 dark:hover:text-white 
        hover:bg-slate-100 dark:hover:bg-slate-700 
        rounded-lg transition-all duration-200
        border border-slate-200 dark:border-slate-600
        hover:border-slate-300 dark:hover:border-slate-500
        hover:shadow-sm
        ${className}
      `}
      aria-label={label}
    >
      <svg 
        className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M15 19l-7-7 7-7" 
        />
      </svg>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
