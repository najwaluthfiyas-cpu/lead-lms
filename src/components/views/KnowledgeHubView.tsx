import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Download,
  LayoutGrid,
  Library,
  List,
  Plus,
  RefreshCw,
  Share2,
  Tag,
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
import { EmptyState, ErrorState, LoadingState } from '@/src/components/ui/feedback';
import { Input } from '@/src/components/ui/input';
import { useToast } from '@/src/components/ui/toast';
import { ContextualTutorDrawer } from '@/src/components/ai/ContextualTutorDrawer';
import { ResourceMedia, sourceUrl } from '@/src/components/knowledge/ResourceMedia';
import { ResourceCover, ResourceShelves } from '@/src/components/knowledge/ResourceShelves';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  KNOWLEDGE_CONTENT_FORMAT_LABELS,
  type KnowledgeCatalogItem,
  type KnowledgeContentFormat,
  type KnowledgeResourceDetail,
  type KnowledgeResourceTypeSummary,
  type ModuleCategorySummary,
} from '@/src/shared/types';

const filterClass = 'h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring';

function formatBadgeVariant(format: KnowledgeContentFormat): 'blue' | 'orange' | 'lime' | 'cream' {
  switch (format) {
    case 'video':
      return 'orange';
    case 'presentation':
      return 'cream';
    case 'pdf':
      return 'lime';
    case 'article':
    default:
      return 'blue';
  }
}

