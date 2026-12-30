import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Library,
  Lightbulb,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  KNOWLEDGE_CONTENT_FORMAT_LABELS,
  type AiMessageItem,
} from '@/src/shared/types';

interface AiMessageBubbleProps {
  message: AiMessageItem;
  onOpenModule?: (moduleId: number) => void;
  onOpenKnowledgeResource?: (resourceId: number) => void;
}

export function AiMessageBubble({
  message,
  onOpenModule,
  onOpenKnowledgeResource,
}: AiMessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand-blue-soft border border-brand-blue/20 px-4 py-3 text-sm text-brand-blue-ink space-y-1.5">
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          {(message.metadata.availableMinutes || (message.metadata.usedSavedInterests?.length ?? 0) > 0) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-brand-blue-ink/80">
              {message.metadata.availableMinutes && (
                <Badge variant="neutral" className="gap-1">
                  <Clock className="h-3 w-3" />
                  {message.metadata.availableMinutes} min
                </Badge>
              )}
              {message.metadata.usedSavedInterests?.slice(0, 3).map((label) => (
                <Badge key={label} variant="neutral">
                  Interest: {label}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const recommendations = message.metadata.recommendations ?? [];
  const practiceFeedback = message.metadata.practiceFeedback ?? null;

  return (
    <div className="flex justify-start">
      <div className="w-full max-w-[94%] rounded-2xl rounded-bl-sm bg-card border border-border p-4 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-brand-blue" />
            <span>AI Learning Companion</span>
          </div>
          {message.insufficientSources && (
            <Badge variant="orange" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              Limited LMS Sources
            </Badge>
          )}
        </div>

        {/* Practice Partner Role-Play Context Banner */}
        {(message.metadata.practiceRole || message.metadata.practiceStage) && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-foreground">
              <MessageSquare className="h-3.5 w-3.5 text-brand-blue shrink-0" />
              <span className="font-semibold">
                {message.metadata.practiceStage === 'scenario'
                  ? 'Role-Play Scenario'
                  : 'Role-Play Continuation'}
              </span>
              {message.metadata.practiceRole && (
                <span className="text-muted-foreground">
                  · AI Role: <strong className="text-foreground">{message.metadata.practiceRole}</strong>
                </span>
              )}
            </div>
            <Badge variant="cream">Informal Practice · Not an Official Evaluation</Badge>
          </div>
        )}

        {/* Main response */}
        <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
          {message.content}
        </p>

        {/* Insufficient sources notice */}
        {message.insufficientSources && (
          <div className="rounded-xl border border-[#f4d9b5] bg-warm-cream-soft px-3.5 py-2.5 text-xs text-muted-foreground flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-brand-orange-ink shrink-0 mt-0.5" />
            <span>
              Available published LEAD LMS sources did not fully cover this request. This assistant
              does not answer as an unrestricted general chatbot.
            </span>
          </div>
        )}

        {/* Learning Advisor Recommendations */}
        {recommendations.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recommended Published Content ({recommendations.length})
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {recommendations.map((rec) => {
                const isModule = rec.itemType === 'module';
                return (
                  <div
                    key={`${rec.itemType}:${rec.id}`}
                    className="rounded-xl border border-border bg-background p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={isModule ? 'blue' : 'lime'} className="gap-1">
                          {isModule ? (
                            <Compass className="h-3 w-3" />
                          ) : (
                            <Library className="h-3 w-3" />
                          )}
                          {isModule ? 'Module' : 'Knowledge Hub'}
                        </Badge>
                        {rec.competencyLevel && (
                          <Badge variant="neutral">{rec.competencyLevel}</Badge>
                        )}
                        {rec.contentFormat && (
                          <Badge variant="neutral">
                            {KNOWLEDGE_CONTENT_FORMAT_LABELS[rec.contentFormat]}
                          </Badge>
                        )}
                        {rec.fitsAvailableTime === true && (
                          <Badge variant="lime" className="gap-1">
                            <Clock className="h-3 w-3" />
                            Fits time ({rec.estimatedMinutes}m)
                          </Badge>
                        )}
                        {rec.fitsAvailableTime === false && rec.estimatedMinutes !== null && (
                          <Badge variant="cream" className="gap-1">
                            <Clock className="h-3 w-3" />
                            {rec.estimatedMinutes}m
                          </Badge>
                        )}
                      </div>
                      <p className="font-semibold text-sm text-foreground">{rec.title}</p>
                      <p className="text-xs text-brand-blue-ink">{rec.reason}</p>
                    </div>
                    {isModule && onOpenModule && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => onOpenModule(rec.id)}
                      >
                        Open Module
                      </Button>
                    )}
                    {!isModule && onOpenKnowledgeResource && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => onOpenKnowledgeResource(rec.id)}
                      >
                        Open Resource
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Practice Partner Informal Feedback */}
        {practiceFeedback && (
          <div className="rounded-xl border border-brand-blue/25 bg-brand-blue-soft/40 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-blue-ink">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Informal Practice Feedback</span>
              </div>
              <Badge variant="cream">Not an Official Evaluation</Badge>
            </div>
            {practiceFeedback.strengths.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-lime-ink">
                  Strengths
                </p>
                <ul className="space-y-1 text-xs text-foreground">
                  {practiceFeedback.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-brand-lime-ink shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {practiceFeedback.areasToImprove.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-orange-ink">
                  Areas to Improve
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-foreground">
                  {practiceFeedback.areasToImprove.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {(practiceFeedback.suggestions?.length ?? 0) > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-blue-ink">
                  Suggestions
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-foreground">
                  {practiceFeedback.suggestions!.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {practiceFeedback.nextPrompt && (
              <div className="pt-2 border-t border-brand-blue/15 text-xs text-foreground">
                <strong className="text-brand-blue-ink">Next practice prompt: </strong>
                {practiceFeedback.nextPrompt}
              </div>
            )}
          </div>
        )}

        {/* AI-Generated Examples (strictly separated from official LMS sources) */}
        {message.aiGeneratedExamples.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border">
            <div className="flex flex-wrap items-center gap-2">
              <Lightbulb className="h-3.5 w-3.5 text-brand-orange-ink" />
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-orange-ink">
                AI-Generated Examples
              </span>
              <Badge variant="cream">Illustrative · Not Official LMS Text</Badge>
            </div>
            <div className="space-y-2">
              {message.aiGeneratedExamples.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#f4d9b5] bg-warm-cream-soft/60 p-3 space-y-1"
                >
                  <p className="text-xs font-semibold text-foreground">{ex.title}</p>
                  <p className="text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed">
                    {ex.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Official Verified LMS Sources */}
        {message.sources.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border">
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-brand-blue" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Official LMS Sources ({message.sources.length})
              </span>
              <Badge variant="lime">Published & Verified</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((src) => {
                const isMod = src.sourceType === 'module';
                const label = isMod
                  ? `${src.code ? `${src.code} · ` : ''}${src.title}${src.stageTitle ? ` (${src.stageTitle})` : ''}`
                  : src.title;
                const canClick = isMod ? Boolean(onOpenModule) : Boolean(onOpenKnowledgeResource);

                return (
                  <button
                    key={`${src.sourceType}:${src.sourceId}:${src.stageKey ?? ''}`}
                    type="button"
                    disabled={!canClick}
                    onClick={() => {
                      if (isMod && onOpenModule) onOpenModule(src.sourceId);
                      if (!isMod && onOpenKnowledgeResource) onOpenKnowledgeResource(src.sourceId);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-left transition-colors ${
                      canClick ? 'hover:bg-brand-blue-soft hover:border-brand-blue/30 cursor-pointer' : ''
                    }`}
                  >
                    {isMod ? (
                      <Compass className="h-3.5 w-3.5 text-brand-blue shrink-0" />
                    ) : (
                      <Library className="h-3.5 w-3.5 text-brand-lime-ink shrink-0" />
                    )}
                    <span className="font-medium text-foreground truncate max-w-[260px]">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
