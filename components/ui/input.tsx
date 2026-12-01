import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus-visible:outline-none focus-visible:bg-white focus-visible:border-[#1D56DB] focus-visible:ring-2 focus-visible:ring-[#1D56DB]/15 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
