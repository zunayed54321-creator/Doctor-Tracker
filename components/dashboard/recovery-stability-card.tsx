'use client';

import * as React from 'react';
import { Activity } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface RecoveryStabilityCardProps {
  recoveryRate?: number;
  totalDoctors?: number;
  totalPatients?: number;
  criticalCases?: number;
  isLoading?: boolean;
}

export function RecoveryStabilityCard({
  recoveryRate = 0,
  totalDoctors = 0,
  totalPatients = 0,
  criticalCases = 0,
  isLoading = false,
}: RecoveryStabilityCardProps) {
  const clampedRecovery = Math.max(0, Math.min(100, Math.round(recoveryRate)));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (clampedRecovery / 100) * circumference;

  return (
    <Card className="flex h-full flex-col justify-center">
      <CardContent className="flex flex-1 items-center justify-between gap-6 p-6">
        <div className="min-w-0 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Activity className="h-3.5 w-3.5 shrink-0 text-[#1D56DB]" />
            <span>Clinical Overview</span>
          </p>
          <h4 className="font-display text-lg font-semibold leading-snug text-[#0F172A]">
            Recovery & Stability
          </h4>
          {isLoading ? (
            <Skeleton className="h-4 w-40" />
          ) : (
            <p className="text-xs leading-relaxed text-[#64748B] tabular-nums">
              {totalDoctors} doctors · {totalPatients} patients
              {criticalCases > 0 ? ` · ${criticalCases} critical` : ''}
            </p>
          )}
        </div>

        <div className="relative flex h-[124px] w-[124px] shrink-0 items-center justify-center">
          {isLoading ? (
            <Skeleton className="h-[124px] w-[124px] rounded-full" />
          ) : (
            <>
              <svg
                className="h-[124px] w-[124px] -rotate-90"
                viewBox="0 0 124 124"
                aria-label={`Recovery and stability rate ${clampedRecovery}%`}
              >
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="10"
                />
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="#1D56DB"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {clampedRecovery}%
              </span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
