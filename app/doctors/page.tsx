'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, Linkedin, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageWithFallback } from '@/components/shared/image-with-fallback';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { EmptyState, ErrorState } from '@/components/shared/state-views';
import { useDoctors } from '@/hooks/use-doctors';
import type { Doctor } from '@/types';

const SPECIALIZATIONS = [
  'All',
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
];

function doctorStatusVariant(status: Doctor['status']) {
  switch (status) {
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

function getDoctorSocialLinks(doctor: Doctor) {
  const slug = doctor.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  const handle = slug.replace(/-/g, '');
  return {
    linkedin: `https://linkedin.com/in/${slug}`,
    x: `https://x.com/${handle}`,
  };
}

async function copySocialLink(
  platform: 'LinkedIn' | 'X',
  doctorName: string,
  url: string
) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    toast.success(`${platform} link copied for ${doctorName}`, {
      description: url,
    });
  } catch {
    toast.info(`${doctorName} (${platform})`, {
      description: url,
    });
  }
}

function DoctorGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {Array.from({ length: 16 }).map((_, idx) => (
        <div
          key={idx}
          className="flex h-[120px] items-stretch justify-between overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
        >
          <Skeleton className="h-full w-[120px] shrink-0 rounded-none" />
          <div className="flex flex-1 items-center justify-between gap-3 px-4 py-3 sm:px-5 min-w-0">
            <div className="flex h-full min-w-0 flex-1 flex-col justify-between">
              <div className="space-y-1.5 min-w-0">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-36" />
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-7 w-7 rounded-lg" />
                <Skeleton className="h-7 w-7 rounded-lg" />
                <Skeleton className="h-7 w-7 rounded-lg" />
              </div>
            </div>
            <Skeleton className="h-6 w-24 rounded-full shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DoctorsPage() {
  const router = useRouter();
  const [search, setSearch] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('search') ?? '';
    }
    return '';
  });
  const [specialization, setSpecialization] = React.useState('All');
  const [page, setPage] = React.useState(1);

  const handleOpenCreateDoctor = () => {
    router.push('/doctors/new?returnTo=%2Fdoctors');
  };

  const { data, isLoading, isError, refetch } = useDoctors({
    search,
    specialization,
    page,
    limit: 16,
  });

  const doctors = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, limit: 16, total: 0, totalPages: 1 };

  return (
    <AppShell
      title="Doctor Directory"
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Doctors' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      headerActions={
        <button
          type="button"
          onClick={handleOpenCreateDoctor}
          aria-label="Add Doctor"
          className="group inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-[#111315] px-3 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:px-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
          <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100">
            <span className="overflow-hidden whitespace-nowrap">Add Doctor</span>
          </span>
        </button>
      }
    >
      {/* Specialization Filter Pills */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        role="group"
        aria-label="Filter doctors by medical specialization"
      >

        {SPECIALIZATIONS.map((spec) => {
          const active = specialization === spec;
          return (
            <button
              key={spec}
              type="button"
              onClick={() => {
                setSpecialization(spec);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1E2022] text-white shadow-sm'
                  : 'border border-[#E5E7EB] bg-[#F8F9FA] text-[#64748B] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              {spec}
            </button>
          );
        })}
      </div>

      {/* Two-Column Standalone Doctor Boxes */}
      <div className="space-y-4">
        {isLoading ? (
          <DoctorGridSkeleton />
        ) : isError ? (
          <Card className="overflow-hidden">
            <ErrorState
              title="Failed to load doctor directory"
              onRetry={() => refetch()}
            />
          </Card>
        ) : doctors.length === 0 ? (
          <Card className="overflow-hidden">
            <EmptyState
              title="No doctors found"
              description="No physicians match your current search or filter criteria."
              actionLabel="Add Doctor"
              onAction={handleOpenCreateDoctor}
            />
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {doctors.map((doctor) => {
                const social = getDoctorSocialLinks(doctor);
                return (
                  <div
                    key={doctor.id}
                    className="group relative flex h-[120px] items-stretch overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-[#F8F9FA] focus-within:ring-2 focus-within:ring-[#1D56DB] focus-within:ring-offset-1"
                  >
                    <Link
                      href={`/doctors/${doctor.id}`}
                      prefetch={false}
                      aria-label={`View ${doctor.name} profile`}
                      className="absolute inset-0 z-0 focus-visible:outline-none"
                    />

                    <ImageWithFallback
                      src={doctor.avatarUrl}
                      alt={doctor.name}
                      fallbackText={doctor.name}
                      className="h-full w-[120px] shrink-0 self-stretch object-top text-xl"
                    />

                    <div className="flex flex-1 items-center justify-between gap-3 px-4 py-3 sm:px-5 min-w-0">
                      <div className="flex h-full min-w-0 flex-1 flex-col justify-between">
                        <div className="min-w-0">
                          <p className="truncate font-display text-[18px] font-bold leading-tight tracking-tight text-[#0F172A] transition-colors group-hover:text-[#1D56DB]">
                            {doctor.name}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B] min-w-0">
                            <span className="font-mono text-[11px] font-medium text-[#475569] tabular-nums whitespace-nowrap shrink-0">
                              {doctor.licenseNumber || doctor.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate font-medium text-[#64748B]">
                              {doctor.specialization}
                            </span>
                          </div>
                        </div>

                        <div className="relative z-10 flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              copySocialLink(
                                'LinkedIn',
                                doctor.name,
                                social.linkedin
                              )
                            }
                            title={`Copy LinkedIn link (${social.linkedin})`}
                            aria-label={`Copy ${doctor.name} LinkedIn link`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111315] text-white transition-colors duration-150 hover:bg-[#1D56DB] focus-visible:bg-[#1D56DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-95 cursor-pointer"
                          >
                            <Linkedin className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              copySocialLink('X', doctor.name, social.x)
                            }
                            title={`Copy X link (${social.x})`}
                            aria-label={`Copy ${doctor.name} X link`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111315] text-white transition-colors duration-150 hover:bg-[#1D56DB] focus-visible:bg-[#1D56DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-95 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>

                          <Link
                            href={`/doctors/${doctor.id}`}
                            prefetch={false}
                            title={`Open ${doctor.name} MedTrack profile`}
                            aria-label={`Open ${doctor.name} MedTrack profile`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111315] text-white transition-colors duration-150 hover:bg-[#1D56DB] focus-visible:bg-[#1D56DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-95 cursor-pointer"
                          >
                            <Activity className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>

                      <Badge
                        variant={doctorStatusVariant(doctor.status)}
                        className="shrink-0 whitespace-nowrap"
                      >
                        {doctor.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>

            <PaginationControls meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

    </AppShell>
  );
}
