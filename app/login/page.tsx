'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { API_BASE_URL } from '@/lib/api-client';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid administrator email'),
  password: z
    .string()
    .min(4, 'Password must be at least 4 characters')
    .max(100),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login, loginAsDemoAdmin, isDemoMode } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [isDemoLoading, setIsDemoLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      await login(values);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to authenticate.'
      );
    }
  };

  const handleDemoLogin = async () => {
    setAuthError(null);
    setIsDemoLoading(true);
    try {
      setValue('email', 'admin@medtrack.clinic');
      setValue('password', 'demo-admin-pass');
      await loginAsDemoAdmin();
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] p-4 sm:p-6 lg:p-10 flex items-center justify-center">
      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.06)] lg:grid-cols-12">
        {/* Left Dark Matte Charcoal Topographic Panel */}
        <div className="bg-topographic-dark relative flex flex-col justify-between p-8 text-white lg:col-span-5 lg:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/15">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              MedTrack Admin
            </span>
          </div>

          <div className="my-10 space-y-5">
            <p className="text-xs font-medium text-blue-300">
              Clinical Operations Platform
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-balance">
              Coordinated care across physicians and patient rosters.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Monitor department caseloads, onboard medical specialists, and
              manage patient clinical status from a unified administrative
              console.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
            <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10">
              <Stethoscope className="h-4 w-4 text-blue-300" />
              <p className="mt-2 font-display text-sm font-semibold">
                Doctor Directory
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Specialties & schedules
              </p>
            </div>
            <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10">
              <Users className="h-4 w-4 text-emerald-300" />
              <p className="mt-2 font-display text-sm font-semibold">
                Patient Tracking
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Assignments & triage
              </p>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:p-14">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                Administrator Sign In
              </h2>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Enter your clinical admin credentials to access the dashboard.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Input
                  id="login-email"
                  type="text"
                  autoComplete="email"
                  aria-label="Enter your phone or email"
                  placeholder="Enter your phone or email"
                  className="placeholder:text-slate-400/75"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    aria-label="Enter your password"
                    placeholder="Enter your password"
                    className="pr-10 placeholder:text-slate-400/75"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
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
                  <p className="text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-11"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign In to Console
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[#E5E7EB]" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-3 text-[#64748B]">
                  Preview & Integration
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="dark"
              onClick={handleDemoLogin}
              disabled={isDemoLoading}
              className="w-full h-11"
            >
              {isDemoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Continue with Demo Admin Session
            </Button>

            <p className="text-center text-xs text-[#64748B]">
              {isDemoMode
                ? 'Isolated Demo Mode active. Set NEXT_PUBLIC_API_URL to authenticate against your Express + MongoDB backend.'
                : `Connected to API: ${API_BASE_URL}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
