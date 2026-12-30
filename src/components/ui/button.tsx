import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md min-h-11 min-w-11 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground disabled:border-border cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-accent active:scale-[0.99]',
        blue: 'bg-brand-blue text-primary-foreground hover:bg-primary active:scale-[0.99]',
        lime: 'bg-success text-primary-foreground hover:bg-primary',
        secondary:
          'bg-secondary text-foreground border border-border hover:bg-border',
        outline:
          'border border-border bg-card text-foreground hover:bg-muted/80 hover:border-input',
        ghost: 'text-foreground hover:bg-muted/80',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-primary',
      },
      size: {
        default: 'h-11 px-4 py-2',
        sm: 'h-11 px-3.5 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
