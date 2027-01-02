import { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Download,
  Eye,
  Library,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Share2,
  X,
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
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { useToast } from '@/src/components/ui/toast';
import { authFetch } from '@/src/lib/firebase';
import {
  EMPTY_KNOWLEDGE_CHECKLIST,
  KNOWLEDGE_CONTENT_FORMAT_LABELS,
  KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS,
  normalizeTopicKeywords,
  type AdminAuthoringTopicSuggestion,
  type AdminKnowledgeResourceDetail,
  type AdminKnowledgeResourceRow,
  type AdminKnowledgeUpsertInput,
  type AdminModuleRow,
  type KnowledgeContentFormat,
  type KnowledgePublicationChecklistDto,
  type KnowledgeResourceStatus,
  type KnowledgeResourceTypeSummary,
  type KnowledgeUsageCounts,
  type ModuleCategorySummary,
} from '@/src/shared/types';

interface OwnerOption {
  id: number;
  fullName: string;
  email: string;
}

interface AdminSummary extends KnowledgeUsageCounts {
  totalResources: number;
  draftCount: number;
  publishedCount: number;
  archivedCount: number;
}

interface FormState {
  title: string;
  description: string;
  categoryId: string;
  resourceTypeId: string;
  contentFormat: KnowledgeContentFormat;
  topicsText: string;
  authorSource: string;
  contentBody: string;
  resourceUrl: string;
  downloadUrl: string;
  allowDownload: boolean;
  contentOwnerId: string;
  accessRights: string;
  version: string;
  reviewDate: string;
  publicationChecklist: KnowledgePublicationChecklistDto;
  relatedResourceIds: number[];
  relatedModuleIds: number[];
}

function emptyForm(
  defaultCategoryId: string,
  defaultResourceTypeId: string,
  defaultOwnerId: string,
): FormState {
  return {
    title: '',
    description: '',
    categoryId: defaultCategoryId,
    resourceTypeId: defaultResourceTypeId,
    contentFormat: 'article',
    topicsText: '',
    authorSource: '',
    contentBody: '',
    resourceUrl: '',
    downloadUrl: '',
    allowDownload: false,
    contentOwnerId: defaultOwnerId,
    accessRights: '',
    version: '',
    reviewDate: '',
    publicationChecklist: { ...EMPTY_KNOWLEDGE_CHECKLIST },
    relatedResourceIds: [],
    relatedModuleIds: [],
  };
}

function detailToForm(detail: AdminKnowledgeResourceDetail): FormState {
  return {
    title: detail.title,
    description: detail.description,
    categoryId: String(detail.categoryId),
    resourceTypeId: String(detail.resourceTypeId),
    contentFormat: detail.contentFormat,
    topicsText: detail.topics.join(', '),
    authorSource: detail.authorSource,
    contentBody: detail.contentBody ?? '',
    resourceUrl: detail.resourceUrl ?? '',
    downloadUrl: detail.downloadUrl ?? '',
    allowDownload: detail.allowDownload,
    contentOwnerId: detail.contentOwnerId ? String(detail.contentOwnerId) : '',
    accessRights: detail.accessRights ?? '',
    version: detail.version ?? '',
    reviewDate: detail.reviewDate ? detail.reviewDate.slice(0, 10) : '',
    publicationChecklist: { ...detail.publicationChecklist },
    relatedResourceIds: [...detail.relatedResourceIds],
    relatedModuleIds: [...detail.relatedModuleIds],
  };
}

function statusBadgeVariant(status: KnowledgeResourceStatus): 'lime' | 'cream' | 'neutral' {
  if (status === 'published') return 'lime';
  if (status === 'draft') return 'cream';
  return 'neutral';
}

function formatShortDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function KnowledgeManagementView() {
  const { notify } = useToast();

  const [resources, setResources] = useState<AdminKnowledgeResourceRow[]>([]);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [categories, setCategories] = useState<ModuleCategorySummary[]>([]);
  const [resourceTypes, setResourceTypes] = useState<KnowledgeResourceTypeSummary[]>([]);
  const [owners, setOwners] = useState<OwnerOption[]>([]);
  const [modules, setModules] = useState<AdminModuleRow[]>([]);
  const [topicSuggestions, setTopicSuggestions] = useState<AdminAuthoringTopicSuggestion[]>([]);
  const [topicInput, setTopicInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [editingStatus, setEditingStatus] = useState<KnowledgeResourceStatus>('draft');
  const [revision,setRevision] = useState<number>();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState<number | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [resList, catRes, rtRes, ownerRes, modRes, topicRes] = await Promise.all([
        authFetch('/api/admin/knowledge/resources'),
        authFetch('/api/knowledge/categories'),
        authFetch('/api/knowledge/resource-types'),
        authFetch('/api/admin/knowledge/owners'),
        authFetch('/api/admin/modules'),
        authFetch('/api/admin/learning/topics'),
      ]);

      const listJson = await resList.json();
      if (!resList.ok) {
        throw new Error(listJson.error || 'Failed to load Knowledge Hub resources.');
      }
      setResources((listJson.resources ?? []) as AdminKnowledgeResourceRow[]);
      setSummary((listJson.summary ?? null) as AdminSummary | null);

      if (catRes.ok) {
        const json = await catRes.json();
        setCategories((json.categories ?? []) as ModuleCategorySummary[]);
      }
      if (rtRes.ok) {
        const json = await rtRes.json();
        setResourceTypes((json.resourceTypes ?? []) as KnowledgeResourceTypeSummary[]);
      }
      if (ownerRes.ok) {
        const json = await ownerRes.json();
        setOwners((json.owners ?? []) as OwnerOption[]);
      }
      if (modRes.ok) {
        const json = await modRes.json();
        setModules((json.modules ?? []) as AdminModuleRow[]);
      }
      if (topicRes.ok) {
        const json = await topicRes.json();
        setTopicSuggestions((json.suggestions ?? []) as AdminAuthoringTopicSuggestion[]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Content Management.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const openCreateForm = () => {
    setEditingId('new');
    setEditingStatus('draft');
    setForm(
      emptyForm(
        categories[0] ? String(categories[0].id) : '',
        resourceTypes[0] ? String(resourceTypes[0].id) : '',
        owners[0] ? String(owners[0].id) : '',
      ),
    );
  };

  const openEditForm = async (resourceId: number) => {
    try {
      const res = await authFetch(`/api/admin/knowledge/resources/${resourceId}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load resource detail.');
      }
      const detail = json.resource as AdminKnowledgeResourceDetail;
      setEditingId(detail.id);
      setRevision(detail.revision);
      setEditingStatus(detail.status);
      const initial = detailToForm(detail);
      // A new revision starts with download off and requires a fresh review.
      if (!detail.hasDraft) {
        initial.allowDownload = false;
        initial.publicationChecklist = {...EMPTY_KNOWLEDGE_CHECKLIST};
      }
      setForm(initial);
    } catch (err) {
      notify({
        title: 'Unable to open editor',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  };

  const buildPayload = (current: FormState): AdminKnowledgeUpsertInput => ({
    title: current.title.trim(),
    description: current.description.trim(),
    categoryId: Number(current.categoryId),
    resourceTypeId: Number(current.resourceTypeId),
    contentFormat: current.contentFormat,
    topics: normalizeTopicKeywords(
      current.topicsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
    authorSource: current.authorSource.trim(),
    contentBody: current.contentBody.trim() || null,
    resourceUrl: current.resourceUrl.trim() || null,
    downloadUrl: current.allowDownload ? current.downloadUrl.trim() || null : null,
    allowDownload: current.allowDownload,
    contentOwnerId: current.contentOwnerId ? Number(current.contentOwnerId) : null,
    accessRights: current.accessRights.trim() || null,
    version: current.version.trim() || null,
    reviewDate: current.reviewDate.trim() || null,
    publicationChecklist: current.publicationChecklist,
    relatedResourceIds: current.relatedResourceIds,
    relatedModuleIds: current.relatedModuleIds,
  });

  const handleSave = async (andPublish = false) => {
    if (!form || editingId === null) return;
    setSaving(true);
    try {
      const payload = buildPayload(form);
      const isNew = editingId === 'new';
      const res = await authFetch(
        isNew ? '/api/admin/knowledge/resources' : `/api/admin/knowledge/resources/${editingId}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({...payload, revision:isNew ? undefined : revision}),
        },
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save knowledge resource.');
      }

      const saved = json.resource as AdminKnowledgeResourceDetail;
      setEditingId(saved.id);
      setRevision(saved.revision);
      setEditingStatus(saved.status);
      setForm(detailToForm(saved));

      if (andPublish) {
        const pubRes = await authFetch(`/api/admin/knowledge/resources/${saved.id}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'published',revision:saved.revision }),
        });
        const pubJson = await pubRes.json();
        if (!pubRes.ok) {
          throw new Error(pubJson.error || 'Saved as draft, but could not publish yet.');
        }
        const published = pubJson.resource as AdminKnowledgeResourceDetail;
        setRevision(published.revision);
        setEditingStatus(published.status);
        setForm(null);
        setEditingId(null);
        notify({
          title: 'Resource published',
          description: 'This resource is now available in Knowledge Hub.',
          tone: 'success',
        });
      } else {
        notify({
          title: isNew ? 'Draft created' : 'Resource updated',
          description: 'Draft saved. Publish to make these changes visible.',
          tone: 'success',
        });
      }

      await loadAll();
    } catch (err) {
      notify({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Please review the fields and try again.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (resourceId: number, status: KnowledgeResourceStatus) => {
    setStatusBusyId(resourceId);
    try {
      const res = await authFetch(`/api/admin/knowledge/resources/${resourceId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status,revision:resources.find(r=>r.id===resourceId)?.revision }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to update resource status.');
      }
      notify({
        title:
          status === 'published'
            ? 'Resource published'
            : status === 'archived'
              ? 'Resource archived'
              : 'Moved to draft',
        description:
          status === 'published'
            ? 'Employees can now access it in Knowledge Hub.'
            : 'Change recorded in the audit log.',
        tone: 'success',
      });
      await loadAll();
    } catch (err) {
      notify({
        title: 'Status update blocked',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setStatusBusyId(null);
    }
  };

  if (editingId !== null && form) {
    const selectedType = resourceTypes.find((rt) => String(rt.id) === form.resourceTypeId);
    const checkedCount = KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS.filter(
      (i) => form.publicationChecklist[i.key],
    ).length;
    const allChecked = checkedCount === KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS.length;

    return (
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingId(null);
              setForm(null);
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Content Management</span>
          </Button>
          <Badge variant={statusBadgeVariant(editingStatus)} className="capitalize">
            {editingStatus}
          </Badge>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {editingId === 'new' ? 'Create Knowledge Resource' : 'Edit Knowledge Resource'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Check the source, usage rights and Sample text before publishing
            to Knowledge Hub.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-base">Public Metadata (Displayed to Employees)</CardTitle>
                <CardDescription>Shown on Knowledge Hub catalog & detail pages.</CardDescription>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="kh-title">Resource Title *</Label>
                  <Input
                    id="kh-title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Concise title describing the resource or its benefit"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="kh-desc">Description *</Label>
                  <textarea
                    id="kh-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Summary of content, key takeaways, and practical usage"
                    className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="kh-category">Category *</Label>
                    <select
                      id="kh-category"
                      value={form.categoryId}
                      onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={String(cat.id)}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="kh-type">Resource Type *</Label>
                    <select
                      id="kh-type"
                      value={form.resourceTypeId}
                      onChange={(e) => setForm({ ...form, resourceTypeId: e.target.value })}
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {resourceTypes.map((rt) => (
                        <option key={rt.id} value={String(rt.id)}>
                          {rt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="kh-format">Content Format *</Label>
                    <select
                      id="kh-format"
                      value={form.contentFormat}
                      onChange={(e) =>
                        setForm({ ...form, contentFormat: e.target.value as KnowledgeContentFormat })
                      }
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {(['article', 'video', 'pdf', 'presentation'] as KnowledgeContentFormat[]).map(
                        (fmt) => (
                          <option key={fmt} value={fmt}>
                            {KNOWLEDGE_CONTENT_FORMAT_LABELS[fmt]}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                {selectedType && (
                  <p className="rounded-lg bg-background border border-[#E3E8F1] px-3 py-2 text-xs text-muted-foreground">
                    <strong className="text-foreground">{selectedType.name}:</strong>{' '}
                    {selectedType.description}
                  </p>
                )}

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="kh-author">Author / Source *</Label>
                    <Input
                      id="kh-author"
                      value={form.authorSource}
                      onChange={(e) => setForm({ ...form, allowDownload:false, authorSource: e.target.value })}
                      placeholder="Author, team, organization, or external source"
                    />
                  </div>

                  {(() => {
                    const currentTopics = normalizeTopicKeywords(
                      form.topicsText
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    );
                    const selectedKeys = new Set(currentTopics.map((t) => t.toLowerCase()));
                    const selectedCat = categories.find((c) => String(c.id) === form.categoryId);
                    const suggestions = topicSuggestions.filter(
                      (s) =>
                        !selectedKeys.has(s.topic) &&
                        (!selectedCat ||
                          !s.categorySlug ||
                          s.categorySlug === selectedCat.slug ||
                          s.categoryId === selectedCat.id),
                    );

                    const addTopic = (raw: string) => {
                      const next = normalizeTopicKeywords([
                        ...currentTopics,
                        ...raw.split(',').map((s) => s.trim()),
                      ]);
                      setForm({ ...form, topicsText: next.join(', ') });
                    };

                    const removeTopic = (target: string) => {
                      const next = currentTopics.filter(
                        (t) => t.toLowerCase() !== target.toLowerCase(),
                      );
                      setForm({ ...form, topicsText: next.join(', ') });
                    };

                    return (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="kh-topics">Topics / Tags</Label>
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {currentTopics.length}/20
                          </span>
                        </div>
                        {currentTopics.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {currentTopics.map((topic) => (
                              <span
                                key={topic.toLowerCase()}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-blue bg-brand-blue-soft px-2.5 py-1 text-xs font-medium text-brand-blue-ink"
                              >
                                <span>{topic}</span>
                                <button
                                  type="button"
                                  aria-label={`Remove topic ${topic}`}
                                  onClick={() => removeTopic(topic)}
                                  className="hover:text-destructive cursor-pointer"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Input
                            id="kh-topics"
                            value={topicInput}
                            onChange={(e) => setTopicInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (!topicInput.trim()) return;
                                addTopic(topicInput);
                                setTopicInput('');
                              }
                            }}
                            placeholder="Add custom topic (or comma-separated) and press Enter..."
                            maxLength={80}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (!topicInput.trim()) return;
                              addTopic(topicInput);
                              setTopicInput('');
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </Button>
                        </div>
                        {suggestions.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-medium text-muted-foreground">
                              Suggested topics{selectedCat ? ` for ${selectedCat.name}` : ''}:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {suggestions.map((s) => (
                                <button
                                  key={s.topic}
                                  type="button"
                                  onClick={() => addTopic(s.label)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-brand-blue hover:bg-brand-blue-soft/60 hover:text-brand-blue-ink transition-colors cursor-pointer"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                  <span>{s.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-base">Content & Download Permissions</CardTitle>
                <CardDescription>
                  Publish Sample text only. Optional HTTPS references on example.invalid are never fetched.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="kh-url">Sample reference URL (optional)</Label>
                  <Input
                    id="kh-url"
                    value={form.resourceUrl}
                    onChange={(e) => setForm({ ...form, allowDownload:false, resourceUrl: e.target.value })}
                    placeholder="https://example.invalid/sample.pdf"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="kh-body">Sample text (required to publish)</Label>
                  <textarea
                    id="kh-body"
                    rows={7}
                    value={form.contentBody}
                    onChange={(e) => setForm({ ...form, allowDownload:false, contentBody: e.target.value })}
                    placeholder="Use headings (#, ##), bullet points (- item), or numbered steps (1. step)."
                    className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
                  <label className="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.allowDownload}
                      onChange={(e) => setForm({ ...form, allowDownload: e.target.checked })}
                      className="h-4 w-4 rounded border-input accent-brand-blue"
                    />
                    <span>Allow Download (usage rights permit downloading)</span>
                  </label>
                  {form.allowDownload && (
                    <div className="space-y-1.5">
                      <Label htmlFor="kh-dl-url">
                        Sample reference only. Downloads contain the reviewed text.
                      </Label>
                      <Input
                        id="kh-dl-url"
                        value={form.downloadUrl}
                        onChange={(e) => setForm({ ...form, downloadUrl: e.target.value })}
                        placeholder="https://example.invalid/sample.pdf"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-base">Related Resources & Modules</CardTitle>
                <CardDescription>
                  Optional cross-links shown on the Knowledge Hub resource detail page.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label>Related Knowledge Resources</Label>
                  <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-2.5 space-y-2 bg-background">
                    {resources.filter((r) => r.id !== editingId).length === 0 ? (
                      <p className="text-xs text-muted-foreground">No other resources available.</p>
                    ) : (
                      resources
                        .filter((r) => r.id !== editingId)
                        .map((r) => {
                          const checked = form.relatedResourceIds.includes(r.id);
                          return (
                            <label
                              key={r.id}
                              className="flex items-start gap-2 text-xs cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setForm({
                                    ...form,
                                    relatedResourceIds: checked
                                      ? form.relatedResourceIds.filter((id) => id !== r.id)
                                      : [...form.relatedResourceIds, r.id],
                                  })
                                }
                                className="mt-0.5 h-3.5 w-3.5 accent-brand-blue"
                              />
                              <span className="text-foreground">{r.title}</span>
                            </label>
                          );
                        })
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Related Explore Learning Modules</Label>
                  <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-2.5 space-y-2 bg-background">
                    {modules.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No learning modules found.</p>
                    ) : (
                      modules.map((m) => {
                        const checked = form.relatedModuleIds.includes(m.id);
                        return (
                          <label
                            key={m.id}
                            className="flex items-start gap-2 text-xs cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setForm({
                                  ...form,
                                  relatedModuleIds: checked
                                    ? form.relatedModuleIds.filter((id) => id !== m.id)
                                    : [...form.relatedModuleIds, m.id],
                                })
                              }
                              className="mt-0.5 h-3.5 w-3.5 accent-brand-blue"
                            />
                            <span className="text-foreground">
                              {m.title}{' '}
                              <span className="text-muted-foreground font-mono">({m.code})</span>
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-base">Internal Metadata (Not Shown to Employees)</CardTitle>
                <CardDescription>Stored for Learning Academy governance.</CardDescription>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="kh-owner">Content Owner *</Label>
                  <select
                    id="kh-owner"
                    value={form.contentOwnerId}
                    onChange={(e) => setForm({ ...form, contentOwnerId: e.target.value })}
                    className="h-9 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Select owner...</option>
                    {owners.map((o) => (
                      <option key={o.id} value={String(o.id)}>
                        {o.fullName} ({o.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="kh-rights">Usage rights (required to publish)</Label>
                  <Input
                    id="kh-rights"
                    value={form.accessRights}
                    onChange={(e) => setForm({ ...form, allowDownload:false, accessRights: e.target.value })}
                    placeholder="e.g., Original Sample work, internal use permitted"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="kh-version">Version</Label>
                    <Input
                      id="kh-version"
                      value={form.version}
                      onChange={(e) => setForm({ ...form, version: e.target.value })}
                      placeholder="1.0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="kh-review">Review Date</Label>
                    <Input
                      id="kh-review"
                      type="date"
                      value={form.reviewDate}
                      onChange={(e) => setForm({ ...form, reviewDate: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">Publication checklist</CardTitle>
                  <Badge variant={allChecked ? 'lime' : 'orange'} className="tabular-nums">
                    {checkedCount}/8
                  </Badge>
                </div>
                <CardDescription>
                  All 8 items must be verified before publishing to Knowledge Hub.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5 space-y-3">
                {KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS.map((item, idx) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer leading-relaxed"
                  >
                    <input
                      type="checkbox"
                      checked={form.publicationChecklist[item.key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          ...(item.key==='clearUsageRights' && !e.target.checked && {allowDownload:false}),
                          publicationChecklist: {
                            ...form.publicationChecklist,
                            [item.key]: e.target.checked,
                          },
                        })
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-brand-blue"
                    />
                    <span>
                      {idx + 1}. {item.label}
                    </span>
                  </label>
                ))}

                <div className="pt-4 border-t border-border space-y-2">
                  <Button
                    variant="outline"
                    className="w-full"
                    disabled={saving}
                    onClick={() => void handleSave(false)}
                  >
                    {saving ? 'Saving...' : editingId === 'new' ? 'Save Draft' : 'Save Changes'}
                  </Button>
                  {(
                    <Button
                      variant="default"
                      className="w-full"
                      disabled={saving || !allChecked || form.authorSource.trim().length<2 || !form.contentOwnerId || !form.accessRights.trim() || !form.contentBody.trim()}
                      onClick={() => void handleSave(true)}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Save & Publish</span>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue-ink mb-1">
            Knowledge Governance
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Learning Content Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Curate, review with the checklist, publish, update, archive, and monitor usage summary
            for Knowledge Hub resources.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="default" size="sm" onClick={openCreateForm}>
            <Plus className="h-3.5 w-3.5" />
            <span>Create Resource</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => void loadAll()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Resource Usage Summary (Draft LMS 3.3.5 C & Resource Maintenance) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Total Resources</p>
          <p className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
            {summary?.totalResources ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {summary?.publishedCount ?? 0} published · {summary?.draftCount ?? 0} draft
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Access</p>
            <Eye className="h-3.5 w-3.5 text-brand-blue" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
            {summary?.accessCount ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground">Views recorded</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Downloads</p>
            <Download className="h-3.5 w-3.5 text-success" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
            {summary?.downloadCount ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground">Authorized saves</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Bookmarks</p>
            <Bookmark className="h-3.5 w-3.5 text-accent" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
            {summary?.bookmarkCount ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground">Saved events</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Shares</p>
            <Share2 className="h-3.5 w-3.5 text-brand-blue-ink" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
            {summary?.shareCount ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground">Links shared</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Archived</p>
            <Archive className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-foreground tabular-nums">
            {summary?.archivedCount ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground">Retired items</p>
        </Card>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-sm text-destructive flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadAll()}>
            Retry
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base">Knowledge Hub Resources</CardTitle>
          <CardDescription>
            Resource usage summary supports Learning Academy maintenance reviews (Update / Archive).
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingState label="Loading Knowledge Hub resources..." rows={4} />
          ) : resources.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Library}
                title="No knowledge resources yet"
                description="Create your first Knowledge Hub resource, complete the 8-point Publication Readiness Checklist, and publish it for employees."
                action={
                  <Button variant="default" size="sm" onClick={openCreateForm}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Resource</span>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground bg-muted/40">
                    <th className="py-3 px-6 font-semibold">Resource</th>
                    <th className="py-3 px-4 font-semibold">Owner & Review</th>
                    <th className="py-3 px-4 font-semibold">Checklist</th>
                    <th className="py-3 px-4 font-semibold">Usage (A/D/B/S)</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {resources.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/25 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-semibold text-foreground">{r.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {r.categoryName} · {r.resourceTypeName} ·{' '}
                          {KNOWLEDGE_CONTENT_FORMAT_LABELS[r.contentFormat]}
                          {r.version ? ` · v${r.version}` : ''}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs">
                        <p className="font-medium text-foreground">{r.contentOwnerName ?? 'Unassigned'}</p>
                        <p className="text-muted-foreground">
                          Review: {formatShortDate(r.reviewDate)}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <Badge
                          variant={
                            r.checklistCompletedCount === r.checklistTotalCount ? 'lime' : 'orange'
                          }
                          className="tabular-nums"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {r.checklistCompletedCount}/{r.checklistTotalCount}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs tabular-nums text-foreground">
                        {r.usage.accessCount} / {r.usage.downloadCount} / {r.usage.bookmarkCount} /{' '}
                        {r.usage.shareCount}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={statusBadgeVariant(r.status)} className="capitalize">
                          {r.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button variant="outline" size="sm" onClick={() => void openEditForm(r.id)}>
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{r.hasDraft ? 'Review draft' : 'Edit'}</span>
                          </Button>
                          {r.status === 'published' && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={statusBusyId === r.id}
                              onClick={() => void handleStatusChange(r.id, 'archived')}
                            >
                              Archive
                            </Button>
                          )}
                        </div>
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
