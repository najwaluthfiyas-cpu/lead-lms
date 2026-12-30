import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold tracking-tight transition-colors',
  {
    variants: {
      variant: {
        neutral: 'bg-muted text-muted-foreground border border-border',
        orange: 'bg-secondary text-accent border border-border',
        blue: 'bg-brand-blue-soft text-brand-blue-ink border border-border',
        lime: 'bg-success-soft text-success border border-border',
        cream: 'bg-secondary text-foreground border border-border',
        danger: 'bg-card text-destructive border border-border',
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
