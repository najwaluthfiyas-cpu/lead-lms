import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import {
  completionRecords,
  knowledgeBookmarks,
  knowledgeResources,
  knowledgeResourceTypes,
  knowledgeUsageEvents,
  learningModules,
  learningStages,
  moduleCategories,
  moduleProgress,
  userLearningInterests,
} from './schema.ts';
import type {
  AiSourceReference,
  CompetencyLevel,
  KnowledgeContentFormat,
  LearningTier,
} from '../shared/types.ts';

/**
 * Strictly READ-ONLY source retriever for AI Learning Companion (Workflow 3.3.7).
 *
 * Guarantees:
 * - Only retrieves rows where status = 'published'.
 * - Excludes learning_stages where stage_type = 'feedback'.
 * - NEVER reads or exposes evaluation `correctIndex` or official answer keys.
 * - Excludes internal Knowledge Hub admin fields (contentOwnerId, accessRights, reviewDate, publicationChecklist).
 * - NEVER mutates module_progress, knowledge_usage_events, completion_records, evaluation_attempts, XP, or streaks.
 */

export interface RetrievedSourceDocument {
  key: string; // e.g. 'module:4:core-lesson' or 'knowledge_resource:12'
  sourceType: 'module' | 'knowledge_resource';
  sourceId: number;
  stageKey: string | null;
  stageTitle: string | null;
  title: string;
  code: string | null;
  categoryId: number | null;
  categoryName: string | null;
  contentFormat: KnowledgeContentFormat | null;
  resourceTypeName: string | null;
  competencyLevel: CompetencyLevel | null;
  learningTier: LearningTier | null;
  estimatedMinutes: number | null;
  topics: string[];
  hasFullContent: boolean;
  textContent: string;
  excerpt: string;
  relevanceScore: number;
}

export interface EmployeeLearningContextSnapshot {
  savedInterests: Array<{
    interestType: 'category' | 'topic';
    categoryId: number | null;
    topic: string | null;
    label: string;
  }>;
  engagedModuleIds: Set<number>;
  completedModuleIds: Set<number>;
  inProgressModuleIds: Set<number>;
  engagedCategoryIds: Set<number>;
  bookmarkedResourceIds: Set<number>;
  accessedResourceIds: Set<number>;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'what', 'when', 'where', 'which',
  'about', 'into', 'your', 'will', 'would', 'could', 'should', 'how', 'can', 'are', 'was', 'were',
  'does', 'did', 'not', 'but', 'you', 'they', 'their', 'our', 'who', 'why',
  'yang', 'dan', 'untuk', 'dengan', 'dari', 'pada', 'atau', 'ini', 'itu', 'bisa', 'dapat', 'apa',
  'bagaimana', 'kenapa', 'mengapa', 'saya', 'kami', 'kita', 'kamu', 'akan', 'juga', 'adalah',
  'seperti', 'tentang', 'dalam', 'sebagai', 'tidak', 'jika', 'bila', 'agar', 'sudah', 'belum',
  'saja', 'hanya', 'lebih', 'saat', 'karena', 'tolong', 'jelaskan', 'contoh', 'beri', 'berikan',
]);

export function extractKeywords(input: string): string[] {
  return Array.from(
    new Set(
      input
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
        .split(/\s+/)
        .map((w) => w.trim())
        .filter((w) => w.length >= 3 && !STOP_WORDS.has(w)),
    ),
  ).slice(0, 16);
}

/**
 * Strips evaluation `correctIndex` and answer keys from stage activity_config so
 * official evaluation answers can never enter AI prompts or outputs.
 */
function sanitizeStageActivityConfig(
  stageType: string,
  config: Record<string, unknown> | null | undefined,
): string {
  if (!config || typeof config !== 'object') return '';
  const parts: string[] = [];

  if (typeof config['prompt'] === 'string' && config['prompt'].trim()) {
    parts.push(`Prompt: ${config['prompt'].trim()}`);
  }
  if (Array.isArray(config['checklistItems'])) {
    const items = config['checklistItems']
      .filter((i): i is string => typeof i === 'string' && i.trim().length > 0)
      .map((i) => `- ${i.trim()}`);
    if (items.length > 0) {
      parts.push(`Checklist:\n${items.join('\n')}`);
    }
  }
  // Explicitly NEVER include evaluation questions' correctIndex.
  if (stageType !== 'evaluation' && Array.isArray(config['questions'])) {
    const qLines = config['questions']
      .map((q) => (q && typeof q === 'object' ? (q as Record<string, unknown>)['prompt'] : null))
      .filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
    if (qLines.length > 0) {
      parts.push(`Discussion prompts: ${qLines.join('; ')}`);
    }
  }
  if (stageType === 'evaluation') {
    parts.push('Note: This module includes an official evaluation stage (answer keys excluded).');
  }
  return parts.join('\n');
}

