import type { CatalogModuleItem } from '../shared/types';
import type { Practice, PracticeResult, QuizResult } from '../lib/roomTypes';
import { lessons, moduleDetail } from './lessons';
import { historyFor, recordStage } from './progress';

const reject = (error: string, status = 400) => Response.json({ error }, { status });
const valid = (value: unknown, limit: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < limit;

function gradePractice(id: number, practice: Practice, choices: unknown): PracticeResult | undefined {
  const lesson = lessons[id];
  if (!lesson || !Array.isArray(choices)) return;
  if ('question' in practice) {
    const question = practice.kind === 'scenario' ? lesson.scenario : lesson.check;
    if (choices.length !== 1 || !valid(choices[0], question.options.length)) return;
    return { choices, correct: choices[0] === question.correctIndex, explanation: question.explanation };
  }
  const matching = practice.kind === 'matching';
  const options = matching ? practice.right : practice.steps;
  if (choices.length !== options.length || new Set(choices).size !== choices.length ||
      !choices.every(value => valid(value, options.length))) return;
  const expected = matching ? lesson.pairs.map(pair => pair[1]) : lesson.order;
  const correct = choices.every((value, i) => options[value] === expected[i]);
  const explanation = matching
    ? lesson.pairs.map(pair => pair.join(' → ')).join(' · ')
    : lesson.order.join(' → ');
  return { choices, correct, explanation };
}

// Only called by demoFetch. Production keeps grading on the server.
export function submit(item: CatalogModuleItem, action: string, body: RequestInit['body']) {
  const detail = moduleDetail(item);
  if (!detail) return reject('Module not found. Choose another module.', 404);
  const history = historyFor(item.id, item.stageCount);
  const now = new Date().toISOString();
  if (action === 'enroll') {
    history.startedAt ??= now;
    history.lastAccessedAt = now;
    return Response.json({ detail: moduleDetail(item) });
  }
  if (!history.startedAt) return reject('Start the module first.', 403);

  let data: { previousAttemptId?: number | null; stageKey?: string; attemptNumber?: number; answers?: Record<string, unknown>; activityResponse?: { choices?: unknown } };
  try {
    data = JSON.parse(typeof body === 'string' ? body : '{}');
  } catch {
    return reject('Check your answers and try again.');
  }
  if (action === 'position') {
    const target = detail.stages.find(s => s.stageKey === data?.stageKey);
    if (!target || target.isLocked) return reject('Stage unavailable.', 409);
    history.lastStageKey = target.stageKey;
    return Response.json({ stageKey: target.stageKey });
  }
  const granted = () => ({
    baseXp: !detail.completion.completed && history.completedAt ? item.baseXp : 0,
    bonusXp: 0,
  });
  const quiz = action === 'evaluation/attempt';
  const index = detail.stages.findIndex(s => quiz ? s.stageType === 'evaluation'
    : action === 'stages/' + s.stageKey + '/complete');
  const stage = detail.stages[index];
  if (!stage) return reject('Stage not found. Return to the stage list.', 404);
  if (stage.isLocked) return reject(stage.lockReason ?? 'Stage locked. Complete the previous stage.', 403);

  if (!quiz) {
    if (stage.stageType === 'evaluation') return reject('Submit the quiz to see your score.', 403);
    if (stage.practice) {
      const result = gradePractice(item.id, stage.practice, data?.activityResponse?.choices);
      if (!result) return reject('Choose each option once.');
      const receipts = history.receipts.get(stage.stageKey) ?? [];
      const attemptNumber = data.attemptNumber ?? receipts.length + 1;
      const answer = { choices: result.choices };
      if (attemptNumber !== receipts.length + 1) {
        return JSON.stringify(receipts[attemptNumber - 1]?.answer) === JSON.stringify(answer)
          ? Response.json({ detail, granted: granted() }) : reject('Refresh progress.', 409);
      }
      receipts.push({ answer, scorePercent: result.correct ? 100 : 0, answeredAt: now, attemptNumber });
      history.receipts.set(stage.stageKey, receipts);
      history.submissions.set(stage.stageKey, result);
      if (result.correct) recordStage(item, index);
    } else {
      recordStage(item, index);
    }
    history.lastStageKey = stage.practice ? stage.stageKey :
      moduleDetail(item)?.stages.find(s => !s.isLocked && !s.isCompleted)?.stageKey ?? stage.stageKey;
    return Response.json({ detail: moduleDetail(item), granted: granted() });
  }

  if (data?.previousAttemptId !== undefined &&
      data.previousAttemptId !== (detail.latestEvaluationAttempt?.id ?? null)) {
    return Response.json({ error:'Refresh progress.', code:'STALE_RESPONSE' }, {status:409});
  }
  const questions = lessons[item.id]?.evaluation;
  const answers = data?.answers;
  if (!questions?.length || !answers || typeof answers !== 'object' || Array.isArray(answers) ||
    Object.keys(answers).length !== questions.length) return reject('Answer every question first.');
  const review: QuizResult['review'] = [];
  let correctCount = 0;
  for (const q of questions) {
    const choice = answers[q.id];
    if (!valid(choice, q.options.length)) return reject('Check your selections.');
    if (choice === q.correctIndex) correctCount++;
    review.push({ selected: q.options[choice], expected: q.options[q.correctIndex], explanation: q.explanation });
  }
  // If the response was lost, replay the receipt for this submission only.
  const previous = data.attemptNumber ? history.attempts[data.attemptNumber - 1] : undefined;
  if (previous && data.attemptNumber === previous.attempt.id &&
      review.every((answer, i) => answer.selected === previous.review[i].selected)) {
    return Response.json({ result: previous, detail, granted: granted() });
  }
  if (data.attemptNumber !== undefined && data.attemptNumber !== history.attempts.length + 1) {
    return reject('Refresh progress.', 409);
  }
  const passingScore = detail.module.evaluationPassingScore;
  const scorePercent = Math.round(100 * correctCount / questions.length);
  const passed = scorePercent >= passingScore;
  if (passed) recordStage(item, index);
  const updated = moduleDetail(item)!;
  const result: QuizResult = {
    attempt: { id: history.attempts.length + 1, scorePercent, passed, attemptedAt: now },
    review, passingScore, correctCount, totalQuestions: questions.length,
    moduleProgress: updated.progress, completion: { ...updated.completion, streakUpdated: passed },
  };
  history.attempts.push(result);
  return Response.json({ result, detail: moduleDetail(item), granted: granted() });
}
