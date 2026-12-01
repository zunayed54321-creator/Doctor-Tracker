import Link from 'next/link';
import { Activity, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E2022] text-white">
          <Activity className="h-5 w-5" />
        </div>
        <p className="font-mono text-xs font-semibold text-[#1D56DB]">404</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          The requested clinical record or administrative route could not be
          located.
        </p>
        <div className="mt-6 flex justify-center">
          <Button asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Return to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
