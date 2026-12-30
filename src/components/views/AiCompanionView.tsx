import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  HelpCircle,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiMessageBubble } from '@/src/components/ai/AiMessageBubble';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { EmptyState, LoadingState } from '@/src/components/ui/feedback';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { useToast } from '@/src/components/ui/toast';
import { authFetch } from '@/src/lib/firebase';
import {
  AI_COMPANION_MODE_LABELS,
  type AiCompanionMode,
  type AiConversationDetail,
  type AiConversationSummary,
  type UserLearningInterestItem,
} from '@/src/shared/types';

interface AiCompanionViewProps {
  onOpenModule?: (moduleId: number) => void;
  onOpenKnowledgeResource?: (resourceId: number) => void;
  onOpenProfile?: () => void;
}

const MODE_META: ReadonlyArray<{
  id: AiCompanionMode;
  label: string;
  description: string;
  icon: typeof Sparkles;
  placeholder: string;
}> = [
  {
    id: 'advisor',
    label: 'Learning Advisor',
    description: 'Personalized module & Knowledge Hub recommendations based on your interests, history, and available time.',
    icon: Compass,
    placeholder: 'Optional temporary learning need (e.g., preparing to lead a team meeting)...',
  },
  {
    id: 'tutor',
    label: 'Learning Tutor',
    description: 'Explain concepts, simplify difficult topics, and request illustrative examples from published LMS content.',
    icon: BookOpen,
    placeholder: 'Ask the tutor to explain a concept from published modules or resources...',
  },
  {
    id: 'ask_anything',
    label: 'Ask Anything',
    description: 'Strict Q&A grounded exclusively in published Explore Learning and Knowledge Hub materials with verified citations.',
    icon: HelpCircle,
    placeholder: 'Ask a question grounded in published LEAD LMS materials...',
  },
  {
    id: 'practice_partner',
    label: 'Practice Partner',
    description: 'Practice questions, role-play, scenario simulations, and informal feedback (separate from official evaluations).',
    icon: MessageSquare,
    placeholder: 'Describe a published topic to practice or respond to the scenario...',
  },
];

const SESSION_KEY_MODE = 'lead_lms_ai_mode_v1';
const SESSION_KEY_CONV = 'lead_lms_ai_conv_id_v1';

function readStoredMode(): AiCompanionMode {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY_MODE);
    if (raw === 'advisor' || raw === 'tutor' || raw === 'ask_anything' || raw === 'practice_partner') {
      return raw;
    }
  } catch {
    // Ignore storage access issues
  }
  return 'advisor';
}

