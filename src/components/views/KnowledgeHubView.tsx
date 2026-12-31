import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Download,
  ExternalLink,
  LayoutGrid,
  Library,
  List,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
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
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [resource, setDetail] = useState<KnowledgeResourceDetail | null>(null);
  const [failedId, setFailedId] = useState<number | null>(null);
  const detail = resource?.id === selectedId ? resource : null;
  const [bookmarkBusyId, setBookmarkBusyId] = useState<number | null>(null);
  const [downloadUrlReady, setDownloadUrlReady] = useState<string | null>(null);
  const [shareModalUrl, setShareModalUrl] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);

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

      const qs = params.toString();
      const res = await authFetch(`/api/knowledge/resources${qs ? `?${qs}` : ''}`);
      if (!res.ok) throw new Error('Catalog request failed');
      const json = await res.json();
      if (request !== latestList.current) return;
      setResources((json.resources ?? []) as KnowledgeCatalogItem[]);
      setListStatus('ready');
    } catch {
      if (request === latestList.current) setListStatus('error');
    }
  }, [categoryFilter, formatFilter, resourceTypeFilter, search, tab, topicFilter]);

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
  }, [selectedId]);

  const handleToggleBookmark = async (resourceId: number, currentlyBookmarked: boolean) => {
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
      setResources((prev) =>
        tab === 'saved' && !nextState
          ? prev.filter((r) => r.id !== resourceId)
          : prev.map((r) => (r.id === resourceId ? { ...r, isBookmarked: nextState } : r)),
      );
      setDetail((prev) =>
        prev && prev.id === resourceId ? { ...prev, isBookmarked: nextState } : prev,
      );
      notify({
        title: nextState ? 'Materi disimpan' : 'Materi dihapus dari Saved',
        description: nextState
          ? 'Lihat kembali di Saved atau My Learning.'
          : 'Materi tetap tersedia di Knowledge Hub.',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Gagal memperbarui Saved',
        description: 'Silakan coba lagi.',
        tone: 'error',
      });
    } finally {
      setBookmarkBusyId(null);
    }
  };

  const handleDownload = async (resourceId: number) => {
    try {
      const res = await authFetch(`/api/knowledge/resources/${resourceId}/download`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Download is not permitted for this resource.');
      }
      if (json.downloadUrl) {
        setDownloadUrlReady(json.downloadUrl as string);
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
    const shareUrl = `${window.location.origin}${window.location.pathname}?knowledge=${resourceId}`;
    try {
      await authFetch(`/api/knowledge/resources/${resourceId}/share`, { method: 'POST' });
    } catch {
      // Still allow user to copy the link if tracking temporarily fails
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        notify({
          title: 'Share link copied',
          description: 'Colleagues with LMS access can open this resource directly.',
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
        className="left-auto right-0 top-0 block h-dvh w-full max-w-2xl translate-x-0 translate-y-0 overflow-y-auto rounded-none border-0 p-3 sm:p-6 motion-reduce:transition-none"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          panelTitle.current?.focus();
        }}
        onEscapeKeyDown={(event) => {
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
        <DialogTitle ref={panelTitle} tabIndex={-1} className="mr-10 px-1 py-2">Detail materi</DialogTitle>
        <DialogDescription className="mb-4 px-1">Bahan rujukan ini tidak menambah XP.</DialogDescription>
        {!detail && failedId !== selectedId ? (
          <Card>
            <LoadingState label="Memuat detail materi…" rows={5} />
          </Card>
        ) : !detail ? (
          <EmptyState
            icon={Library}
            title="Materi tidak tersedia"
            description="Kembali ke Knowledge Hub untuk memilih materi lain."
            action={
              <Button variant="secondary" size="sm" onClick={onClearInitialResource}>
                Kembali ke Knowledge Hub
              </Button>
            }
          />
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader className="border-b border-border pb-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="blue">{detail.categoryName ?? 'General'}</Badge>
                  {detail.resourceTypeName && (
                    <Badge variant="cream">{detail.resourceTypeName}</Badge>
                  )}
                  <Badge variant={formatBadgeVariant(detail.contentFormat)}>
                    {KNOWLEDGE_CONTENT_FORMAT_LABELS[detail.contentFormat]}
                  </Badge>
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
                    <strong className="text-foreground">Source:</strong> {detail.authorSource}
                  </span>
                  {detail.topics.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-brand-blue" />
                      {detail.topics.map((t) => (
                        <Badge key={t} variant="neutral">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Button
                    variant={detail.isBookmarked ? 'secondary' : 'outline'}
                    size="sm"
                    disabled={bookmarkBusyId === detail.id}
                    onClick={() => void handleToggleBookmark(detail.id, detail.isBookmarked)}
                  >
                    {detail.isBookmarked ? (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" />
                    )}
                    <span>{detail.isBookmarked ? 'Saved' : 'Bookmark'}</span>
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

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTutorOpen(true)}
                    className="border-brand-blue/40 text-brand-blue-ink hover:bg-brand-blue-soft/30"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-brand-blue" />
                    <span>Ask Learning Tutor</span>
                  </Button>

                  {detail.resourceUrl && (
                    <a
                      href={detail.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-blue px-3 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open Resource</span>
                    </a>
                  )}
                </div>

                {downloadUrlReady && (
                  <div className="rounded-lg border border-[#c6e6a7] bg-success-soft/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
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
                      <span>Download File</span>
                    </a>
                  </div>
                )}
              </CardHeader>

              <CardContent className="pt-6 space-y-6">
                {detail.contentBody ? (
                  renderSafeStructuredText(detail.contentBody)
                ) : detail.resourceUrl ? (
                  <div className="rounded-xl border border-border bg-muted/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        External {KNOWLEDGE_CONTENT_FORMAT_LABELS[detail.contentFormat]} Resource
                      </p>
                      <p className="text-xs text-muted-foreground break-all">
                        {detail.resourceUrl}
                      </p>
                    </div>
                    <a
                      href={detail.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open External Link</span>
                    </a>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No content preview available.</p>
                )}

                {!detail.allowDownload && (
                  <p className="text-xs text-muted-foreground border-t border-border pt-4">
                    Download is disabled for this resource based on its usage rights.
                  </p>
                )}
              </CardContent>
            </Card>

            {(detail.relatedResources.length > 0 || detail.relatedModules.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {detail.relatedResources.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Related Resources</CardTitle>
                      <CardDescription>Other standalone references in Knowledge Hub</CardDescription>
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
                      <CardTitle className="text-base">Related Modules</CardTitle>
                      <CardDescription>Structured learning paths in Explore Learning</CardDescription>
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Resource Link</DialogTitle>
              <DialogDescription>
                Copy the link below to share this Knowledge Hub resource with colleagues who have
                LMS access.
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

        {detail && (
          <ContextualTutorDrawer
            open={tutorOpen}
            onClose={() => setTutorOpen(false)}
            contextType="knowledge_resource"
            resourceId={detail.id}
            contextTitle={detail.title}
            contextSubtitle={detail.categoryName}
          />
        )}
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-6">
      {panel}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Perpustakaan
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Knowledge Hub
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cari bahan belajar atau simpan untuk dibaca kembali di Saved.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="lime">{isDemo ? 'Contoh' : 'Katalog'}</Badge>
          {onManageContent && (
            <Button variant="default" size="sm" onClick={onManageContent}>
              <Plus className="h-3.5 w-3.5" />
              <span>Kelola materi</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadResources()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat ulang</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Koleksi" className="flex gap-1">
          <Button className="max-sm:px-2" variant={tab === 'all' ? 'default' : 'ghost'} aria-pressed={tab === 'all'}
            onClick={() => setTab('all')}>Semua materi</Button>
          <Button className="max-sm:px-2" variant={tab === 'saved' ? 'default' : 'ghost'} aria-pressed={tab === 'saved'}
            onClick={() => setTab('saved')}>Saved</Button>
        </div>
        <div role="group" aria-label="Tampilan materi" className="flex gap-1">
          <Button className="max-sm:px-2" variant={listView ? 'outline' : 'secondary'} aria-pressed={!listView}
            onClick={() => setListView(false)}>
            <LayoutGrid aria-hidden="true" /><span className="sr-only sm:not-sr-only">Kisi</span>
          </Button>
          <Button className="max-sm:px-2" variant={listView ? 'secondary' : 'outline'} aria-pressed={listView}
            onClick={() => setListView(true)}>
            <List aria-hidden="true" /><span className="sr-only sm:not-sr-only">Daftar</span>
          </Button>
        </div>
      </div>
      <Card className="space-y-3 p-4">
        <Input ref={searchInput} value={search} onChange={(e) => setSearch(e.target.value)}
          aria-label="Cari materi Knowledge Hub" placeholder="Cari judul, topik, atau sumber" className="h-11" />
        <Button className="sm:hidden" variant="outline" aria-expanded={filtersOpen}
          aria-controls="knowledge-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
          {filtersOpen ? 'Tutup filter' : 'Tampilkan filter'}
        </Button>
        <div id="knowledge-filters"
          className={`${filtersOpen ? 'grid' : 'hidden'} gap-2 sm:grid sm:grid-cols-2 xl:grid-cols-4`}>
          <select aria-label="Kategori" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className={filterClass}>
            <option value="all">Semua kategori</option>
            {categories.map((cat) => <option key={cat.slug} value={cat.slug}>{cat.name}</option>)}
          </select>
          <select
            aria-label="Jenis materi"
            value={resourceTypeFilter}
            onChange={(e) => setResourceTypeFilter(e.target.value)}
            className={filterClass}
          >
            <option value="all">Semua jenis</option>
            {resourceTypes.map((rt) => (
              <option key={rt.slug} value={rt.slug}>
                {rt.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Format materi"
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as 'all' | KnowledgeContentFormat)}
            className={filterClass}
          >
            <option value="all">Semua format</option>
            {(['article', 'video', 'pdf', 'presentation'] as KnowledgeContentFormat[]).map((fmt) => (
              <option key={fmt} value={fmt}>
                {KNOWLEDGE_CONTENT_FORMAT_LABELS[fmt]}
              </option>
            ))}
          </select>

          <select
            aria-label="Topik"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className={filterClass}
          >
            <option value="all">Semua topik</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>Hapus filter</Button>
        )}
      </Card>

      {loading ? (
        <Card>
          <LoadingState label="Memuat materi…" rows={4} />
        </Card>
      ) : listStatus === 'error' ? (
        <ErrorState onRetry={() => void loadResources()} />
      ) : resources.length === 0 ? (
        <EmptyState
          icon={Library}
          title={
            hasActiveFilters
              ? 'Tidak ada materi yang cocok'
              : tab === 'saved' ? 'Belum ada materi tersimpan' : 'Belum ada materi'
          }
          description={
            hasActiveFilters
              ? 'Coba kata kunci lain atau hapus filter.'
              : tab === 'saved'
                ? 'Simpan materi dari Knowledge Hub untuk membacanya lagi di sini.'
                : 'Materi akan muncul di sini setelah diterbitkan.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Hapus filter
              </Button>
            ) : tab === 'all' && onManageContent ? (
              <Button variant="default" size="sm" onClick={onManageContent}>
                <Plus className="h-3.5 w-3.5" />
                <span>Buat materi pertama</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ResourceShelves resources={resources} listView={listView} busyId={bookmarkBusyId}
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
