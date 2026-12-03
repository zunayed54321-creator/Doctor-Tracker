'use client';

import * as React from 'react';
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
import { useCreateDoctor, useUpdateDoctor } from '@/hooks/use-doctors';
import type { Doctor, DoctorStatus } from '@/types';

export const DOCTOR_SPECIALIZATIONS = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'Oncology',
  'Internal Medicine',
] as const;

export const DOCTOR_STATUS_OPTIONS: DoctorStatus[] = [
  'Available Now',
  'In Consultation',
  'On Rounds',
  'Off Duty',
];

const doctorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Doctor name must be at least 2 characters')
    .max(120, 'Doctor name is too long'),
  specialization: z.string().trim().min(2, 'Specialization is required'),
  hospital: z.string().trim().min(2, 'Hospital name is required'),
  phone: z
    .string()
    .trim()
    .min(6, 'Enter a valid phone number')
    .max(30, 'Phone number is too long'),
  email: z.string().trim().email('Enter a valid email address'),
  hospitalAddress: z.string().trim().max(250).optional(),
  consultationHours: z.string().trim().max(120).optional(),
  status: z.enum([
    'Available Now',
    'In Consultation',
    'On Rounds',
    'Off Duty',
  ]),
  bio: z
    .string()
    .trim()
    .max(1000, 'Bio must be under 1000 characters')
    .optional(),
});

type DoctorFormValues = z.infer<typeof doctorSchema>;

interface DoctorFormProps {
  doctor?: Doctor | null;
  mode?: 'page' | 'dialog';
  resetTrigger?: boolean;
  onCancel: () => void;
  onSuccess: (doctor: Doctor) => void;
  submitLabel?: string;
}

function buildDoctorDefaults(doctor?: Doctor | null): DoctorFormValues {
  if (doctor) {
    return {
      name: doctor.name,
      specialization: doctor.specialization,
      hospital: doctor.hospital,
      phone: doctor.phone,
      email: doctor.email,
      hospitalAddress: doctor.hospitalAddress ?? '',
      consultationHours:
        doctor.consultationHours ?? 'Mon – Fri · 09:00 AM – 05:00 PM',
      status: doctor.status,
      bio: doctor.bio ?? '',
    };
  }
  return {
    name: '',
    specialization: 'Cardiology',
    hospital: '',
    phone: '',
    email: '',
    hospitalAddress: '',
    consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
    status: 'Available Now',
    bio: '',
  };
}

export function DoctorForm({
  doctor,
  mode = 'page',
  resetTrigger = true,
  onCancel,
  onSuccess,
  submitLabel,
}: DoctorFormProps) {
  const isEditing = Boolean(doctor);
  const createDoctor = useCreateDoctor();
  const updateDoctor = useUpdateDoctor();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: buildDoctorDefaults(doctor),
  });

  React.useEffect(() => {
    if (resetTrigger) {
      setSubmitError(null);
      reset(buildDoctorDefaults(doctor));
    }
  }, [resetTrigger, doctor, reset]);

  const specializationVal = watch('specialization');
  const statusVal = watch('status');
  const isPending = createDoctor.isPending || updateDoctor.isPending;

  const controlHeightClass = mode === 'page' ? 'h-9' : 'h-10';

  const onSubmit = async (values: DoctorFormValues) => {
    setSubmitError(null);
    try {
      const saved =
        isEditing && doctor
          ? await updateDoctor.mutateAsync({ id: doctor.id, dto: values })
          : await createDoctor.mutateAsync(values);
      onSuccess(saved);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save doctor record.'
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

      {/* Row 2: Two Columns -> Col 1 (Name, Specialization), Col 2 (Availability Status, Hospital & Center, Campus Address) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* First Column: Name & Specialization */}
        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1">
            <Label htmlFor="doctor-name">Full Name *</Label>
            <Input
              id="doctor-name"
              placeholder="Dr. Marcus Harrison"
              className={controlHeightClass}
              {...register('name')}
            />
            {errors.name && (
              <p className="text-[11px] text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="doctor-specialization">Specialization *</Label>
            <Select
              value={specializationVal}
              onValueChange={(val) =>
                setValue('specialization', val, { shouldValidate: true })
              }
            >
              <SelectTrigger
                id="doctor-specialization"
                className={controlHeightClass}
              >
                <SelectValue placeholder="Select specialization" />
              </SelectTrigger>
              <SelectContent>
                {DOCTOR_SPECIALIZATIONS.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.specialization && (
              <p className="text-[11px] text-red-600">
                {errors.specialization.message}
              </p>
            )}
          </div>
        </div>

        {/* Second Column: Availability Status, Hospital / Medical Center, Campus Address */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="doctor-status">Availability Status</Label>
            <Select
              value={statusVal}
              onValueChange={(val) =>
                setValue('status', val as DoctorStatus, {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger id="doctor-status" className={controlHeightClass}>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {DOCTOR_STATUS_OPTIONS.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="doctor-hospital">Hospital / Medical Center *</Label>
            <Input
              id="doctor-hospital"
              placeholder="St. Jude Heart & Vascular Center"
              className={controlHeightClass}
              {...register('hospital')}
            />
            {errors.hospital && (
              <p className="text-[11px] text-red-600">
                {errors.hospital.message}
              </p>
            )}
          </div>

          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="doctor-address">Campus Address</Label>
            <Input
              id="doctor-address"
              placeholder="450 Medical Plaza Drive, Suite 400"
              className={controlHeightClass}
              {...register('hospitalAddress')}
            />
          </div>
        </div>
      </div>

      {/* Row 3: Consultation Hours, Phone Number, Email Address */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="doctor-hours">Consultation Hours</Label>
          <Input
            id="doctor-hours"
            placeholder="Mon – Fri · 09:00 AM – 05:00 PM"
            className={`${controlHeightClass} tabular-nums`}
            {...register('consultationHours')}
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="doctor-phone">Phone Number *</Label>
          <Input
            id="doctor-phone"
            placeholder="+1 (415) 890-4410"
            className={`${controlHeightClass} tabular-nums`}
            {...register('phone')}
          />
          {errors.phone && (
            <p className="text-[11px] text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="doctor-email">Email Address *</Label>
          <Input
            id="doctor-email"
            type="email"
            placeholder="m.harrison@hospital.org"
            className={controlHeightClass}
            {...register('email')}
          />
          {errors.email && (
            <p className="text-[11px] text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      {/* Row 4: Clinical Biography */}
      <div className="space-y-1">
        <Label htmlFor="doctor-bio">Clinical Biography</Label>
        <Textarea
          id="doctor-bio"
          rows={2}
          placeholder="Brief clinical background and department focus..."
          className={
            mode === 'page'
              ? 'min-h-[54px] max-h-[64px] resize-none py-1.5'
              : 'min-h-[68px]'
          }
          {...register('bio')}
        />
        {errors.bio && (
          <p className="text-[11px] text-red-600">{errors.bio.message}</p>
        )}
      </div>

      {/* Last Row: Cancel and Done & Add Doctor buttons */}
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
          {submitLabel ?? (isEditing ? 'Save Changes' : 'Done & Add Doctor')}
        </Button>
      </div>
    </form>
  );
}
