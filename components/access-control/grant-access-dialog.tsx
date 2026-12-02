'use client';

import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useGrantStaffAccess } from '@/hooks/use-staff';
import type { StaffRole } from '@/types';

const STAFF_ROLES: StaffRole[] = [
  'Hospital Manager',
  'Medical Coordinator',
  'Registration Officer',
];

const grantAccessSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  role: z.enum([
    'Hospital Manager',
    'Medical Coordinator',
    'Registration Officer',
  ]),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
});

type GrantAccessFormValues = z.infer<typeof grantAccessSchema>;

interface GrantAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GrantAccessDialog({
  open,
  onOpenChange,
}: GrantAccessDialogProps) {
  const grantAccess = useGrantStaffAccess();
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<GrantAccessFormValues>({
    resolver: zodResolver(grantAccessSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'Registration Officer',
      password: '',
    },
  });

  const roleValue = useWatch({ control, name: 'role' });

  React.useEffect(() => {
    if (!open) {
      reset({
        name: '',
        email: '',
        role: 'Registration Officer',
        password: '',
      });
    }
  }, [open, reset]);

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setShowPassword(false);
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: GrantAccessFormValues) => {
    await grantAccess.mutateAsync(values);
    setShowPassword(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Grant Staff Access</DialogTitle>
          <DialogDescription>
            Create a clinical console account and assign its role permissions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="staff-name">Full Name</Label>
            <Input
              id="staff-name"
              placeholder="e.g. Dr. Nadia Rahman"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="staff-email">Email Address</Label>
            <Input
              id="staff-email"
              type="email"
              placeholder="name@hospital.org"
              {...register('email')}
            />
            {errors.email && (
              <p className="text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="staff-role">Assigned Role</Label>
            <Select
              value={roleValue}
              onValueChange={(val) =>
                setValue('role', val as StaffRole, { shouldValidate: true })
              }
            >
              <SelectTrigger id="staff-role" aria-label="Assigned Role">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {STAFF_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.role && (
              <p className="text-xs text-red-600">{errors.role.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="staff-password">Temporary Password</Label>
            <div className="relative">
              <Input
                id="staff-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                className="pr-10"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={grantAccess.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={grantAccess.isPending}>
              {grantAccess.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Grant Access
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
