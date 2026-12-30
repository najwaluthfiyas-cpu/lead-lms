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
