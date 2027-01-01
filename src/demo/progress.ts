import { weeklyStreak } from '../shared/streak';
import { demoLearner } from '../lib/demoLearner';
import type { PracticeResult, QuizResult } from '../lib/roomTypes';
import type { ActivityReceipt, CatalogModuleItem } from '../shared/types';

interface History {
  events: Date[];
  done: Set<number>;
  submissions: Map<string, PracticeResult>;
  receipts: Map<string, ActivityReceipt[]>;
  lastStageKey?: string;
  attempts: QuizResult[];
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
}

const histories = new Map<string, History>();

// Contoh hanya hidup di tab ini. Setiap pilihan peserta punya riwayatnya sendiri.
export function historyFor(id: number, count: number): History {
  const key = demoLearner + '/' + id;
  const existing = histories.get(key);
  if (existing) return existing;
  const complete = demoLearner === 'finished' || (demoLearner === 'learning' && id === 3);
  const length = complete ? count : demoLearner === 'learning' && id === 1 ? 3 : 0;
  const start = length ? new Date().toISOString() : null;
  const history = {
    attempts: [],
    events: Array.from({ length }, () => new Date(start!)),
    done: new Set(Array.from({ length }, (_, i) => i)),
    submissions: new Map<string, PracticeResult>(),
    receipts: new Map<string, ActivityReceipt[]>(),
    startedAt: start, lastAccessedAt: start, completedAt: complete ? start : null,
  };
  histories.set(key, history);
  return history;
}

export function enrollmentFor(id: number, count: number): CatalogModuleItem['enrollment'] {
  const { done, startedAt, lastAccessedAt, completedAt } = historyFor(id, count);
  return {
    status: completedAt ? 'completed' : startedAt ? 'in_progress' : 'not_started',
    progressPercent: Math.round(done.size * 100 / count),
    lastAccessedAt, completedAt,
  };
}

export function recordStage(item: CatalogModuleItem, index: number) {
  const history = historyFor(item.id, item.stageCount);
  if (!history.done.has(index) || (item.requiresMandatoryEvaluation && index === item.stageCount - 1)) history.events.push(new Date());
  history.done.add(index);
  history.lastAccessedAt = new Date().toISOString();
  if (history.done.size === item.stageCount) history.completedAt ??= history.lastAccessedAt;
}

export function learnerStreak() {
  const events = [...histories].flatMap(([key, history]) =>
    key.startsWith(demoLearner + '/') ? history.events : []);
  return weeklyStreak(events, new Date(), 8);
}
