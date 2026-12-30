import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-tight transition-colors',
  {
    variants: {
      variant: {
        neutral: 'bg-muted text-muted-foreground border border-border',
        orange: 'bg-[#EAF0F9] text-accent border border-[#E3E8F1]',
        blue: 'bg-brand-blue-soft text-brand-blue-ink border border-[#bfdbfe]',
        lime: 'bg-success-soft text-success border border-[#c6e6a7]',
        cream: 'bg-secondary text-foreground border border-[#E3E8F1]',
        danger: 'bg-[#fef2f2] text-destructive border border-[#fecaca]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
