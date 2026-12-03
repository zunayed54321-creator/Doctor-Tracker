'use client';

import * as React from 'react';
import { Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MedTrackAnimatedLogoProps {
  className?: string;
  iconClassName?: string;
  strokeWidth?: number;
}

export function MedTrackAnimatedLogo({
  className,
  iconClassName = 'h-5 w-5',
  strokeWidth = 2.1,
}: MedTrackAnimatedLogoProps) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-center text-white',
        className
      )}
    >
      <div className={cn('relative flex items-center justify-center', iconClassName)}>
        <Activity
          aria-hidden="true"
          className="h-full w-full text-white/25"
          strokeWidth={strokeWidth}
        />
        <Activity
          aria-hidden="true"
          className="medtrack-ecg-wave absolute inset-0 h-full w-full text-white"
          strokeWidth={strokeWidth}
        />
      </div>
    </div>
  );
}