function buildExcerpt(text: string, maxLen = 220): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function scoreDocument(doc: {
  title: string;
  textContent: string;
  topics: string[];
  categoryName: string | null;
}, keywords: string[]): number {
  if (keywords.length === 0) return 0;
  const titleLower = doc.title.toLowerCase();
  const catLower = (doc.categoryName ?? '').toLowerCase();
  const topicsLower = doc.topics.map((t) => t.toLowerCase());
  const bodyLower = doc.textContent.toLowerCase();

  let score = 0;
  for (const kw of keywords) {
    if (titleLower.includes(kw)) score += 5;
    if (topicsLower.some((t) => t.includes(kw))) score += 4;
    if (catLower.includes(kw)) score += 3;
    if (bodyLower.includes(kw)) score += 2;
  }
  return score;
}

export function toSourceReference(doc: RetrievedSourceDocument): AiSourceReference {
  return {
    sourceType: doc.sourceType,
    sourceId: doc.sourceId,
    stageKey: doc.stageKey,
    stageTitle: doc.stageTitle,
    title: doc.title,
    code: doc.code,
    categoryName: doc.categoryName,
    contentFormat: doc.contentFormat,
    resourceTypeName: doc.resourceTypeName,
    estimatedMinutes: doc.estimatedMinutes,
    excerpt: doc.excerpt,
  };
}

export async function getEmployeeLearningContext(
  userId: number,
): Promise<EmployeeLearningContextSnapshot> {
  const [interestRows, progressRows, completionRows, bookmarkRows, usageRows] = await Promise.all([
    db
      .select({
        interestType: userLearningInterests.interestType,
        categoryId: userLearningInterests.categoryId,
        topic: userLearningInterests.topic,
        label: userLearningInterests.label,
      })
      .from(userLearningInterests)
      .where(eq(userLearningInterests.userId, userId)),
    db
      .select({
        moduleId: moduleProgress.moduleId,
        status: moduleProgress.status,
        categoryId: learningModules.categoryId,
      })
      .from(moduleProgress)
      .innerJoin(learningModules, eq(moduleProgress.moduleId, learningModules.id))
      .where(eq(moduleProgress.userId, userId)),
    db
      .select({
        moduleId: completionRecords.moduleId,
        categoryId: learningModules.categoryId,
      })
      .from(completionRecords)
      .innerJoin(learningModules, eq(completionRecords.moduleId, learningModules.id))
      .where(eq(completionRecords.userId, userId)),
    db
      .select({
        resourceId: knowledgeBookmarks.resourceId,
        categoryId: knowledgeResources.categoryId,
      })
      .from(knowledgeBookmarks)
      .innerJoin(knowledgeResources, eq(knowledgeBookmarks.resourceId, knowledgeResources.id))
      .where(eq(knowledgeBookmarks.userId, userId)),
    db
      .select({
        resourceId: knowledgeUsageEvents.resourceId,
        categoryId: knowledgeResources.categoryId,
      })
      .from(knowledgeUsageEvents)
      .innerJoin(knowledgeResources, eq(knowledgeUsageEvents.resourceId, knowledgeResources.id))
      .where(eq(knowledgeUsageEvents.userId, userId))
      .limit(200),
  ]);

  const engagedModuleIds = new Set<number>();
  const completedModuleIds = new Set<number>();
  const inProgressModuleIds = new Set<number>();
  const engagedCategoryIds = new Set<number>();
  const bookmarkedResourceIds = new Set<number>();
  const accessedResourceIds = new Set<number>();

  for (const row of progressRows) {
    engagedModuleIds.add(row.moduleId);
    if (row.status === 'completed') completedModuleIds.add(row.moduleId);
    if (row.status === 'in_progress') inProgressModuleIds.add(row.moduleId);
    if (row.categoryId !== null) engagedCategoryIds.add(row.categoryId);
  }
  for (const row of completionRows) {
    engagedModuleIds.add(row.moduleId);
    completedModuleIds.add(row.moduleId);
    if (row.categoryId !== null) engagedCategoryIds.add(row.categoryId);
  }
  for (const row of bookmarkRows) {
    bookmarkedResourceIds.add(row.resourceId);
    engagedCategoryIds.add(row.categoryId);
  }
  for (const row of usageRows) {
    accessedResourceIds.add(row.resourceId);
    engagedCategoryIds.add(row.categoryId);
  }

  return {
    savedInterests: interestRows.map((i) => ({
      interestType: i.interestType as 'category' | 'topic',
      categoryId: i.categoryId ?? null,
      topic: i.topic ?? null,
      label: i.label,
    })),
    engagedModuleIds,
    completedModuleIds,
    inProgressModuleIds,
    engagedCategoryIds,
    bookmarkedResourceIds,
    accessedResourceIds,
  };
}

