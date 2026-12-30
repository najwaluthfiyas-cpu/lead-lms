import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookMarked,
  ClipboardCheck,
  Database,
  FolderKanban,
  MonitorPlay,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { useToast } from '@/src/components/ui/toast';
import { DEMO_ADMIN_COMPLETION_TREND } from '@/src/data/demoData';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  ROLE_LABELS,
  type AdminUserRow,
  type AuditLogRow,
  type AuthUserProfile,
  type HealthStatus,
  type NotificationEventSummary,
  type RoleCode,
  type UserLearningSummary,
  type XpRuleSummary,
} from '@/src/shared/types';
import type { AdminRoute } from '@/src/components/layout/AppShell';

interface OverviewSummary {
  registeredUsers: number | null;
  activeRoles: number | null;
  configuredXpRules: number;
  notificationEventTypes: number;
  configuredLevels: number;
}

const ROLE_BADGE_VARIANT: Record<RoleCode, 'blue' | 'cream' | 'orange'> = {
  employee: 'blue',
  learning_academy: 'cream',
  system_admin: 'orange',
};

export function AdminDashboardView({
  currentUser,
  onNavigate,
}: {
  currentUser: AuthUserProfile;
  onNavigate: (route: AdminRoute) => void;
}) {
  const isSystemAdmin = currentUser.roles.includes('system_admin');
  const [summary, setSummary] = useState<OverviewSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authFetch('/api/admin/overview')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load overview.');
        return data.summary as OverviewSummary;
      })
      .then((sum) => {
        if (active) setSummary(sum);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load overview.');
      });
    return () => {
      active = false;
    };
  }, []);

  const maxRate = Math.max(...DEMO_ADMIN_COMPLETION_TREND.map((d) => d.rate));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
            Academy & Administration
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Admin Dashboard
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live PostgreSQL governance counts paired with clearly labeled DEMO trend previews.
          </p>
        </div>
        {isSystemAdmin && (
          <Button variant="default" onClick={() => onNavigate('user-management')}>
            <Users className="h-4 w-4" />
            <span>Manage Users</span>
          </Button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {/* Live PostgreSQL Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Registered Users (Live DB)</p>
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground tabular-nums">
            {summary && summary.registeredUsers !== null ? summary.registeredUsers : '—'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isSystemAdmin ? 'Synced with Firebase Auth' : 'System Admin only'}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">RBAC Roles (Live DB)</p>
            <div className="h-8 w-8 rounded-lg bg-secondary text-accent flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground tabular-nums">
            {summary && summary.activeRoles !== null ? summary.activeRoles : '—'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isSystemAdmin ? 'Employee · Academy · Admin' : 'System Admin only'}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">3.3.9 Base XP Rules</p>
            <div className="h-8 w-8 rounded-lg bg-success-soft text-success flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground tabular-nums">
            {summary ? summary.configuredXpRules : '—'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Light 50 · Standard 100 · Extended 150</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Notification Events</p>
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground tabular-nums">
            {summary ? summary.notificationEventTypes : '—'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">3 delivery mechanisms defined</p>
        </Card>
      </div>

      {/* DEMO Analytics Preview + Governance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base text-foreground">Completion Rate Trend</CardTitle>
                <CardDescription>
                  Monthly corporate learning completion shell preview.
                </CardDescription>
              </div>
              <Badge variant="blue">DEMO · Sample data</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-48 pt-4">
              {DEMO_ADMIN_COMPLETION_TREND.map((item, idx) => (
                <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full">
                  <div className="flex-1 w-full flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-colors ${
                        idx === DEMO_ADMIN_COMPLETION_TREND.length - 1
                          ? 'bg-primary hover:bg-accent'
                          : 'bg-brand-blue/85 hover:bg-brand-blue'
                      }`}
                      style={{ height: `${Math.round((item.rate / maxRate) * 100)}%` }}
                      title={`${item.month}: ${item.rate}% (DEMO)`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-mono font-semibold text-foreground tabular-nums">
                      {item.rate}%
                    </p>
                    <p className="text-[11px] text-muted-foreground">{item.month}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card variant="cream" className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base text-foreground">Foundation Safeguards</CardTitle>
            <CardDescription>
              Architectural rules active in the PostgreSQL schema.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="pb-3.5 border-b border-[#E3E8F1]">
              <p className="font-semibold text-foreground">Level Thresholds</p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums leading-relaxed">
                {summary?.configuredLevels ?? 0} configured. Intentionally blank until official
                3.3.9 thresholds are approved.
              </p>
            </div>
            <div className="pb-3.5 border-b border-[#E3E8F1]">
              <p className="font-semibold text-foreground">Idempotent XP Transactions</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Database unique constraint on <span className="font-mono">idempotency_key</span>{' '}
                prevents duplicate XP awards.
              </p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Optional End-of-Module Feedback</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Database check constraint ensures <span className="font-mono">feedback_is_mandatory</span>{' '}
                remains false.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function UserManagementView({ currentUser }: { currentUser: AuthUserProfile }) {
  const { notify } = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<RoleCode[]>([]);
  const [saving, setSaving] = useState(false);
  const [inspectingUser, setInspectingUser] = useState<AdminUserRow | null>(null);
  const [inspectSummary, setInspectSummary] = useState<UserLearningSummary | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  const isSystemAdmin = currentUser.roles.includes('system_admin');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/users');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load users.');
      setUsers(data.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const openRoleDialog = (user: AdminUserRow) => {
    setEditingUser(user);
    setSelectedRoles([...user.roles]);
  };

  const openLearningDialog = async (user: AdminUserRow) => {
    setInspectingUser(user);
    setInspectSummary(null);
    setInspectLoading(true);
    try {
      const res = await authFetch(`/api/admin/users/${user.id}/learning-summary`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load learning summary.');
      setInspectSummary(data.summary as UserLearningSummary);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to fetch learning summary.';
      notify({ title: 'Unable to load learning record', description: message, tone: 'error' });
    } finally {
      setInspectLoading(false);
    }
  };

  const toggleRole = (code: RoleCode) => {
    setSelectedRoles((prev) =>
      prev.includes(code) ? prev.filter((r) => r !== code) : [...prev, code],
    );
  };

  const saveRoles = async () => {
    if (!editingUser || selectedRoles.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/users/${editingUser.id}/roles`, {
        method: 'PUT',
        body: JSON.stringify({ roles: selectedRoles }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update roles.');
      const updatedEmail = editingUser.email;
      setEditingUser(null);
      notify({
        title: 'Roles updated',
        description: `RBAC assignments saved for ${updatedEmail}.`,
        tone: 'success',
      });
      await loadUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Role update failed.';
      setError(message);
      notify({ title: 'Role update failed', description: message, tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
            Access Governance
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            User Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live directory from PostgreSQL.{' '}
            {isSystemAdmin
              ? 'Changes to RBAC roles are validated server-side and recorded in audit logs. Users cannot modify their own roles.'
              : 'Access restricted to System Admin.'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadUsers} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <LoadingState label="Loading users from PostgreSQL..." rows={4} />
          ) : users.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users registered yet"
              description="Users will appear here automatically after signing in with Google."
              className="border-0 shadow-none"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">User</th>
                    <th className="py-3 px-4 font-semibold">Department</th>
                    <th className="py-3 px-4 font-semibold">Assigned Roles</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    {isSystemAdmin && <th className="py-3 px-6 font-semibold text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground">{u.fullName}</p>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            #{u.id}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground">{u.department || '—'}</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {u.roles.map((r) => (
                            <Badge key={r} variant={ROLE_BADGE_VARIANT[r]}>
                              {ROLE_LABELS[r]}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={u.isActive ? 'lime' : 'danger'}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      {isSystemAdmin && (
                        <td className="py-4 px-6 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void openLearningDialog(u)}
                            >
                              Learning Record
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={u.id === currentUser.id}
                              title={
                                u.id === currentUser.id
                                  ? 'You cannot modify your own roles via the browser.'
                                  : undefined
                              }
                              onClick={() => openRoleDialog(u)}
                            >
                              {u.id === currentUser.id ? 'Own Account' : 'Edit Roles'}
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card variant="blue" className="p-4">
        <p className="text-xs text-brand-blue-ink leading-relaxed">
          <span className="font-semibold">Multi-role governance:</span> Users cannot modify their
          own roles through the frontend or API. To grant dual-workspace access (for example,
          adding <span className="font-mono">employee</span> to the primary System Admin account),
          use the audited server-side CLI script{' '}
          <span className="font-mono">npm run rbac:grant -- --email=&lt;email&gt; --role=employee</span>.
        </p>
      </Card>

      <Dialog
        open={Boolean(inspectingUser)}
        onOpenChange={(open) => !open && setInspectingUser(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unified Learning Record</DialogTitle>
            <DialogDescription>
              Live PostgreSQL record for {inspectingUser?.fullName} (User ID{' '}
              <span className="font-mono">#{inspectingUser?.id}</span>). The same ID powers both
              Employee and Admin workspaces.
            </DialogDescription>
          </DialogHeader>
          {inspectLoading ? (
            <LoadingState label="Loading learning record..." rows={2} className="px-0 py-2" />
          ) : inspectSummary ? (
            <dl className="grid grid-cols-2 gap-4 py-2 text-sm">
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">Total XP</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {inspectSummary.totalXp}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">Current Streak</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {inspectSummary.streak.currentStreakWeeks} wk
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">Completed Modules</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {inspectSummary.completedModules}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <dt className="text-xs text-muted-foreground">In Progress</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
                  {inspectSummary.inProgressModules}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground py-2">No summary data available.</p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInspectingUser(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingUser)} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Role Assignments</DialogTitle>
            <DialogDescription>
              Assign RBAC roles for {editingUser?.fullName} ({editingUser?.email}). Every change
              is written to <span className="font-mono">audit_logs</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {(['employee', 'learning_academy', 'system_admin'] as RoleCode[]).map((role) => {
              const checked = selectedRoles.includes(role);
              return (
                <label
                  key={role}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                    checked
                      ? 'border-brand-blue bg-brand-blue-soft/60'
                      : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRole(role)}
                    className="mt-1 h-4 w-4 accent-[#11468F]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{ROLE_LABELS[role]}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {role === 'employee'
                        ? 'Accesses learning workspace, modules, and personal progress.'
                        : role === 'learning_academy'
                          ? 'Manages modules, curriculum, evaluations, and analytics.'
                          : 'Full RBAC, user governance, and system configuration access.'}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button
              variant="default"
              disabled={saving || selectedRoles.length === 0}
              onClick={saveRoles}
            >
              {saving ? 'Saving...' : 'Save Roles'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function GamificationConfigView() {
  const [rules, setRules] = useState<XpRuleSummary[]>([]);
  const [configuredLevels, setConfiguredLevels] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authFetch('/api/reference/gamification')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setRules(data.rules ?? []);
          setConfiguredLevels(data.configuredLevelsCount ?? 0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const tierVariant = (tier: string | null): 'lime' | 'blue' | 'orange' | 'neutral' => {
    if (tier === 'light') return 'lime';
    if (tier === 'standard') return 'blue';
    if (tier === 'extended') return 'orange';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
          Progression Rules
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Gamification Configuration
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Single source of truth: Tab workflow{' '}
          <span className="font-semibold text-foreground">
            3.3.9 Gamification & Learning Progress
          </span>
          .
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-success-soft text-success flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base text-foreground">Base XP Rules (PostgreSQL)</CardTitle>
              <CardDescription>
                Base XP is awarded once after all mandatory completion requirements are fulfilled.
                Duplicate awards are blocked at the database level.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingState label="Loading XP rules..." rows={3} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Rule Code</th>
                    <th className="py-3 px-4 font-semibold">Tier</th>
                    <th className="py-3 px-4 font-semibold">Award Type</th>
                    <th className="py-3 px-6 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rules.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-mono text-xs font-semibold text-foreground">
                          {r.ruleCode}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground max-w-xl">
                          {r.description}
                        </p>
                      </td>
                      <td className="py-4 px-4 capitalize">
                        <Badge variant={tierVariant(r.learningTier)}>
                          {r.learningTier ?? 'General'}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 capitalize text-muted-foreground">{r.awardType}</td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-accent tabular-nums">
                        {r.xpAmount} XP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card variant="cream">
          <CardHeader>
            <CardTitle className="text-base text-foreground">Level Thresholds</CardTitle>
            <CardDescription>
              Configured levels in database:{' '}
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {configuredLevels}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed">
            Threshold values are intentionally left unpopulated so no fabricated numbers are
            introduced. Official thresholds from 3.3.9 will be entered in the next configuration
            stage.
          </CardContent>
        </Card>

        <Card variant="blue">
          <CardHeader>
            <CardTitle className="text-base text-foreground">Learning Streak & Bonus XP</CardTitle>
            <CardDescription>Rule boundaries enforced in schema architecture.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2 leading-relaxed">
            <p>
              Weekly streak requires at least one qualifying learning activity per ISO week and
              tracks consecutive active weeks.
            </p>
            <p>
              Bonus XP applies exclusively to optional activities explicitly marked eligible.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function NotificationManagementView() {
  const [events, setEvents] = useState<NotificationEventSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authFetch('/api/reference/notifications')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.events) setEvents(data.events);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
          Communication Schema
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Notification Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Foundation schema for the 9 event categories and 3 delivery mechanisms (delivery workers
          deferred to a later phase).
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </div>
            <CardTitle className="text-base text-foreground">
              Registered Event Types (Live DB)
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingState label="Loading events..." rows={4} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Description</th>
                    <th className="py-3 px-6 font-semibold">Delivery Mechanism</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {events.map((evt) => (
                    <tr key={evt.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-foreground whitespace-nowrap">
                        {evt.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted-foreground max-w-lg leading-relaxed">
                        {evt.description}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <Badge variant="blue">{evt.deliveryMechanism}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function SystemSettingsView() {
  const { notify } = useToast();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [checking, setChecking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDiagnostics = useCallback(async () => {
    setChecking(true);
    setError(null);
    try {
      const [healthRes, logsRes] = await Promise.all([
        isDemo ? authFetch('/api/health') : fetch('/api/health'),
        authFetch('/api/admin/audit-logs'),
      ]);
      if (isDemo && !healthRes.ok) {
        throw new Error((await healthRes.json()).error || 'Status sistem tidak tersedia.');
      }
      const healthData = (await healthRes.json()) as HealthStatus;
      setHealth(healthData);
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogs(logsData.logs ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load system diagnostics.');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void loadDiagnostics();
  }, [loadDiagnostics]);

  const handleSyncReference = async () => {
    setSyncing(true);
    setNotice(null);
    setError(null);
    try {
      const res = await authFetch('/api/admin/reference/sync', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sync failed.');
      const msg = 'Roles, 3.3.9 XP rules, and notification events synchronized.';
      setNotice(msg);
      notify({ title: 'Reference data synced', description: msg, tone: 'success' });
      await loadDiagnostics();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sync failed.';
      setError(message);
      notify({ title: 'Sync failed', description: message, tone: 'error' });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
            Platform Operations
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            System Settings
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Backend health check, Cloud SQL PostgreSQL connectivity, and administrative audit trail.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadDiagnostics} disabled={checking}>
            <Activity className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Checking...' : 'Check Health'}</span>
          </Button>
          <Button variant="default" size="sm" onClick={handleSyncReference} disabled={syncing}>
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Reference Data'}</span>
          </Button>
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

      {notice && (
        <div className="rounded-lg border border-[#c6e6a7] bg-success-soft px-4 py-3 text-sm text-success">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">PostgreSQL Connection</span>
            <div className="h-8 w-8 rounded-lg bg-success-soft text-success flex items-center justify-center">
              <Database className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-xl font-bold text-foreground">
            {health ? (health.database.connected ? 'Connected' : 'Unavailable') : checking ? 'Checking...' : 'Unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {health?.database.latencyMs !== undefined
              ? `Query latency: ${health.database.latencyMs} ms`
              : 'Via /api/health endpoint'}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Authentication Provider
            </span>
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-xl font-bold text-foreground">Firebase Auth</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Google Sign-In with backend token verification
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Audit Entries</span>
            <div className="h-8 w-8 rounded-lg bg-secondary text-accent flex items-center justify-center">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-xl font-bold text-foreground tabular-nums">
            {logs.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Latest 50 administrative events</p>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base text-foreground">Audit Logs (PostgreSQL)</CardTitle>
          <CardDescription>
            Tracks registrations, RBAC role updates, and system reference synchronizations.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {logs.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No audit entries yet"
              description="Administrative actions will be logged automatically in PostgreSQL."
              className="border-0 shadow-none"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Action</th>
                    <th className="py-3 px-4 font-semibold">Resource</th>
                    <th className="py-3 px-4 font-semibold">Actor</th>
                    <th className="py-3 px-6 font-semibold text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-3.5 px-6 font-mono text-xs font-semibold text-foreground whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted-foreground whitespace-nowrap">
                        {log.resourceType}
                        {log.resourceId ? ` #${log.resourceId}` : ''}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted-foreground">
                        {log.actorEmail || 'System'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminPlaceholderView({
  route,
}: {
  route:
    | 'content-management'
    | 'module-management'
    | 'learning-evaluation'
    | 'activity-monitoring'
    | 'learning-analytics';
}) {
  const map = {
    'content-management': {
      title: 'Learning Content Management',
      icon: FolderKanban,
      badge: 'Content Authoring',
      desc: 'Authoring and organizing learning assets, media, and module categories stored in module_categories.',
    },
    'module-management': {
      title: 'Module Management',
      icon: BookMarked,
      badge: 'Curriculum Structure',
      desc: 'Configure Light/Standard/Extended modules, required stages, worksheets, and mandatory evaluation rules (with optional end-of-module feedback).',
    },
    'learning-evaluation': {
      title: 'Learning Evaluation',
      icon: ClipboardCheck,
      badge: 'Assessments',
      desc: 'Manage mandatory assessments, worksheet review queues, and completion verification rules.',
    },
    'activity-monitoring': {
      title: 'Learning Activity Monitoring',
      icon: MonitorPlay,
      badge: 'Activity Feed',
      desc: 'Audit qualifying learning activities feeding weekly streaks and idempotent XP awards.',
    },
    'learning-analytics': {
      title: 'Learning Analytics',
      icon: BarChart3,
      badge: 'Reporting',
      desc: 'Cross-department completion, competency coverage, and engagement reporting backed by PostgreSQL.',
    },
  }[route];

  const Icon = map.icon;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="cream">{map.badge}</Badge>
          <span className="text-xs text-muted-foreground">Scheduled for next stage</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {map.title}
        </h2>
      </div>
      <Card>
        <CardContent className="p-8 space-y-4">
          <div className="h-12 w-12 rounded-xl bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-sm text-foreground leading-relaxed">{map.desc}</p>
          <div className="rounded-xl bg-background border border-[#E3E8F1] px-4 py-3 text-xs text-muted-foreground">
            The underlying PostgreSQL tables and RBAC middleware are active. Full CRUD workflows
            will be implemented in subsequent milestones.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
