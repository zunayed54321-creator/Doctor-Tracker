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
import { useCreateDoctor, useUpdateDoctor } from '@/hooks/use-doctors';
import type { Doctor, DoctorStatus } from '@/types';

const SPECIALIZATIONS = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'Oncology',
  'Internal Medicine',
] as const;

const STATUS_OPTIONS: DoctorStatus[] = [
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
  const createDoctor = useCreateDoctor();
  const updateDoctor = useUpdateDoctor();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: '',
      specialization: 'Cardiology',
      hospital: '',
      phone: '',
      email: '',
      hospitalAddress: '',
      consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
      status: 'Available Now',
      bio: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      if (doctor) {
        reset({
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
        });
      } else {
        reset({
          name: '',
          specialization: 'Cardiology',
          hospital: '',
          phone: '',
          email: '',
          hospitalAddress: '',
          consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
          status: 'Available Now',
          bio: '',
        });
      }
    }
  }, [open, doctor, reset]);

  const specializationVal = watch('specialization');
  const statusVal = watch('status');
  const isPending = createDoctor.isPending || updateDoctor.isPending;

  const onSubmit = async (values: DoctorFormValues) => {
    if (isEditing && doctor) {
      await updateDoctor.mutateAsync({ id: doctor.id, dto: values });
    } else {
      await createDoctor.mutateAsync(values);
    }
    onOpenChange(false);
  };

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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="doctor-name">Full Name *</Label>
              <Input
                id="doctor-name"
                placeholder="Dr. Marcus Harrison"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-specialization">Specialization *</Label>
              <Select
                value={specializationVal}
                onValueChange={(val) =>
                  setValue('specialization', val, { shouldValidate: true })
                }
              >
                <SelectTrigger id="doctor-specialization">
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  {SPECIALIZATIONS.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.specialization && (
                <p className="text-xs text-red-600">
                  {errors.specialization.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-status">Availability Status</Label>
              <Select
                value={statusVal}
                onValueChange={(val) =>
                  setValue('status', val as DoctorStatus, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="doctor-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="doctor-hospital">Hospital / Medical Center *</Label>
              <Input
                id="doctor-hospital"
                placeholder="St. Jude Heart & Vascular Center"
                {...register('hospital')}
              />
              {errors.hospital && (
                <p className="text-xs text-red-600">
                  {errors.hospital.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-phone">Phone Number *</Label>
              <Input
                id="doctor-phone"
                placeholder="+1 (415) 890-4410"
                {...register('phone')}
              />
              {errors.phone && (
                <p className="text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-email">Email Address *</Label>
              <Input
                id="doctor-email"
                type="email"
                placeholder="m.harrison@hospital.org"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-hours">Consultation Hours</Label>
              <Input
                id="doctor-hours"
                placeholder="Mon – Fri · 09:00 AM – 05:00 PM"
                {...register('consultationHours')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-address">Campus Address</Label>
              <Input
                id="doctor-address"
                placeholder="450 Medical Plaza Drive, Suite 400"
                {...register('hospitalAddress')}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="doctor-bio">Clinical Biography</Label>
              <Textarea
                id="doctor-bio"
                placeholder="Brief clinical background and department focus..."
                {...register('bio')}
              />
              {errors.bio && (
                <p className="text-xs text-red-600">{errors.bio.message}</p>
              )}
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
              {isEditing ? 'Save Changes' : 'Add Doctor'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
