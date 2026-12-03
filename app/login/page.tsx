'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Stethoscope,
  Users,
} from 'lucide-react';
import { MedTrackAnimatedLogo } from '@/components/shared/medtrack-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { IS_API_CONFIGURED } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid administrator email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password is too long'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [hasAuthError, setHasAuthError] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const emailField = register('email', {
    onChange: () => {
      if (hasAuthError) setHasAuthError(false);
    },
  });

  const passwordField = register('password', {
    onChange: () => {
      if (hasAuthError) setHasAuthError(false);
    },
  });

  const hasEmailError = Boolean(errors.email || hasAuthError);
  const hasPasswordError = Boolean(errors.password || hasAuthError);

  const onSubmit = async (values: LoginFormValues) => {
    setHasAuthError(false);
    try {
      await login(values);
    } catch {
      setHasAuthError(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] p-4 sm:p-6 lg:p-10 flex items-center justify-center">
      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.06)] lg:grid-cols-12">
        {/* Left Dark Matte Charcoal Topographic Panel */}
        <div className="bg-topographic-dark relative flex flex-col justify-between p-8 text-white lg:col-span-5 lg:p-10">
          <div className="flex items-center gap-3">
            <MedTrackAnimatedLogo
              className="h-10 w-10 rounded-xl bg-white/10 border border-white/15"
              iconClassName="h-5 w-5"
              strokeWidth={2.1}
            />
            <span className="font-display text-lg font-bold tracking-tight">
              MedTrack Admin
            </span>
          </div>

          <div className="my-10 space-y-5">
            <p className="text-xs font-medium text-blue-300">
              Clinical Operations Platform
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-balance">
              Coordinated care, simplified.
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
                Specialties & rosters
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

            {!IS_API_CONFIGURED && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Backend API URL is not configured. Set{' '}
                  <code className="font-mono font-semibold">
                    NEXT_PUBLIC_API_URL
                  </code>{' '}
                  in your deployment environment to sign in.
                </span>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  aria-label="Administrator email"
                  aria-invalid={hasEmailError}
                  placeholder="Enter your administrator email"
                  className={cn(
                    hasEmailError
                      ? 'border-[#DC2626] text-[#DC2626] placeholder:text-[#DC2626]/75 focus-visible:border-[#DC2626] focus-visible:ring-0'
                      : 'placeholder:text-slate-400/75'
                  )}
                  {...emailField}
                />
              </div>

              <div className="space-y-1.5">
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    aria-label="Enter your password"
                    aria-invalid={hasPasswordError}
                    placeholder="Enter your password"
                    className={cn(
                      'pr-10 hide-native-password-reveal',
                      hasPasswordError
                        ? 'border-[#DC2626] text-[#DC2626] placeholder:text-[#DC2626]/75 focus-visible:border-[#DC2626] focus-visible:ring-0'
                        : 'placeholder:text-slate-400/75'
                    )}
                    {...passwordField}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className={cn(
                      'absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer transition-colors',
                      hasPasswordError
                        ? 'text-[#DC2626]/75 hover:text-[#DC2626]'
                        : 'text-slate-400 hover:text-slate-700'
                    )}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11"
                disabled={isSubmitting || !IS_API_CONFIGURED}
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
          </div>
        </div>
      </div>
    </div>
  );
}
