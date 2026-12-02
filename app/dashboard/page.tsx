'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Calendar,
  HeartPulse,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardCharts } from '@/components/dashboard/dashboard-charts';
import { RecoveryStabilityCard } from '@/components/dashboard/recovery-stability-card';
import { ImageWithFallback } from '@/components/shared/image-with-fallback';
import { ErrorState } from '@/components/shared/state-views';
import { RecentActivityPanel } from '@/components/dashboard/recent-activity-panel';
import { useDashboardStats, useRecentActivity } from '@/hooks/use-dashboard';

const SPECIALIZATION_FILTERS = [
  { label: 'All', icon: Activity },
  { label: 'Cardiology', icon: HeartPulse },
  { label: 'Neurology', icon: Brain },
  { label: 'Pediatrics', icon: Baby },
  { label: 'Orthopedics', icon: Bone },
  { label: 'Dermatology', icon: Sparkles },
] as const;

export default function DashboardPage() {
  const [specialization, setSpecialization] = React.useState('All');

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useDashboardStats({
    specialization,
  });

  const {
    data: recentActivity,
    isLoading: recentLoading,
    isError: recentError,
    error: recentErrorObj,
    refetch: refetchRecent,
  } = useRecentActivity({
    specialization,
    limit: 6,
  });

  const recentDoctors = recentActivity?.recentDoctors ?? [];
  const visibleDoctors = recentDoctors.slice(0, 5);
  const hasMoreDoctors =
    recentDoctors.length > 5 || (data?.totalDoctors ?? 0) > 5;
  const recentTimeline = recentActivity?.timeline ?? [];

  return (
    <AppShell
      title="Clinical Dashboard"
      breadcrumbs={[
        { label: 'MedTrack Admin' },
        { label: 'Dashboard' },
      ]}
    >
      {/* Specialization Icon Filter Pills */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="group"
          aria-label="Filter dashboard by medical specialization"
        >
          {SPECIALIZATION_FILTERS.map((item) => {
            const Icon = item.icon;
            const active = specialization === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setSpecialization(item.label)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1E2022] text-white shadow-sm'
                    : 'border border-[#E5E7EB] bg-[#F8F9FA] text-[#64748B] hover:bg-white hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="Could not load clinical metrics"
          message={
            error instanceof Error
              ? error.message
              : 'There was a problem retrieving dashboard statistics.'
          }
          onRetry={() => {
            void refetch();
            void refetchRecent();
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Center Workspace */}
          <div className="space-y-6 xl:col-span-8">
            {/* High-Contrast KPI Summary Grid (Dark Hero + Light Cards) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Primary Dark Topographic Hero KPI Card */}
              <div className="bg-topographic-dark rounded-2xl p-5 text-white shadow-sm flex flex-col justify-between min-h-[142px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    Total Doctors
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
                    <Stethoscope className="h-4 w-4 text-white" />
                  </span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 bg-white/15" />
                ) : (
                  <div>
                    <p className="font-display text-3xl font-bold tabular-nums">
                      {data?.totalDoctors ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-emerald-300 tabular-nums">
                      {data?.activeDoctors ?? 0} active on clinical duty
                    </p>
                  </div>
                )}
              </div>

              {/* Total Patients */}
              <Card className="flex flex-col justify-between p-5 min-h-[142px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748B]">
                    Total Patients
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#1D56DB]">
                    <Users className="h-4 w-4" />
                  </span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div>
                    <p className="font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                      {data?.totalPatients ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Registered under active care
                    </p>
                  </div>
                )}
              </Card>

              {/* New Patients */}
              <Card className="flex flex-col justify-between p-5 min-h-[142px]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748B]">
                    New Patients
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F5F7] text-[#0F172A]">
                    <Calendar className="h-4 w-4" />
                  </span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div>
                    <p className="font-display text-3xl font-bold text-[#0F172A] tabular-nums">
                      +{data?.newPatients ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Admitted in last 30 days
                    </p>
                  </div>
                )}
              </Card>
            </div>

            {/* Analytics Charts */}
            <DashboardCharts
              monthlyStats={data?.monthlyStats ?? []}
              patientsPerDoctor={data?.patientsPerDoctor ?? []}
              isLoading={isLoading}
            />

            {/* Doctor List & Recovery Overview (Equal 2-Column Split) */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
              {/* Doctor List (Max 5 rows, headerless) */}
              <Card className="flex h-full flex-col justify-between overflow-hidden">
                <CardContent className="divide-y divide-[#E5E7EB] flex-1">
                  {recentLoading ? (
                    <div className="space-y-3 py-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : recentError ? (
                    <div className="py-6 text-center">
                      <p className="text-xs font-medium text-red-600">
                        Failed to load recent doctors.
                      </p>
                      <button
                        type="button"
                        onClick={() => refetchRecent()}
                        className="mt-2 text-xs font-semibold text-[#1D56DB] hover:underline cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  ) : visibleDoctors.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#64748B]">
                      No doctors match the current specialization filter.
                    </p>
                  ) : (
                    visibleDoctors.map((doc) => (
                      <Link
                        key={doc.id}
                        href={`/doctors/${doc.id}`}
                        className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-[#F8F9FA] -mx-2 px-2 rounded-xl"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ImageWithFallback
                            src={doc.avatarUrl}
                            alt={doc.name}
                            fallbackText={doc.name}
                            className="h-10 w-10 rounded-xl shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0F172A]">
                              {doc.name}
                            </p>
                            <p className="truncate text-xs text-[#64748B]">
                              {doc.specialization} · {doc.hospital}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                            {doc.patientCount} pts
                          </p>
                          <p className="text-[11px] text-emerald-700 font-medium">
                            {doc.status}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </CardContent>

                {!recentLoading && !recentError && hasMoreDoctors && (
                  <div className="border-t border-[#E5E7EB] px-6 py-3.5">
                    <Link
                      href="/doctors"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F4F5F7] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#111315] hover:text-white"
                    >
                      <span>View all</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </Card>

              {/* Enlarged Recovery & Stability Card */}
              <RecoveryStabilityCard
                recoveryRate={data?.recoveryRate ?? 0}
                totalDoctors={data?.totalDoctors ?? 0}
                totalPatients={data?.totalPatients ?? 0}
                criticalCases={data?.criticalCases ?? 0}
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Right Contextual Recent Clinical Activity Panel */}
          <div className="xl:col-span-4">
            <RecentActivityPanel
              timeline={recentTimeline}
              isLoading={recentLoading}
              isError={recentError}
              errorMessage={
                recentErrorObj instanceof Error
                  ? recentErrorObj.message
                  : undefined
              }
              onRetry={() => void refetchRecent()}
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}
