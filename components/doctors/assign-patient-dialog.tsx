'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Search, UserPlus } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePatients } from '@/hooks/use-patients';
import {
  useAssignExistingPatient,
  useCreateAndAssignPatient,
} from '@/hooks/use-doctors';
import type { PatientConditionStatus } from '@/types';

const newPatientSchema = z.object({
  name: z.string().trim().min(2, 'Patient name is required'),
  age: z
    .number({ message: 'Enter a valid age' })
    .int()
    .min(0, 'Age must be 0 or older')
    .max(125, 'Enter a valid age'),
  gender: z.enum(['Male', 'Female', 'Other']),
  phone: z.string().trim().min(7, 'Valid phone number required'),
  email: z.string().trim().email('Valid email required'),
  condition: z.string().trim().min(2, 'Clinical condition is required'),
  status: z.enum([
    'Stable',
    'Under Observation',
    'Recovering',
    'Critical',
    'Discharged',
  ]),
  visitDate: z.string().min(4, 'Visit date is required'),
  notes: z.string().optional(),
});

type NewPatientFormValues = z.infer<typeof newPatientSchema>;

interface AssignPatientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: string;
  doctorName: string;
}

export function AssignPatientDialog({
  open,
  onOpenChange,
  doctorId,
  doctorName,
}: AssignPatientDialogProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const { data: patientsResp } = usePatients({ page: 1, limit: 100 });
  const assignExisting = useAssignExistingPatient(doctorId);
  const createAndAssign = useCreateAndAssignPatient(doctorId);

  const availablePatients = React.useMemo(() => {
    const list = patientsResp?.data ?? [];
    const q = searchTerm.trim().toLowerCase();
    return list
      .filter((p) => p.assignedDoctorId !== doctorId)
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.condition.toLowerCase().includes(q) ||
          p.medicalRecordNumber.toLowerCase().includes(q)
      );
  }, [patientsResp?.data, doctorId, searchTerm]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<NewPatientFormValues>({
    resolver: zodResolver(newPatientSchema),
    defaultValues: {
      name: '',
      age: 42,
      gender: 'Female',
      phone: '',
      email: '',
      condition: '',
      status: 'Under Observation',
      visitDate: new Date().toISOString().slice(0, 10),
      notes: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      setSearchTerm('');
      reset({
        name: '',
        age: 42,
        gender: 'Female',
        phone: '',
        email: '',
        condition: '',
        status: 'Under Observation',
        visitDate: '2026-11-30',
        notes: '',
      });
    }
  }, [open, reset]);

  const handleAssign = async (patientId: string) => {
    await assignExisting.mutateAsync(patientId);
    onOpenChange(false);
  };

  const handleCreate = async (values: NewPatientFormValues) => {
    await createAndAssign.mutateAsync(values);
    onOpenChange(false);
  };

  const genderVal = watch('gender');
  const statusVal = watch('status');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Add Patient to {doctorName}</DialogTitle>
          <DialogDescription>
            Assign an existing patient from the registry or register a new
            patient directly under this doctor&apos;s care.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="existing" className="pt-1">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="existing">Assign Existing</TabsTrigger>
            <TabsTrigger value="new">Register New Patient</TabsTrigger>
          </TabsList>

          <TabsContent value="existing" className="space-y-3 pt-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by patient name, MRN, or condition..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="max-h-64 divide-y divide-[#E5E7EB] overflow-y-auto rounded-2xl border border-[#E5E7EB]">
              {availablePatients.length === 0 ? (
                <div className="p-6 text-center text-sm text-[#64748B]">
                  No unassigned or transferable patients match your search.
                </div>
              ) : (
                availablePatients.map((patient) => (
                  <div
                    key={patient.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8F9FA]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {patient.name}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">
                        <span className="font-mono">
                          {patient.medicalRecordNumber}
                        </span>{' '}
                        · {patient.condition}
                        {patient.assignedDoctorName
                          ? ` · Currently with ${patient.assignedDoctorName}`
                          : ' · Unassigned'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="dark"
                      disabled={assignExisting.isPending}
                      onClick={() => handleAssign(patient.id)}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Assign
                    </Button>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="new" className="pt-2">
            <form
              onSubmit={handleSubmit(handleCreate)}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="assign-pat-name">Patient Name *</Label>
                  <Input
                    id="assign-pat-name"
                    placeholder="Marcus Vance"
                    {...register('name')}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="assign-pat-age">Age *</Label>
                  <Input
                    id="assign-pat-age"
                    type="number"
                    {...register('age', { valueAsNumber: true })}
                  />
                  {errors.age && (
                    <p className="text-xs text-red-600">{errors.age.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="assign-pat-gender">Gender</Label>
                  <Select
                    value={genderVal}
                    onValueChange={(v) =>
                      setValue('gender', v as 'Male' | 'Female' | 'Other')
                    }
                  >
                    <SelectTrigger id="assign-pat-gender">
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
                  <Label htmlFor="assign-pat-condition">Condition *</Label>
                  <Input
                    id="assign-pat-condition"
                    placeholder="Arrhythmia"
                    {...register('condition')}
                  />
                  {errors.condition && (
                    <p className="text-xs text-red-600">
                      {errors.condition.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="assign-pat-status">Clinical Status</Label>
                  <Select
                    value={statusVal}
                    onValueChange={(v) =>
                      setValue('status', v as PatientConditionStatus)
                    }
                  >
                    <SelectTrigger id="assign-pat-status">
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
                  <Label htmlFor="assign-pat-phone">Phone *</Label>
                  <Input
                    id="assign-pat-phone"
                    placeholder="+1 (415) 555-0190"
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="assign-pat-email">Email *</Label>
                  <Input
                    id="assign-pat-email"
                    type="email"
                    placeholder="patient@example.com"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="assign-pat-date">Visit Date *</Label>
                  <Input
                    id="assign-pat-date"
                    type="date"
                    {...register('visitDate')}
                  />
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createAndAssign.isPending}>
                  {createAndAssign.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Register & Assign
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
