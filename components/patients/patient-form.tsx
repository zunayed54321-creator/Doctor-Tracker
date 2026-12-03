'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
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

interface PatientFormProps {
  patient?: Patient | null;
  mode?: 'page' | 'dialog';
  resetTrigger?: boolean;
  onCancel: () => void;
  onSuccess: (patient: Patient) => void;
  submitLabel?: string;
}

function buildPatientDefaults(
  patient: Patient | null | undefined,
  todayIso: string,
  defaultDoctorId: string | null
): PatientFormValues {
  if (patient) {
    return {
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
    };
  }
  return {
    name: '',
    age: 35,
    gender: 'Female',
    phone: '',
    email: '',
    condition: '',
    status: 'Stable',
    assignedDoctorId: defaultDoctorId,
    visitDate: todayIso,
    notes: '',
  };
}

export function PatientForm({
  patient,
  mode = 'page',
  resetTrigger = true,
  onCancel,
  onSuccess,
  submitLabel,
}: PatientFormProps) {
  const isEditing = Boolean(patient);
  const {
    data: doctorsResp,
    isLoading: doctorsLoading,
    isError: doctorsError,
    refetch: refetchDoctors,
  } = useDoctors({ page: 1, limit: 100 });
  const doctors = React.useMemo(
    () => doctorsResp?.data ?? [],
    [doctorsResp?.data]
  );

  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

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
    defaultValues: buildPatientDefaults(
      patient,
      todayIso,
      doctors[0]?.id ?? null
    ),
  });

  React.useEffect(() => {
    if (resetTrigger) {
      setSubmitError(null);
      reset(
        buildPatientDefaults(patient, todayIso, doctors[0]?.id ?? null)
      );
    }
    // Intentionally only reset on resetTrigger or patient identity change so typing is never overwritten
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger, patient, reset, todayIso]);

  const genderVal = watch('gender');
  const statusVal = watch('status');
  const doctorIdVal = watch('assignedDoctorId');

  // Auto-select the first available doctor once the roster loads if none is selected yet
  React.useEffect(() => {
    if (!isEditing && !doctorIdVal && doctors.length > 0) {
      setValue('assignedDoctorId', doctors[0].id, { shouldValidate: false });
    }
  }, [isEditing, doctorIdVal, doctors, setValue]);

  const isPending = createPatient.isPending || updatePatient.isPending;
  const controlHeightClass = mode === 'page' ? 'h-9' : 'h-10';

  const onSubmit = async (values: PatientFormValues) => {
    setSubmitError(null);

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

    try {
      const saved =
        isEditing && patient
          ? await updatePatient.mutateAsync({ id: patient.id, dto: payload })
          : await createPatient.mutateAsync(payload);
      onSuccess(saved);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save patient record.'
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={mode === 'page' ? 'space-y-3' : 'space-y-4'}
    >
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{submitError}</span>
        </div>
      )}

      {!isEditing && !doctorsLoading && !doctorsError && doctors.length === 0 && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            No doctors are registered yet. Register at least one attending doctor before admitting a patient.
          </span>
          <Link
            href="/doctors/new?returnTo=/patients/new"
            className="font-semibold text-[#1D56DB] hover:underline whitespace-nowrap shrink-0"
          >
            Add Doctor First
          </Link>
        </div>
      )}

      {/* Row 1: Patient Full Name, Age, Gender */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="patient-name">Patient Full Name *</Label>
          <Input
            id="patient-name"
            placeholder="Eleanor Whitfield"
            className={controlHeightClass}
            {...register('name')}
          />
          {errors.name && (
            <p className="text-[11px] text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="patient-age">Age *</Label>
          <Input
            id="patient-age"
            type="number"
            min={0}
            max={125}
            className={`${controlHeightClass} tabular-nums`}
            {...register('age', { valueAsNumber: true })}
          />
          {errors.age && (
            <p className="text-[11px] text-red-600">{errors.age.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="patient-gender">Gender *</Label>
          <Select
            value={genderVal}
            onValueChange={(v) =>
              setValue('gender', v as 'Male' | 'Female' | 'Other', {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="patient-gender" className={controlHeightClass}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 2: Primary Condition, Clinical Status, Assigned Doctor */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="patient-condition">Primary Condition *</Label>
          <Input
            id="patient-condition"
            placeholder="Atrial Fibrillation"
            className={controlHeightClass}
            {...register('condition')}
          />
          {errors.condition && (
            <p className="text-[11px] text-red-600">
              {errors.condition.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="patient-status">Clinical Status *</Label>
          <Select
            value={statusVal}
            onValueChange={(v) =>
              setValue('status', v as PatientConditionStatus, {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger id="patient-status" className={controlHeightClass}>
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

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="patient-doctor">
              Assigned Doctor {!isEditing && '*'}
            </Label>
            {doctorsError && (
              <button
                type="button"
                onClick={() => void refetchDoctors()}
                className="text-[11px] font-medium text-[#1D56DB] hover:underline cursor-pointer"
              >
                Retry loading
              </button>
            )}
          </div>
          <Select
            value={doctorIdVal ?? 'unassigned'}
            onValueChange={(v) =>
              setValue('assignedDoctorId', v === 'unassigned' ? null : v, {
                shouldValidate: true,
              })
            }
            disabled={doctorsLoading}
          >
            <SelectTrigger id="patient-doctor" className={controlHeightClass}>
              <SelectValue
                placeholder={
                  doctorsLoading
                    ? 'Loading attending doctors...'
                    : 'Select attending doctor'
                }
              />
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
            <p className="text-[11px] text-red-600">
              {errors.assignedDoctorId.message}
            </p>
          )}
        </div>
      </div>

      {/* Row 3: Visit / Intake Date, Phone, Email */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="patient-visit-date">Visit / Intake Date *</Label>
          <Input
            id="patient-visit-date"
            type="date"
            className={`${controlHeightClass} tabular-nums`}
            {...register('visitDate')}
          />
          {errors.visitDate && (
            <p className="text-[11px] text-red-600">
              {errors.visitDate.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="patient-phone">Phone *</Label>
          <Input
            id="patient-phone"
            placeholder="+1 (415) 555-0142"
            className={`${controlHeightClass} tabular-nums`}
            {...register('phone')}
          />
          {errors.phone && (
            <p className="text-[11px] text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="patient-email">Email</Label>
          <Input
            id="patient-email"
            type="email"
            placeholder="patient@example.com"
            className={controlHeightClass}
            {...register('email')}
          />
          {errors.email && (
            <p className="text-[11px] text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      {/* Row 4: Clinical Notes */}
      <div className="space-y-1">
        <Label htmlFor="patient-notes">Clinical Notes</Label>
        <Textarea
          id="patient-notes"
          rows={2}
          placeholder="Treatment observations, care plan, or follow-up instructions..."
          className={
            mode === 'page'
              ? 'min-h-[54px] max-h-[64px] resize-none py-1.5'
              : 'min-h-[68px]'
          }
          {...register('notes')}
        />
      </div>

      {/* Last Row: Cancel and Done & Add Patient buttons */}
      <div
        className={
          mode === 'page'
            ? 'flex flex-col-reverse gap-2.5 border-t border-[#E5E7EB] pt-3 sm:flex-row sm:items-center sm:justify-end'
            : 'flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end'
        }
      >
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={onCancel}
          disabled={isPending}
          className={mode === 'page' ? 'h-9 w-full sm:w-auto' : undefined}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="default"
          disabled={isPending}
          className={mode === 'page' ? 'h-9 w-full sm:w-auto' : undefined}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            mode === 'page' && <Check className="h-4 w-4" />
          )}
          {submitLabel ?? (isEditing ? 'Save Changes' : 'Done & Add Patient')}
        </Button>
      </div>
    </form>
  );
}
