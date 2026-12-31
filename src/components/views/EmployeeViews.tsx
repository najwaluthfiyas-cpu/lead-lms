import { useCallback, useEffect, useState } from 'react';
import { Bell, Library, MessageSquare, RefreshCw, Sparkles } from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import type { EmployeeNotificationsData, NotificationEventSummary } from '@/src/shared/types';

function formatShortDate(iso: string | null): string {
  if (!iso) return 'Recently';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function NotificationsView({
  onOpenModule,
}: {
  onOpenModule?: (moduleId: number) => void;
}) {
  const { notify } = useToast();
  const [inbox, setInbox] = useState<EmployeeNotificationsData | null>(null);
  const [events, setEvents] = useState<NotificationEventSummary[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [inboxRes, evtRes] = await Promise.all([
        authFetch('/api/employee/notifications'),
        authFetch('/api/reference/notifications'),
      ]);
      const inboxJson = await inboxRes.json();
      if (!inboxRes.ok) {
        throw new Error(inboxJson.error || 'Failed to load notifications.');
      }
      setInbox(inboxJson.notifications as EmployeeNotificationsData);
      if (evtRes.ok) {
        const evtJson = await evtRes.json();
        if (evtJson?.events) setEvents(evtJson.events as NotificationEventSummary[]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (notificationId: number) => {
    try {
      const res = await authFetch(`/api/employee/notifications/${notificationId}/read`, {
        method: 'POST',
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { error?: string } | null;
        notify({
          title: 'Unable to update alert',
          description: json?.error || 'Please try again.',
          tone: 'error',
        });
        return;
      }
      setInbox((prev) => {
        if (!prev) return prev;
        const nextItems = prev.items.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item,
        );
        return {
          ...prev,
          unreadCount: nextItems.filter((i) => !i.isRead).length,
          items: nextItems,
        };
      });
    } catch {
      notify({
        title: 'Unable to update alert',
        description: 'Please try again.',
        tone: 'error',
      });
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await authFetch('/api/employee/notifications/read-all', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to mark notifications as read.');
      }
      setInbox((prev) =>
        prev
          ? {
              ...prev,
              unreadCount: 0,
              items: prev.items.map((item) => ({ ...item, isRead: true })),
            }
          : prev,
      );
      notify({
        title: 'All caught up',
        description: 'All unread notifications have been marked as read.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setMarkingAll(false);
    }
  };

  const mechanismLabel: Record<string, string> = {
    in_app: 'In-App',
    weekly_digest: 'Weekly Digest',
    reinforcement: 'Learning Reinforcement',
    event_email: 'Event-Triggered Email',
  };

  const visibleItems = (inbox?.items ?? []).filter((item) =>
    filter === 'unread' ? !item.isRead : true,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Activity & Alerts
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isDemo ? 'Notifikasi rekaan. Status dibaca kembali seperti semula saat halaman dimuat ulang.'
              : 'Real-time in-app alerts generated automatically when modules are published, completed, or when you reach weekly learning streak milestones.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="lime">{isDemo ? 'Contoh' : 'Live PostgreSQL'}</Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadNotifications()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadNotifications()}>
            Retry
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CardTitle className="text-base text-foreground">Your Inbox</CardTitle>
              {(inbox?.unreadCount ?? 0) > 0 && (
                <Badge variant="orange" className="tabular-nums">
                  {inbox!.unreadCount} unread
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
                {(['all', 'unread'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      filter === tab
                        ? 'bg-card text-brand-blue-ink shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab === 'all'
                      ? `All (${inbox?.items.length ?? 0})`
                      : `Unread (${inbox?.unreadCount ?? 0})`}
                  </button>
                ))}
              </div>
              {(inbox?.unreadCount ?? 0) > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={markingAll}
                  onClick={() => void handleMarkAllRead()}
                >
                  {markingAll ? 'Updating...' : 'Mark all as read'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {loading && !inbox ? (
            <LoadingState label={isDemo ? 'Memuat notifikasi contoh…' : 'Loading your notifications from PostgreSQL...'} rows={3} />
          ) : visibleItems.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Bell}
                title={filter === 'unread' ? 'No unread notifications' : 'Your inbox is empty'}
                description={
                  filter === 'unread'
                    ? 'You have read every notification in your inbox.'
                    : 'Notifications will appear automatically when new modules are published, when you complete a module, or when you hit a streak milestone.'
                }
                action={
                  filter === 'unread' ? (
                    <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                      View All Notifications
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            visibleItems.map((item) => (
              <div
                key={item.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                  item.isRead ? 'hover:bg-muted/20' : 'bg-background/30 hover:bg-background/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                      item.isRead ? 'bg-border' : 'bg-primary'
                    }`}
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-brand-blue-ink">
                        {item.category}
                      </span>
                      <Badge variant="neutral">
                        {mechanismLabel[item.deliveryMechanism] ?? item.deliveryMechanism}
                      </Badge>
                      {!item.isRead && <Badge variant="orange">Unread</Badge>}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                    {formatShortDate(item.createdAt)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.relatedModuleId && onOpenModule && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenModule(item.relatedModuleId!)}
                      >
                        Open Module
                      </Button>
                    )}
                    {!item.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleMarkRead(item.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {!isDemo && <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base text-foreground">
                Configured Notification Events (PostgreSQL)
              </CardTitle>
              <CardDescription>
                Supports Personalized Learning Digest (weekly), Learning Reinforcement, and
                Event-triggered Email delivery.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading && events.length === 0 ? (
            <LoadingState label="Loading notification schema..." rows={4} />
          ) : events.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">No notification events found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Event Title</th>
                    <th className="py-3 px-6 font-semibold">Delivery Mechanism</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {events.map((evt) => (
                    <tr key={evt.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-foreground whitespace-nowrap">
                        {evt.category}
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">{evt.title}</td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <Badge variant="blue">
                          {mechanismLabel[evt.deliveryMechanism] ?? evt.deliveryMechanism}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>}
    </div>
  );
}

export function UpcomingModulePlaceholder({
  route,
}: {
  route: 'knowledge-hub' | 'community' | 'ai-companion';
}) {
  const meta = {
    'knowledge-hub': {
      title: 'Knowledge Hub',
      icon: Library,
      badge: 'Library Workspace',
      summary:
        'Curated reference playbooks, job aids, and searchable organizational learning articles will be connected here in the next phase.',
    },
    community: {
      title: 'Learning Community',
      icon: MessageSquare,
      badge: 'Peer Learning',
      summary:
        'Peer discussions, cohort reflections, and mentor Q&A linked to Community Interaction notifications are reserved for this workspace.',
    },
    'ai-companion': {
      title: 'AI Learning Companion',
      icon: Sparkles,
      badge: 'Guided Reflection',
      summary:
        'Server-side guided learning reflection and study assistance will be added once module content and evaluation flows are enabled.',
    },
  }[route];

  const Icon = meta.icon;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="cream">{meta.badge}</Badge>
          <span className="text-xs text-muted-foreground">Scheduled for next stage</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {meta.title}
        </h2>
      </div>
      <Card>
        <CardContent className="p-8 space-y-4">
          <div className="h-12 w-12 rounded-xl bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-sm text-foreground leading-relaxed">{meta.summary}</p>
          <div className="rounded-xl bg-background border border-[#E3E8F1] px-4 py-3 text-xs text-muted-foreground">
            Navigation routing and RBAC access checks are already active. No mock actions are wired
            to this screen yet.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
