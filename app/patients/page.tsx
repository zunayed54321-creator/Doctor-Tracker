'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  FileText,
  Mail,
  Phone,
  Stethoscope,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PaginationControls } from '@/components/shared/pagination-controls';
import {
  EmptyState,
  ErrorState,
  LoadingTableSkeleton,
} from '@/components/shared/state-views';
import { PatientDocumentDialog } from '@/components/patients/patient-document-dialog';
import { PatientFormDialog } from '@/components/patients/patient-form-dialog';
import { DeletePatientDialog } from '@/components/patients/delete-patient-dialog';
import { usePatients } from '@/hooks/use-patients';
import type { Patient, PatientConditionStatus } from '@/types';

const STATUS_FILTERS: Array<PatientConditionStatus | 'All'> = [
  'All',
  'Stable',
  'Under Observation',
  'Recovering',
  'Critical',
  'Discharged',
];

function patientStatusVariant(status: PatientConditionStatus) {
  switch (status) {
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

export default function PatientsPage() {
  const router = useRouter();
  const visitDateInputRef = React.useRef<HTMLInputElement>(null);

  const [search, setSearch] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('search') ?? '';
    }
    return '';
  });
  const [statusFilter, setStatusFilter] = React.useState<
    PatientConditionStatus | 'All'
  >('All');
  const [visitDate, setVisitDate] = React.useState('');
  const [page, setPage] = React.useState(1);

  const [formOpen, setFormOpen] = React.useState(false);
  const [viewingPatient, setViewingPatient] = React.useState<Patient | null>(
    null
  );
  const [editingPatient, setEditingPatient] = React.useState<Patient | null>(
    null
  );
  const [deletingPatient, setDeletingPatient] = React.useState<Patient | null>(
    null
  );

  const { data, isLoading, isError, refetch } = usePatients({
    search,
    status: statusFilter,
    visitDate: visitDate || undefined,
    page,
    limit: 7,
  });

  const patients = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, limit: 7, total: 0, totalPages: 1 };

  const handleOpenCreate = () => {
    router.push('/patients/new?returnTo=%2Fpatients');
  };

  const handleOpenEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setFormOpen(true);
  };

  const handleOpenDatePicker = () => {
    const input = visitDateInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {
        // Fallback to focus if showPicker is restricted
      }
    }
    input.focus();
  };

  const hasFilters =
    Boolean(search) || statusFilter !== 'All' || Boolean(visitDate);

  return (
    <AppShell
      title="Patient Registry"
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Patients' },
      ]}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
    >
      {/* Status & Single Visit Date Filter Bar */}
      <Card className="p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Status Segmented Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {STATUS_FILTERS.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1E2022] text-white'
                      : 'bg-[#F4F5F7] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          {/* Single Visit Date Picker + Clear Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              onClick={handleOpenDatePicker}
              className="group flex h-9 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3 transition-colors hover:border-[#CBD5E1] hover:bg-white focus-within:border-[#1D56DB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1D56DB]/15 cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#64748B] group-hover:text-[#0F172A] transition-colors" />
              <span className="text-xs font-medium text-[#64748B] select-none">
                Visit
              </span>
              <input
                ref={visitDateInputRef}
                type="date"
                aria-label="Search patients by visit date"
                value={visitDate}
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenDatePicker();
                }}
                onChange={(e) => {
                  setVisitDate(e.target.value);
                  setPage(1);
                }}
                className="h-full bg-transparent text-xs font-medium text-[#0F172A] tabular-nums focus:outline-none cursor-pointer"
              />
              {visitDate && (
                <button
                  type="button"
                  aria-label="Clear visit date"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVisitDate('');
                    setPage(1);
                  }}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[#64748B] hover:bg-slate-200/70 hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setVisitDate('');
                  setPage(1);
                }}
                className="h-9"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Patient Listing Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <LoadingTableSkeleton rows={7} />
        ) : isError ? (
          <ErrorState
            title="Failed to load patient registry"
            onRetry={() => refetch()}
          />
        ) : patients.length === 0 ? (
          <EmptyState
            title="No matching patients"
            description="Adjust your condition, doctor, or date filters, or register a new patient."
            actionLabel="Add Patient"
            onAction={handleOpenCreate}
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned Doctor</TableHead>
                  <TableHead>Visit Date</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <div>
                        <p className="font-semibold text-[#0F172A]">
                          {patient.name}
                        </p>
                        {(patient.age !== undefined || patient.gender) && (
                          <p className="text-[11px] text-[#64748B]">
                            {[
                              patient.age !== undefined
                                ? `${patient.age} yrs`
                                : null,
                              patient.gender,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-slate-700 max-w-[200px]">
                      <span className="line-clamp-1">{patient.condition}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={patientStatusVariant(patient.status)}>
                        {patient.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {patient.assignedDoctorId && patient.assignedDoctorName ? (
                        <Link
                          href={`/doctors/${patient.assignedDoctorId}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D56DB] hover:underline"
                        >
                          <Stethoscope className="h-3.5 w-3.5 shrink-0" />
                          <span>{patient.assignedDoctorName}</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-[#64748B]">
                          Unassigned
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {patient.visitDate || '—'}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5 text-xs text-[#64748B]">
                        {patient.phone && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Phone className="h-3 w-3 shrink-0" />
                            <span>{patient.phone}</span>
                          </div>
                        )}
                        {patient.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate max-w-[160px]">
                              {patient.email}
                            </span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label={`View document for ${patient.name}`}
                          title="View patient document"
                          onClick={() => setViewingPatient(patient)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111315] text-white border-0 shadow-xs transition-all duration-150 hover:bg-[#1D56DB] focus-visible:bg-[#1D56DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 focus-visible:ring-offset-2 active:scale-95 cursor-pointer"
                        >
                          <FileText className="h-4 w-4 text-white" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${patient.name}`}
                          title="Delete patient"
                          onClick={() => setDeletingPatient(patient)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111315] text-white border-0 shadow-xs transition-all duration-150 hover:bg-red-600 focus-visible:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 focus-visible:ring-offset-2 active:scale-95 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4 text-white" strokeWidth={2} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <PaginationControls meta={meta} onPageChange={setPage} />
          </>
        )}
      </Card>

      <PatientDocumentDialog
        open={Boolean(viewingPatient)}
        onOpenChange={(open) => !open && setViewingPatient(null)}
        patient={viewingPatient}
        onEdit={handleOpenEdit}
      />
      <PatientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        patient={editingPatient}
      />
      <DeletePatientDialog
        open={Boolean(deletingPatient)}
        onOpenChange={(open) => !open && setDeletingPatient(null)}
        patient={deletingPatient}
      />
    </AppShell>
  );
}
