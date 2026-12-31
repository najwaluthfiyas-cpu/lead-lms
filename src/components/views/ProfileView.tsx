import { useEffect, useState, type FormEvent } from 'react';
import { Award, Check, Shield, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/src/components/ui/avatar';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  canAccessEmployeeWorkspace,
  ROLE_LABELS,
  type AuthUserProfile,
  type RoleCode,
  type UserLearningInterestsPayload,
  type UserLearningSummary,
} from '@/src/shared/types';

interface ProfileViewProps {
  user: AuthUserProfile;
  onUserUpdated: (user: AuthUserProfile) => void;
}

const ROLE_BADGE_VARIANT: Record<RoleCode, 'blue' | 'cream' | 'orange'> = {
  employee: 'blue',
  learning_academy: 'cream',
  system_admin: 'orange',
};

export function ProfileView({ user, onUserUpdated }: ProfileViewProps) {
  const { notify } = useToast();
  const [fullName, setFullName] = useState(user.fullName);
  const [department, setDepartment] = useState(user.department ?? '');
  const [jobTitle, setJobTitle] = useState(user.jobTitle ?? '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [learningSummary, setLearningSummary] = useState<UserLearningSummary | null>(null);
  const [interestsData, setInterestsData] = useState<UserLearningInterestsPayload | null>(null);
  const [selectedCatIds, setSelectedCatIds] = useState<number[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [savingInterests, setSavingInterests] = useState(false);
  const hasEmployeeRole = canAccessEmployeeWorkspace(user.roles);

  useEffect(() => {
    if (!hasEmployeeRole) {
      setLearningSummary(null);
      setInterestsData(null);
      return;
    }
    let active = true;
    authFetch('/api/employee/learning-summary')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.summary) {
          setLearningSummary(data.summary as UserLearningSummary);
        }
      })
      .catch(() => {});

    authFetch('/api/employee/learning-interests')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: UserLearningInterestsPayload | null) => {
        if (active && data?.options) {
          setInterestsData(data);
          setSelectedCatIds(
            data.savedInterests
              .filter((i) => i.interestType === 'category' && i.categoryId !== null)
              .map((i) => i.categoryId!),
          );
          setSelectedTopics(
            data.savedInterests
              .filter((i) => i.interestType === 'topic' && i.topic !== null)
              .map((i) => i.topic!),
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [hasEmployeeRole, user.id]);

  const toggleCategoryInterest = (catId: number) => {
    setSelectedCatIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId],
    );
  };

  const toggleTopicInterest = (topicKey: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicKey) ? prev.filter((t) => t !== topicKey) : [...prev, topicKey],
    );
  };

  const handleSaveInterests = async () => {
    setSavingInterests(true);
    try {
      const res = await authFetch('/api/employee/learning-interests', {
        method: 'PUT',
        body: JSON.stringify({
          categoryIds: selectedCatIds,
          topics: selectedTopics,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save learning interests.');
      }
      const updated = data as UserLearningInterestsPayload;
      setInterestsData(updated);
      setSelectedCatIds(
        updated.savedInterests
          .filter((i) => i.interestType === 'category' && i.categoryId !== null)
          .map((i) => i.categoryId!),
      );
      setSelectedTopics(
        updated.savedInterests
          .filter((i) => i.interestType === 'topic' && i.topic !== null)
          .map((i) => i.topic!),
      );
      notify({
        title: 'Learning interests saved',
        description: 'Your Home recommendations and AI Learning Advisor will reflect these preferences.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Unable to save learning interests',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setSavingInterests(false);
    }
  };

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);
    setSaving(true);
    try {
      const response = await authFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: fullName.trim(),
          department: department.trim() || null,
          jobTitle: jobTitle.trim() || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile.');
      }
      onUserUpdated(data.user);
      setSavedNotice(true);
      notify({
        title: 'Profile updated',
        description: 'Your changes have been saved to PostgreSQL.',
        tone: 'success',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save profile.';
      setError(message);
      notify({
        title: 'Unable to save profile',
        description: message,
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
          Personal Account
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Profile
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isDemo ? 'Profil rekaan. Perubahan tidak disimpan dalam mode contoh.'
            : 'Manage your employee information stored in PostgreSQL. Role assignments are controlled exclusively by System Administrators.'}
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-6 bg-background/60 rounded-t-xl">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <Avatar className="h-16 w-16 ring-2 ring-white shadow-xs">
              {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
              <AvatarFallback className="text-base">{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <CardTitle className="text-xl text-foreground">{user.fullName}</CardTitle>
              <p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {user.roles.map((r) => (
                  <Badge key={r} variant={ROLE_BADGE_VARIANT[r]}>
                    {ROLE_LABELS[r]}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={120}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department / Unit</Label>
                <Input
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Not filled yet"
                  maxLength={120}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Not filled yet"
                  maxLength={120}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Organization Email</Label>
                <Input id="email" value={user.email} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="employeeCode">Employee Code</Label>
                <Input
                  id="employeeCode"
                  value={user.employeeCode ?? 'Not assigned yet'}
                  disabled
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            {savedNotice && (
              <div className="flex items-center gap-2 rounded-lg border border-[#c6e6a7] bg-success-soft px-4 py-3 text-sm text-success">
                <Check className="h-4 w-4 shrink-0" />
                <span>Your profile has been saved to PostgreSQL.</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="submit" variant="default" disabled={isDemo || saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base text-foreground">Access & Account Security</CardTitle>
              <CardDescription>
                Signed in via Google Sign-In (Firebase Authentication). Roles are enforced on every
                backend API route.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm border-t border-border pt-4">
            <div>
              <dt className="text-xs text-muted-foreground">Account ID (Unified)</dt>
              <dd className="mt-1.5 font-mono font-semibold text-foreground tabular-nums">
                #{user.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Account Status</dt>
              <dd className="mt-1.5">
                <Badge variant={user.isActive ? 'lime' : 'danger'}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Member Since</dt>
              <dd className="mt-1.5 font-semibold text-foreground tabular-nums">
                {new Date(user.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Last Sign-In</dt>
              <dd className="mt-1.5 font-semibold text-foreground tabular-nums">
                {user.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Current session'}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {hasEmployeeRole && (
        <Card variant="cream">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-secondary text-accent flex items-center justify-center">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base text-foreground">
                    {isDemo ? 'Riwayat belajar contoh' : 'Live Learning Record (PostgreSQL)'}
                  </CardTitle>
                  <CardDescription>
                    Bound to unified User ID <span className="font-mono">#{user.id}</span> across
                    both Employee and Admin workspaces.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="lime">Live DB</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm border-t border-[#E3E8F1] pt-4">
              <div>
                <dt className="text-xs text-muted-foreground">Total XP</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {learningSummary ? learningSummary.totalXp : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Completed Modules</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {learningSummary ? learningSummary.completedModules : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">In Progress</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {learningSummary ? learningSummary.inProgressModules : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Learning Streak</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {learningSummary ? `${learningSummary.streak.currentStreakWeeks} wk` : '—'}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      )}

      {hasEmployeeRole && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base text-foreground">Learning Interests</CardTitle>
                  <CardDescription>
                    {isDemo ? 'Minat belajar contoh, tanpa penyimpanan.'
                      : 'Saved to PostgreSQL and used by Employee Home recommendations and the AI Learning Advisor.'}
                  </CardDescription>
                </div>
              </div>
              <Badge variant="blue">{selectedCatIds.length + selectedTopics.length} Selected</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 border-t border-border pt-5">
            {!interestsData ? (
              <p className="text-xs text-muted-foreground">Loading available learning interests...</p>
            ) : (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Learning Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {interestsData.options.categories.map((cat) => {
                      const active = selectedCatIds.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategoryInterest(cat.id)}
                          className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-brand-blue bg-brand-blue-soft text-brand-blue-ink'
                              : 'border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Learning Interest Topics
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      Topics are generated dynamically from published LMS modules and Knowledge Hub resources
                    </span>
                  </div>

                  {interestsData.options.topics.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-4 text-xs text-muted-foreground">
                      No topic keywords are currently published on Explore Learning modules or
                      Knowledge Hub resources. Select a learning category above for now — topic
                      choices will appear here automatically once Learning Academy publishes tagged
                      materials.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {interestsData.options.categories.map((cat) => {
                        const catTopics = interestsData.options.topics.filter(
                          (t) => t.categorySlug === cat.slug || t.categoryId === cat.id,
                        );
                        if (catTopics.length === 0) return null;
                        return (
                          <div
                            key={cat.id}
                            className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-foreground">{cat.name}</p>
                              <span className="text-[11px] text-muted-foreground tabular-nums">
                                {catTopics.filter((t) => selectedTopics.includes(t.topic)).length}/
                                {catTopics.length} selected
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {catTopics.map((t) => {
                                const active = selectedTopics.includes(t.topic);
                                return (
                                  <button
                                    key={t.topic}
                                    type="button"
                                    onClick={() => toggleTopicInterest(t.topic)}
                                    aria-pressed={active}
                                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                      active
                                        ? 'border-primary bg-secondary text-accent'
                                        : 'border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                    }`}
                                  >
                                    {active && <Check className="h-3 w-3 shrink-0" />}
                                    <span>{t.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {(() => {
                    const publishedTopicKeys = new Set(
                      interestsData.options.topics.map((t) => t.topic),
                    );
                    const preservedUnavailable = interestsData.savedInterests.filter(
                      (item) =>
                        item.interestType === 'topic' &&
                        item.topic !== null &&
                        !publishedTopicKeys.has(item.topic.toLowerCase()),
                    );
                    if (preservedUnavailable.length === 0) return null;
                    return (
                      <div className="rounded-xl border border-[#E3E8F1] bg-background/70 p-3.5 space-y-2">
                        <div>
                          <p className="text-xs font-semibold text-foreground">
                            Saved Topics (Currently Not in Published Content)
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            These previously saved interests are preserved automatically. Toggle off
                            any topic you no longer want to keep.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {preservedUnavailable.map((item) => {
                            const key = item.topic!.toLowerCase();
                            const active = selectedTopics.includes(key);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleTopicInterest(key)}
                                aria-pressed={active}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                  active
                                    ? 'border-primary bg-secondary text-accent'
                                    : 'border-border bg-background text-muted-foreground line-through'
                                }`}
                              >
                                {active && <Check className="h-3 w-3 shrink-0" />}
                                <span>{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
                  <Button
                    type="button"
                    variant="default"
                    disabled={isDemo || savingInterests}
                    onClick={() => void handleSaveInterests()}
                  >
                    {savingInterests ? 'Saving...' : 'Save Learning Interests'}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
