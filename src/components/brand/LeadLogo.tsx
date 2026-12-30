import { cn } from '@/src/lib/utils';

interface LeadLogoProps {
  className?: string;
  compact?: boolean;
}

export function LeadLogo({ className, compact = false }: LeadLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0', className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="30" height="30" rx="9" fill="#F97316" />
        <path
          d="M9 8.5V21.5H20.5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="10.5" r="3.2" fill="#A3D977" />
      </svg>
      {!compact && (
        <span className="font-display text-[17px] font-bold tracking-tight text-foreground">
          LEAD <span className="text-brand-orange-ink">LMS</span>
        </span>
      )}
    </span>
  );
}
