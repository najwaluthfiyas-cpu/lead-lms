import { z } from 'zod';
import { activityTypes, type ActivityAnswer } from '../shared/types.ts';

const label = z.string().trim().min(1);
const configSchema = z.object({
  activityType: z.enum(activityTypes),
  prompt: z.string().optional(),
  checklistItems: z.array(label).optional(),
  questions: z.array(z.object({
    id: label, prompt: label, options: z.array(label).min(2), correctIndex: z.number().int().nonnegative(),
  })).max(30).optional(),
});
const index = z.number().int().nonnegative();
const choicesSchema = z.strictObject({ choices: z.array(index).min(1) });
const checklistSchema = z.strictObject({
  // The original player sends keys from Object.keys.
  checkedIndices: z.array(z.union([index, z.string().regex(/^(0|[1-9]\d*)$/).transform(Number)])).min(1),
});
const textSchema = z.strictObject({ response: label });

type Grade = { answer: ActivityAnswer; scorePercent: number | null };

export function gradeActivity(config: unknown, input: unknown): Grade | null {
  const parsed = configSchema.safeParse(config);
  if (!parsed.success || !input || Buffer.byteLength(JSON.stringify(input)) > 20_000) return null;
  const { activityType: type, questions = [], checklistItems = [], prompt } = parsed.data;

  // Resolve the input from published content only. A broken key must never
  // turn a graded question into a free-text activity.
  if (questions.length) {
    const result = choicesSchema.safeParse(input);
    if (!result.success || type === 'reflection' || type === 'checklist' || checklistItems.length) return null;
    const { choices } = result.data;
    if (questions.length !== choices.length || new Set(questions.map(q => q.id)).size !== questions.length ||
      questions.some((q,i) => choices[i] >= q.options.length || q.correctIndex >= q.options.length)) return null;

    // S13 matching and sequencing each use the entire option set exactly once.
    if (type === 'matching' || type === 'sequencing') {
      const options = questions[0].options;
      if (options.length !== choices.length || new Set(options).size !== options.length ||
        new Set(choices).size !== choices.length ||
        new Set(questions.map(q => q.correctIndex)).size !== choices.length ||
        questions.some(q => q.options.length !== options.length || q.options.some((v,i) => v !== options[i]))) return null;
    }
    const correct = questions.filter((q,i) => choices[i] === q.correctIndex).length;
    return { answer: { choices }, scorePercent: Math.round(100 * correct / questions.length) };
  }
  if (checklistItems.length) {
    if (type !== 'checklist' && type !== 'guided_practice') return null;
    const result = checklistSchema.safeParse(input);
    if (!result.success) return null;
    const checkedIndices = result.data.checkedIndices.sort((a,b) => a-b);
    if (new Set(checkedIndices).size !== checkedIndices.length ||
      checkedIndices.some(i => i >= checklistItems.length)) return null;
    return { answer: { checkedIndices }, scorePercent: null };
  }
  if (!['reflection','scenario','guided_practice','case_analysis','simulation'].includes(type)) return null;
  const text = textSchema.safeParse(input);
  if (!text.success || (prompt && text.data.response.length < 3)) return null;
  return { answer: text.data, scorePercent: null };
}
