'use client';

import * as React from 'react';

export default function AppError({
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
      if (Date.now() - lastAttempt > 15000) {
        window.sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    }
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <h1 className="font-display text-xl font-bold text-[#0F172A]">
          Application Update Required
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          {error.name === 'ChunkLoadError' ||
          error.message?.includes('Loading chunk')
            ? 'A page module failed to load after an update. Refresh to fetch the latest bundle.'
            : error.message || 'An unexpected runtime error occurred.'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem('medtrack_chunk_reload_at');
              }
              reset();
            }}
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8F9FA] cursor-pointer"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem('medtrack_chunk_reload_at');
                window.location.reload();
              }
            }}
            className="inline-flex h-10 items-center justify-center rounded-full bg-[#1D56DB] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1949BC] cursor-pointer"
          >
            Reload App
          </button>
        </div>
      </div>
    </div>
  );
}
