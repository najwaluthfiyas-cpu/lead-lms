import { useState } from 'react';
import { ArrowRight, BookOpen, ShieldCheck, Users } from 'lucide-react';
import loginCampusStudio from '@/src/assets/images/login_campus_studio_1798081429045.jpg';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { LeadLogo } from '@/src/components/brand/LeadLogo';
import { signInWithGoogle } from '@/src/lib/firebase';

interface LoginPageProps {
  externalError?: string | null;
}

export function LoginPage({ externalError }: LoginPageProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message.replace(/^Firebase:\s*/, '')
          : 'Unable to complete Google sign-in. Please try again.';
      setLocalError(message);
    } finally {
      setSigningIn(false);
    }
  };

  const displayError = localError || externalError;

  return (
    <div className="min-h-screen w-full bg-background flex flex-col lg:grid lg:grid-cols-12 items-stretch">
      {/* Left: Warm, Editorial Welcome & Sign-In Column */}
      <div className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-20 bg-card border-b lg:border-b-0 lg:border-r border-border">
        <div className="flex items-center justify-between gap-4">
          <LeadLogo />
          <Badge variant="cream">Corporate Academy</Badge>
        </div>

        <div className="my-12 lg:my-0 max-w-md w-full mx-auto lg:mx-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-3">
            Learning & Development Platform
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            Grow practical skills across every team.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Sign in with your organization Google account to access your assigned learning
            paths, competency modules, and workspace tools governed by your role.
          </p>

          <div className="mt-8 space-y-4">
            <Button
              size="lg"
              variant="default"
              className="w-full justify-between h-12 px-5 shadow-sm"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/95">
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 5.04c1.66 0 3.16.57 4.34 1.69l3.25-3.25C17.62 1.64 15.05.5 12 .5 7.42.5 3.47 3.14 1.54 6.97l3.79 2.94C6.23 7.15 8.88 5.04 12 5.04z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.94 3.71-8.7z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.33 14.09a7.17 7.17 0 0 1 0-4.18L1.54 6.97A11.5 11.5 0 0 0 .5 12c0 1.85.44 3.6 1.04 5.03l3.79-2.94z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23.5c3.24 0 5.95-1.07 7.93-2.91l-3.71-2.88c-1.07.72-2.44 1.15-4.22 1.15-3.12 0-5.77-2.11-6.67-4.94l-3.79 2.94C3.47 20.86 7.42 23.5 12 23.5z"
                    />
                  </svg>
                </span>
                <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
              </span>
              <ArrowRight className="h-4 w-4 opacity-90" />
            </Button>

            {displayError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive"
              >
                {displayError}
              </div>
            )}

            <p className="text-xs text-muted-foreground leading-relaxed">
              Authentication is verified via Firebase Authentication. Role access
              (Employee, Learning Academy, System Admin) is strictly validated by the
              PostgreSQL backend.
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-5">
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
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFF0DC] via-[#E3E8F1] to-[#bfdbfe]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#263238]/85 via-[#263238]/28 to-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-end p-8 sm:p-12 lg:p-16 text-white">
          <div className="max-w-lg rounded-2xl bg-[#263238]/45 backdrop-blur-md border border-white/15 p-6 sm:p-7">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-success px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Structured Learning Governance
            </span>
            <h2 className="mt-3 font-display text-2xl sm:text-[26px] font-bold leading-snug text-white">
              One friendly platform for employee growth, curriculum design, and learning analytics.
            </h2>
            <p className="mt-2.5 text-sm text-white/85 leading-relaxed">
              Completion tracks mandatory stages, required worksheets, and evaluations—while
              end-of-module feedback remains optional.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