export async function loadPublishedModuleContext(
  moduleId: number,
  stageKey?: string | null,
): Promise<RetrievedSourceDocument[]> {
  const [modRow] = await db
    .select({
      id: learningModules.id,
      code: learningModules.code,
      title: learningModules.title,
      summary: learningModules.summary,
      categoryId: learningModules.categoryId,
      categoryName: moduleCategories.name,
      learningTier: learningModules.learningTier,
      competencyLevel: learningModules.competencyLevel,
      learningObjectives: learningModules.learningObjectives,
      topics: learningModules.topics,
      worksheetPrompt: learningModules.worksheetPrompt,
      estimatedMinutes: learningModules.estimatedMinutes,
    })
    .from(learningModules)
    .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
    .where(and(eq(learningModules.id, moduleId), eq(learningModules.status, 'published')))
    .limit(1);

  if (!modRow) return [];

  const stageRows = await db
    .select({
      stageKey: learningStages.stageKey,
      title: learningStages.title,
      stageType: learningStages.stageType,
      contentBody: learningStages.contentBody,
      estimatedMinutes: learningStages.estimatedMinutes,
      activityConfig: learningStages.activityConfig,
    })
    .from(learningStages)
    .where(eq(learningStages.moduleId, modRow.id))
    .orderBy(asc(learningStages.sortOrder), asc(learningStages.id));

  // STRICT: Exclude feedback stages!
  const allowedStages = stageRows.filter((s) => s.stageType !== 'feedback');
  const orderedStages = stageKey
    ? [
        ...allowedStages.filter((s) => s.stageKey === stageKey),
        ...allowedStages.filter((s) => s.stageKey !== stageKey),
      ]
    : allowedStages;

  if (orderedStages.length === 0) {
    const modText = [
      modRow.summary ?? '',
      Array.isArray(modRow.learningObjectives) && modRow.learningObjectives.length > 0
        ? `Learning objectives:\n${modRow.learningObjectives.map((o) => `- ${o}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    return [
      {
        key: `module:${modRow.id}`,
        sourceType: 'module',
        sourceId: modRow.id,
        stageKey: null,
        stageTitle: null,
        title: modRow.title,
        code: modRow.code,
        categoryId: modRow.categoryId ?? null,
        categoryName: modRow.categoryName ?? null,
        contentFormat: null,
        resourceTypeName: null,
        competencyLevel: modRow.competencyLevel as CompetencyLevel,
        learningTier: modRow.learningTier as LearningTier,
        estimatedMinutes: modRow.estimatedMinutes ?? null,
        topics: Array.isArray(modRow.topics) ? modRow.topics : [],
        hasFullContent: modText.length > 0,
        textContent: modText.slice(0, 4000),
        excerpt: buildExcerpt(modText || modRow.title),
        relevanceScore: 100,
      },
    ];
  }

  return orderedStages.slice(0, 6).map((stage, idx) => {
    const safeConfigText = sanitizeStageActivityConfig(
      stage.stageType,
      stage.activityConfig as Record<string, unknown>,
    );
    const worksheetText =
      stage.stageType === 'worksheet' && modRow.worksheetPrompt
        ? `Worksheet prompt: ${modRow.worksheetPrompt}`
        : '';
    const objectivesText =
      idx === 0 && Array.isArray(modRow.learningObjectives) && modRow.learningObjectives.length > 0
        ? `Learning objectives:\n${modRow.learningObjectives.map((o) => `- ${o}`).join('\n')}`
        : '';
    const summaryText = idx === 0 && modRow.summary ? `Module summary: ${modRow.summary}` : '';

    const combined = [summaryText, objectivesText, stage.contentBody, worksheetText, safeConfigText]
      .filter((s) => s && s.trim().length > 0)
      .join('\n\n');

    return {
      key: `module:${modRow.id}:${stage.stageKey}`,
      sourceType: 'module',
      sourceId: modRow.id,
      stageKey: stage.stageKey,
      stageTitle: stage.title,
      title: modRow.title,
      code: modRow.code,
      categoryId: modRow.categoryId ?? null,
      categoryName: modRow.categoryName ?? null,
      contentFormat: null,
      resourceTypeName: null,
      competencyLevel: modRow.competencyLevel as CompetencyLevel,
      learningTier: modRow.learningTier as LearningTier,
      estimatedMinutes: stage.estimatedMinutes ?? modRow.estimatedMinutes ?? null,
      topics: Array.isArray(modRow.topics) ? modRow.topics : [],
      hasFullContent: combined.trim().length > 0,
      textContent: combined.slice(0, 4500),
      excerpt: buildExcerpt(combined || stage.title),
      relevanceScore: stageKey && stage.stageKey === stageKey ? 100 : 50 - idx,
    };
  });
}

export async function loadPublishedKnowledgeResourceContext(
  resourceId: number,
): Promise<RetrievedSourceDocument[]> {
  // Explicit projection: excludes contentOwnerId, accessRights, reviewDate, publicationChecklist
  const [row] = await db
    .select({
      id: knowledgeResources.id,
      title: knowledgeResources.title,
      description: knowledgeResources.description,
      categoryId: knowledgeResources.categoryId,
      categoryName: moduleCategories.name,
      resourceTypeName: knowledgeResourceTypes.name,
      contentFormat: knowledgeResources.contentFormat,
      topics: knowledgeResources.topics,
      authorSource: knowledgeResources.authorSource,
      contentBody: knowledgeResources.contentBody,
      resourceUrl: knowledgeResources.resourceUrl,
    })
    .from(knowledgeResources)
    .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
    .leftJoin(
      knowledgeResourceTypes,
      eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
    )
    .where(and(eq(knowledgeResources.id, resourceId), eq(knowledgeResources.status, 'published')))
    .limit(1);

  if (!row) return [];

  const bodyText = row.contentBody?.trim() || '';
  const hasFullContent = bodyText.length > 0;
  const combined = [
    `Description: ${row.description}`,
    `Source / Author: ${row.authorSource}`,
    Array.isArray(row.topics) && row.topics.length > 0 ? `Topics: ${row.topics.join(', ')}` : '',
    hasFullContent
      ? `Content:\n${bodyText}`
      : row.resourceUrl
        ? 'Note: This resource links to an external URL and only official LMS metadata/description is indexed. Do NOT fabricate contents of the external URL.'
        : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return [
    {
      key: `knowledge_resource:${row.id}`,
      sourceType: 'knowledge_resource',
      sourceId: row.id,
      stageKey: null,
      stageTitle: null,
      title: row.title,
      code: null,
      categoryId: row.categoryId,
      categoryName: row.categoryName ?? null,
      contentFormat: row.contentFormat as KnowledgeContentFormat,
      resourceTypeName: row.resourceTypeName ?? null,
      competencyLevel: null,
      learningTier: null,
      estimatedMinutes: null,
      topics: Array.isArray(row.topics) ? row.topics : [],
      hasFullContent,
      textContent: combined.slice(0, 6000),
      excerpt: buildExcerpt(bodyText || row.description),
      relevanceScore: 100,
    },
  ];
}

export async function searchPublishedLmsSources(
  query: string,
  options: { maxResults?: number; requireKeywordMatch?: boolean } = {},
): Promise<RetrievedSourceDocument[]> {
  const maxResults = options.maxResults ?? 6;
  const requireKeywordMatch = options.requireKeywordMatch ?? true;
  const keywords = extractKeywords(query);

  const [modules, resources] = await Promise.all([
    db
      .select({
        id: learningModules.id,
        code: learningModules.code,
        title: learningModules.title,
        summary: learningModules.summary,
        categoryId: learningModules.categoryId,
        categoryName: moduleCategories.name,
        learningTier: learningModules.learningTier,
        competencyLevel: learningModules.competencyLevel,
        learningObjectives: learningModules.learningObjectives,
        topics: learningModules.topics,
        worksheetPrompt: learningModules.worksheetPrompt,
        estimatedMinutes: learningModules.estimatedMinutes,
      })
      .from(learningModules)
      .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
      .where(eq(learningModules.status, 'published'))
      .orderBy(desc(learningModules.publishedAt), desc(learningModules.id))
      .limit(80),
    db
      .select({
        id: knowledgeResources.id,
        title: knowledgeResources.title,
        description: knowledgeResources.description,
        categoryId: knowledgeResources.categoryId,
        categoryName: moduleCategories.name,
        resourceTypeName: knowledgeResourceTypes.name,
        contentFormat: knowledgeResources.contentFormat,
        topics: knowledgeResources.topics,
        authorSource: knowledgeResources.authorSource,
        contentBody: knowledgeResources.contentBody,
      })
      .from(knowledgeResources)
      .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
      .leftJoin(
        knowledgeResourceTypes,
        eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
      )
      .where(eq(knowledgeResources.status, 'published'))
      .orderBy(desc(knowledgeResources.publishDate), desc(knowledgeResources.id))
      .limit(100),
  ]);

  const moduleIds = modules.map((m) => m.id);
  const stageRows =
    moduleIds.length > 0
      ? await db
          .select({
            moduleId: learningStages.moduleId,
            stageKey: learningStages.stageKey,
            title: learningStages.title,
            stageType: learningStages.stageType,
            contentBody: learningStages.contentBody,
            estimatedMinutes: learningStages.estimatedMinutes,
            activityConfig: learningStages.activityConfig,
          })
          .from(learningStages)
          .where(inArray(learningStages.moduleId, moduleIds))
          .orderBy(asc(learningStages.sortOrder), asc(learningStages.id))
      : [];

  const stagesByModule = new Map<number, typeof stageRows>();
  for (const s of stageRows) {
    if (s.stageType === 'feedback') continue; // Exclude feedback stages strictly
    const list = stagesByModule.get(s.moduleId) ?? [];
    list.push(s);
    stagesByModule.set(s.moduleId, list);
  }

  const docs: RetrievedSourceDocument[] = [];

  for (const m of modules) {
    const mStages = stagesByModule.get(m.id) ?? [];
    const stageText = mStages
      .map((s) =>
        [
          s.title,
          s.contentBody,
          sanitizeStageActivityConfig(s.stageType, s.activityConfig as Record<string, unknown>),
        ]
          .filter(Boolean)
          .join('\n'),
      )
      .join('\n\n');

    const fullText = [
      m.summary ?? '',
      Array.isArray(m.learningObjectives) ? m.learningObjectives.join('; ') : '',
      m.worksheetPrompt ?? '',
      stageText,
    ]
      .filter(Boolean)
      .join('\n\n');

    const modTopics = Array.isArray(m.topics) ? m.topics : [];
    const score = scoreDocument(
      {
        title: `${m.code} ${m.title}`,
        textContent: fullText,
        topics: modTopics,
        categoryName: m.categoryName ?? null,
      },
      keywords,
    );

    if (!requireKeywordMatch || score > 0) {
      docs.push({
        key: `module:${m.id}`,
        sourceType: 'module',
        sourceId: m.id,
        stageKey: mStages[0]?.stageKey ?? null,
        stageTitle: mStages[0]?.title ?? null,
        title: m.title,
        code: m.code,
        categoryId: m.categoryId ?? null,
        categoryName: m.categoryName ?? null,
        contentFormat: null,
        resourceTypeName: null,
        competencyLevel: m.competencyLevel as CompetencyLevel,
        learningTier: m.learningTier as LearningTier,
        estimatedMinutes: m.estimatedMinutes ?? null,
        topics: modTopics,
        hasFullContent: fullText.trim().length > 0,
        textContent: fullText.slice(0, 3500),
        excerpt: buildExcerpt(m.summary || stageText || m.title),
        relevanceScore: score,
      });
    }
  }

  for (const r of resources) {
    const topics = Array.isArray(r.topics) ? r.topics : [];
    const bodyText = r.contentBody?.trim() || '';
    const fullText = [r.description, `Source: ${r.authorSource}`, topics.join(', '), bodyText]
      .filter(Boolean)
      .join('\n\n');

    const score = scoreDocument(
      {
        title: r.title,
        textContent: fullText,
        topics,
        categoryName: r.categoryName ?? null,
      },
      keywords,
    );

    if (!requireKeywordMatch || score > 0) {
      docs.push({
        key: `knowledge_resource:${r.id}`,
        sourceType: 'knowledge_resource',
        sourceId: r.id,
        stageKey: null,
        stageTitle: null,
        title: r.title,
        code: null,
        categoryId: r.categoryId,
        categoryName: r.categoryName ?? null,
        contentFormat: r.contentFormat as KnowledgeContentFormat,
        resourceTypeName: r.resourceTypeName ?? null,
        competencyLevel: null,
        learningTier: null,
        estimatedMinutes: null,
        topics,
        hasFullContent: bodyText.length > 0,
        textContent: fullText.slice(0, 3500),
        excerpt: buildExcerpt(bodyText || r.description),
        relevanceScore: score,
      });
    }
  }

  docs.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return docs.slice(0, maxResults);
}

export async function listAllPublishedCatalogForAdvisor(): Promise<{
  modules: Array<{
    id: number;
    code: string;
    title: string;
    summary: string | null;
    categoryId: number | null;
    categoryName: string | null;
    learningTier: LearningTier;
    competencyLevel: CompetencyLevel;
    estimatedMinutes: number | null;
    topics: string[];
    publishedAt: Date | null;
  }>;
  resources: Array<{
    id: number;
    title: string;
    description: string;
    categoryId: number;
    categoryName: string | null;
    resourceTypeName: string | null;
    contentFormat: KnowledgeContentFormat;
    topics: string[];
    publishDate: Date | null;
  }>;
}> {
  const [mods, resRows] = await Promise.all([
    db
      .select({
        id: learningModules.id,
        code: learningModules.code,
        title: learningModules.title,
        summary: learningModules.summary,
        categoryId: learningModules.categoryId,
        categoryName: moduleCategories.name,
        learningTier: learningModules.learningTier,
        competencyLevel: learningModules.competencyLevel,
        estimatedMinutes: learningModules.estimatedMinutes,
        topics: learningModules.topics,
        publishedAt: learningModules.publishedAt,
      })
      .from(learningModules)
      .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
      .where(eq(learningModules.status, 'published'))
      .orderBy(desc(learningModules.publishedAt), desc(learningModules.id)),
    db
      .select({
        id: knowledgeResources.id,
        title: knowledgeResources.title,
        description: knowledgeResources.description,
        categoryId: knowledgeResources.categoryId,
        categoryName: moduleCategories.name,
        resourceTypeName: knowledgeResourceTypes.name,
        contentFormat: knowledgeResources.contentFormat,
        topics: knowledgeResources.topics,
        publishDate: knowledgeResources.publishDate,
      })
      .from(knowledgeResources)
      .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
      .leftJoin(
        knowledgeResourceTypes,
        eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
      )
      .where(eq(knowledgeResources.status, 'published'))
      .orderBy(desc(knowledgeResources.publishDate), desc(knowledgeResources.id)),
  ]);

  return {
    modules: mods.map((m) => ({
      ...m,
      learningTier: m.learningTier as LearningTier,
      competencyLevel: m.competencyLevel as CompetencyLevel,
      topics: Array.isArray(m.topics) ? m.topics : [],
    })),
    resources: resRows.map((r) => ({
      ...r,
      contentFormat: r.contentFormat as KnowledgeContentFormat,
      topics: Array.isArray(r.topics) ? r.topics : [],
    })),
  };
}
