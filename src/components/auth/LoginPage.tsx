import { useState } from 'react';
import { BookOpen, ShieldCheck, Users } from 'lucide-react';
import loginCampusStudio from '@/src/assets/images/login_campus_studio_1798081429045.jpg';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { LeadLogo } from '@/src/components/brand/LeadLogo';
import { AccessForm } from './AccessForm';
import type { AccessCode } from '@/src/shared/types';

export function LoginPage({ access, retry }: { retry: () => void; access: AccessCode | 'UNAVAILABLE' | null }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col lg:grid lg:grid-cols-12 items-stretch">
      {/* Left: Warm, Editorial Welcome & Sign-In Column */}
      <div className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-20 bg-card border-b lg:border-b-0 lg:border-r border-border">
        <div className="flex items-center justify-between gap-4">
          <LeadLogo />
          <Badge variant="cream">Corporate Academy</Badge>
        </div>

        <div className="my-8 max-w-md w-full mx-auto lg:mx-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-3">
            Learning & Development Platform
          </p>
          <AccessForm key={access ?? "signed-out"} access={access} retry={retry} />

          <div className="mt-6 pt-6 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <div className="h-8 w-8 rounded-lg bg-secondary text-accent flex items-center justify-center">
                <BookOpen className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-foreground pt-1">Structured Paths</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Light, Standard, and Extended tiers aligned to 3.3.9.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="h-8 w-8 rounded-lg bg-success-soft text-success flex items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-foreground pt-1">RBAC Security</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Server-enforced permissions backed by PostgreSQL.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-foreground pt-1">Three Roles</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Tailored workspaces for learners and administrators.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>LEAD LMS Platform</span>
          <span>Google Cloud Ready</span>
        </div>
      </div>

      {/* Right: Sunlit Studio Photography with Warm Dark Scrim */}
      <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-screen overflow-hidden bg-secondary">
        {!imgFailed ? (
          <img
            src={loginCampusStudio}
            alt="Sunlit modern corporate learning studio with warm oak tables and bright workspace"
            loading="lazy"
            width={960} height={1080}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-secondary" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/30 to-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-end p-8 sm:p-12 lg:p-16 text-white">
          <div className="max-w-lg rounded-2xl bg-primary/85 backdrop-blur-md border border-white/15 p-6 sm:p-7">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-success px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Structured Learning Governance
            </span>
            <h2 className="mt-3 font-display text-2xl sm:text-[26px] font-bold leading-snug text-white">
              One friendly platform for employee growth, curriculum design, and learning analytics.
            </h2>
            <p className="mt-2.5 text-sm text-white/85 leading-relaxed">
              Each module shows which stages, worksheets, evaluations, and feedback are required.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
