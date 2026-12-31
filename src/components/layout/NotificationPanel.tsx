import { useEffect, useState } from 'react';
import { Bell, BookOpen } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { EmployeeHomeDashboardData } from '../../shared/types';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../ui/dialog';
import { EmptyState, LoadingState } from '../ui/feedback';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';

type Summary = EmployeeHomeDashboardData['notifications'];

function relativeTime(timestamp: string) {
  const seconds = Math.floor((Date.now() - Date.parse(timestamp)) / 1000);
  if (!Number.isFinite(seconds)) return '';
  if (seconds < 60) return 'Baru saja';
  const format = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });
  if (seconds < 3600) return format.format(-Math.floor(seconds / 60), 'minute');
  if (seconds < 86400) return format.format(-Math.floor(seconds / 3600), 'hour');
  return format.format(-Math.floor(seconds / 86400), 'day');
}

function Inbox({ onSelect }: { onSelect: (id: number) => void }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await authFetch('/api/employee/home-dashboard', { signal: controller.signal });
        if (!res.ok) throw new Error();
        const { dashboard } = await res.json();
        if (!Array.isArray(dashboard?.notifications?.items)) throw new Error();
        if (!controller.signal.aborted) setSummary(dashboard.notifications);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  if (failed) return (
    <div className="rounded-lg border p-6 text-center">
      <p role="alert" className="mb-4">Notifikasi gagal dimuat.</p>
      <Button onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Coba lagi</Button>
    </div>
  );
  if (!summary) return <LoadingState label="Memuat notifikasi…" />;

  return (
    <Tabs defaultValue="all">
      <TabsList aria-label="Filter notifikasi" className="grid w-full grid-cols-[2fr_3fr]">
        <TabsTrigger value="all">Semua</TabsTrigger>
        <TabsTrigger value="unread" className="gap-2 px-1">Belum dibaca
          <span className="min-w-5 rounded-full bg-secondary px-1 text-xs text-primary">{summary.unreadCount}</span>
        </TabsTrigger>
      </TabsList>
      {['all', 'unread'].map(filter => {
        const items = summary.items.filter(item => filter === 'all' || !item.isRead);
        return (
          <TabsContent className="mt-5" key={filter} value={filter}>
            {!items.length && <EmptyState icon={Bell} title="Belum ada notifikasi"
              description="Pembaruan kegiatan belajar akan muncul di sini." />}
            <ul className="divide-y">
              {items.map(item => (
                <li key={item.id} className="space-y-2 py-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {!item.isRead && <span className="flex items-center gap-2 font-semibold text-destructive">
                      <span className="size-2 rounded-full bg-destructive" />Belum dibaca
                    </span>}
                    <time dateTime={item.createdAt}>{relativeTime(item.createdAt)}</time>
                  </div>
                  <h3 className="font-display font-bold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.body}</p>
                  {item.relatedModuleId != null && (
                    <Button variant="outline" size="sm" onClick={() => {
                      if (item.relatedModuleId != null) onSelect(item.relatedModuleId);
                    }}><BookOpen className="size-4" />Buka modul</Button>
                  )}
                </li>
              ))}
            </ul>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

export function NotificationPanel({ onOpenModule, onOpenAll }: {
  onOpenModule: (id: number) => void;
  onOpenAll: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notifikasi"><Bell className="size-5" /></Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}
        className="left-auto right-0 top-0 block h-dvh w-full max-w-md translate-x-0 translate-y-0 overflow-y-auto rounded-none p-5 transition-transform duration-200 starting:translate-x-full [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:top-2">
        <DialogTitle className="mb-6 text-section">Notifikasi</DialogTitle>
        <Inbox onSelect={id => { setOpen(false); onOpenModule(id); }} />
        <Button className="mt-4 w-full" onClick={() => { setOpen(false); onOpenAll(); }}>
          Lihat semua notifikasi
        </Button>
      </DialogContent>
    </Dialog>
  );
}
