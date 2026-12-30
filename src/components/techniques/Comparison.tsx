import type { ReactNode } from 'react';

export function Comparison({ children }: { children: (flat: boolean) => ReactNode }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[false, true].map(flat => {
        const label = flat ? 'Versi datar' : 'Dengan teknik';
        return (
          <section key={label} aria-label={label} className="min-w-0 space-y-4 rounded-lg border bg-card p-4 sm:p-6">
            <h4 className="text-sm font-bold text-muted-foreground">{label}</h4>
            {children(flat)}
          </section>
        );
      })}
    </div>
  );
}

export function CoverArt() {
  return (
    <svg aria-hidden viewBox="0 0 160 200" className="w-full text-primary-foreground">
      <circle cx="144" cy="32" r="84" fill="currentColor" opacity=".12" />
      <path d="M0 172 Q48 120 96 156 T192 126 V200 H0Z" fill="currentColor" opacity=".18" />
      <g fill="currentColor">
        <rect x="36" y="104" width="20" height="36" rx="4" />
        <rect x="70" y="86" width="20" height="54" rx="4" />
        <rect x="104" y="62" width="20" height="78" rx="4" />
      </g>
      <path d="M36 84 70 62 82 66 116 36 M100 36H116V52" fill="none"
        stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
