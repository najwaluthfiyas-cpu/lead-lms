import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Compass,
  Flag,
  HelpCircle,
  Heart,
  Library,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Share2,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/src/components/ui/avatar';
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
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { useToast } from '@/src/components/ui/toast';
import { authFetch, isDemo } from '@/src/lib/firebase';
import {
  COMMUNITY_REPORT_REASONS,
  KNOWLEDGE_CONTENT_FORMAT_LABELS,
  LEARNING_TIER_LABELS,
  type CatalogModuleItem,
  type CommunityFeedMode,
  type CommunityPostDetail,
  type CommunityPostItem,
  type CommunityPostType,
  type CommunityReportTargetType,
  type KnowledgeCatalogItem,
  type ModuleCategorySummary,
} from '@/src/shared/types';

const typeLabels: Record<CommunityPostType, string> = {
  discussion: 'Diskusi', question: 'Pertanyaan', shared_module: 'Modul', shared_resource: 'Materi',
};

const reportLabels: Record<string, string> = {
  inappropriate: 'Konten tidak pantas atau tidak sopan', spam: 'Spam atau promosi pribadi',
  misleading: 'Informasi menyesatkan', off_topic: 'Di luar topik pembelajaran',
  confidential: 'Informasi rahasia atau sensitif', other: 'Alasan lain',
};

type FeedTab = 'latest' | 'for_you' | 'saved';

interface LearningCommunityViewProps {
  initialPostId?: number | null;
  onSelectPost: (id: number) => void;
  onClearInitialPost?: () => void;
  onOpenKnowledgeResource?: (resourceId: number) => void;
  onOpenModule?: (moduleId: number) => void;
}

function getInitials(name: string): string {
  const parts = name.replace(/\s*\(Contoh\)$/, '').trim().split(/\s+/);
  if (parts.length === 1) return (parts[0] ?? 'U').slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
}

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return date.toLocaleDateString('id-ID', { month: 'short', day: 'numeric', year: 'numeric' });
}

function postTypeBadgeVariant(
  postType: CommunityPostType,
): 'blue' | 'orange' | 'lime' | 'cream' {
  switch (postType) {
    case 'question':
      return 'orange';
    case 'shared_resource':
      return 'lime';
    case 'shared_module':
      return 'cream';
    case 'discussion':
    default:
      return 'blue';
  }
}

function postTypeIcon(postType: CommunityPostType) {
  switch (postType) {
    case 'question':
      return HelpCircle;
    case 'shared_resource':
      return Library;
    case 'shared_module':
      return Compass;
    case 'discussion':
    default:
      return MessageSquare;
  }
}

// Keep the key when a demo write succeeds but its response is lost.
function useCommunitySubmit() {
  const pending = useRef<{ path: string; body: string; key: string } | null>(null);
  const reset = () => { pending.current = null; };
  async function send(path: string, payload: object) {
    const body = JSON.stringify(payload);
    const init: RequestInit = { method: 'POST', body };
    if (import.meta.env.MODE === 'demo') {
      if (pending.current?.path !== path || pending.current.body !== body) {
        pending.current = { path, body, key: crypto.randomUUID() };
      }
      init.headers = { 'Idempotency-Key': pending.current.key };
    }
    const response = await authFetch(path, init);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Kirim ulang tulisanmu.');
    reset();
    return data;
  }
  return { send, reset };
}

