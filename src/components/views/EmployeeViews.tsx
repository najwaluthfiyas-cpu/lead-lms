import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Library, MessageSquare, RefreshCw, Sparkles } from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import { notificationGroups } from '@/src/lib/notificationGroups';
import type { HomeNotificationItem, EmployeeNotificationsData, NotificationEventSummary } from '@/src/shared/types';

interface NotificationActions {
  onOpenModule: (id: number) => void;
  onNavigate: (hash: string) => void;
}

function destination(item: HomeNotificationItem, actions: NotificationActions) {
  const { relatedModuleId, destination: target } = item;
  if (relatedModuleId) return { label: 'Buka modul', open: () => actions.onOpenModule(relatedModuleId) };
  if (target?.type === 'post') return { label: 'Buka diskusi', open: () => actions.onNavigate('#/community/' + target.id) };
  if (target?.type === 'resource') return { label: 'Buka materi', open: () => actions.onNavigate('#/knowledge-hub/' + target.id) };
  if (target?.type === 'explore') return { label: 'Jelajahi modul', open: () => actions.onNavigate('#/explore') };
}

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export function NotificationsView(actions: NotificationActions) {
  const { notify } = useToast();
  const [inbox, setInbox] = useState<EmployeeNotificationsData | null>(null);
  const [events, setEvents] = useState<NotificationEventSummary[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [marking, setMarking] = useState<number | 'all' | null>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const request = useRef(0);

  const loadNotifications = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setError(null);
    try {
      const response = await authFetch('/api/employee/notifications');
      if (!response.ok) throw new Error();
      const { notifications } = await response.json();
      if (!Array.isArray(notifications?.items)) throw new Error();
      if (current === request.current) setInbox(notifications);
    } catch {
      if (current === request.current) setError('Notifikasi gagal dimuat.');
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
    if (!isDemo) {
      void authFetch('/api/reference/notifications')
        .then(response => response.ok ? response.json() : null)
        .then(data => setEvents(data?.events ?? []))
        .catch(() => setEvents([]));
    }
    return () => { request.current++; };
  }, [loadNotifications]);

  async function markRead(id: number | 'all') {
    if (marking !== null || loading) return;
    setMarking(id);
    try {
      const path = id === 'all' ? 'read-all' : id + '/read';
      const response = await authFetch('/api/employee/notifications/' + path, { method: 'POST' });
      if (!response.ok) throw new Error();
      setInbox(previous => {
        if (!previous) return previous;
        const items = previous.items.map(item => id === 'all' || id === item.id ? { ...item, isRead: true } : item);
        return { ...previous, items, unreadCount: items.filter(item => !item.isRead).length };
      });
      filterButton.current?.focus();
      notify({ title: id === 'all' ? 'Semua notifikasi sudah dibaca' : 'Notifikasi ditandai dibaca', tone: 'success' });
    } catch {
      notify({ title: 'Status belum berubah. Coba lagi.', tone: 'error' });
    } finally {
      setMarking(null);
    }
  }

  const mechanismLabel: Record<string, string> = {
    in_app: 'In-App',
    weekly_digest: 'Weekly Digest',
    reinforcement: 'Learning Reinforcement',
    event_email: 'Event-Triggered Email',
  };

  const groups = notificationGroups((inbox?.items ?? []).filter(item => filter === 'all' || !item.isRead));
  const unread = inbox?.unreadCount ?? 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-primary">Notifications</h2>
          {isDemo && <p className="text-sm text-muted-foreground">Contoh · Status dibaca diatur ulang saat halaman dimuat ulang.</p>}
        </div>
        <Button variant="outline" disabled={loading || marking !== null} onClick={loadNotifications}>
          <RefreshCw className="size-4" />Muat ulang
        </Button>
      </header>
      {loading ? <LoadingState label="Memuat notifikasi…" /> : error ? (
        <EmptyState icon={Bell} title={error} description="Periksa koneksi lalu muat ulang."
          action={<Button onClick={loadNotifications}>Coba lagi</Button>} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label="Filter notifikasi" className="flex flex-wrap gap-1">
              <Button variant={filter === 'all' ? 'default' : 'outline'} aria-pressed={filter === 'all'}
                ref={filter === 'all' ? filterButton : undefined} onClick={() => setFilter('all')}>Semua</Button>
              <Button variant={filter === 'unread' ? 'default' : 'outline'} aria-pressed={filter === 'unread'}
                ref={filter === 'unread' ? filterButton : undefined} onClick={() => setFilter('unread')}>
                Belum dibaca ({unread})
              </Button>
            </div>
            {unread > 0 && <Button variant="ghost" disabled={marking !== null} onClick={() => markRead('all')}>
              Tandai semua dibaca
            </Button>}
          </div>
          {!groups.length && <EmptyState icon={Bell}
            title={filter === 'unread' ? 'Semua notifikasi sudah dibaca' : 'Belum ada notifikasi'}
            description={filter === 'unread' ? 'Pilih Semua untuk melihat pesan sebelumnya.' : 'Kabar tentang kegiatan belajar akan muncul di sini.'} />}
          {groups.map(group => (
            <section key={group.label} className="space-y-3">
              <h3 className="font-display text-lg font-semibold text-primary">{group.label}</h3>
              <Card>
                <ul className="divide-y divide-border">
                  {group.items.map(item => {
                    const link = destination(item, actions);
                    return (
                      <li key={item.id} className="space-y-2 p-4 [overflow-wrap:anywhere] sm:p-5">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          {!item.isRead && <span className="font-semibold text-destructive">Belum dibaca</span>}
                          <time dateTime={item.createdAt}>
                            {Number.isFinite(Date.parse(item.createdAt)) ? dateFormat.format(new Date(item.createdAt)) : 'Waktu tidak tersedia'}
                          </time>
                        </div>
                        <h4 className="font-display font-semibold">{item.title}</h4>
                        <p className="max-w-prose text-base leading-relaxed">{item.body}</p>
                        <div className="flex flex-wrap gap-2">
                          {link && <Button size="sm" variant="outline" onClick={link.open}>{link.label}</Button>}
                          {!item.isRead && <Button size="sm" variant="ghost" disabled={marking !== null}
                            onClick={() => markRead(item.id)}>Tandai dibaca</Button>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          ))}
        </>
      )}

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
