'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const CHUNK_RELOAD_KEY = 'medtrack_chunk_reload_at';

function triggerChunkRecoveryReload() {
  if (typeof window === 'undefined') return;
  const lastAttempt = Number(
    window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0'
  );
  if (Date.now() - lastAttempt > 15000) {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    window.location.reload();
  }
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  React.useEffect(() => {
    const isChunkMessage = (msg?: string, name?: string) =>
      name === 'ChunkLoadError' ||
      Boolean(msg && (msg.includes('ChunkLoadError') || msg.includes('Loading chunk')));

    const handleError = (event: ErrorEvent) => {
      if (isChunkMessage(event.message, event.error?.name)) {
        event.preventDefault();
        triggerChunkRecoveryReload();
      }
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const name = typeof reason === 'object' && reason ? reason.name : undefined;
      const message =
        typeof reason === 'string'
          ? reason
          : typeof reason === 'object' && reason
            ? String(reason.message || '')
            : '';
      if (isChunkMessage(message, name)) {
        event.preventDefault();
        triggerChunkRecoveryReload();
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
