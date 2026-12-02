'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  FileText,
  Mail,
  Pencil,
  Phone,
  Stethoscope,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Patient, PatientConditionStatus } from '@/types';

interface PatientDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: Patient | null;
  onEdit: (patient: Patient) => void;
}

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

function formatRecordDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function PatientDocumentDialog({
  open,
  onOpenChange,
  patient,
  onEdit,
}: PatientDocumentDialogProps) {
  if (!patient) {
    return null;
  }

  const demographics = [
    patient.age !== undefined ? `${patient.age} yrs` : null,
    patient.gender ?? null,
  ]
    .filter(Boolean)
    .join(' · ');

  const doctorMeta = [
    patient.assignedDoctorSpecialization,
    patient.assignedDoctorHospital,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleEditClick = () => {
    onOpenChange(false);
    onEdit(patient);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px] p-6 sm:p-7 gap-0">
        <DialogHeader className="pr-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white">
                <FileText className="h-4 w-4 text-white" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <DialogTitle className="text-xl font-semibold text-[#0F172A] leading-tight">
                  {patient.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#64748B] tabular-nums">
                  {demographics
                    ? `Patient Clinical Record · ${demographics}`
                    : 'Patient Clinical Record'}
                </DialogDescription>
              </div>
            </div>

            <Badge variant={patientStatusVariant(patient.status)}>
              {patient.status}
            </Badge>
          </div>
        </DialogHeader>

        <div className="mt-5 border-t border-slate-200/80 pt-5 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#64748B]">
              Primary Condition
            </p>
            <p className="text-sm font-semibold text-[#0F172A]">
              {patient.condition}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-[#64748B]">
              Attending Physician
            </p>
            {patient.assignedDoctorId && patient.assignedDoctorName ? (
              <div className="space-y-0.5">
                <Link
                  href={`/doctors/${patient.assignedDoctorId}`}
                  onClick={() => onOpenChange(false)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D56DB] hover:underline"
                >
                  <Stethoscope className="h-3.5 w-3.5 shrink-0" />
                  <span>{patient.assignedDoctorName}</span>
                </Link>
                {doctorMeta && (
                  <p className="text-xs text-[#64748B]">{doctorMeta}</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#64748B]">Unassigned</p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#64748B]">
              Contact Information
            </p>
            <div className="space-y-1 text-sm text-[#0F172A]">
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                <span>{patient.phone || patient.contact || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {patient.email || 'No email recorded'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#64748B]">
              Visit & Record Dates
            </p>
            <div className="space-y-1 text-xs text-[#0F172A] font-mono tabular-nums">
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                <span>Visit: {patient.visitDate || '—'}</span>
              </div>
              <p className="pl-5 text-[#64748B]">
                Registered: {formatRecordDate(patient.createdAt)}
              </p>
              {patient.updatedAt && (
                <p className="pl-5 text-[#64748B]">
                  Updated: {formatRecordDate(patient.updatedAt)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-200/80 pt-5 space-y-2">
          <p className="text-xs font-medium text-[#64748B]">Clinical Notes</p>
          {patient.notes?.trim() ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#0F172A]">
              {patient.notes}
            </p>
          ) : (
            <p className="text-sm italic text-[#64748B]">
              No clinical notes recorded for this patient.
            </p>
          )}
        </div>

        <DialogFooter className="mt-6 border-t border-slate-200/80 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={handleEditClick}
            className="bg-[#111315] text-white hover:bg-[#1D56DB] focus-visible:ring-[#1D56DB]/40"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Record
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