export function LearningCommunityView({
  initialPostId = null,
  onSelectPost,
  onClearInitialPost,
  onOpenKnowledgeResource,
  onOpenModule,
}: LearningCommunityViewProps) {
  const { notify } = useToast();

  const dialogOrigin = useRef<HTMLElement | null>(null);
  const focusHandlers = {
    onOpenAutoFocus: () => {
      dialogOrigin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      if (dialogOrigin.current?.isConnected) {
        event.preventDefault();
        dialogOrigin.current.focus();
      }
    },
  };
  const reportRequest = useCommunitySubmit();
  const postRequest = useCommunitySubmit();
  const replyRequest = useCommunitySubmit();
  const [activeTab, setActiveTab] = useState<FeedTab>('latest');
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Post Detail state
  const selectedPostId = initialPostId;
  const [postDetail, setPostDetail] = useState<CommunityPostDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [commentBody, setCommentBody] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Composer dialog state
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerType, setComposerType] = useState<CommunityPostType>('discussion');
  const [composerTitle, setComposerTitle] = useState('');
  const [composerBody, setComposerBody] = useState('');
  const [composerCategoryId, setComposerCategoryId] = useState<string>('');
  const [composerResourceId, setComposerResourceId] = useState<string>('');
  const [composerModuleId, setComposerModuleId] = useState<string>('');
  const [postError, setPostError] = useState(false);
  const [submittingPost, setSubmittingPost] = useState(false);

  // Picker options (loaded lazily when composer opens)
  const [categories, setCategories] = useState<ModuleCategorySummary[]>([]);
  const [publishedResources, setPublishedResources] = useState<KnowledgeCatalogItem[]>([]);
  const [publishedModules, setPublishedModules] = useState<CatalogModuleItem[]>([]);
  const [pickersLoaded, setPickersLoaded] = useState(false);
  const [pickersLoading, setPickersLoading] = useState(false);

  // Share fallback dialog
  const [shareFallbackUrl, setShareFallbackUrl] = useState<string | null>(null);

  // Report dialog state
  const [reportTarget, setReportTarget] = useState<{
    type: CommunityReportTargetType;
    id: number;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportError, setReportError] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  // Per-post busy tracking
  const [busyPostIds, setBusyPostIds] = useState<Set<number>>(new Set());

  const feedRequest = useRef(0);
  const loadFeed = useCallback(async (tab: FeedTab) => {
    const current = ++feedRequest.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (tab === 'saved') {
        params.set('saved', 'true');
      } else {
        const feed: CommunityFeedMode = tab === 'for_you' ? 'for_you' : 'latest';
        params.set('feed', feed);
      }
      const res = await authFetch(`/api/community/posts?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Diskusi gagal dimuat.');
      }
      if (current !== feedRequest.current) return;
      setPosts((data.posts ?? []) as CommunityPostItem[]);
    } catch (err) {
      if (current !== feedRequest.current) return;
      setError(err instanceof Error ? err.message : 'Diskusi tidak dapat dimuat.');
    } finally {
      if (current === feedRequest.current) setLoading(false);
    }
  }, []);

  const loadPostDetail = useCallback(async (postId: number, signal: AbortSignal) => {
    setDetailLoading(true);
    setDetailError(null);
    try {
      const res = await authFetch(`/api/community/posts/${postId}`, { signal });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kiriman tidak ditemukan.');
      }
      if (!signal.aborted) setPostDetail(data.post as CommunityPostDetail);
    } catch (err) {
      if (signal.aborted) return;
      setDetailError(err instanceof Error ? err.message : 'Kiriman gagal dimuat.');
      setPostDetail(null);
    } finally {
      if (!signal.aborted) setDetailLoading(false);
    }
  }, []);

  const loadComposerPickers = useCallback(async () => {
    if (pickersLoaded || pickersLoading) return;
    setPickersLoading(true);
    try {
      const [catRes, khRes, modRes] = await Promise.all([
        authFetch('/api/knowledge/categories'),
        authFetch('/api/knowledge/resources'),
        authFetch('/api/learning/modules'),
      ]);
      const [catData, khData, modData] = await Promise.all([
        catRes.json(),
        khRes.json(),
        modRes.json(),
      ]);
      if (catRes.ok) {
        setCategories((catData.categories ?? []) as ModuleCategorySummary[]);
      }
      if (khRes.ok) {
        setPublishedResources((khData.resources ?? []) as KnowledgeCatalogItem[]);
      }
      if (modRes.ok) {
        setPublishedModules((modData.modules ?? []) as CatalogModuleItem[]);
      }
      setPickersLoaded(true);
    } catch {
      notify({
        title: 'Could not load share options',
        description: 'Please retry opening the post composer.',
        tone: 'error',
      });
    } finally {
      setPickersLoading(false);
    }
  }, [notify, pickersLoaded, pickersLoading]);

  useEffect(() => {
    void loadFeed(activeTab);
  }, [activeTab, loadFeed]);

  useEffect(() => {
    if (selectedPostId !== null) {
      const controller = new AbortController();
      setCommentBody('');
      void loadPostDetail(selectedPostId, controller.signal);
      return () => controller.abort();
    }
  }, [selectedPostId, loadPostDetail]);

  const openComposer = (defaultType: CommunityPostType = 'discussion') => {
    setComposerType(defaultType);
    setComposerOpen(true);
    void loadComposerPickers();
  };

  const resetComposer = () => {
    setPostError(false);
    postRequest.reset();
    setComposerType('discussion');
    setComposerTitle('');
    setComposerBody('');
    setComposerCategoryId('');
    setComposerResourceId('');
    setComposerModuleId('');
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingPost) return;
    if (composerBody.trim().length < 3) {
      notify({
        title: 'Isi kiriman dulu',
        description: 'Tulis setidaknya tiga karakter.',
        tone: 'error',
      });
      return;
    }
    if (composerType === 'shared_resource' && !composerResourceId) {
      notify({
        title: 'Select a Knowledge Hub resource',
        description: 'Choose a published resource to share.',
        tone: 'error',
      });
      return;
    }
    if (composerType === 'shared_module' && !composerModuleId) {
      notify({
        title: 'Select a learning module',
        description: 'Choose a published Explore Learning module to share.',
        tone: 'error',
      });
      return;
    }

    setPostError(false);
    setSubmittingPost(true);
    try {
      const payload: Record<string, unknown> = {
        postType: composerType,
        title: composerTitle.trim() || null,
        body: composerBody.trim(),
        categoryId: composerCategoryId ? Number(composerCategoryId) : null,
      };
      if (composerType === 'shared_resource') {
        payload.sharedResourceId = Number(composerResourceId);
      } else if (composerType === 'shared_module') {
        payload.sharedModuleId = Number(composerModuleId);
      }

      await postRequest.send('/api/community/posts', payload);

      notify({
        title: 'Kiriman diterbitkan',
        description: 'Tulisanmu sudah muncul di Community.',
        tone: 'success',
      });
      setComposerOpen(false);
      resetComposer();
      if (activeTab === 'saved' || (isDemo && activeTab === 'for_you')) {
        setActiveTab('latest');
      } else {
        await loadFeed(activeTab);
      }
    } catch {
      setPostError(true);
    } finally {
      setSubmittingPost(false);
    }
  };

  const setPostBusy = (postId: number, busy: boolean) => {
    setBusyPostIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(postId);
      else next.delete(postId);
      return next;
    });
  };

  const handleToggleLike = async (post: CommunityPostItem) => {
    setPostBusy(post.id, true);
    try {
      const method = post.likedByMe ? 'DELETE' : 'PUT';
      const res = await authFetch(`/api/community/posts/${post.id}/reaction`, { method });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Suka gagal diperbarui.');
      }
      const nextLiked = Boolean(data.liked);
      const nextCount = Number(data.likeCount);

      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, likedByMe: nextLiked, likeCount: nextCount } : p,
        ),
      );
      setPostDetail((prev) =>
        prev && prev.id === post.id
          ? { ...prev, likedByMe: nextLiked, likeCount: nextCount }
          : prev,
      );
    } catch (err) {
      notify({
        title: 'Suka gagal diperbarui',
        description: err instanceof Error ? err.message : 'Coba lagi.',
        tone: 'error',
      });
    } finally {
      setPostBusy(post.id, false);
    }
  };

  const handleToggleSave = async (post: CommunityPostItem) => {
    setPostBusy(post.id, true);
    try {
      const method = post.savedByMe ? 'DELETE' : 'POST';
      const res = await authFetch(`/api/community/posts/${post.id}/save`, { method });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Status simpan gagal diperbarui.');
      }
      const nextSaved = Boolean(data.saved);

      setPosts((prev) => {
        if (activeTab === 'saved' && !nextSaved) {
          return prev.filter((p) => p.id !== post.id);
        }
        return prev.map((p) => (p.id === post.id ? { ...p, savedByMe: nextSaved } : p));
      });
      setPostDetail((prev) =>
        prev && prev.id === post.id ? { ...prev, savedByMe: nextSaved } : prev,
      );
      notify({
        title: nextSaved ? 'Kiriman disimpan' : 'Kiriman dikeluarkan dari daftar tersimpan',
        tone: 'success',
      });
    } catch (err) {
      notify({
        title: 'Status simpan gagal diperbarui',
        description: err instanceof Error ? err.message : 'Coba lagi.',
        tone: 'error',
      });
    } finally {
      setPostBusy(post.id, false);
    }
  };

  const handleShare = async (post: CommunityPostItem) => {
    setPostBusy(post.id, true);
    try {
      const res = await authFetch(`/api/community/posts/${post.id}/share`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to share post.');
      }
      const shareCount = Number(data.shareCount);
      const shareUrl = `${window.location.origin}${data.sharePath ?? `/?community=${post.id}`}`;

      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, shareCount } : p)),
      );
      setPostDetail((prev) => (prev && prev.id === post.id ? { ...prev, shareCount } : prev));

      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          notify({
            title: 'Share link copied',
            description: 'Anyone with access to LEAD LMS can open this post.',
            tone: 'success',
          });
          return;
        } catch {
          // Fallback dialog below
        }
      }
      setShareFallbackUrl(shareUrl);
    } catch (err) {
      notify({
        title: 'Could not share post',
        description: err instanceof Error ? err.message : 'Coba lagi.',
        tone: 'error',
      });
    } finally {
      setPostBusy(post.id, false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postDetail || submittingComment) return;
    const trimmed = commentBody.trim();
    if (!trimmed) return;

    setSubmittingComment(true);
    try {
      const data = await replyRequest.send(`/api/community/posts/${postDetail.id}/comments`, { body: trimmed });
      setCommentBody('');
      setPostDetail((prev) =>
        prev && prev.id === postDetail.id && !prev.comments.some(comment => comment.id === data.comment.id)
          ? {
              ...prev,
              commentCount: prev.commentCount + 1,
              comments: [...prev.comments, data.comment],
            }
          : prev,
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postDetail.id ? { ...p, commentCount: p.commentCount + 1 } : p,
        ),
      );
      notify({ title: 'Balasan terkirim', tone: 'success' });
    } catch (err) {
      notify({
        title: 'Balasan gagal. Draf masih ada, coba lagi.',
        description: err instanceof Error ? err.message : 'Coba lagi.',
        tone: 'error',
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  const closeReport = () => {
    setReportError(false);
    reportRequest.reset();
    setReportTarget(null);
    setReportDetails('');
    setReportReason('');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const reason = COMMUNITY_REPORT_REASONS.find(item => item.value === reportReason);
    if (!reportTarget || !reason || submittingReport) return;

    setReportError(false);
    setSubmittingReport(true);
    try {
      await reportRequest.send('/api/community/reports', {
        targetType: reportTarget.type,
        targetId: reportTarget.id,
        reason: reason.label,
        details: reportDetails.trim() || null,
      });
      notify({
        title: isDemo ? 'Laporan contoh tercatat' : 'Laporan terkirim',
        description: isDemo ? 'Laporan hanya disimpan selama sesi ini.' : 'Tim pembelajaran akan meninjau laporanmu.',
        tone: 'success',
      });
      closeReport();
    } catch {
      setReportError(true);
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleBackToFeed = () => {
    setPostDetail(null);
    setDetailError(null);
    setCommentBody('');
    onClearInitialPost?.();
  };

  const selectedResourcePreview = composerResourceId
    ? publishedResources.find((r) => r.id === Number(composerResourceId)) ?? null
    : null;
  const selectedModulePreview = composerModuleId
    ? publishedModules.find((m) => m.id === Number(composerModuleId)) ?? null
    : null;

  const renderSharedPreview = (post: CommunityPostItem) => {
    if (post.postType === 'shared_resource') {
      if (!post.sharedResource) {
        return (
          <div className="rounded-xl border border-dashed border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            This shared Knowledge Hub resource is no longer published.
          </div>
        );
      }
      const res = post.sharedResource;
      return (
        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="lime" className="gap-1">
                  <Library className="h-3 w-3" />
                  Knowledge Hub
                </Badge>
                <Badge variant="neutral">{KNOWLEDGE_CONTENT_FORMAT_LABELS[res.contentFormat]}</Badge>
                {res.resourceTypeName && <Badge variant="neutral">{res.resourceTypeName}</Badge>}
              </div>
              <h4 className="font-semibold text-sm text-foreground">{res.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-2">{res.description}</p>
            </div>
            {onOpenKnowledgeResource && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => onOpenKnowledgeResource(res.id)}
              >
                Open
              </Button>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Source: {res.authorSource}
            {res.categoryName ? ` · ${res.categoryName}` : ''}
          </p>
        </div>
      );
    }

    if (post.postType === 'shared_module') {
      if (!post.sharedModule) {
        return (
          <div className="rounded-xl border border-dashed border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            This shared Explore Learning module is no longer published.
          </div>
        );
      }
      const mod = post.sharedModule;
      return (
        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="cream" className="gap-1">
                  <Compass className="h-3 w-3" />
                  Explore Learning
                </Badge>
                <Badge variant="neutral">{mod.competencyLevel}</Badge>
                <Badge variant="neutral">{LEARNING_TIER_LABELS[mod.learningTier]}</Badge>
              </div>
              <h4 className="font-semibold text-sm text-foreground">{mod.title}</h4>
              {mod.summary && (
                <p className="text-xs text-muted-foreground line-clamp-2">{mod.summary}</p>
              )}
            </div>
            {onOpenModule && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => onOpenModule(mod.id)}
              >
                Open Module
              </Button>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {mod.code}
            {mod.categoryName ? ` · ${mod.categoryName}` : ''}
            {mod.estimatedMinutes ? ` · ~${mod.estimatedMinutes} min` : ''}
          </p>
        </div>
      );
    }

    return null;
  };

  const renderPostActions = (post: CommunityPostItem, isDetail = false) => {
    const busy = busyPostIds.has(post.id);
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant={post.likedByMe ? 'secondary' : 'ghost'}
            size="sm"
            disabled={busy}
            aria-pressed={post.likedByMe}
            onClick={() => handleToggleLike(post)}
            className={post.likedByMe ? 'text-primary bg-secondary' : ''}
          >
            <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} />
            <span>Suka</span>
            <span className="text-xs tabular-nums">({post.likeCount})</span>
          </Button>
          {!isDetail && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onSelectPost(post.id)}
            >
              <MessageSquare className="h-4 w-4" />
              <span>Balas</span>
              <span className="text-xs tabular-nums">({post.commentCount})</span>
            </Button>
          )}
          {isDetail && (
            <span className="inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-muted-foreground">
              <MessageSquare className="h-4 w-4" />
              {post.commentCount} balasan
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            aria-pressed={post.savedByMe}
            onClick={() => handleToggleSave(post)}
            className={post.savedByMe ? 'text-brand-blue-ink bg-brand-blue-soft' : ''}
          >
            {post.savedByMe ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            <span>{post.savedByMe ? 'Tersimpan' : 'Simpan'}</span>
          </Button>
          {!isDemo && <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => handleShare(post)}
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
            {post.shareCount > 0 && (
              <span className="text-xs tabular-nums">({post.shareCount})</span>
            )}
          </Button>}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive"
          onClick={() =>
            setReportTarget({
              type: 'post',
              id: post.id,
              label: post.title || `Kiriman dari ${post.author.fullName}`,
            })
          }
        >
          <Flag className="h-3.5 w-3.5" />
          <span>Laporkan</span>
        </Button>
      </div>
    );
  };

  // -------------------------------------------------------------------------
  // Post Detail View
  // -------------------------------------------------------------------------
  const reportDialog = (
      <Dialog open={reportTarget !== null} onOpenChange={(open) => !open && !submittingReport && closeReport()}>
        <DialogContent {...focusHandlers} closeLabel="Tutup" className="max-h-[90dvh] overflow-y-auto [overflow-wrap:anywhere] [&>button]:size-11">
          <DialogHeader className="pr-10">
            <DialogTitle>Laporkan konten</DialogTitle>
            <DialogDescription>
              {reportTarget?.label}. {isDemo ? 'Contoh saja. Laporan tidak dikirim ke moderator.' : 'Tim pembelajaran akan meninjau laporanmu.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="report-reason">Alasan laporan</Label>
              <select
                id="report-reason"
                disabled={submittingReport}
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <option value="" disabled>Pilih alasan laporan</option>
                {COMMUNITY_REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {reportLabels[r.value] ?? r.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-details">Keterangan (opsional)</Label>
              <textarea
                id="report-details"
                readOnly={submittingReport}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="Jelaskan bagian yang perlu ditinjau."
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              />
            </div>
            {reportError && <p role="alert" className="text-sm text-destructive">
              Laporan belum terkonfirmasi. Periksa isian lalu kirim lagi.
            </p>}
            <DialogFooter>
              <Button type="button" variant="outline" disabled={submittingReport} onClick={closeReport}>
                Batal
              </Button>
              <Button type="submit" disabled={submittingReport}>
                {submittingReport ? 'Mengirim…' : 'Kirim laporan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
  );

  if (selectedPostId !== null) {
    return (
      <div className="mx-auto max-w-4xl space-y-5 [overflow-wrap:anywhere]">
        <div className="flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={handleBackToFeed}>
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Community
          </Button>
        </div>

        {detailLoading ? (
          <LoadingState label="Memuat diskusi dan balasan…" />
        ) : detailError || !postDetail ? (
          <Card>
            <CardContent className="p-8">
              <EmptyState
                icon={MessageSquare}
                title="Diskusi tidak tersedia"
                description={
                  detailError || 'Diskusi ini mungkin sudah tidak tersedia.'
                }
                action={
                  <Button type="button" variant="outline" onClick={handleBackToFeed}>
                    Kembali ke daftar
                  </Button>
                }
              />
            </CardContent>
          </Card>
        ) : (
          <div className="mx-auto max-w-4xl space-y-5 [overflow-wrap:anywhere]">
            <Card>
              <CardHeader className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-10 w-10 shrink-0">
                      {postDetail.author.avatarUrl && (
                        <AvatarImage
                          src={postDetail.author.avatarUrl}
                          alt={postDetail.author.fullName}
                        />
                      )}
                      <AvatarFallback>{getInitials(postDetail.author.fullName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {postDetail.author.fullName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {[postDetail.author.jobTitle, postDetail.author.department]
                          .filter(Boolean)
                          .join(' · ') || 'Peserta'}
                        {' · '}
                        {formatRelativeTime(postDetail.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={postTypeBadgeVariant(postDetail.postType)}>
                      {typeLabels[postDetail.postType]}
                    </Badge>
                    {postDetail.categoryName && (
                      <Badge variant="neutral">{postDetail.categoryName}</Badge>
                    )}
                  </div>
                </div>
                {postDetail.title && (
                  <CardTitle className="text-xl">{postDetail.title}</CardTitle>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-base text-foreground whitespace-pre-wrap [overflow-wrap:anywhere] leading-relaxed">
                  {postDetail.body}
                </p>
                {renderSharedPreview(postDetail)}
                {renderPostActions(postDetail, true)}
              </CardContent>
            </Card>

            {/* Flat Comments Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Balasan ({postDetail.comments.length})
                </CardTitle>
                <CardDescription>
                  Bagikan pengalaman atau beri contoh yang membantu.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form onSubmit={handleAddComment} className="space-y-3">
                  <textarea
                    readOnly={submittingComment}
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    aria-label="Balasan"
                    placeholder="Tulis balasan…"
                    rows={3}
                    maxLength={2000}
                    className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue resize-y"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={submittingComment || !commentBody.trim()}
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submittingComment ? 'Mengirim…' : 'Kirim balasan'}
                    </Button>
                  </div>
                </form>

                {postDetail.comments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border py-8 px-4 text-center text-sm text-muted-foreground">
                    Belum ada balasan. Jadilah yang pertama menanggapi.
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {postDetail.comments.map((comment) => (
                      <div key={comment.id} className="py-4 first:pt-2 last:pb-0 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar className="h-8 w-8 shrink-0">
                              {comment.author.avatarUrl && (
                                <AvatarImage
                                  src={comment.author.avatarUrl}
                                  alt={comment.author.fullName}
                                />
                              )}
                              <AvatarFallback>
                                {getInitials(comment.author.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {comment.author.fullName}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {[comment.author.jobTitle, comment.author.department]
                                  .filter(Boolean)
                                  .join(' · ') || 'Peserta'}
                                {' · '}
                                {formatRelativeTime(comment.createdAt)}
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive shrink-0"
                            onClick={() =>
                              setReportTarget({
                                type: 'comment',
                                id: comment.id,
                                label: `Balasan dari ${comment.author.fullName}`,
                              })
                            }
                          >
                            <Flag className="h-3.5 w-3.5" />
                            <span>Laporkan</span>
                          </Button>
                        </div>
                        <p className="pl-10 text-base text-foreground whitespace-pre-wrap [overflow-wrap:anywhere] leading-relaxed">
                          {comment.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {reportDialog}

        {/* Share Fallback Dialog */}
        <Dialog
          open={shareFallbackUrl !== null}
          onOpenChange={(open) => !open && setShareFallbackUrl(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Post Link</DialogTitle>
              <DialogDescription>
                Copy the link below to share this post with colleagues.
              </DialogDescription>
            </DialogHeader>
            <Input
              readOnly
              value={shareFallbackUrl ?? ''}
              onFocus={(e) => e.currentTarget.select()}
            />
            <DialogFooter>
              <Button type="button" onClick={() => setShareFallbackUrl(null)}>
                Done
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Main Feed View
  // -------------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-4xl space-y-5 [overflow-wrap:anywhere]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight">
            Learning Community
          </h2>
          <p className="text-sm text-muted-foreground">
            {isDemo ? 'Contoh · Gunakan data rekaan. Diskusi tidak menambah XP dan akan diatur ulang saat halaman dimuat ulang.' : 'Bagikan pengalaman atau ajukan pertanyaan kepada peserta lain.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadFeed(activeTab)}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Muat ulang
          </Button>
          <Button type="button" size="sm" onClick={() => openComposer('discussion')}>
            <Plus className="h-4 w-4" />
            Tulis kiriman
          </Button>
        </div>
      </div>

      <div role="group" aria-label="Urutan diskusi" className="flex flex-wrap gap-1 border-b border-border">
        {(['latest', 'for_you', 'saved'] as const).map(tab => (
          <Button key={tab} variant="ghost" aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)}
            className="rounded-none border-b-2 border-transparent px-3 text-muted-foreground aria-pressed:border-primary aria-pressed:text-primary">
            {{ latest: 'Latest', for_you: 'For You', saved: 'Tersimpan' }[tab]}
          </Button>
        ))}
      </div>
      {activeTab === 'for_you' && isDemo && (
        <p className="text-sm text-muted-foreground">Diskusi sesuai minat di Profile muncul lebih dulu. Jika belum ada minat, urutannya mengikuti Latest.</p>
      )}

      {/* Feed Content */}
      {loading ? (
        <LoadingState label="Memuat diskusi…" />
      ) : error ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={MessageSquare}
              title="Diskusi tidak dapat dimuat"
              description={error}
              action={
                <Button type="button" variant="outline" onClick={() => void loadFeed(activeTab)}>
                  Coba lagi
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : posts.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={activeTab === 'saved' ? Bookmark : MessageSquare}
              title={
                activeTab === 'saved'
                  ? 'Belum ada kiriman tersimpan'
                  : 'Belum ada diskusi'
              }
              description={
                activeTab === 'saved'
                  ? 'Pilih Simpan pada diskusi yang ingin kamu baca lagi.'
                  : 'Mulai diskusi atau ajukan pertanyaan.'
              }
              action={
                activeTab === 'saved' ? (
                  <Button type="button" variant="outline" onClick={() => setActiveTab('latest')}>
                    Lihat diskusi terbaru
                  </Button>
                ) : (
                  <Button type="button" onClick={() => openComposer('discussion')}>
                    <Plus className="h-4 w-4" />
                    Tulis kiriman pertama
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const TypeIcon = postTypeIcon(post.postType);
            return (
              <Card key={post.id} className="transition-colors hover:border-border/90">
                <CardContent className="p-5 space-y-3">
                  {/* Author & Badges */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-9 w-9 shrink-0">
                        {post.author.avatarUrl && (
                          <AvatarImage src={post.author.avatarUrl} alt={post.author.fullName} />
                        )}
                        <AvatarFallback>{getInitials(post.author.fullName)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {post.author.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {[post.author.jobTitle, post.author.department]
                            .filter(Boolean)
                            .join(' · ') || 'Peserta'}
                          {' · '}
                          {formatRelativeTime(post.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={postTypeBadgeVariant(post.postType)} className="gap-1">
                        <TypeIcon className="h-3 w-3" />
                        {typeLabels[post.postType]}
                      </Badge>
                      {post.categoryName && (
                        <Badge variant="neutral">{post.categoryName}</Badge>
                      )}
                      {activeTab === 'for_you' && post.relevanceScore > 0 && (
                        <Badge variant="blue">Sesuai minat</Badge>
                      )}
                    </div>
                  </div>

                  {/* Body (clickable to open detail) */}
                  <button
                    type="button"
                    onClick={() => onSelectPost(post.id)}
                    className="block w-full text-left space-y-1.5 cursor-pointer group min-h-11 rounded-md focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {post.title && (
                      <h3 className="font-display text-base font-semibold text-foreground group-hover:text-brand-blue-ink transition-colors">
                        {post.title}
                      </h3>
                    )}
                    <p className="text-base text-foreground whitespace-pre-wrap [overflow-wrap:anywhere] leading-relaxed line-clamp-5">
                      {post.body}
                    </p>
                  </button>

                  {renderSharedPreview(post)}
                  {renderPostActions(post)}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Post Dialog */}
      <Dialog
        open={composerOpen}
        onOpenChange={(open) => {
          if (submittingPost) return;
          setComposerOpen(open);
          if (!open) resetComposer();
        }}
      >
        <DialogContent {...focusHandlers} closeLabel="Tutup" className="max-w-xl max-h-[90dvh] overflow-y-auto [&>button]:size-11">
          <DialogHeader className="pr-10">
            <DialogTitle>Buat kiriman</DialogTitle>
            <DialogDescription>
              Bagikan pengalaman belajar atau tanyakan hal yang belum jelas.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreatePost}>
            <fieldset disabled={submittingPost} className="min-w-0 space-y-4">
            <div className="space-y-1.5">
              <Label>Jenis kiriman</Label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    'discussion',
                    'question',
                    'shared_resource',
                    'shared_module',
                  ] as CommunityPostType[]
                ).filter(type => !isDemo || type === 'discussion' || type === 'question').map((type) => {
                  const Icon = postTypeIcon(type);
                  const active = composerType === type;
                  return (
                    <button
                      key={type}
                      aria-pressed={active}
                      type="button"
                      onClick={() => {
                        setComposerType(type);
                        if (type !== 'shared_resource') setComposerResourceId('');
                        if (type !== 'shared_module') setComposerModuleId('');
                      }}
                      className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-brand-blue bg-brand-blue-soft text-brand-blue-ink'
                          : 'border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{typeLabels[type]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {composerType === 'shared_resource' && (
              <div className="space-y-2">
                <Label htmlFor="composer-resource">Published Knowledge Hub Resource</Label>
                <select
                  id="composer-resource"
                  value={composerResourceId}
                  onChange={(e) => setComposerResourceId(e.target.value)}
                  disabled={pickersLoading}
                  className="w-full h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  <option value="">
                    {pickersLoading
                      ? 'Loading published resources...'
                      : publishedResources.length === 0
                        ? 'No published Knowledge Hub resources available'
                        : 'Select a Knowledge Hub resource...'}
                  </option>
                  {publishedResources.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.title} ({KNOWLEDGE_CONTENT_FORMAT_LABELS[r.contentFormat]})
                    </option>
                  ))}
                </select>
                {selectedResourcePreview && (
                  <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs space-y-1">
                    <p className="font-semibold text-foreground">{selectedResourcePreview.title}</p>
                    <p className="text-muted-foreground line-clamp-2">
                      {selectedResourcePreview.description}
                    </p>
                  </div>
                )}
              </div>
            )}

            {composerType === 'shared_module' && (
              <div className="space-y-2">
                <Label htmlFor="composer-module">Published Explore Learning Module</Label>
                <select
                  id="composer-module"
                  value={composerModuleId}
                  onChange={(e) => setComposerModuleId(e.target.value)}
                  disabled={pickersLoading}
                  className="w-full h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  <option value="">
                    {pickersLoading
                      ? 'Loading published modules...'
                      : publishedModules.length === 0
                        ? 'No published learning modules available'
                        : 'Select a learning module...'}
                  </option>
                  {publishedModules.map((m) => (
                    <option key={m.id} value={String(m.id)}>
                      {m.code} — {m.title} ({m.competencyLevel})
                    </option>
                  ))}
                </select>
                {selectedModulePreview && (
                  <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs space-y-1">
                    <p className="font-semibold text-foreground">
                      {selectedModulePreview.code} · {selectedModulePreview.title}
                    </p>
                    {selectedModulePreview.summary && (
                      <p className="text-muted-foreground line-clamp-2">
                        {selectedModulePreview.summary}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="composer-title">Judul (opsional)</Label>
                <Input
                  id="composer-title"
                  value={composerTitle}
                  onChange={(e) => setComposerTitle(e.target.value)}
                  maxLength={180}
                  placeholder="Judul singkat"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="composer-category">Kategori (opsional)</Label>
                <select
                  id="composer-category"
                  value={composerCategoryId}
                  onChange={(e) => setComposerCategoryId(e.target.value)}
                  className="w-full h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  <option value="">Tanpa kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="composer-body">
                {composerType === 'question' ? 'Pertanyaanmu' : 'Isi kiriman'}
              </Label>
              <textarea
                id="composer-body"
                minLength={3}
                required
                value={composerBody}
                onChange={(e) => setComposerBody(e.target.value)}
                rows={5}
                maxLength={5000}
                placeholder={
                  composerType === 'question'
                    ? 'Apa yang ingin kamu tanyakan?'
                    : composerType === 'shared_resource'
                      ? 'Why is this Knowledge Hub resource helpful for your role or team?'
                      : composerType === 'shared_module'
                        ? 'What key takeaway made this module worth recommending?'
                        : 'Tulis pengalaman belajarmu…'
                }
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue resize-y"
              />
            </div>

            {postError && <p role="alert" className="text-sm text-destructive">
              Kiriman belum terkonfirmasi. Tulisanmu masih di sini. Tekan Kirim untuk mencoba lagi.
            </p>}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setComposerOpen(false);
                  resetComposer();
                }}
              >
                Batal
              </Button>
              <Button type="submit" disabled={submittingPost}>
                {submittingPost ? 'Mengirim…' : 'Kirim'}
              </Button>
            </DialogFooter>
            </fieldset>
          </form>
        </DialogContent>
      </Dialog>

      {reportDialog}

      {/* Share Fallback Dialog */}
      <Dialog
        open={shareFallbackUrl !== null}
        onOpenChange={(open) => !open && setShareFallbackUrl(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Post Link</DialogTitle>
            <DialogDescription>
              Copy the link below to share this post with colleagues.
            </DialogDescription>
          </DialogHeader>
          <Input
            readOnly
            value={shareFallbackUrl ?? ''}
            onFocus={(e) => e.currentTarget.select()}
          />
          <DialogFooter>
            <Button type="button" onClick={() => setShareFallbackUrl(null)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
