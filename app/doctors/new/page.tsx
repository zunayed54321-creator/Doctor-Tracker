'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DoctorForm } from '@/components/doctors/doctor-form';
import { resolveSafeReturnPath } from '@/lib/utils';

function NewDoctorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnPath = resolveSafeReturnPath(
    searchParams.get('returnTo'),
    '/doctors'
  );

  return (
    <AppShell
      title="Add New Doctor"
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Doctors', href: '/doctors' },
        { label: 'Add Doctor' },
      ]}
      headerActions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => router.push(returnPath)}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      }
    >
      <div className="mx-auto w-full max-w-3xl">
        <Card>
          <CardHeader className="border-b border-[#E5E7EB] bg-[#F8F9FA]/70">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1E2022] text-white">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-lg">
                  Doctor Onboarding Details
                </CardTitle>
                <p className="mt-1 text-xs text-[#64748B]">
                  Register a specialist to the clinical directory. Once confirmed, the physician will appear immediately in the Doctors list.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <DoctorForm
              mode="page"
              onCancel={() => router.push(returnPath)}
              onSuccess={() => router.push('/doctors')}
            />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export default function NewDoctorPage() {
  return (
    <React.Suspense
      fallback={
        <AppShell
          title="Add New Doctor"
          breadcrumbs={[
            { label: 'MedTrack Admin', href: '/dashboard' },
            { label: 'Doctors', href: '/doctors' },
            { label: 'Add Doctor' },
          ]}
        >
          <div className="mx-auto w-full max-w-3xl">
            <Card className="p-8 text-center text-sm text-[#64748B]">
              Loading doctor registration form...
            </Card>
          </div>
        </AppShell>
      }
    >
      <NewDoctorContent />
    </React.Suspense>
  );
}
