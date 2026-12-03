'use client';

import * as React from 'react';
import { Activity } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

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
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center select-none"
          >
            <div className="relative flex items-center justify-center">
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: [1, 1.38, 1],
                    opacity: [0.42, 0, 0.42],
                  }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute inset-0 rounded-2xl bg-[#1D56DB]/20"
                />
              )}

              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: [1, 1.045, 1],
                      }
                }
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1E2022] text-white shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
              >
                <motion.div
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : {
                          scale: [1, 1.14, 0.97, 1.07, 1],
                        }
                  }
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <Activity className="h-8 w-8 text-white" strokeWidth={2.2} />
                </motion.div>
              </motion.div>
            </div>

            <span className="mt-4 font-display text-xl font-bold tracking-tight text-[#0F172A]">
              MedTrack
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
