'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DoctorForm } from '@/components/doctors/doctor-form';
import type { Doctor } from '@/types';

interface DoctorFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor?: Doctor | null;
}

export function DoctorFormDialog({
  open,
  onOpenChange,
  doctor,
}: DoctorFormDialogProps) {
  const isEditing = Boolean(doctor);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Doctor Profile' : 'Add New Doctor'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update clinical credentials, hospital assignment, and contact details.'
              : 'Register a specialist to the clinical directory and assign hospital details.'}
          </DialogDescription>
        </DialogHeader>

        <div className="pt-2">
          <DoctorForm
            doctor={doctor}
            mode="dialog"
            resetTrigger={open}
            onCancel={() => onOpenChange(false)}
            onSuccess={() => onOpenChange(false)}
            submitLabel={isEditing ? 'Save Changes' : 'Add Doctor'}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
