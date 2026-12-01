'use client';

import * as React from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageWithFallback } from '@/components/shared/image-with-fallback';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { EmptyState, ErrorState } from '@/components/shared/state-views';
import { DoctorFormDialog } from '@/components/doctors/doctor-form-dialog';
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

function DoctorGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {Array.from({ length: 16 }).map((_, idx) => (
        <div
          key={idx}
          className="flex h-[120px] items-stretch justify-between overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
        >
          <Skeleton className="h-full w-[120px] shrink-0 rounded-none" />
          <div className="flex flex-1 items-center justify-between gap-3 px-4 sm:px-5 min-w-0">
            <div className="space-y-2.5 min-w-0">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3.5 w-36" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DoctorsPage() {
  const [search, setSearch] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('search') ?? '';
    }
    return '';
  });
  const [specialization, setSpecialization] = React.useState('All');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [formOpen, setFormOpen] = React.useState(false);

  const { data, isLoading, isError, refetch } = useDoctors({
    search,
    specialization,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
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
          onClick={() => setFormOpen(true)}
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
      {/* Filters Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <Input
                type="search"
                aria-label="Search doctors"
                placeholder="Search by doctor name, ID, or specialization..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10 rounded-full bg-[#F4F5F7]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="doc-date-from"
                  className="text-xs font-medium text-[#64748B] whitespace-nowrap"
                >
                  Joined From
                </label>
                <Input
                  id="doc-date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-36 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="doc-date-to"
                  className="text-xs font-medium text-[#64748B]"
                >
                  To
                </label>
                <Input
                  id="doc-date-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-36 text-xs"
                />
              </div>
              {(search || specialization !== 'All' || dateFrom || dateTo) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setSpecialization('All');
                    setDateFrom('');
                    setDateTo('');
                    setPage(1);
                  }}
                >
                  Reset
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1E2022] text-white'
                      : 'bg-[#F4F5F7] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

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
              onAction={() => setFormOpen(true)}
            />
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {doctors.map((doctor) => (
                <Link
                  key={doctor.id}
                  href={`/doctors/${doctor.id}`}
                  prefetch={false}
                  className="group flex h-[120px] items-stretch overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-[#F8F9FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB] focus-visible:ring-offset-1"
                >
                  <ImageWithFallback
                    src={doctor.avatarUrl}
                    alt={doctor.name}
                    fallbackText={doctor.name}
                    className="h-full w-[120px] shrink-0 self-stretch object-top text-xl"
                  />

                  <div className="flex flex-1 items-center justify-between gap-3 px-4 sm:px-5 min-w-0">
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-display text-[18px] font-bold leading-snug tracking-tight text-[#0F172A] transition-colors group-hover:text-[#1D56DB]">
                        {doctor.name}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#64748B] min-w-0">
                        <span className="font-mono text-[11px] font-medium text-[#475569] tabular-nums whitespace-nowrap shrink-0">
                          {doctor.licenseNumber || doctor.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate font-medium text-[#64748B]">
                          {doctor.specialization}
                        </span>
                      </div>
                    </div>

                    <Badge
                      variant={doctorStatusVariant(doctor.status)}
                      className="shrink-0 whitespace-nowrap"
                    >
                      {doctor.status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>

            <PaginationControls meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <DoctorFormDialog open={formOpen} onOpenChange={setFormOpen} />
    </AppShell>
  );
}
