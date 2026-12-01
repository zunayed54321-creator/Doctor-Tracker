'use client';

import { AlertCircle, Inbox, RefreshCw, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function LoadingTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-[#E5E7EB]">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="hidden sm:block h-3.5 w-28" />
          <Skeleton className="hidden md:block h-3.5 w-32" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F5F7] text-[#64748B]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#0F172A]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#64748B]">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load records',
  message = 'Check your backend API connection and try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#0F172A]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[#64748B]">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="mt-5" size="sm">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </Button>
      )}
    </div>
  );
}

export function DemoModeBanner({ apiUrl }: { apiUrl?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-xs text-slate-700">
      <div className="flex items-center gap-2">
        <Database className="h-3.5 w-3.5 text-[#1D56DB] shrink-0" />
        <span>
          <strong className="font-semibold text-[#0F172A]">
            Demo Preview Mode
          </strong>{' '}
          — Displaying isolated session demo data. Configure{' '}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#1D56DB] border border-blue-100">
            NEXT_PUBLIC_API_URL
          </code>{' '}
          {apiUrl ? `(currently ${apiUrl})` : ''} to connect your Node.js + Express + MongoDB API.
        </span>
      </div>
    </div>
  );
}
