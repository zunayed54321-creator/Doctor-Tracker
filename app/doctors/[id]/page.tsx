'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  HeartPulse,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ImageWithFallback } from '@/components/shared/image-with-fallback';
import { EmptyState, ErrorState } from '@/components/shared/state-views';
import { DoctorFormDialog } from '@/components/doctors/doctor-form-dialog';
import { DeleteDoctorDialog } from '@/components/doctors/delete-doctor-dialog';
import { AssignPatientDialog } from '@/components/doctors/assign-patient-dialog';
import {
  useDoctor,
  useDoctorPatients,
  useRemovePatientFromDoctor,
} from '@/hooks/use-doctors';
import { DEMO_MEDIA } from '@/lib/demo-media';
import type { PatientConditionStatus } from '@/types';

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

export default function DoctorDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const doctorId = params?.id ?? '';

  const {
    data: doctor,
    isLoading: doctorLoading,
    isError: doctorError,
    refetch: refetchDoctor,
  } = useDoctor(doctorId);

  const {
    data: patients = [],
    isLoading: patientsLoading,
  } = useDoctorPatients(doctorId);

  const removePatient = useRemovePatientFromDoctor(doctorId);

  const [patientSearch, setPatientSearch] = React.useState('');
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [assignOpen, setAssignOpen] = React.useState(false);
  const [activeTag, setActiveTag] = React.useState<string | null>(null);

  const filteredPatients = React.useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    return patients.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [patients, patientSearch]);

  const careUnits = [
    {
      title: 'Outpatient Clinic',
      subtitle: 'Primary consultations & follow-ups',
      image: DEMO_MEDIA.hospitalCovers[1],
    },
    {
      title: `${doctor?.specialization || 'Clinical'} Ward`,
      subtitle: 'Inpatient monitoring & diagnostics',
      image: DEMO_MEDIA.hospitalCovers[0],
    },
    {
      title: 'Care Coordination',
      subtitle: 'Multidisciplinary patient rounds',
      image: DEMO_MEDIA.hospitalCovers[1],
    },
  ];

  return (
    <AppShell
      title={doctor?.name || 'Doctor Profile'}
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Doctors', href: '/doctors' },
        { label: doctor?.name || 'Details' },
      ]}
      headerActions={
        <Button asChild variant="outline" size="sm">
          <Link href="/doctors">
            <ArrowLeft className="h-3.5 w-3.5" />
            All Doctors
          </Link>
        </Button>
      }
    >
      {doctorLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      ) : doctorError || !doctor ? (
        <ErrorState
          title="Doctor profile unavailable"
          message="The requested doctor profile could not be found."
          onRetry={() => refetchDoctor()}
        />
      ) : (
        <div className="space-y-6">
          {/* Reference Image 1 Profile Card Architecture */}
          <Card className="overflow-hidden rounded-3xl border-[#E5E7EB]">
            {/* Full-Width Hospital Cover Banner */}
            <div className="relative h-56 w-full sm:h-64">
              <ImageWithFallback
                src={doctor.coverUrl}
                alt={doctor.hospital}
                fallbackText={doctor.hospital}
                variant="cover"
                className="h-full w-full"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/20"
              />

              {/* Top Floating Translucent Pill Badges */}
              <div className="absolute left-5 right-5 top-5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] backdrop-blur-md">
                    <Stethoscope className="h-3.5 w-3.5 text-[#1D56DB]" />
                    {doctor.specialization}
                  </span>
                  {doctor.verified && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] backdrop-blur-md">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Verified Physician
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md tabular-nums">
                  <Users className="h-3.5 w-3.5" />
                  {patients.length} Assigned Patients
                </span>
              </div>

              {/* Floating Status Card on Cover Bottom-Right */}
              <div className="absolute bottom-5 right-5 hidden sm:flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <HeartPulse className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {doctor.status}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {doctor.consultationHours}
                  </p>
                </div>
              </div>
            </div>

            {/* Overlapping Avatar + Two-Column Profile Grid */}
            <div className="relative px-6 pb-6 sm:px-8 sm:pb-8">
              <div className="-mt-14 mb-5 flex flex-wrap items-end justify-between gap-4">
                <div className="relative">
                  <div className="h-28 w-28 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                    <ImageWithFallback
                      src={doctor.avatarUrl}
                      alt={doctor.name}
                      fallbackText={doctor.name}
                      className="h-full w-full"
                    />
                  </div>
                  {doctor.verified && (
                    <span
                      title="Verified Medical License"
                      className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white ring-2 ring-white"
                    >
                      <BadgeCheck className="h-4 w-4" />
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    aria-label="Edit Profile"
                    className="group inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-[#111315] px-3 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:px-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-[0.98] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
                    <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100">
                      <span className="overflow-hidden whitespace-nowrap">
                        Edit Profile
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteOpen(true)}
                    aria-label="Remove Doctor"
                    className="group inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-[#111315] px-3 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:px-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-[0.98] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
                    <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100">
                      <span className="overflow-hidden whitespace-nowrap">
                        Remove
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssignOpen(true)}
                    aria-label="Add Patient"
                    className="group inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-[#111315] px-3 text-xs font-semibold text-white shadow-xs transition-[background-color,padding,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1D56DB] hover:px-4 hover:shadow-md focus-visible:bg-[#1D56DB] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D56DB]/40 active:scale-[0.98] cursor-pointer"
                  >
                    <UserPlus className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
                    <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100">
                      <span className="overflow-hidden whitespace-nowrap">
                        Add Patient
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left Column: Identity, Bio, Tags, Action Row */}
                <div className="space-y-5 lg:col-span-7">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                        {doctor.name}
                      </h2>
                      {doctor.verified && (
                        <BadgeCheck className="h-5 w-5 text-amber-500" />
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#1D56DB]">
                      {doctor.specialization}{' '}
                      <span className="text-[#64748B] font-normal">
                        · {doctor.hospital}
                      </span>
                    </p>
                  </div>

                  {doctor.bio && (
                    <p className="text-sm leading-relaxed text-[#475569]">
                      {doctor.bio}
                    </p>
                  )}

                  {/* Interactive Specialization Tags (Dark Active Pill + Light Outline Pills) */}
                  {doctor.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {doctor.tags.map((tag, idx) => {
                        const isActive =
                          activeTag === tag || (activeTag === null && idx === 0);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setActiveTag(tag)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#1E2022] text-white'
                                : 'border border-[#E5E7EB] bg-white text-slate-700 hover:bg-[#F4F5F7]'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Quick Contact Action Strip */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
                    <a
                      href={`tel:${doctor.phone}`}
                      className="flex items-center gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-white transition-colors"
                    >
                      <Phone className="h-4 w-4 text-[#1D56DB] shrink-0" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`mailto:${doctor.email}`}
                      className="flex items-center gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-white transition-colors"
                    >
                      <Mail className="h-4 w-4 text-[#1D56DB] shrink-0" />
                      <span>Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setEditOpen(true)}
                      className="flex items-center gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-white transition-colors cursor-pointer"
                    >
                      <Calendar className="h-4 w-4 text-[#1D56DB] shrink-0" />
                      <span>Hours</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssignOpen(true)}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-[#1D56DB] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#1949BC] transition-colors cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4 shrink-0" />
                      <span>Assign</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Structured Icon-Led Credential Rows */}
                <div className="divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA]/60 px-5 lg:col-span-5">
                  <div className="flex items-start gap-3.5 py-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 text-[#64748B] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        {doctor.hospital}
                      </p>
                      {doctor.hospitalAddress && (
                        <p className="text-xs text-[#64748B]">
                          {doctor.hospitalAddress}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5 py-3.5">
                    <Clock className="mt-0.5 h-4 w-4 text-[#64748B] shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#0F172A]">
                        Consultation Hours
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {doctor.consultationHours || 'Not specified'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 py-3.5">
                    <Phone className="h-4 w-4 text-[#64748B] shrink-0" />
                    <span className="text-xs font-medium text-[#0F172A] tabular-nums">
                      {doctor.phone}
                    </span>
                  </div>
                  <div className="flex items-center gap-3.5 py-3.5">
                    <Mail className="h-4 w-4 text-[#64748B] shrink-0" />
                    <span className="text-xs font-medium text-[#0F172A] truncate">
                      {doctor.email}
                    </span>
                  </div>
                  {doctor.licenseNumber && (
                    <div className="flex items-center gap-3.5 py-3.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">
                          Verified Medical License
                        </p>
                        <p className="font-mono text-[11px] text-[#1D56DB]">
                          {doctor.licenseNumber}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Department Visual Strip */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {careUnits.map((unit) => (
                  <div
                    key={unit.title}
                    className="group relative h-28 overflow-hidden rounded-2xl border border-[#E5E7EB]"
                  >
                    <ImageWithFallback
                      src={unit.image}
                      alt={unit.title}
                      variant="cover"
                      className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                    />
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <p className="font-display text-sm font-semibold">
                        {unit.title}
                      </p>
                      <p className="text-[11px] text-slate-200">
                        {unit.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Related Patients Management Section */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-col gap-3 border-b border-[#E5E7EB] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">
                  Related Patients ({patients.length})
                </CardTitle>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Manage patients currently assigned to {doctor.name}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <Input
                    type="search"
                    placeholder="Filter assigned patients..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="h-9 rounded-full pl-9 text-xs"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {patientsLoading ? (
                <div className="p-6 space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : filteredPatients.length === 0 ? (
                <EmptyState
                  title="No patients assigned"
                  description={`Assign an existing patient or register a new patient under ${doctor.name}.`}
                  actionLabel="Assign Patient"
                  onAction={() => setAssignOpen(true)}
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Condition</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Visit Date</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPatients.map((patient) => (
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
                        <TableCell className="font-medium text-slate-700">
                          {patient.condition}
                        </TableCell>
                        <TableCell>
                          <Badge variant={patientStatusVariant(patient.status)}>
                            {patient.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                          {patient.visitDate || '—'}
                        </TableCell>
                        <TableCell className="text-xs text-[#64748B] tabular-nums">
                          {patient.phone || '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={removePatient.isPending}
                            onClick={() => removePatient.mutate(patient.id)}
                            className="h-8 text-xs text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <DoctorFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            doctor={doctor}
          />
          <DeleteDoctorDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            doctor={doctor}
            onDeleted={() => router.push('/doctors')}
          />
          <AssignPatientDialog
            open={assignOpen}
            onOpenChange={setAssignOpen}
            doctorId={doctor.id}
            doctorName={doctor.name}
          />
        </div>
      )}
    </AppShell>
  );
}
