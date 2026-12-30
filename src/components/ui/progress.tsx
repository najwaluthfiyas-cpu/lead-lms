import { cn } from '@/src/lib/utils';

interface ProgressProps {
  value: number;
  label?: string;
  tone?: 'lime' | 'blue' | 'orange';
  size?: 'sm' | 'md';
  className?: string;
}

const TONE_MAP = {
  lime: 'bg-brand-lime',
  blue: 'bg-brand-blue',
  orange: 'bg-brand-orange',
};

export function Progress({
  value,
  label,
  tone = 'lime',
  size = 'md',
  className,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
      className={cn(
        'w-full overflow-hidden rounded-full bg-muted',
        size === 'sm' ? 'h-1.5' : 'h-2.5',
        className,
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', TONE_MAP[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
