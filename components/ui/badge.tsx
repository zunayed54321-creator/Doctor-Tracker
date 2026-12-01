import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#1E2022] text-white',
        secondary: 'border-slate-200 bg-[#F4F5F7] text-slate-700',
        blue: 'border-blue-200/80 bg-blue-50 text-[#1D56DB]',
        emerald: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
        amber: 'border-amber-200/80 bg-amber-50 text-amber-800',
        red: 'border-red-200/80 bg-red-50 text-red-700',
        outline: 'border-slate-200 bg-white text-slate-700',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
