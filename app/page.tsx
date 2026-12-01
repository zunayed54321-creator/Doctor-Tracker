'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Activity } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  React.useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-3.5 shadow-sm">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E2022] text-white">
          <Activity className="h-4 w-4" />
        </div>
        <span className="font-display text-sm font-semibold text-[#0F172A]">
          Loading MedTrack Admin...
        </span>
      </div>
    </div>
  );
}
