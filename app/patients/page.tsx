'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  FileText,
  Mail,
  Phone,
  Plus,
  Search,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { useDoctors } from '@/hooks/use-doctors';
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
  const [search, setSearch] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('search') ?? '';
    }
    return '';
  });
  const [statusFilter, setStatusFilter] = React.useState<
    PatientConditionStatus | 'All'
  >('All');
  const [conditionFilter, setConditionFilter] = React.useState('');
  const [doctorIdFilter, setDoctorIdFilter] = React.useState('All');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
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

  const { data: doctorsResp } = useDoctors({ page: 1, limit: 100 });
  const doctors = doctorsResp?.data ?? [];

  const { data, isLoading, isError, refetch } = usePatients({
    search,
    condition: conditionFilter || undefined,
    status: statusFilter,
    doctorId: doctorIdFilter === 'All' ? undefined : doctorIdFilter,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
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

  const hasFilters =
    search ||
    statusFilter !== 'All' ||
    conditionFilter ||
    doctorIdFilter !== 'All' ||
    dateFrom ||
    dateTo;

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
      headerActions={
        <button
          type="button"
          onClick={handleOpenCreate}
          aria-label="Add Patient"
          className="group inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-[#111315] px-3 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:px-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
          <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100">
            <span className="overflow-hidden whitespace-nowrap">Add Patient</span>
          </span>
        </button>
      }
    >
      {/* Search, Condition, Doctor & Date Filters */}
      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <Input
              type="search"
              aria-label="Search patients"
              placeholder="Search patient name, condition, or contact..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10 rounded-full bg-[#F4F5F7]"
            />
          </div>

          <div className="md:col-span-3">
            <Input
              type="text"
              aria-label="Filter by clinical condition"
              placeholder="Filter by condition (e.g. Asthma)..."
              value={conditionFilter}
              onChange={(e) => {
                setConditionFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-full bg-[#F4F5F7]"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={doctorIdFilter}
              onValueChange={(val) => {
                setDoctorIdFilter(val);
                setPage(1);
              }}
            >
              <SelectTrigger
                aria-label="Filter by assigned doctor"
                className="rounded-full bg-[#F4F5F7]"
              >
                <SelectValue placeholder="All Doctors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Assigned Doctors</SelectItem>
                {doctors.map((doc) => (
                  <SelectItem key={doc.id} value={doc.id}>
                    {doc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 md:col-span-2">
            {hasFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setConditionFilter('');
                  setDoctorIdFilter('All');
                  setDateFrom('');
                  setDateTo('');
                  setPage(1);
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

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

          {/* Date Range */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
              <span className="text-xs font-medium text-[#64748B]">Visit</span>
              <Input
                type="date"
                aria-label="Visit date from"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-36 text-xs"
              />
            </div>
            <span className="text-xs text-[#64748B]">to</span>
            <Input
              type="date"
              aria-label="Visit date to"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="h-9 w-36 text-xs"
            />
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
