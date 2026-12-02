'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PatientForm } from '@/components/patients/patient-form';
import type { Patient } from '@/types';

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
}

export function PatientFormDialog({
  open,
  onOpenChange,
  patient,
}: PatientFormDialogProps) {
  const isEditing = Boolean(patient);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[580px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Patient Record' : 'Register New Patient'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modify clinical condition, care status, or attending physician assignment.'
              : 'Add a patient profile and assign them to an attending doctor.'}
          </DialogDescription>
        </DialogHeader>

        <div className="pt-2">
          <PatientForm
            patient={patient}
            mode="dialog"
            resetTrigger={open}
            onCancel={() => onOpenChange(false)}
            onSuccess={() => onOpenChange(false)}
            submitLabel={isEditing ? 'Save Changes' : 'Add Patient'}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
