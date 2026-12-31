import type { AdminModuleUpsertInput, LearningStageAdmin } from '../shared/types';

export function reorder(stages: LearningStageAdmin[], from: number, to: number) {
  if (!stages[from] || !stages[to]) return stages;
  const next = [...stages];
  next.splice(to, 0, ...next.splice(from, 1));
  return next.map((stage, sortOrder) => ({ ...stage, sortOrder }));
}

export function moduleIssue(form: AdminModuleUpsertInput) {
  if (!/^[a-z0-9_-]{2,40}$/i.test(form.code.trim())) return 'Enter a module code of 2–40 letters, numbers, underscores or hyphens.';
  if (form.title.trim().length < 3) return 'Enter a title with at least 3 characters.';
  if (!form.categoryId) return 'Choose a category.';
  if (!form.stages.some(s => s.stageType === 'content')) return 'Add a content stage.';
  if (form.requiresMandatoryEvaluation && !form.stages.some(s => s.stageType === 'evaluation')) {
    return 'Add an evaluation stage and at least one question.';
  }
  for (const [i, stage] of form.stages.entries()) {
    if (stage.title.trim().length < 2 || !stage.contentBody.trim()) {
      return 'Enter a title of at least 2 characters and content for stage ' + (i + 1) + '.';
    }
    if (stage.stageType !== 'evaluation') continue;
    const questions = stage.activityConfig.questions;
    if (!questions?.length) return 'Add a question to stage ' + (i + 1) + '.';
    for (const [j, question] of questions.entries()) {
      const answers = question.options.map(text => text.trim().toLowerCase());
      if (!question.prompt.trim() || answers.length < 2 || !answers[question.correctIndex] ||
          answers.includes('') || new Set(answers).size !== answers.length) {
        return `Check question ${j + 1} in stage ${i + 1}. Enter a prompt and distinct answers.`;
      }
    }
  }
  return null;
}
