'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PatientForm } from '@/components/patients/patient-form';
import { resolveSafeReturnPath } from '@/lib/utils';

function NewPatientContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnPath = resolveSafeReturnPath(
    searchParams.get('returnTo'),
    '/patients'
  );

  return (
    <AppShell
      title="Register New Patient"
      breadcrumbs={[
        { label: 'MedTrack Admin', href: '/dashboard' },
        { label: 'Patients', href: '/patients' },
        { label: 'Add Patient' },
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
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1D56DB] text-white">
                <UserPlus className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-lg">
                  Patient Intake & Assignment
                </CardTitle>
                <p className="mt-1 text-xs text-[#64748B]">
                  Add a patient profile and assign an attending physician. Once confirmed, the patient will appear immediately in the Patients registry.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <PatientForm
              mode="page"
              onCancel={() => router.push(returnPath)}
              onSuccess={() => router.push('/patients')}
            />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export default function NewPatientPage() {
  return (
    <React.Suspense
      fallback={
        <AppShell
          title="Register New Patient"
          breadcrumbs={[
            { label: 'MedTrack Admin', href: '/dashboard' },
            { label: 'Patients', href: '/patients' },
            { label: 'Add Patient' },
          ]}
        >
          <div className="mx-auto w-full max-w-3xl">
            <Card className="p-8 text-center text-sm text-[#64748B]">
              Loading patient intake form...
            </Card>
          </div>
        </AppShell>
      }
    >
      <NewPatientContent />
    </React.Suspense>
  );
}
