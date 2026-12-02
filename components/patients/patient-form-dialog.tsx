'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDoctors } from '@/hooks/use-doctors';
import { useCreatePatient, useUpdatePatient } from '@/hooks/use-patients';
import type { Patient, PatientConditionStatus } from '@/types';

const patientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Patient name must be at least 2 characters')
    .max(80, 'Patient name is too long'),
  age: z
    .number({ message: 'Enter a valid age' })
    .int()
    .min(0, 'Age cannot be negative')
    .max(125, 'Enter a realistic age'),
  gender: z.enum(['Male', 'Female', 'Other']),
  phone: z.string().trim().min(4, 'Enter a valid phone or contact number'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .or(z.literal(''))
    .optional(),
  condition: z.string().trim().min(2, 'Clinical condition is required'),
  status: z.enum([
    'Stable',
    'Under Observation',
    'Recovering',
    'Critical',
    'Discharged',
  ]),
  assignedDoctorId: z.string().nullable(),
  visitDate: z.string().min(4, 'Visit date is required'),
  notes: z.string().max(1000).optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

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
  const { data: doctorsResp } = useDoctors({ page: 1, limit: 100 });
  const doctors = React.useMemo(
    () => doctorsResp?.data ?? [],
    [doctorsResp?.data]
  );

  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();

  const todayIso = React.useMemo(() => new Date().toISOString().slice(0, 10), []);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: '',
      age: 35,
      gender: 'Female',
      phone: '',
      email: '',
      condition: '',
      status: 'Stable',
      assignedDoctorId: null,
      visitDate: todayIso,
      notes: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      if (patient) {
        reset({
          name: patient.name,
          age: patient.age ?? 35,
          gender: patient.gender ?? 'Other',
          phone: patient.phone,
          email: patient.email ?? '',
          condition: patient.condition,
          status: patient.status,
          assignedDoctorId: patient.assignedDoctorId,
          visitDate: patient.visitDate || todayIso,
          notes: patient.notes || '',
        });
      } else {
        reset({
          name: '',
          age: 35,
          gender: 'Female',
          phone: '',
          email: '',
          condition: '',
          status: 'Stable',
          assignedDoctorId: doctors[0]?.id ?? null,
          visitDate: todayIso,
          notes: '',
        });
      }
    }
  }, [open, patient, reset, doctors, todayIso]);

  const genderVal = watch('gender');
  const statusVal = watch('status');
  const doctorIdVal = watch('assignedDoctorId');
  const isPending = createPatient.isPending || updatePatient.isPending;

  const onSubmit = async (values: PatientFormValues) => {
    const resolvedDoctorId =
      values.assignedDoctorId === 'unassigned' ? null : values.assignedDoctorId;

    if (!isEditing && !resolvedDoctorId) {
      setError('assignedDoctorId', {
        type: 'manual',
        message: 'Please select an attending doctor before registering a patient.',
      });
      return;
    }

    const payload = {
      ...values,
      email: values.email?.trim() || undefined,
      assignedDoctorId: resolvedDoctorId,
    };

    if (isEditing && patient) {
      await updatePatient.mutateAsync({ id: patient.id, dto: payload });
    } else {
      await createPatient.mutateAsync(payload);
    }
    onOpenChange(false);
  };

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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="patient-name">Patient Full Name *</Label>
              <Input
                id="patient-name"
                placeholder="Eleanor Whitfield"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-age">Age *</Label>
              <Input
                id="patient-age"
                type="number"
                min={0}
                max={125}
                {...register('age', { valueAsNumber: true })}
              />
              {errors.age && (
                <p className="text-xs text-red-600">{errors.age.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-gender">Gender *</Label>
              <Select
                value={genderVal}
                onValueChange={(v) =>
                  setValue('gender', v as 'Male' | 'Female' | 'Other', {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="patient-gender">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-condition">Primary Condition *</Label>
              <Input
                id="patient-condition"
                placeholder="Atrial Fibrillation"
                {...register('condition')}
              />
              {errors.condition && (
                <p className="text-xs text-red-600">
                  {errors.condition.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-status">Clinical Status *</Label>
              <Select
                value={statusVal}
                onValueChange={(v) =>
                  setValue('status', v as PatientConditionStatus, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="patient-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Stable">Stable</SelectItem>
                  <SelectItem value="Under Observation">
                    Under Observation
                  </SelectItem>
                  <SelectItem value="Recovering">Recovering</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="Discharged">Discharged</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-doctor">
                Assigned Doctor {!isEditing && '*'}
              </Label>
              <Select
                value={doctorIdVal ?? 'unassigned'}
                onValueChange={(v) =>
                  setValue(
                    'assignedDoctorId',
                    v === 'unassigned' ? null : v,
                    { shouldValidate: true }
                  )
                }
              >
                <SelectTrigger id="patient-doctor">
                  <SelectValue placeholder="Select attending doctor" />
                </SelectTrigger>
                <SelectContent>
                  {isEditing && (
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                  )}
                  {doctors.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      {doc.name} ({doc.specialization})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.assignedDoctorId && (
                <p className="text-xs text-red-600">
                  {errors.assignedDoctorId.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-visit-date">Visit / Intake Date *</Label>
              <Input
                id="patient-visit-date"
                type="date"
                {...register('visitDate')}
              />
              {errors.visitDate && (
                <p className="text-xs text-red-600">
                  {errors.visitDate.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-phone">Phone *</Label>
              <Input
                id="patient-phone"
                placeholder="+1 (415) 555-0142"
                {...register('phone')}
              />
              {errors.phone && (
                <p className="text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-email">Email *</Label>
              <Input
                id="patient-email"
                type="email"
                placeholder="patient@example.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="patient-notes">Clinical Notes</Label>
              <Textarea
                id="patient-notes"
                placeholder="Treatment observations, care plan, or follow-up instructions..."
                {...register('notes')}
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Add Patient'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
