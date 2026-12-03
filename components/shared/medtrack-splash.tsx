'use client';

import * as React from 'react';
import { MedTrackAnimatedLogo } from '@/components/shared/medtrack-logo';

interface MedTrackSplashProps {
  visible: boolean;
}

export function MedTrackSplash({ visible }: MedTrackSplashProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading MedTrack"
      aria-hidden={!visible}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#F4F5F7] transition-[opacity,visibility] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible
          ? 'visible opacity-100'
          : 'invisible pointer-events-none opacity-0'
      }`}
    >
      <div
        className={`flex flex-col items-center justify-center select-none transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          visible ? 'scale-100' : 'scale-98'
        }`}
      >
        <MedTrackAnimatedLogo
          className="h-16 w-16 rounded-2xl bg-[#1E2022] shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
          iconClassName="h-8 w-8"
          strokeWidth={2.2}
        />
      </div>
    </div>
  );
}