function readStoredConvId(mode: AiCompanionMode): number | null {
  try {
    const raw = window.sessionStorage.getItem(`${SESSION_KEY_CONV}:${mode}`);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveStoredConvId(mode: AiCompanionMode, id: number | null): void {
  try {
    if (id === null) {
      window.sessionStorage.removeItem(`${SESSION_KEY_CONV}:${mode}`);
    } else {
      window.sessionStorage.setItem(`${SESSION_KEY_CONV}:${mode}`, String(id));
    }
  } catch {
    // Ignore storage access issues
  }
}

export function AiCompanionView({
  onOpenModule,
  onOpenKnowledgeResource,
  onOpenProfile,
}: AiCompanionViewProps) {
  const { notify } = useToast();

  const [activeMode, setActiveMode] = useState<AiCompanionMode>(() => readStoredMode());
  const [conversations, setConversations] = useState<AiConversationSummary[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [activeConv, setActiveConv] = useState<AiConversationDetail | null>(null);
  const [convLoading, setConvLoading] = useState(false);

  const [draft, setDraft] = useState('');
  const [availableMinutes, setAvailableMinutes] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [savedInterests, setSavedInterests] = useState<UserLearningInterestItem[]>([]);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async (mode: AiCompanionMode) => {
    setListLoading(true);
    try {
      const res = await authFetch(`/api/ai/conversations?mode=${mode}`);
      const data = await res.json();
      if (res.ok) {
        setConversations((data.conversations ?? []) as AiConversationSummary[]);
      }
    } catch {
      // Non-blocking
    } finally {
      setListLoading(false);
    }
  }, []);

  const loadSavedInterests = useCallback(async () => {
    try {
      const res = await authFetch('/api/employee/learning-interests');
      const data = await res.json();
      if (res.ok) {
        setSavedInterests((data.savedInterests ?? []) as UserLearningInterestItem[]);
      }
    } catch {
      // Non-blocking
    }
  }, []);

  const openConversation = useCallback(async (id: number, modeOverride?: AiCompanionMode) => {
    setConvLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/ai/conversations/${id}`);
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 404) {
          saveStoredConvId(modeOverride ?? activeMode, null);
        }
        throw new Error(data.error || 'Failed to load conversation.');
      }
      const loaded = data.conversation as AiConversationDetail;
      setActiveConv(loaded);
      saveStoredConvId(loaded.mode, loaded.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load conversation.');
    } finally {
      setConvLoading(false);
    }
  }, [activeMode]);

  useEffect(() => {
    void loadSavedInterests();
  }, [loadSavedInterests]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY_MODE, activeMode);
    } catch {
      // Ignore storage access issues
    }
    setActiveConv(null);
    setError(null);
    setDraft('');
    void loadConversations(activeMode);
    const storedId = readStoredConvId(activeMode);
    if (storedId !== null) {
      void openConversation(storedId, activeMode);
    }
  }, [activeMode, loadConversations, openConversation]);

  useEffect(() => {
    if (activeConv?.messages.length) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConv?.messages.length]);

  const handleDeleteConversation = async (id: number) => {
    try {
      const res = await authFetch(`/api/ai/conversations/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete conversation.');
      }
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConv?.id === id) {
        setActiveConv(null);
        saveStoredConvId(activeMode, null);
      }
      notify({ title: 'Conversation deleted', tone: 'success' });
    } catch (err) {
      notify({
        title: 'Could not delete conversation',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const trimmed = draft.trim();
    if (activeMode !== 'advisor' && !trimmed) return;

    setSending(true);
    setError(null);
    try {
      if (activeMode === 'advisor') {
        const parsedMinutes = availableMinutes.trim() ? Number(availableMinutes.trim()) : null;
        if (
          parsedMinutes !== null &&
          (!Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 600)
        ) {
          throw new Error('Available learning time must be a whole number between 1 and 600 minutes.');
        }

        const res = await authFetch('/api/ai/advisor', {
          method: 'POST',
          body: JSON.stringify({
            temporaryNeed: trimmed || null,
            availableMinutes: parsedMinutes,
            conversationId: activeConv?.mode === 'advisor' ? activeConv.id : null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Learning Advisor request failed.');
        }
        const savedConv = data.conversation as AiConversationDetail;
        setActiveConv(savedConv);
        saveStoredConvId('advisor', savedConv.id);
        setDraft('');
        await loadConversations('advisor');
      } else {
        let targetConvId = activeConv?.mode === activeMode ? activeConv.id : null;
        if (!targetConvId) {
          const createRes = await authFetch('/api/ai/conversations', {
            method: 'POST',
            body: JSON.stringify({
              mode: activeMode,
              title: `${AI_COMPANION_MODE_LABELS[activeMode]}: ${trimmed.slice(0, 60)}`,
            }),
          });
          const createData = await createRes.json();
          if (!createRes.ok) {
            throw new Error(createData.error || 'Could not start conversation.');
          }
          targetConvId = (createData.conversation as AiConversationDetail).id;
          saveStoredConvId(activeMode, targetConvId);
        }

        const msgRes = await authFetch(`/api/ai/conversations/${targetConvId}/messages`, {
          method: 'POST',
          body: JSON.stringify({ content: trimmed }),
        });
        const msgData = await msgRes.json();
        if (!msgRes.ok) {
          throw new Error(msgData.error || 'Failed to get response.');
        }
        const savedConv = msgData.conversation as AiConversationDetail;
        setActiveConv(savedConv);
        saveStoredConvId(activeMode, savedConv.id);
        setDraft('');
        await loadConversations(activeMode);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Request failed.';
      setError(msg);
      notify({ title: 'AI request error', description: msg, tone: 'error' });
    } finally {
      setSending(false);
    }
  };

  const currentMeta = MODE_META.find((m) => m.id === activeMode) ?? MODE_META[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight">
              AI Learning Companion
            </h2>
            <Badge variant="blue">Source-Grounded</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Guided strictly by published Explore Learning modules and Knowledge Hub resources. Does
            not grant XP, streaks, completion, or replace official evaluations.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setActiveConv(null);
            saveStoredConvId(activeMode, null);
            setError(null);
          }}
        >
          <Plus className="h-4 w-4" />
          New Session
        </Button>
      </div>

      {/* 4 Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {MODE_META.map((mode) => {
          const Icon = mode.icon;
          const active = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setActiveMode(mode.id)}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer space-y-1.5 ${
                active
                  ? 'border-brand-blue bg-brand-blue-soft/60 shadow-xs'
                  : 'border-border bg-card hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                    active
                      ? 'bg-brand-blue text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-display text-sm font-semibold text-foreground">
                  {mode.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {mode.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Workspace Grid: History Sidebar + Main Thread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Conversations */}
        <Card className="lg:col-span-4">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                Saved Sessions · {currentMeta.label}
              </h3>
              <span className="text-xs text-muted-foreground tabular-nums">
                {conversations.length}
              </span>
            </div>
            {listLoading ? (
              <LoadingState label="Loading history..." rows={3} />
            ) : conversations.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No saved {currentMeta.label} conversations yet. Start a session on the right.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
                {conversations.map((conv) => {
                  const selected = activeConv?.id === conv.id;
                  return (
                    <div
                      key={conv.id}
                      className={`group flex items-start justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                        selected
                          ? 'border-brand-blue bg-brand-blue-soft/60'
                          : 'border-border bg-background hover:bg-muted/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => void openConversation(conv.id)}
                        className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-foreground truncate">
                          {conv.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {conv.messageCount} {conv.messageCount === 1 ? 'msg' : 'msgs'}
                          {conv.context.moduleTitle
                            ? ` · ${conv.context.moduleTitle}`
                            : conv.context.resourceTitle
                              ? ` · ${conv.context.resourceTitle}`
                              : ''}
                        </p>
                      </button>
                      <button
                        type="button"
                        title="Delete conversation"
                        onClick={() => void handleDeleteConversation(conv.id)}
                        className="text-muted-foreground hover:text-destructive p-1 rounded cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Conversation Area */}
        <Card className="lg:col-span-8 flex flex-col min-h-[520px]">
          <CardContent className="p-5 flex-1 flex flex-col gap-4">
            {/* Advisor Saved Interests Context Bar */}
            {activeMode === 'advisor' && (
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">
                    Default Learning Interests (from your Profile)
                  </p>
                  {savedInterests.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No saved learning interests yet. Recommendations will use your learning
                      history and catalog.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {savedInterests.map((i) => (
                        <Badge key={i.id} variant="blue">
                          {i.label}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {onOpenProfile && (
                  <Button type="button" variant="outline" size="sm" onClick={onOpenProfile}>
                    Manage Interests
                  </Button>
                )}
              </div>
            )}

            {/* Active context pill for contextual tutor threads */}
            {activeConv &&
              (activeConv.context.moduleTitle || activeConv.context.resourceTitle) && (
                <div className="rounded-lg bg-brand-blue-soft/60 border border-brand-blue/20 px-3 py-2 text-xs text-brand-blue-ink flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Attached context:{' '}
                    <strong>
                      {activeConv.context.moduleTitle ?? activeConv.context.resourceTitle}
                    </strong>
                    {activeConv.context.stageTitle ? ` · ${activeConv.context.stageTitle}` : ''}
                  </span>
                </div>
              )}

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto space-y-4 max-h-[460px] pr-1">
              {convLoading ? (
                <LoadingState label="Loading conversation..." rows={4} />
              ) : !activeConv || activeConv.messages.length === 0 ? (
                <EmptyState
                  icon={currentMeta.icon}
                  title={currentMeta.label}
                  description={currentMeta.description}
                />
              ) : (
                activeConv.messages.map((msg) => (
                  <AiMessageBubble
                    key={msg.id}
                    message={msg}
                    onOpenModule={onOpenModule}
                    onOpenKnowledgeResource={onOpenKnowledgeResource}
                  />
                ))
              )}
              {sending && (
                <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-brand-blue animate-pulse" />
                  <span>Checking published LEAD LMS sources and generating response...</span>
                </div>
              )}
              {error && (
                <div className="rounded-xl border border-destructive/30 bg-[#fef2f2] px-4 py-3 text-xs text-destructive">
                  {error}
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Composer Form */}
            <form onSubmit={handleSubmit} className="pt-3 border-t border-border space-y-3">
              {activeMode === 'advisor' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="advisor-minutes" className="text-xs flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      Available Learning Time (min)
                    </Label>
                    <Input
                      id="advisor-minutes"
                      type="number"
                      min={1}
                      max={600}
                      placeholder="e.g. 15"
                      value={availableMinutes}
                      onChange={(e) => setAvailableMinutes(e.target.value)}
                    />
                  </div>
                  <p className="sm:col-span-2 text-xs text-muted-foreground self-end pb-2">
                    Temporary learning needs entered below apply only to this request and never
                    overwrite your saved Profile Learning Interests.
                  </p>
                </div>
              )}

              <div className="flex items-end gap-2">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSubmit(e);
                    }
                  }}
                  placeholder={currentMeta.placeholder}
                  rows={2}
                  maxLength={2000}
                  disabled={sending}
                  className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue resize-none"
                />
                <Button
                  type="submit"
                  className="h-10 px-4 shrink-0"
                  disabled={sending || (activeMode !== 'advisor' && !draft.trim())}
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {activeMode === 'advisor'
                      ? sending
                        ? 'Recommending...'
                        : 'Get Advice'
                      : sending
                        ? 'Sending...'
                        : 'Send'}
                  </span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
