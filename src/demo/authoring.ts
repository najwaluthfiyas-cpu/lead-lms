import type { AdminModuleUpsertInput, ModuleStatus } from '../shared/types';
import { moduleIssue } from '../lib/sampleModule';
import { categories, modules } from './catalog';

type SampleDraft = AdminModuleUpsertInput & { id: number; status: ModuleStatus };
const drafts: SampleDraft[] = [{
  rights:{ source:'Sample author', usage:'Original Sample exercise', confirmed:true, download:false },
  id: 101, code: 'EX-01', title: 'Writing a clear handoff', summary: 'Plan the next step together.',
  categoryId: 2, learningTier: 'light', competencyLevel: 'L1', navigationMode: 'sequential',
  feedbackIsMandatory: false, worksheetRequirement: 'none', learningObjectives: ['Plan a handoff'], status: 'draft',
  requiresMandatoryEvaluation: false, evaluationPassingScore: 70,
  stages: ['Name the next action', 'Confirm ownership'].map((title, i) => ({
    stageKey: 'step-' + i, sortOrder: i, title, stageType: 'content', isRequired: true,
    contentBody: i ? 'Agree on an owner and a due date.' : 'Start with a verb and a specific result.',
    activityConfig: {}, estimatedMinutes: 5,
  })),
}];

export function authoringResponse(url: URL, method: string, body: RequestInit['body']) {
  const invalid = (error: string) => Response.json({ error }, { status: 400 });
  const match = url.pathname.match(/^\/api\/admin\/modules(?:\/(\d+)(\/status)?)?$/);
  if (!match) return invalid('Unknown module request.');
  const module = drafts.find(item => item.id === Number(match[1]));
  if (match[1] && !module) return invalid('Module not found.');
  if (method === 'GET' && !match[2]) {
    if (module) return Response.json({ module });
    return Response.json({ modules: drafts.map(item => ({
      ...item, categoryName: categories.find(c => c.id === item.categoryId)?.name,
      stageCount: item.stages.length, enrollmentCount: 0, completionCount: 0,
    })) });
  }
  try {
    const data = JSON.parse(String(body));
    if (module && match[2] && method === 'POST' && data.status === 'published') {
      if (module.status !== 'published' && data.reviewed !== true) return invalid('Review this draft before publishing.');
      const issue = moduleIssue(module);
      if (issue) return invalid(issue);
      module.status = 'published';
      return Response.json({ module });
    }
    if (match[2] || method !== (module ? 'PATCH' : 'POST')) return invalid('Check the action.');
    // The Sample editor may keep incomplete drafts. Review still checks every field.
    if (!/^[a-z0-9_-]{2,40}$/i.test(data.code.trim()) || !Array.isArray(data.stages) ||
      JSON.stringify(data).includes('<')) return invalid('Check the module code and remove HTML.');
    if (data.rights?.download && (!data.rights.confirmed || !data.rights.source?.trim() ||
      !data.rights.usage?.trim())) return invalid('Check usage rights.');
    const code = data.code.trim().toUpperCase();
    if (modules.some(m => m.code === code) || drafts.some(m => m.code === code && m !== module)) {
      return invalid('That module code is in use. Choose another code.');
    }
    const saved: SampleDraft = { ...data, code, id: module?.id ?? drafts.length + 101, status: 'draft' };
    if (module) Object.assign(module, saved);
    else drafts.unshift(saved);
    return Response.json({ module: saved }, { status: module ? 200 : 201 });
  } catch {
    return invalid('Check the module details and try again.');
  }
}
