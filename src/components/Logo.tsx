import React from 'react';
import { cn } from '../lib/utils';

interface Props {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function Logo({ className, size = 'md', showText = true }: Props) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-24 h-24'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-5xl'
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className={cn("relative shrink-0", sizes[size])}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_0_15px_rgba(0,163,255,0.3)]">
          <defs>
            <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2d1b82" />
              <stop offset="40%" stopColor="#00a3ff" />
              <stop offset="100%" stopColor="#00f5d4" />
            </linearGradient>
          </defs>
          {/* Synapse Connection Shape */}
          <path 
            d="M20 50 C20 30, 40 30, 50 50 C60 70, 80 70, 80 50 M20 20 L40 40 M60 60 L80 80 M80 20 L60 40 M40 60 L20 80" 
            stroke="url(#logo-gradient)" 
            strokeWidth="12" 
            strokeLinecap="round"
          />
          {/* Junction Nodes */}
          <circle cx="20" cy="50" r="6" fill="#2d1b82" />
          <circle cx="50" cy="50" r="8" fill="#00a3ff" />
          <circle cx="80" cy="50" r="6" fill="#00f5d4" />
          <circle cx="20" cy="20" r="6" fill="#2d1b82" />
          <circle cx="80" cy="80" r="6" fill="#00f5d4" />
          <circle cx="80" cy="20" r="6" fill="#00a3ff" />
          <circle cx="20" cy="80" r="6" fill="#2d1b82" />
          {/* Connecting filament highlight */}
          <path 
            d="M20 50 C20 30, 40 30, 50 50 C60 70, 80 70, 80 50" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeOpacity="0.2"
          />
        </svg>
      </div>
      {showText && (
        <span className={cn("font-bold tracking-[0.25em] uppercase text-white font-sans", textSizes[size])}>
          Synapse
        </span>
      )}
    </div>
  );
}
