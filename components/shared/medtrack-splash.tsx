'use client';

import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MedTrackAnimatedLogo } from '@/components/shared/medtrack-logo';

interface MedTrackSplashProps {
  visible: boolean;
}

export function MedTrackSplash({ visible }: MedTrackSplashProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          key="medtrack-splash"
          role="status"
          aria-live="polite"
          aria-label="Loading MedTrack"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#F4F5F7]"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0.85, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98 }
            }
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center select-none"
          >
            <MedTrackAnimatedLogo
              className="h-16 w-16 rounded-2xl bg-[#1E2022] shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
              iconClassName="h-8 w-8"
              strokeWidth={2.2}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
