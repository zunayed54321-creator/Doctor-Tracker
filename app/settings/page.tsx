'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';

const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Current password is required')
      .max(128, 'Password is too long'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password',
    path: ['newPassword'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

function formatRoleBadge(role?: string): string {
  if (!role || role === 'admin') return 'Hospital Manager';
  return role;
}

export default function SettingsPage() {
  const { user, updatePassword } = useAuth();
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  const onSubmit = async (values: PasswordFormValues) => {
    setSubmitError(null);
    try {
      await updatePassword(values);
      toast.success('Password updated successfully');
      reset();
      setShowCurrent(false);
      setShowNew(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to update password.';
      setSubmitError(message);
      toast.error('Password update failed', { description: message });
    }
  };

  const initials = (user?.name || 'AD')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <AppShell
      title="Settings"
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Settings' },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
        {/* Card 1: Account Profile */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F5F7] text-[#0F172A]">
                <User className="h-4 w-4" />
              </span>
              <div>
                <CardTitle className="text-base">Account Profile</CardTitle>
                <CardDescription className="text-xs">
                  Your signed-in clinical account details and assigned role.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-center gap-4 border-b border-[#E5E7EB] pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1E2022] font-display text-sm font-bold text-white">
                {initials || 'AD'}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-semibold text-[#0F172A]">
                  {user?.name || 'Administrator'}
                </p>
                <p className="truncate text-xs text-[#64748B]">
                  {user?.email || '—'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#64748B]">Name</span>
                <span className="text-sm font-semibold text-[#0F172A]">
                  {user?.name || '—'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#64748B]">
                  Email
                </span>
                <span className="text-sm text-[#0F172A]">
                  {user?.email || '—'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#64748B]">Role</span>
                <Badge variant="default" className="gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  {formatRoleBadge(user?.role)}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Security & Password */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#1D56DB]">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <CardTitle className="text-base">Security & Password</CardTitle>
                <CardDescription className="text-xs">
                  Update your password to keep your clinical access secure.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {submitError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="current-password">Current Password</Label>
                <div className="relative">
                  <Input
                    id="current-password"
                    type={showCurrent ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    className="pr-10"
                    {...register('currentPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((prev) => !prev)}
                    aria-label={
                      showCurrent
                        ? 'Hide current password'
                        : 'Show current password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showCurrent ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="text-xs text-red-600">
                    {errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password">New Password</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    className="pr-10"
                    {...register('newPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((prev) => !prev)}
                    aria-label={
                      showNew ? 'Hide new password' : 'Show new password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showNew ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-red-600">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Update Password
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