function renderSafeStructuredText(content: string) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return (
    <div className="space-y-4 text-sm text-foreground leading-relaxed">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-display text-base font-semibold text-foreground pt-2">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="font-display text-lg font-bold text-foreground pt-3">
              {trimmed.slice(3)}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={idx} className="font-display text-xl font-bold text-foreground pt-3">
              {trimmed.slice(2)}
            </h2>
          );
        }
        const lines = trimmed.split('\n');
        const allBullets = lines.every((l) => /^[-*]\s+/.test(l.trim()));
        if (allBullets) {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1.5 text-muted-foreground">
              {lines.map((line, li) => (
                <li key={li} className="text-foreground">
                  {line.trim().replace(/^[-*]\s+/, '')}
                </li>
              ))}
            </ul>
          );
        }
        const allNumbered = lines.every((l) => /^\d+\.\s+/.test(l.trim()));
        if (allNumbered) {
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1.5 text-muted-foreground">
              {lines.map((line, li) => (
                <li key={li} className="text-foreground">
                  {line.trim().replace(/^\d+\.\s+/, '')}
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

function triggerTextBlobDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function KnowledgeHubView({
  initialResourceId = null,
  onSelectResource,
  onClearInitialResource,
  onOpenModule,
  onManageContent,
}: {
  initialResourceId?: number | null;
  onSelectResource: (id: number) => void;
  onClearInitialResource?: () => void;
  onOpenModule: (moduleId: number) => void;
  onManageContent?: () => void;
}) {
  const { notify } = useToast();

  const [categories, setCategories] = useState<ModuleCategorySummary[]>([]);
  const [resourceTypes, setResourceTypes] = useState<KnowledgeResourceTypeSummary[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [resources, setResources] = useState<KnowledgeCatalogItem[]>([]);
  const [listStatus, setListStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const loading = listStatus === 'loading';

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [listView, setListView] = useState(false);
  const [tab, setTab] = useState<'all' | 'saved'>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState<'all' | KnowledgeContentFormat>('all');
  const [topicFilter, setTopicFilter] = useState('all');

  const selectedId = initialResourceId;
  const [tutorOpen, setTutorOpen] = useState(false);
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [resource, setDetail] = useState<KnowledgeResourceDetail | null>(null);
  const [previewAttempt, setPreviewAttempt] = useState(0);
  const [failedId, setFailedId] = useState<number | null>(null);
  const detail = resource?.id === selectedId ? resource : null;
  const [bookmarkBusyId, setBookmarkBusyId] = useState<number | null>(null);
  const [downloadUrlReady, setDownloadUrlReady] = useState<string | null>(null);
  const [shareModalUrl, setShareModalUrl] = useState<string | null>(null);

  const loadReferenceData = useCallback(async () => {
    try {
      const [catRes, rtRes, topicRes] = await Promise.all([
        authFetch('/api/knowledge/categories'),
        authFetch('/api/knowledge/resource-types'),
        authFetch('/api/knowledge/topics'),
      ]);
      if (catRes.ok) {
        const json = await catRes.json();
        setCategories((json.categories ?? []) as ModuleCategorySummary[]);
      }
      if (rtRes.ok) {
        const json = await rtRes.json();
        setResourceTypes((json.resourceTypes ?? []) as KnowledgeResourceTypeSummary[]);
      }
      if (topicRes.ok) {
        const json = await topicRes.json();
        setTopics((json.topics ?? []) as string[]);
      }
    } catch {
      // Errors surfaced by main catalog fetch
    }
  }, []);

  const [sort,setSort] = useState('recent');
  const [hasNext,setHasNext] = useState(false);
  const [cursor,setCursor] = useState({key:'',page:1});
  const key = JSON.stringify([sort,search,categoryFilter,formatFilter,topicFilter,tab,resourceTypeFilter]);
  const page = cursor.key===key ? cursor.page : 1;
  useEffect(()=>{ setCursor({key,page:1}); },[key]);
  const latestList = useRef(0);
  const loadResources = useCallback(async () => {
    const request = ++latestList.current;
    setListStatus('loading');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (resourceTypeFilter !== 'all') params.set('resourceType', resourceTypeFilter);
      if (formatFilter !== 'all') params.set('format', formatFilter);
      if (topicFilter !== 'all') params.set('topic', topicFilter);
      if (tab === 'saved') params.set('bookmarked', 'true');

      if (!isDemo) {
        params.set('page',String(page));
        params.set('sort',sort);
      }
      const qs = params.toString();
      const res = await authFetch(`/api/knowledge/resources${qs ? `?${qs}` : ''}`);
      if (!res.ok) throw new Error('Catalog request failed');
      const json = await res.json();
      if (request !== latestList.current) return;
      setHasNext(json.hasNext===true);
      setResources((json.resources ?? []) as KnowledgeCatalogItem[]);
      setListStatus('ready');
    } catch {
      if (request === latestList.current) setListStatus('error');
    }
  }, [page, sort, categoryFilter, formatFilter, resourceTypeFilter, search, tab, topicFilter]);

  useEffect(() => {
    void loadReferenceData();
  }, [loadReferenceData]);

  useEffect(() => {
    // Hide previous matches during the debounce interval too.
    setListStatus('loading');
    const handle = window.setTimeout(() => {
      void loadResources();
    }, 180);
    return () => {
      window.clearTimeout(handle);
      latestList.current++;
    };
  }, [loadResources]);

  useEffect(() => {
    setTutorOpen(false);
    setShareModalUrl(null);
    setDownloadUrlReady(null);
    setDetail(null);
    setFailedId(null);
    if (selectedId === null) return;

    let current = true;
    async function loadDetail(id: number) {
      try {
        const response = await authFetch(`/api/knowledge/resources/${id}`);
        if (!response.ok) throw new Error('Resource unavailable');
        const { resource } = await response.json();
        if (resource?.id !== id) throw new Error('Unexpected resource');
        if (current) setDetail(resource);
      } catch {
        if (current) setFailedId(id);
      }
    }
    void loadDetail(selectedId);
    return () => { current = false; };
  }, [selectedId, previewAttempt]);

  const handleToggleBookmark = async (resourceId: number, currentlyBookmarked: boolean) => {
    if (bookmarkBusyId !== null) return;
    const trigger = document.activeElement;
    setBookmarkBusyId(resourceId);
    try {
      const res = await authFetch(`/api/knowledge/resources/${resourceId}/bookmark`, {
        method: currentlyBookmarked ? 'DELETE' : 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to update bookmark.');
      }
      const nextState = !currentlyBookmarked;
      if (tab === 'saved' && !nextState && selectedId === null && document.activeElement === trigger) {
        searchInput.current?.focus();
      }
      setResources((prev) =>
        tab === 'saved' && !nextState
          ? prev.filter((r) => r.id !== resourceId)
          : prev.map((r) => (r.id === resourceId ? { ...r, isBookmarked: nextState } : r)),
      );
      setDetail((prev) =>
        prev && prev.id === resourceId ? { ...prev, isBookmarked: nextState } : prev,
      );
      notify({
        title: nextState ? 'Resource saved' : 'Resource removed from Saved',
        description: nextState
          ? 'Find it in My Learning under Saved.'
          : 'You can still find it in Knowledge Hub.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Could not update Saved',
        description: 'Please try again.',
        tone: 'error',
      });
    } finally {
      setBookmarkBusyId(null);
    }
  };

  const handleDownload = async (resourceId: number) => {
    try {
      const res = await authFetch(`/api/knowledge/resources/${resourceId}/download`, {
        method: 'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify({edition:detail?.edition}),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Download is not permitted for this resource.');
      }
      if (json.downloadUrl) {
        const download = sourceUrl(json.downloadUrl);
        if (!download) throw new Error('Download link unavailable.');
        setDownloadUrlReady(download.href);
        notify({
          title: 'Download ready',
          description: 'Use the Download File link below to save the authorized resource.',
          tone: 'success',
        });
      } else if (json.filename && json.contentBody) {
        triggerTextBlobDownload(json.filename as string, json.contentBody as string);
        notify({
          title: 'Download started',
          description: `Saved ${json.filename as string}.`,
          tone: 'success',
        });
      }
    } catch (err) {
      notify({
        title: 'Download unavailable',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  };

  const handleShare = async (resourceId: number) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/knowledge-hub/${resourceId}`;
    try {
      if (!isDemo) await authFetch(`/api/knowledge/resources/${resourceId}/share`, { method: 'POST' });
    } catch {
      // Still allow user to copy the link if tracking temporarily fails
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        notify({
          title: 'Link copied',
          description: 'Share with colleagues who have access.',
          tone: 'success',
        });
      } else {
        setShareModalUrl(shareUrl);
      }
    } catch {
      setShareModalUrl(shareUrl);
    }
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'all' ||
    resourceTypeFilter !== 'all' ||
    formatFilter !== 'all' ||
    topicFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setResourceTypeFilter('all');
    setFormatFilter('all');
    setTopicFilter('all');
  };

  const panel = (
    <Dialog open={selectedId !== null} onOpenChange={(open) => {
      if (!open) onClearInitialResource?.();
    }}>
      <DialogContent
        closeLabel="Close details"
        className="[&>button]:grid [&>button]:min-h-11 [&>button]:min-w-11 [&>button]:place-items-center [overflow-wrap:anywhere] [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:h-auto left-auto right-0 top-0 block h-dvh w-full max-w-2xl translate-x-0 translate-y-0 overflow-y-auto rounded-none border-0 p-3 sm:p-6 motion-reduce:transition-none"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          panelTitle.current?.focus();
        }}
        onEscapeKeyDown={event => {
          // Esc bisa ditekan sebelum Radix mencatat dialog kedua.
          if (tutorOpen) {
            event.preventDefault();
            setTutorOpen(false);
          }
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = opener.current;
          if (target?.isConnected) target.focus({ preventScroll: true });
          else searchInput.current?.focus();
        }}
      >
        <DialogTitle ref={panelTitle} tabIndex={-1} className="mr-10 px-1 py-2">Resource details</DialogTitle>
        <DialogDescription className="mb-4 px-1">Reading resources does not earn XP.</DialogDescription>
        {!detail && failedId !== selectedId ? (
          <Card>
            <LoadingState label="Loading resource details…" rows={5} />
          </Card>
        ) : !detail ? (
          <EmptyState
            icon={Library}
            title="Resource unavailable"
            description="Try again or choose another resource in Knowledge Hub."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => setPreviewAttempt(n => n + 1)}>Try again</Button>
                <Button variant="secondary" size="sm" onClick={onClearInitialResource}>Back to Knowledge Hub</Button>
              </div>
            }
          />
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader className="min-w-0 space-y-4 p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 [&>span]:max-w-full [&>span]:whitespace-normal">
                  <Badge variant="blue">{detail.categoryName ?? 'General'}</Badge>
                  {detail.resourceTypeName && (
                    <Badge variant="cream">{detail.resourceTypeName}</Badge>
                  )}
                  {detail.resourceTypeName !== KNOWLEDGE_CONTENT_FORMAT_LABELS[detail.contentFormat] && (
                    <Badge variant={formatBadgeVariant(detail.contentFormat)}>
                      {KNOWLEDGE_CONTENT_FORMAT_LABELS[detail.contentFormat]}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <ResourceCover key={detail.id} item={detail} />
                  <CardTitle className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-tight">
                    {detail.title}
                  </CardTitle>
                  <CardDescription className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {detail.description}
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                  <span>
                    <strong className="text-foreground">Source</strong> {detail.authorSource}
                  </span>
                  {detail.topics.length > 0 && (
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 [&>span]:max-w-full [&>span]:whitespace-normal">
                      <Tag className="h-3.5 w-3.5 text-brand-blue" />
                      {detail.topics.map((t) => (
                        <Badge key={t} variant="neutral">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <ResourceMedia key={detail.id} item={detail} />
                {!isDemo && !detail.allowDownload && <p className="text-sm text-muted-foreground">Preview only. Download is off for this edition.</p>}
                {isDemo && !detail.allowDownload && (
                  <p className="text-sm text-muted-foreground">Preview only. Downloads are unavailable in this demo.</p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Button
                    variant={detail.isBookmarked ? 'secondary' : 'outline'}
                    size="sm"
                    aria-disabled={bookmarkBusyId !== null}
                    aria-pressed={detail.isBookmarked}
                    onClick={() => void handleToggleBookmark(detail.id, detail.isBookmarked)}
                  >
                    {detail.isBookmarked ? (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" />
                    )}
                    <span>{detail.isBookmarked ? 'Remove from Saved' : 'Save'}</span>
                  </Button>

                  {detail.allowDownload && detail.hasDownloadSource && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleDownload(detail.id)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleShare(detail.id)}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share</span>
                  </Button>

                  <ContextualTutorDrawer title={detail.title} hint="Read the resource description. Identify the main idea and find an example that illustrates it." open={tutorOpen} onOpenChange={setTutorOpen} />

                </div>

                {downloadUrlReady && (
                  <div className="rounded-lg border border-border bg-success-soft/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-foreground font-medium">
                      Download authorized. Click to open or save the file:
                    </span>
                    <a
                      href={downloadUrlReady}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-blue-ink underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download file</span>
                    </a>
                  </div>
                )}
              </CardHeader>

              {detail.contentBody && (
                <CardContent className="pt-6">{renderSafeStructuredText(detail.contentBody)}</CardContent>
              )}
            </Card>

            {(detail.relatedResources.length > 0 || detail.relatedModules.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {detail.relatedResources.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Related resources</CardTitle>
                      <CardDescription>More from Knowledge Hub</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                      {detail.relatedResources.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectResource(rel.id)}
                          className="w-full text-left rounded-lg border border-border p-3 hover:border-brand-blue hover:bg-brand-blue-soft/20 transition-colors cursor-pointer"
                        >
                          <p className="text-sm font-semibold text-foreground">{rel.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {rel.categoryName ?? 'General'} ·{' '}
                            {rel.resourceTypeName ?? KNOWLEDGE_CONTENT_FORMAT_LABELS[rel.contentFormat]}
                          </p>
                        </button>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {detail.relatedModules.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Related modules</CardTitle>
                      <CardDescription>Continue in Explore Learning</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                      {detail.relatedModules.map((mod) => (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => onOpenModule(mod.id)}
                          className="w-full text-left rounded-lg border border-border p-3 hover:border-primary hover:bg-background/40 transition-colors cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-foreground">{mod.title}</p>
                            <p className="mt-1 text-xs text-muted-foreground font-mono">
                              {mod.code} · {mod.competencyLevel} · {mod.categoryName ?? 'General'}
                            </p>
                          </div>
                          <BookOpen className="h-4 w-4 shrink-0 text-accent" />
                        </button>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}

        <Dialog open={shareModalUrl !== null} onOpenChange={() => setShareModalUrl(null)}>
          <DialogContent closeLabel="Close">
            <DialogHeader>
              <DialogTitle>Share resource</DialogTitle>
              <DialogDescription>
                Copy the link for colleagues who have access.
              </DialogDescription>
            </DialogHeader>
            <Input value={shareModalUrl ?? ''} readOnly onFocus={(e) => e.currentTarget.select()} />
            <DialogFooter>
              <Button variant="secondary" size="sm" onClick={() => setShareModalUrl(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-6 [overflow-wrap:anywhere] [&_button]:max-w-full [&_button]:h-auto [&_button]:whitespace-normal [&_button]:scroll-my-24">
      {panel}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Library
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Knowledge Hub
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Find resources or save them for later.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="lime">{isDemo ? 'Demo' : 'Catalog'}</Badge>
          {onManageContent && (
            <Button variant="outline" size="sm" onClick={onManageContent}>
              <Plus className="h-3.5 w-3.5" />
              <span>Manage content</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadResources()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reload</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Collection" className="flex flex-wrap gap-1">
          <Button className="max-sm:px-2" variant={tab === 'all' ? 'default' : 'ghost'} aria-pressed={tab === 'all'}
            onClick={() => setTab('all')}>All resources</Button>
          <Button className="max-sm:px-2" variant={tab === 'saved' ? 'default' : 'ghost'} aria-pressed={tab === 'saved'}
            onClick={() => setTab('saved')}>Saved</Button>
        </div>
        <div role="group" aria-label="Resource view" className="flex gap-1">
          <Button className="max-sm:px-2" variant={listView ? 'outline' : 'secondary'} aria-pressed={!listView}
            onClick={() => setListView(false)}>
            <LayoutGrid aria-hidden="true" /><span className="sr-only sm:not-sr-only">Grid</span>
          </Button>
          <Button className="max-sm:px-2" variant={listView ? 'secondary' : 'outline'} aria-pressed={listView}
            onClick={() => setListView(true)}>
            <List aria-hidden="true" /><span className="sr-only sm:not-sr-only">List</span>
          </Button>
        </div>
      </div>
      <Card className="space-y-3 p-4 [&_button]:px-2">
        <Input ref={searchInput} value={search} onChange={(e) => setSearch(e.target.value)}
          maxLength={200} aria-label="Search Knowledge Hub" placeholder="Search titles, topics or sources" className="h-11 min-w-0" />
        <Button className="sm:hidden" variant="outline" aria-expanded={filtersOpen}
          aria-controls="knowledge-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
          {filtersOpen ? 'Close filters' : 'Show filters'}
        </Button>
        <div id="knowledge-filters"
          className={`${filtersOpen ? 'grid' : 'hidden'} gap-2 sm:grid sm:grid-cols-2 xl:grid-cols-4`}>
          <select aria-label="Category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className={filterClass}>
            <option value="all">All categories</option>
            {categories.map((cat) => <option key={cat.slug} value={cat.slug}>{cat.name}</option>)}
          </select>
          <select
            aria-label="Resource type"
            value={resourceTypeFilter}
            onChange={(e) => setResourceTypeFilter(e.target.value)}
            className={filterClass}
          >
            <option value="all">All types</option>
            {resourceTypes.map((rt) => (
              <option key={rt.slug} value={rt.slug}>
                {rt.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Resource format"
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as 'all' | KnowledgeContentFormat)}
            className={filterClass}
          >
            <option value="all">All formats</option>
            {(['article', 'video', 'pdf', 'presentation'] as KnowledgeContentFormat[]).map((fmt) => (
              <option key={fmt} value={fmt}>
                {KNOWLEDGE_CONTENT_FORMAT_LABELS[fmt]}
              </option>
            ))}
          </select>

          <select
            aria-label="Topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className={filterClass}
          >
            <option value="all">All topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>Clear filters</Button>
        )}
      </Card>

      {!isDemo && <div className="flex flex-wrap items-center gap-3 text-sm">
        <label>Sort <select className="rounded border p-2" value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="recent">Newest</option><option value="title">Title</option>
        </select></label>
        <Button variant="outline" disabled={page===1 || loading} onClick={()=>setCursor({key,page:page-1})}>Previous</Button>
        <span aria-live="polite">Page {page}</span>
        <Button variant="outline" disabled={!hasNext || loading} onClick={()=>setCursor({key,page:page+1})}>Next</Button>
      </div>}
      {loading ? (
        <Card>
          <LoadingState label="Loading content…" rows={4} />
        </Card>
      ) : listStatus === 'error' ? (
        <ErrorState onRetry={() => void loadResources()} />
      ) : resources.length === 0 ? (
        <EmptyState
          icon={Library}
          title={
            hasActiveFilters
              ? 'No matching resources'
              : tab === 'saved' ? 'No saved resources yet' : 'No resources yet'
          }
          description={
            hasActiveFilters
              ? 'Try another search or clear filters.'
              : tab === 'saved'
                ? 'Save resources from Knowledge Hub to see them here.'
                : 'Resources will appear here once published.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : tab === 'all' && onManageContent ? (
              <Button variant="outline" size="sm" onClick={onManageContent}>
                <Plus className="h-3.5 w-3.5" />
                <span>Create first resource</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ResourceShelves ordered={!isDemo} resources={resources} listView={listView} busyId={bookmarkBusyId}
          onBookmark={handleToggleBookmark}
          onOpen={(id, trigger) => {
            opener.current = trigger;
            onSelectResource(id);
          }}
        />
      )}
    </div>
  );
}
