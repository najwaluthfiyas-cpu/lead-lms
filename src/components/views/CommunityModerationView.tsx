import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  Flag,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { Label } from '@/src/components/ui/label';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  COMMUNITY_POST_TYPE_LABELS,
  type AdminCommunityReportItem,
  type CommunityModerationStatus,
  type CommunityReportStatus,
  type CommunityReportTargetType,
} from '@/src/shared/types';

type ReportFilter = 'open' | 'action_taken' | 'dismissed' | 'all';

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function reportStatusBadge(status: CommunityReportStatus): 'orange' | 'lime' | 'neutral' {
  switch (status) {
    case 'open':
      return 'orange';
    case 'action_taken':
      return 'lime';
    case 'dismissed':
    default:
      return 'neutral';
  }
}

function contentStatusBadge(status: CommunityModerationStatus): 'lime' | 'cream' | 'danger' {
  switch (status) {
    case 'active':
      return 'lime';
    case 'hidden':
      return 'cream';
    case 'removed':
    default:
      return 'danger';
  }
}

export function CommunityModerationView() {
  const { notify } = useToast();

  const [statusFilter, setStatusFilter] = useState<ReportFilter>('open');
  const [reports, setReports] = useState<AdminCommunityReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Content moderation dialog
  const [modDialog, setModDialog] = useState<{
    targetType: CommunityReportTargetType;
    targetId: number;
    nextStatus: CommunityModerationStatus;
    label: string;
  } | null>(null);
  const [modReason, setModReason] = useState('');
  const [modSubmitting, setModSubmitting] = useState(false);

  // Report resolution dialog
  const [resolveDialog, setResolveDialog] = useState<{
    reportId: number;
    nextStatus: 'action_taken' | 'dismissed';
  } | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [resolveSubmitting, setResolveSubmitting] = useState(false);

  const requestId = useRef(0);
  const opener = useRef<HTMLButtonElement | null>(null);
  const refresh = useRef<HTMLButtonElement>(null);
  const restoreFocus = (event: Event) => {
    event.preventDefault();
    (opener.current?.isConnected ? opener.current : refresh.current)?.focus();
  };
  const loadReports = useCallback(async (filter: ReportFilter) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/community/reports?status=${filter}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load community reports.');
      }
      if (id === requestId.current) setReports((data.reports ?? []) as AdminCommunityReportItem[]);
    } catch (err) {
      if (id === requestId.current) setError(err instanceof Error ? err.message : 'Unable to load moderation queue.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports(statusFilter);
  }, [statusFilter, loadReports]);

  const handleModerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modDialog) return;

    setModSubmitting(true);
    try {
      const endpoint =
        modDialog.targetType === 'post'
          ? `/api/admin/community/posts/${modDialog.targetId}/moderate`
          : `/api/admin/community/comments/${modDialog.targetId}/moderate`;

      const res = await authFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          status: modDialog.nextStatus,
          reason: modReason.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Moderation action failed.');
      }

      const actionLabel =
        modDialog.nextStatus === 'active'
          ? 'restored'
          : modDialog.nextStatus === 'hidden'
            ? 'hidden'
            : 'removed';
      notify({
        title: `Content ${actionLabel}`,
        description: isDemo ? 'Sample updated for this session.' : 'Moderation action recorded in the audit trail.',
        tone: 'success',
      });
      setModDialog(null);
      setModReason('');
      await loadReports(statusFilter);
    } catch (err) {
      notify({
        title: 'Moderation failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setModSubmitting(false);
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveDialog) return;

    setResolveSubmitting(true);
    try {
      const res = await authFetch(`/api/admin/community/reports/${resolveDialog.reportId}/resolve`, {
        method: 'POST',
        body: JSON.stringify({
          status: resolveDialog.nextStatus,
          resolutionNote: resolutionNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to resolve report.');
      }
      notify({
        title:
          resolveDialog.nextStatus === 'action_taken'
            ? 'Report marked as action taken'
            : 'Report dismissed',
        description: isDemo ? 'Sample report closed.' : 'Resolution recorded in the audit trail.',
        tone: 'success',
      });
      setResolveDialog(null);
      setResolutionNote('');
      await loadReports(statusFilter);
    } catch (err) {
      notify({
        title: 'Could not resolve report',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setResolveSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 [overflow-wrap:anywhere]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight">
            Community Moderation
          </h2>
          <p className="text-sm text-muted-foreground">
            {isDemo ? 'Sample queue only. Changes reset on reload and won’t affect employee discussions.'
              : 'Review reported posts and comments, moderate content, and resolve reports with audit logging.'}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => !loading && void loadReports(statusFilter)}
          ref={refresh}
          aria-disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </Button>
      </div>

      {/* Status Filter */}
      <div className="inline-flex flex-wrap rounded-xl border border-border bg-card p-1 gap-1">
        {(
          [
            { id: 'open', label: 'Open Reports' },
            { id: 'action_taken', label: 'Action Taken' },
            { id: 'dismissed', label: 'Dismissed' },
            { id: 'all', label: 'All Reports' },
          ] as ReadonlyArray<{ id: ReportFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            aria-pressed={statusFilter === tab.id}
            className={`min-h-11 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
              statusFilter === tab.id
                ? 'bg-secondary text-accent font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading moderation reports..." />
      ) : error ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={ShieldAlert}
              title="Unable to load moderation queue"
              description={error}
              action={
                <Button type="button" variant="outline" onClick={() => !loading && void loadReports(statusFilter)}>
                  Retry
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={Flag}
              action={<Button variant="outline" onClick={() => setStatusFilter('all')}>View all reports</Button>}
              title={
                statusFilter === 'open'
                  ? 'No open reports'
                  : 'No reports match this filter'
              }
              description={
                statusFilter === 'open'
                  ? 'The Learning Community moderation queue is clear.'
                  : 'Try switching to another status filter to view past reports.'
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const targetStatus =
              report.targetType === 'post'
                ? report.targetPost?.status ?? null
                : report.targetComment?.status ?? null;
            const targetId = report.targetType === 'post' ? report.postId : report.commentId;

            return (
              <Card key={report.id}>
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={reportStatusBadge(report.status)}>
                          {report.status === 'action_taken'
                            ? 'Action Taken'
                            : report.status === 'dismissed'
                              ? 'Dismissed'
                              : 'Open'}
                        </Badge>
                        <Badge variant="blue">
                          {report.targetType === 'post' ? 'Post' : 'Comment'}
                        </Badge>
                        {targetStatus && (
                          <Badge variant={contentStatusBadge(targetStatus)}>
                            Content: {targetStatus}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base">{report.reason}</CardTitle>
                      <CardDescription>
                        Reported by {report.reporter.fullName} ·{' '}
                        {formatDateTime(report.createdAt)}
                      </CardDescription>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      Report #{report.id}
                    </span>
                  </div>
                  {report.details && (
                    <p className="text-sm text-muted-foreground bg-muted/40 rounded-lg px-3.5 py-2.5">
                      {report.details}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Target Content Snapshot */}
                  {report.targetType === 'post' && report.targetPost && (
                    <div className="rounded-xl border border-border bg-background p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>
                          Author: <strong className="text-foreground">{report.targetPost.authorName}</strong>
                        </span>
                        <Badge variant="neutral">
                          {COMMUNITY_POST_TYPE_LABELS[report.targetPost.postType]}
                        </Badge>
                      </div>
                      {report.targetPost.title && (
                        <p className="font-semibold text-sm text-foreground">
                          {report.targetPost.title}
                        </p>
                      )}
                      <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                        {report.targetPost.body}
                      </p>
                      {report.targetPost.moderationReason && (
                        <p className="text-xs text-muted-foreground pt-1 border-t border-border">
                          Last moderation reason: {report.targetPost.moderationReason} (
                          {formatDateTime(report.targetPost.moderatedAt)})
                        </p>
                      )}
                    </div>
                  )}

                  {report.targetType === 'comment' && report.targetComment && (
                    <div className="rounded-xl border border-border bg-background p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>
                          Comment by{' '}
                          <strong className="text-foreground">
                            {report.targetComment.authorName}
                          </strong>
                        </span>
                        <span className="font-mono">Post #{report.targetComment.postId}</span>
                      </div>
                      <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                        {report.targetComment.body}
                      </p>
                      {report.targetComment.moderationReason && (
                        <p className="text-xs text-muted-foreground pt-1 border-t border-border">
                          Last moderation reason: {report.targetComment.moderationReason} (
                          {formatDateTime(report.targetComment.moderatedAt)})
                        </p>
                      )}
                    </div>
                  )}

                  {report.reviewer && (
                    <div className="rounded-lg bg-muted/40 px-3.5 py-2 text-xs text-muted-foreground">
                      Reviewed by <strong className="text-foreground">{report.reviewer.fullName}</strong>{' '}
                      on {formatDateTime(report.reviewedAt)}
                      {report.resolutionNote ? ` · Note: ${report.resolutionNote}` : ''}
                    </div>
                  )}

                  {/* Actions */}
                  <div onClickCapture={e => {
                    const button = (e.target as Element).closest('button');
                    if (button) {
                      opener.current = button;
                      setModReason('');
                      setResolutionNote('');
                    }
                  }} className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
                    <div className="flex flex-wrap items-center gap-2">
                      {targetId && targetStatus === 'active' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setModDialog({
                              targetType: report.targetType,
                              targetId,
                              nextStatus: 'hidden',
                              label: `${report.targetType} #${targetId}`,
                            })
                          }
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide Content
                        </Button>
                      )}
                      {targetId && targetStatus === 'active' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-destructive border-destructive/30 hover:bg-muted"
                          onClick={() =>
                            setModDialog({
                              targetType: report.targetType,
                              targetId,
                              nextStatus: 'removed',
                              label: `${report.targetType} #${targetId}`,
                            })
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove Content
                        </Button>
                      )}
                      {targetId && targetStatus && targetStatus !== 'active' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setModDialog({
                              targetType: report.targetType,
                              targetId,
                              nextStatus: 'active',
                              label: `${report.targetType} #${targetId}`,
                            })
                          }
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore Content
                        </Button>
                      )}
                    </div>

                    {report.status === 'open' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setResolveDialog({ reportId: report.id, nextStatus: 'dismissed' })
                          }
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Dismiss
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={!isDemo && (!targetStatus || targetStatus==='active')}
                          onClick={() =>
                            setResolveDialog({ reportId: report.id, nextStatus: 'action_taken' })
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Action Taken
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Moderate Content Dialog */}
      <Dialog open={modDialog !== null} onOpenChange={(open) => !open && setModDialog(null)}>
        <DialogContent onCloseAutoFocus={restoreFocus} className="max-h-[90dvh] overflow-y-auto [&>button]:size-11 [&_h2]:pr-10">
          <DialogHeader>
            <DialogTitle>
              {modDialog?.nextStatus === 'active'
                ? 'Restore Content'
                : modDialog?.nextStatus === 'hidden'
                  ? 'Hide Content'
                  : 'Remove Content'}
            </DialogTitle>
            <DialogDescription>
              Update moderation status for {modDialog?.label}. {isDemo ? 'Sample only.' : 'This action is recorded in audit logs.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleModerateSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="mod-reason">Moderation reason (required)</Label>
              <textarea
                id="mod-reason"
                value={modReason}
                onChange={(e) => setModReason(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Document the reason for this moderation action..."
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModDialog(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={modSubmitting || modReason.trim().length<2}>
                {modSubmitting
                  ? 'Saving...'
                  : modDialog?.nextStatus === 'active'
                    ? 'Confirm Restore'
                    : modDialog?.nextStatus === 'hidden'
                      ? 'Confirm Hide'
                      : 'Confirm Remove'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Resolve Report Dialog */}
      <Dialog
        open={resolveDialog !== null}
        onOpenChange={(open) => !open && setResolveDialog(null)}
      >
        <DialogContent onCloseAutoFocus={restoreFocus} className="max-h-[90dvh] overflow-y-auto [&>button]:size-11 [&_h2]:pr-10">
          <DialogHeader>
            <DialogTitle>
              {resolveDialog?.nextStatus === 'action_taken'
                ? 'Resolve Report — Action Taken'
                : 'Dismiss Report'}
            </DialogTitle>
            <DialogDescription>
              Close report #{resolveDialog?.reportId} with a clear moderator note.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleResolveSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="resolve-note">Resolution note (required)</Label>
              <textarea
                id="resolve-note"
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="Summarize the review outcome..."
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setResolveDialog(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={resolveSubmitting || resolutionNote.trim().length<2}>
                {resolveSubmitting ? 'Saving...' : 'Confirm'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
