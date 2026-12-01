'use client';

import * as React from 'react';
import { Building2, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  fallbackText?: string;
  variant?: 'avatar' | 'cover';
  className?: string;
}

export function ImageWithFallback({
  src,
  alt,
  fallbackText,
  variant = 'avatar',
  className,
}: ImageWithFallbackProps) {
  const [erroredSrc, setErroredSrc] = React.useState<string | null>(null);
  const hasError = !src || erroredSrc === src;

  if (hasError) {
    if (variant === 'cover') {
      return (
        <div
          className={cn(
            'flex items-center justify-center bg-gradient-to-br from-[#1E2022] via-[#2B3036] to-[#1D56DB]/40 text-white/80',
            className
          )}
          aria-label={alt}
        >
          <div className="flex flex-col items-center gap-2 opacity-60">
            <Building2 className="h-10 w-10" />
            {fallbackText && (
              <span className="text-xs font-medium">{fallbackText}</span>
            )}
          </div>
        </div>
      );
    }

    const initials = (fallbackText || alt || 'DR')
      .split(' ')
      .filter((w) => w && !w.startsWith('Dr'))
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    return (
      <div
        className={cn(
          'flex items-center justify-center bg-[#1E2022] text-white font-display font-semibold select-none',
          className
        )}
        aria-label={alt}
      >
        {initials || <Stethoscope className="h-5 w-5" />}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErroredSrc(src ?? null)}
      className={cn('object-cover', className)}
    />
  );
}
