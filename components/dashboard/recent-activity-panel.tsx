'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  Clock,
  RefreshCw,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { ClinicalActivityItem } from '@/types';

type ActivityFilter = 'all' | 'doctor' | 'patient';

interface RecentActivityPanelProps {
  timeline: ClinicalActivityItem[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  recoveryRate?: number;
  totalPatients?: number;
  totalDoctors?: number;
  criticalCases?: number;
}

function formatActivityTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function activityBadgeVariant(item: ClinicalActivityItem) {
  if (item.type === 'doctor') {
    switch (item.status) {
      case 'Available Now':
        return 'emerald';
      case 'In Consultation':
        return 'blue';
      case 'On Rounds':
        return 'amber';
      default:
        return 'secondary';
    }
  }

  switch (item.status) {
    case 'Critical':
      return 'red';
    case 'Under Observation':
      return 'amber';
    case 'Recovering':
      return 'blue';
    case 'Stable':
    case 'Discharged':
      return 'emerald';
    default:
      return 'secondary';
  }
}

export function RecentActivityPanel({
  timeline,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  recoveryRate = 0,
  totalPatients = 0,
  totalDoctors = 0,
  criticalCases = 0,
}: RecentActivityPanelProps) {
  const [filter, setFilter] = React.useState<ActivityFilter>('all');

  const filteredItems = React.useMemo(() => {
    if (filter === 'all') return timeline;
    return timeline.filter((item) => item.type === filter);
  }, [timeline, filter]);

  const clampedRecovery = Math.max(0, Math.min(100, Math.round(recoveryRate)));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (clampedRecovery / 100) * circumference;

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Live Database Feed
              </p>
              <CardTitle className="mt-0.5 text-base">
                Recent Clinical Activity
              </CardTitle>
            </div>
            <span className="rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] tabular-nums">
              {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {/* Activity Type Filter Tabs */}
          <div
            className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-[#F4F5F7] p-1"
            role="tablist"
            aria-label="Filter recent clinical activity"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'doctor', label: 'Doctors' },
                { id: 'patient', label: 'Patients' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E2022] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-1">
          {isLoading ? (
            <div className="space-y-3 py-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-[#E5E7EB] p-3.5"
                >
                  <Skeleton className="h-8 w-8 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-red-200/80 bg-red-50/60 px-4 py-7 text-center">
              <AlertCircle className="mx-auto mb-2 h-5 w-5 text-red-600" />
              <p className="text-xs font-semibold text-[#0F172A]">
                Could not load recent activity
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {errorMessage || 'Check your backend API connection and retry.'}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="mt-4 h-8 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-[#F8F9FA] px-4 py-8 text-center">
              <Clock className="mx-auto mb-2 h-5 w-5 text-[#64748B]" />
              <p className="text-xs font-semibold text-[#0F172A]">
                No recent clinical activity
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Newly added doctors and patient admissions will appear here.
              </p>
            </div>
          ) : (
            <div className="relative space-y-3 pl-5">
              {/* Vertical timeline rail */}
              <div
                aria-hidden="true"
                className="absolute left-[7px] top-3 bottom-3 w-[1.5px] bg-[#E5E7EB]"
              />

              {filteredItems.map((item) => {
                const isDoctor = item.type === 'doctor';
                const href = isDoctor
                  ? `/doctors/${item.id}`
                  : `/patients?search=${encodeURIComponent(item.title)}`;

                return (
                  <div key={`${item.type}-${item.id}`} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-5 top-4 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                        isDoctor
                          ? 'border-[#1E2022] bg-[#1E2022]'
                          : 'border-[#1D56DB] bg-white'
                      }`}
                    />

                    <Link
                      href={href}
                      className="block rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA]/80 p-3.5 transition-colors hover:border-[#CBD5E1] hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                              isDoctor
                                ? 'bg-[#1E2022] text-white'
                                : 'bg-blue-50 text-[#1D56DB]'
                            }`}
                          >
                            {isDoctor ? (
                              <Stethoscope className="h-3.5 w-3.5" />
                            ) : (
                              <UserPlus className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0F172A]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#64748B] line-clamp-2">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 font-mono text-[11px] text-[#64748B] tabular-nums">
                          {formatActivityTimestamp(item.createdAt)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2 pl-9">
                        <span className="text-[11px] font-medium text-[#64748B]">
                          {isDoctor ? 'Doctor onboarded' : 'Patient registered'}
                        </span>
                        {item.status && (
                          <Badge
                            variant={activityBadgeVariant(item)}
                            className="text-[10px] px-2 py-0.5"
                          >
                            {item.status}
                          </Badge>
                        )}
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live Clinical Stability Summary Ring */}
      <Card>
        <CardContent className="flex items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-medium text-[#64748B] inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-[#1D56DB]" />
              Clinical Overview
            </p>
            <h4 className="mt-0.5 font-display text-base font-semibold text-[#0F172A]">
              Recovery & Stability
            </h4>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              {totalDoctors} doctors · {totalPatients} patients
              {criticalCases > 0 ? ` · ${criticalCases} critical` : ''}
            </p>
          </div>

          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#1D56DB"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute font-mono text-sm font-bold text-[#0F172A] tabular-nums">
              {clampedRecovery}%
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
