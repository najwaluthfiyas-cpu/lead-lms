import type { ReactNode } from 'react';
import { AlertCircle, Loader2, type LucideIcon } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn('p-10 text-center flex flex-col items-center gap-3', className)}>
      <div className="h-12 w-12 rounded-xl bg-secondary text-accent flex items-center justify-center">
        <Icon className="h-5 w-5" />
      </div>
      <div className="max-w-md space-y-1">
        <p className="font-display text-base font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </Card>
  );
}

export function LoadingState({
  label = 'Loading content…',
  rows = 3,
  className,
}: {
  label?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn('p-6 space-y-4', className)} role="status" aria-live="polite">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-blue" />
        <span>{label}</span>
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-full rounded-lg bg-muted/80 animate-pulse"
            style={{ opacity: 1 - i * 0.16 }}
          />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ onRetry, message = 'Could not load content.', retryLabel = 'Try again' }: {
  onRetry: () => void;
  message?: string;
  retryLabel?: string;
}) {
  return (
    <Card className="flex flex-col items-center gap-3 p-10 text-center">
      <AlertCircle aria-hidden="true" className="size-7 text-destructive" />
      <p role="alert" className="font-display font-semibold">{message}</p>
      <Button onClick={onRetry}>{retryLabel}</Button>
    </Card>
  );
}
