import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Library,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AiMessageBubble } from '@/src/components/ai/AiMessageBubble';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { LoadingState } from '@/src/components/ui/feedback';
import { useToast } from '@/src/components/ui/toast';
import { authFetch } from '@/src/lib/firebase';
import type { AiConversationDetail } from '@/src/shared/types';

interface ContextualTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  contextType: 'module' | 'knowledge_resource';
  moduleId?: number;
  stageKey?: string | null;
  resourceId?: number;
  contextTitle: string;
  contextSubtitle?: string | null;
}

export function ContextualTutorDrawer({
  open,
  onClose,
  contextType,
  moduleId,
  stageKey,
  resourceId,
  contextTitle,
  contextSubtitle,
}: ContextualTutorDrawerProps) {
  const { notify } = useToast();
  const [conversation, setConversation] = useState<AiConversationDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const ensureConversation = useCallback(
    async (reuseExistingContext: boolean) => {
      setLoading(true);
      setError(null);
      try {
        const res = await authFetch('/api/ai/conversations', {
          method: 'POST',
          body: JSON.stringify({
            mode: 'tutor',
            contextModuleId: contextType === 'module' ? moduleId : null,
            contextStageKey: contextType === 'module' ? stageKey ?? null : null,
            contextResourceId: contextType === 'knowledge_resource' ? resourceId : null,
            reuseExistingContext,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Unable to start Learning Tutor for this content.');
        }
        setConversation(data.conversation as AiConversationDetail);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to open Learning Tutor.');
      } finally {
        setLoading(false);
      }
    },
    [contextType, moduleId, stageKey, resourceId],
  );

  useEffect(() => {
    if (open) {
      void ensureConversation(true);
    }
  }, [open, ensureConversation]);

  useEffect(() => {
    if (open && conversation?.messages.length) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, conversation?.messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conversation || !draft.trim() || sending) return;
    const text = draft.trim();
    setDraft('');
    setSending(true);
    setError(null);
    try {
      const res = await authFetch(`/api/ai/conversations/${conversation.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to get a tutor response.');
      }
      setConversation(data.conversation as AiConversationDetail);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      setError(msg);
      setDraft(text);
      notify({ title: 'Tutor request failed', description: msg, tone: 'error' });
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Contextual Learning Tutor">
      <div
        className="fixed inset-0 bg-[#263238]/35 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-lg h-full bg-background border-l border-border shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="p-4 border-b border-border bg-card space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-lg bg-brand-blue-soft text-brand-blue-ink flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4" />
                </span>
                <h3 className="font-display text-base font-semibold text-foreground truncate">
                  Learning Tutor
                </h3>
                <Badge variant="lime">Contextual</Badge>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                {contextType === 'module' ? (
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
                ) : (
                  <Library className="h-3.5 w-3.5 shrink-0 text-brand-lime-ink" />
                )}
                <span className="truncate font-medium text-foreground">{contextTitle}</span>
              </div>
              {contextSubtitle && (
                <p className="text-[11px] text-muted-foreground truncate">{contextSubtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Start new thread for this content"
                onClick={() => void ensureConversation(false)}
                disabled={loading || sending}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close tutor drawer"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Answers strictly from this published LMS content. Does not grant XP, streaks, or
            reveal official evaluation answers.
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <LoadingState label="Attaching official LMS context..." rows={4} />
          ) : error && !conversation ? (
            <div className="rounded-xl border border-destructive/30 bg-[#fef2f2] p-4 text-xs text-destructive space-y-2">
              <p>{error}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void ensureConversation(true)}
              >
                Retry
              </Button>
            </div>
          ) : conversation && conversation.messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-5 space-y-3 text-center">
              <Sparkles className="h-6 w-6 text-brand-blue mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Ask anything about this material
                </p>
                <p className="text-xs text-muted-foreground">
                  I can explain key points, simplify difficult concepts, or give clearly labeled
                  illustrative examples.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {[
                  'Summarize the key takeaway',
                  'Explain this in simpler terms',
                  'Give a practical example',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setDraft(prompt)}
                    className="rounded-lg border border-border bg-muted/50 px-2.5 py-1.5 text-xs text-foreground hover:bg-brand-blue-soft hover:border-brand-blue/30 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            conversation?.messages.map((msg) => (
              <AiMessageBubble key={msg.id} message={msg} />
            ))
          )}
          {sending && (
            <div className="rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-brand-blue animate-pulse" />
              <span>Preparing grounded explanation from official LMS content...</span>
            </div>
          )}
          {error && conversation && (
            <div className="rounded-lg border border-destructive/30 bg-[#fef2f2] px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-4 border-t border-border bg-card space-y-2">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(e);
                }
              }}
              placeholder="Ask the tutor about this content..."
              rows={2}
              maxLength={2000}
              disabled={loading || sending || !conversation}
              className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue resize-none"
            />
            <Button
              type="submit"
              size="icon"
              className="h-10 w-10 shrink-0"
              disabled={loading || sending || !conversation || !draft.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}
