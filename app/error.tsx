'use client';

import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    const isChunkError =
      error.name === 'ChunkLoadError' ||
      error.message?.includes('Loading chunk') ||
      error.message?.includes('ChunkLoadError');

    if (isChunkError && typeof window !== 'undefined') {
      const key = 'medtrack_chunk_reload_at';
      const lastAttempt = Number(window.sessionStorage.getItem(key) || '0');
      if (Date.now() - lastAttempt > 10000) {
        window.sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    }
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="font-display text-xl font-bold text-[#0F172A]">
          Application Update Required
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          {error.message?.includes('Loading chunk')
            ? 'A page module failed to load after an update. Refresh to fetch the latest bundle.'
            : error.message || 'An unexpected runtime error occurred.'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem('medtrack_chunk_reload_at');
              }
              reset();
            }}
          >
            Try Again
          </Button>
          <Button
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem('medtrack_chunk_reload_at');
                window.location.reload();
              }
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Reload App
          </Button>
        </div>
      </div>
    </div>
  );
}
