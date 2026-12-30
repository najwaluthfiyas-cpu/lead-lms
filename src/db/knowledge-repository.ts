import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  knowledgeBookmarks,
  knowledgeResourceRelations,
  knowledgeResources,
  knowledgeResourceTypes,
  knowledgeUsageEvents,
  learningModules,
  moduleCategories,
  users,
} from './schema.ts';
import { recordAuditLog } from './repository.ts';
import {
  EMPTY_KNOWLEDGE_CHECKLIST,
  KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS,
  normalizeTopicKeywords,
  type AdminKnowledgeResourceDetail,
  type AdminKnowledgeResourceRow,
  type AdminKnowledgeUpsertInput,
  type CompetencyLevel,
  type EmployeeKnowledgePersonalData,
  type KnowledgeAccessHistoryItem,
  type KnowledgeCatalogItem,
  type KnowledgeContentFormat,
  type KnowledgePublicationChecklistDto,
  type KnowledgeRelatedModuleSummary,
  type KnowledgeRelatedResourceSummary,
  type KnowledgeResourceDetail,
  type KnowledgeResourceStatus,
  type KnowledgeResourceTypeSummary,
  type KnowledgeSavedResourceItem,
  type KnowledgeUsageCounts,
  type KnowledgeUsageEventType,
  type LearningTier,
} from '../shared/types.ts';

const DB_ERROR_MESSAGE = 'Database query failed. Please try again later.';

/**
 * Exact 7 official Knowledge Hub Resource Types from Draft LMS Section 5.1.
 * Names and descriptions must match the approved Draft LMS verbatim.
 */
export const OFFICIAL_KNOWLEDGE_RESOURCE_TYPES: ReadonlyArray<{
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}> = [
  {
    slug: 'presentation-training-materials',
    name: 'Presentation & Training Materials',
    description:
      'Materi presentasi, PDF, atau dokumentasi pelatihan yang dapat dijadikan referensi kembali.',
    sortOrder: 1,
  },
  {
    slug: 'video',
    name: 'Video',
    description:
      'Materi audiovisual untuk menjelaskan konsep atau mendemonstrasikan proses yang lebih mudah dipahami lewat tayangan.',
    sortOrder: 2,
  },
  {
    slug: 'template-tools',
    name: 'Template & Tools',
    description:
      'Dokumen atau alat bantu kerja yang dapat digunakan kembali, seperti checklist, spreadsheet, template presentasi, atau formulir.',
    sortOrder: 3,
  },
  {
    slug: 'article-short-reads',
    name: 'Article & Short Reads',
    description:
      'Tulisan yang disusun secara terstruktur untuk membahas konsep, informasi, wawasan, atau pengetahuan tertentu dan dapat digunakan sebagai referensi mandiri.',
    sortOrder: 4,
  },
  {
    slug: 'practical-guide',
    name: 'Practical Guide',
    description:
      'Panduan mengenai cara mengerjakan suatu tugas, menggunakan tools, atau menyelesaikan masalah tertentu.',
    sortOrder: 5,
  },
  {
    slug: 'tips-best-practices',
    name: 'Tips & Best Practices',
    description:
      'Kumpulan saran, praktik baik, atau rekomendasi yang dapat digunakan kembali untuk meningkatkan efektivitas pekerjaan',
    sortOrder: 6,
  },
  {
    slug: 'faq',
    name: 'FAQ',
    description:
      'Kumpulan pertanyaan umum beserta jawabannya agar informasi dapat ditemukan dengan cepat.',
    sortOrder: 7,
  },
];

export class KnowledgeError extends Error {
  constructor(
    public readonly code:
      | 'RESOURCE_NOT_FOUND'
      | 'INVALID_CATEGORY'
      | 'INVALID_RESOURCE_TYPE'
      | 'INVALID_CONTENT_OWNER'
      | 'INVALID_URL'
      | 'DOWNLOAD_NOT_ALLOWED'
      | 'DOWNLOAD_NOT_AVAILABLE'
      | 'CHECKLIST_INCOMPLETE'
      | 'METADATA_INCOMPLETE'
      | 'VALIDATION_ERROR',
    message: string,
  ) {
    super(message);
    this.name = 'KnowledgeError';
  }
}

export async function syncKnowledgeResourceTypes(): Promise<void> {
  for (const rt of OFFICIAL_KNOWLEDGE_RESOURCE_TYPES) {
    await db
      .insert(knowledgeResourceTypes)
      .values({
        slug: rt.slug,
        name: rt.name,
        description: rt.description,
        sortOrder: rt.sortOrder,
        isActive: true,
      })
      .onConflictDoUpdate({
        target: knowledgeResourceTypes.slug,
        set: {
          name: rt.name,
          description: rt.description,
          sortOrder: rt.sortOrder,
          isActive: true,
          updatedAt: new Date(),
        },
      });
  }
}

function validateSafeHttpUrl(raw: string | null | undefined, label: string): string | null {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new KnowledgeError(
        'INVALID_URL',
        `${label} must use an http:// or https:// URL.`,
      );
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof KnowledgeError) throw err;
    throw new KnowledgeError('INVALID_URL', `${label} is not a valid URL.`);
  }
}

function normalizeTopics(rawTopics: string[]): string[] {
  return normalizeTopicKeywords(rawTopics, 20, 80);
}

function normalizeChecklist(
  raw: Partial<KnowledgePublicationChecklistDto> | null | undefined,
): KnowledgePublicationChecklistDto {
  return {
    relevantAndUseful: Boolean(raw?.relevantAndUseful),
    standaloneComplete: Boolean(raw?.standaloneComplete),
    accurateAndCurrent: Boolean(raw?.accurateAndCurrent),
    clearLanguage: Boolean(raw?.clearLanguage),
    completeMetadata: Boolean(raw?.completeMetadata),
    clearUsageRights: Boolean(raw?.clearUsageRights),
    accessAndDownloadConfigured: Boolean(raw?.accessAndDownloadConfigured),
    academyReviewedApproved: Boolean(raw?.academyReviewedApproved),
  };
}

function countCompletedChecklistItems(checklist: KnowledgePublicationChecklistDto): number {
  let count = 0;
  for (const item of KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS) {
    if (checklist[item.key]) count += 1;
  }
  return count;
}

function isChecklistComplete(checklist: KnowledgePublicationChecklistDto): boolean {
  return countCompletedChecklistItems(checklist) === KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS.length;
}

// ---------------------------------------------------------------------------
// Reference Queries
// ---------------------------------------------------------------------------

export async function listKnowledgeResourceTypes(): Promise<KnowledgeResourceTypeSummary[]> {
  try {
    return await db
      .select({
        id: knowledgeResourceTypes.id,
        slug: knowledgeResourceTypes.slug,
        name: knowledgeResourceTypes.name,
        description: knowledgeResourceTypes.description,
        sortOrder: knowledgeResourceTypes.sortOrder,
      })
      .from(knowledgeResourceTypes)
      .where(eq(knowledgeResourceTypes.isActive, true))
      .orderBy(asc(knowledgeResourceTypes.sortOrder), asc(knowledgeResourceTypes.id));
  } catch (error) {
    console.error('Failed to list knowledge resource types:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listAvailableTopics(): Promise<string[]> {
  try {
    const rows = await db
      .select({ topics: knowledgeResources.topics })
      .from(knowledgeResources)
      .where(eq(knowledgeResources.status, 'published'));

    const topicMap = new Map<string, string>();
    for (const row of rows) {
      if (!Array.isArray(row.topics)) continue;
      for (const topic of row.topics) {
        const clean = topic.trim();
        if (clean && !topicMap.has(clean.toLowerCase())) {
          topicMap.set(clean.toLowerCase(), clean);
        }
      }
    }
    return Array.from(topicMap.values()).sort((a, b) => a.localeCompare(b));
  } catch (error) {
    console.error('Failed to list knowledge topics:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function listKnowledgeOwners(): Promise<Array<{ id: number; fullName: string; email: string }>> {
  try {
    return await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
      })
      .from(users)
      .where(eq(users.isActive, true))
      .orderBy(asc(users.fullName), asc(users.id));
  } catch (error) {
    console.error('Failed to list content owners:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Employee Knowledge Hub Catalogue, Search, Filter, Detail & Actions
// ---------------------------------------------------------------------------

export interface KnowledgeCatalogFilters {
  search?: string;
  categorySlug?: string;
  resourceTypeSlug?: string;
  contentFormat?: KnowledgeContentFormat;
  topic?: string;
  bookmarkedOnly?: boolean;
}

export async function listPublishedKnowledgeResources(
  userId: number,
  filters: KnowledgeCatalogFilters = {},
): Promise<KnowledgeCatalogItem[]> {
  try {
    const conditions = [eq(knowledgeResources.status, 'published')];

    if (filters.categorySlug) {
      conditions.push(eq(moduleCategories.slug, filters.categorySlug));
    }
    if (filters.resourceTypeSlug) {
      conditions.push(eq(knowledgeResourceTypes.slug, filters.resourceTypeSlug));
    }
    if (filters.contentFormat) {
      conditions.push(eq(knowledgeResources.contentFormat, filters.contentFormat));
    }

    const rows = await db
      .select({
        id: knowledgeResources.id,
        title: knowledgeResources.title,
        description: knowledgeResources.description,
        categoryId: knowledgeResources.categoryId,
        categorySlug: moduleCategories.slug,
        categoryName: moduleCategories.name,
        resourceTypeId: knowledgeResources.resourceTypeId,
        resourceTypeSlug: knowledgeResourceTypes.slug,
        resourceTypeName: knowledgeResourceTypes.name,
        contentFormat: knowledgeResources.contentFormat,
        topics: knowledgeResources.topics,
        authorSource: knowledgeResources.authorSource,
        allowDownload: knowledgeResources.allowDownload,
        contentBody: knowledgeResources.contentBody,
        resourceUrl: knowledgeResources.resourceUrl,
        downloadUrl: knowledgeResources.downloadUrl,
        updatedAt: knowledgeResources.updatedAt,
      })
      .from(knowledgeResources)
      .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
      .leftJoin(
        knowledgeResourceTypes,
        eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
      )
      .where(and(...conditions))
      .orderBy(desc(knowledgeResources.updatedAt), desc(knowledgeResources.id));

    if (rows.length === 0) return [];

    const bookmarkRows = await db
      .select({
        resourceId: knowledgeBookmarks.resourceId,
        createdAt: knowledgeBookmarks.createdAt,
      })
      .from(knowledgeBookmarks)
      .where(
        and(
          eq(knowledgeBookmarks.userId, userId),
          inArray(
            knowledgeBookmarks.resourceId,
            rows.map((r) => r.id),
          ),
        ),
      );
    const bookmarkMap = new Map(bookmarkRows.map((b) => [b.resourceId, b.createdAt]));

    const searchTerm = filters.search?.trim().toLowerCase() ?? '';
    const topicTerm = filters.topic?.trim().toLowerCase() ?? '';

    return rows
      .filter((row) => {
        const topics = Array.isArray(row.topics) ? row.topics : [];
        if (filters.bookmarkedOnly && !bookmarkMap.has(row.id)) return false;
        if (topicTerm && !topics.some((t) => t.toLowerCase() === topicTerm)) return false;
        if (searchTerm) {
          const haystack = [
            row.title,
            row.description,
            row.authorSource,
            row.categoryName ?? '',
            row.resourceTypeName ?? '',
            row.contentFormat,
            ...topics,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(searchTerm)) return false;
        }
        return true;
      })
      .map((row) => {
        const bookmarkedAt = bookmarkMap.get(row.id) ?? null;
        return {
          id: row.id,
          title: row.title,
          description: row.description,
          categoryId: row.categoryId,
          categorySlug: row.categorySlug,
          categoryName: row.categoryName,
          resourceTypeId: row.resourceTypeId,
          resourceTypeSlug: row.resourceTypeSlug,
          resourceTypeName: row.resourceTypeName,
          contentFormat: row.contentFormat as KnowledgeContentFormat,
          topics: Array.isArray(row.topics) ? row.topics : [],
          authorSource: row.authorSource,
          allowDownload: row.allowDownload,
          hasContentBody: Boolean(row.contentBody?.trim()),
          hasResourceUrl: Boolean(row.resourceUrl?.trim()),
          hasDownloadUrl: Boolean(row.downloadUrl?.trim()),
          isBookmarked: Boolean(bookmarkedAt),
          bookmarkedAt: bookmarkedAt ? bookmarkedAt.toISOString() : null,
          updatedAt: row.updatedAt.toISOString(),
        };
      });
  } catch (error) {
    console.error('Failed to list published knowledge resources:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function getPublishedKnowledgeResourceDetail(
  userId: number,
  resourceId: number,
  options: { recordAccess?: boolean } = {},
): Promise<KnowledgeResourceDetail | null> {
  try {
    const [row] = await db
      .select({
        id: knowledgeResources.id,
        title: knowledgeResources.title,
        description: knowledgeResources.description,
        categoryId: knowledgeResources.categoryId,
        categorySlug: moduleCategories.slug,
        categoryName: moduleCategories.name,
        resourceTypeId: knowledgeResources.resourceTypeId,
        resourceTypeSlug: knowledgeResourceTypes.slug,
        resourceTypeName: knowledgeResourceTypes.name,
        contentFormat: knowledgeResources.contentFormat,
        topics: knowledgeResources.topics,
        authorSource: knowledgeResources.authorSource,
        contentBody: knowledgeResources.contentBody,
        resourceUrl: knowledgeResources.resourceUrl,
        downloadUrl: knowledgeResources.downloadUrl,
        allowDownload: knowledgeResources.allowDownload,
      })
      .from(knowledgeResources)
      .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
      .leftJoin(
        knowledgeResourceTypes,
        eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
      )
      .where(and(eq(knowledgeResources.id, resourceId), eq(knowledgeResources.status, 'published')))
      .limit(1);

    if (!row) return null;

    if (options.recordAccess) {
      // Standalone resource access is logged in knowledge_usage_events — NEVER awards XP or streak.
      await db.insert(knowledgeUsageEvents).values({
        userId,
        resourceId: row.id,
        eventType: 'access',
      });
    }

    const [bookmarkRow, relationRows] = await Promise.all([
      db
        .select({ id: knowledgeBookmarks.id })
        .from(knowledgeBookmarks)
        .where(
          and(
            eq(knowledgeBookmarks.userId, userId),
            eq(knowledgeBookmarks.resourceId, row.id),
          ),
        )
        .limit(1),
      db
        .select({
          relatedResourceId: knowledgeResourceRelations.relatedResourceId,
          relatedModuleId: knowledgeResourceRelations.relatedModuleId,
        })
        .from(knowledgeResourceRelations)
        .where(eq(knowledgeResourceRelations.sourceResourceId, row.id)),
    ]);

    const relatedResourceIds = relationRows
      .map((r) => r.relatedResourceId)
      .filter((id): id is number => id !== null);
    const relatedModuleIds = relationRows
      .map((r) => r.relatedModuleId)
      .filter((id): id is number => id !== null);

    let relatedResources: KnowledgeRelatedResourceSummary[] = [];
    if (relatedResourceIds.length > 0) {
      const relResRows = await db
        .select({
          id: knowledgeResources.id,
          title: knowledgeResources.title,
          categoryName: moduleCategories.name,
          resourceTypeName: knowledgeResourceTypes.name,
          contentFormat: knowledgeResources.contentFormat,
        })
        .from(knowledgeResources)
        .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
        .leftJoin(
          knowledgeResourceTypes,
          eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
        )
        .where(
          and(
            inArray(knowledgeResources.id, relatedResourceIds),
            eq(knowledgeResources.status, 'published'),
          ),
        );
      relatedResources = relResRows.map((r) => ({
        id: r.id,
        title: r.title,
        categoryName: r.categoryName,
        resourceTypeName: r.resourceTypeName,
        contentFormat: r.contentFormat as KnowledgeContentFormat,
      }));
    }

    let relatedModules: KnowledgeRelatedModuleSummary[] = [];
    if (relatedModuleIds.length > 0) {
      const relModRows = await db
        .select({
          id: learningModules.id,
          code: learningModules.code,
          title: learningModules.title,
          categoryName: moduleCategories.name,
          competencyLevel: learningModules.competencyLevel,
          learningTier: learningModules.learningTier,
        })
        .from(learningModules)
        .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
        .where(
          and(
            inArray(learningModules.id, relatedModuleIds),
            eq(learningModules.status, 'published'),
          ),
        );
      relatedModules = relModRows.map((m) => ({
        id: m.id,
        code: m.code,
        title: m.title,
        categoryName: m.categoryName,
        competencyLevel: m.competencyLevel as CompetencyLevel,
        learningTier: m.learningTier as LearningTier,
      }));
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      categoryId: row.categoryId,
      categorySlug: row.categorySlug,
      categoryName: row.categoryName,
      resourceTypeId: row.resourceTypeId,
      resourceTypeSlug: row.resourceTypeSlug,
      resourceTypeName: row.resourceTypeName,
      contentFormat: row.contentFormat as KnowledgeContentFormat,
      topics: Array.isArray(row.topics) ? row.topics : [],
      authorSource: row.authorSource,
      contentBody: row.contentBody,
      resourceUrl: row.resourceUrl,
      allowDownload: row.allowDownload,
      hasDownloadSource: Boolean(
        row.allowDownload && (row.downloadUrl?.trim() || row.contentBody?.trim()),
      ),
      isBookmarked: bookmarkRow.length > 0,
      relatedResources,
      relatedModules,
    };
  } catch (error) {
    console.error('Failed to get published knowledge resource detail:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function addKnowledgeBookmark(
  userId: number,
  resourceId: number,
): Promise<{ bookmarked: true }> {
  const [exists] = await db
    .select({ id: knowledgeResources.id })
    .from(knowledgeResources)
    .where(and(eq(knowledgeResources.id, resourceId), eq(knowledgeResources.status, 'published')))
    .limit(1);

  if (!exists) {
    throw new KnowledgeError('RESOURCE_NOT_FOUND', 'Published knowledge resource not found.');
  }

  const inserted = await db
    .insert(knowledgeBookmarks)
    .values({ userId, resourceId })
    .onConflictDoNothing({
      target: [knowledgeBookmarks.userId, knowledgeBookmarks.resourceId],
    })
    .returning({ id: knowledgeBookmarks.id });

  if (inserted.length > 0) {
    await db.insert(knowledgeUsageEvents).values({
      userId,
      resourceId,
      eventType: 'bookmark',
    });
  }

  return { bookmarked: true };
}

export async function removeKnowledgeBookmark(
  userId: number,
  resourceId: number,
): Promise<{ bookmarked: false }> {
  await db
    .delete(knowledgeBookmarks)
    .where(
      and(eq(knowledgeBookmarks.userId, userId), eq(knowledgeBookmarks.resourceId, resourceId)),
    );
  return { bookmarked: false };
}

export async function recordKnowledgeDownload(
  userId: number,
  resourceId: number,
): Promise<{
  downloadUrl: string | null;
  filename: string | null;
  contentBody: string | null;
}> {
  const [row] = await db
    .select({
      id: knowledgeResources.id,
      title: knowledgeResources.title,
      allowDownload: knowledgeResources.allowDownload,
      downloadUrl: knowledgeResources.downloadUrl,
      contentBody: knowledgeResources.contentBody,
    })
    .from(knowledgeResources)
    .where(and(eq(knowledgeResources.id, resourceId), eq(knowledgeResources.status, 'published')))
    .limit(1);

  if (!row) {
    throw new KnowledgeError('RESOURCE_NOT_FOUND', 'Published knowledge resource not found.');
  }
  if (!row.allowDownload) {
    throw new KnowledgeError(
      'DOWNLOAD_NOT_ALLOWED',
      'Downloading is not permitted for this resource based on its usage rights.',
    );
  }
  const hasUrl = Boolean(row.downloadUrl?.trim());
  const hasBody = Boolean(row.contentBody?.trim());
  if (!hasUrl && !hasBody) {
    throw new KnowledgeError(
      'DOWNLOAD_NOT_AVAILABLE',
      'No downloadable source is configured for this resource.',
    );
  }

  await db.insert(knowledgeUsageEvents).values({
    userId,
    resourceId: row.id,
    eventType: 'download',
  });

  if (hasUrl) {
    return {
      downloadUrl: row.downloadUrl!.trim(),
      filename: null,
      contentBody: null,
    };
  }

  const safeSlug =
    row.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || `resource-${row.id}`;

  return {
    downloadUrl: null,
    filename: `${safeSlug}.txt`,
    contentBody: `${row.title}\n\n${row.contentBody!.trim()}\n`,
  };
}

export async function recordKnowledgeShare(
  userId: number,
  resourceId: number,
): Promise<{ ok: true }> {
  const [exists] = await db
    .select({ id: knowledgeResources.id })
    .from(knowledgeResources)
    .where(and(eq(knowledgeResources.id, resourceId), eq(knowledgeResources.status, 'published')))
    .limit(1);

  if (!exists) {
    throw new KnowledgeError('RESOURCE_NOT_FOUND', 'Published knowledge resource not found.');
  }

  await db.insert(knowledgeUsageEvents).values({
    userId,
    resourceId,
    eventType: 'share',
  });
  return { ok: true };
}

export async function getEmployeeKnowledgePersonalData(
  userId: number,
): Promise<EmployeeKnowledgePersonalData> {
  try {
    const [savedRows, historyRows] = await Promise.all([
      db
        .select({
          resourceId: knowledgeResources.id,
          title: knowledgeResources.title,
          description: knowledgeResources.description,
          categoryName: moduleCategories.name,
          resourceTypeName: knowledgeResourceTypes.name,
          contentFormat: knowledgeResources.contentFormat,
          topics: knowledgeResources.topics,
          authorSource: knowledgeResources.authorSource,
          allowDownload: knowledgeResources.allowDownload,
          bookmarkedAt: knowledgeBookmarks.createdAt,
        })
        .from(knowledgeBookmarks)
        .innerJoin(knowledgeResources, eq(knowledgeBookmarks.resourceId, knowledgeResources.id))
        .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
        .leftJoin(
          knowledgeResourceTypes,
          eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
        )
        .where(
          and(
            eq(knowledgeBookmarks.userId, userId),
            eq(knowledgeResources.status, 'published'),
          ),
        )
        .orderBy(desc(knowledgeBookmarks.createdAt), desc(knowledgeBookmarks.id)),
      db
        .select({
          eventId: knowledgeUsageEvents.id,
          resourceId: knowledgeResources.id,
          title: knowledgeResources.title,
          categoryName: moduleCategories.name,
          resourceTypeName: knowledgeResourceTypes.name,
          contentFormat: knowledgeResources.contentFormat,
          eventType: knowledgeUsageEvents.eventType,
          occurredAt: knowledgeUsageEvents.createdAt,
        })
        .from(knowledgeUsageEvents)
        .innerJoin(knowledgeResources, eq(knowledgeUsageEvents.resourceId, knowledgeResources.id))
        .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
        .leftJoin(
          knowledgeResourceTypes,
          eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
        )
        .where(
          and(
            eq(knowledgeUsageEvents.userId, userId),
            eq(knowledgeResources.status, 'published'),
          ),
        )
        .orderBy(desc(knowledgeUsageEvents.createdAt), desc(knowledgeUsageEvents.id))
        .limit(40),
    ]);

    const savedResources: KnowledgeSavedResourceItem[] = savedRows.map((r) => ({
      resourceId: r.resourceId,
      title: r.title,
      description: r.description,
      categoryName: r.categoryName,
      resourceTypeName: r.resourceTypeName,
      contentFormat: r.contentFormat as KnowledgeContentFormat,
      topics: Array.isArray(r.topics) ? r.topics : [],
      authorSource: r.authorSource,
      allowDownload: r.allowDownload,
      bookmarkedAt: r.bookmarkedAt.toISOString(),
    }));

    const accessHistory: KnowledgeAccessHistoryItem[] = historyRows.map((h) => ({
      eventId: h.eventId,
      resourceId: h.resourceId,
      title: h.title,
      categoryName: h.categoryName,
      resourceTypeName: h.resourceTypeName,
      contentFormat: h.contentFormat as KnowledgeContentFormat,
      eventType: h.eventType as KnowledgeUsageEventType,
      occurredAt: h.occurredAt.toISOString(),
    }));

    return {
      userId,
      savedResources,
      accessHistory,
      dataSource: 'postgresql',
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Failed to load employee personal knowledge data:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Admin / Learning Academy Content Management & Usage Summary
// ---------------------------------------------------------------------------

async function getUsageCountsByResourceIds(
  resourceIds: number[],
): Promise<Map<number, KnowledgeUsageCounts>> {
  const map = new Map<number, KnowledgeUsageCounts>();
  for (const id of resourceIds) {
    map.set(id, { accessCount: 0, downloadCount: 0, bookmarkCount: 0, shareCount: 0 });
  }
  if (resourceIds.length === 0) return map;

  const grouped = await db
    .select({
      resourceId: knowledgeUsageEvents.resourceId,
      eventType: knowledgeUsageEvents.eventType,
      count: sql<number>`count(*)::int`,
    })
    .from(knowledgeUsageEvents)
    .where(inArray(knowledgeUsageEvents.resourceId, resourceIds))
    .groupBy(knowledgeUsageEvents.resourceId, knowledgeUsageEvents.eventType);

  for (const row of grouped) {
    const bucket = map.get(row.resourceId);
    if (!bucket) continue;
    if (row.eventType === 'access') bucket.accessCount = row.count;
    if (row.eventType === 'download') bucket.downloadCount = row.count;
    if (row.eventType === 'bookmark') bucket.bookmarkCount = row.count;
    if (row.eventType === 'share') bucket.shareCount = row.count;
  }
  return map;
}

export async function listAdminKnowledgeResources(): Promise<{
  resources: AdminKnowledgeResourceRow[];
  summary: KnowledgeUsageCounts & {
    totalResources: number;
    draftCount: number;
    publishedCount: number;
    archivedCount: number;
  };
}> {
  try {
    const rows = await db
      .select({
        id: knowledgeResources.id,
        title: knowledgeResources.title,
        description: knowledgeResources.description,
        categoryId: knowledgeResources.categoryId,
        categoryName: moduleCategories.name,
        resourceTypeId: knowledgeResources.resourceTypeId,
        resourceTypeName: knowledgeResourceTypes.name,
        contentFormat: knowledgeResources.contentFormat,
        topics: knowledgeResources.topics,
        authorSource: knowledgeResources.authorSource,
        contentOwnerId: knowledgeResources.contentOwnerId,
        contentOwnerName: users.fullName,
        accessRights: knowledgeResources.accessRights,
        version: knowledgeResources.version,
        allowDownload: knowledgeResources.allowDownload,
        status: knowledgeResources.status,
        publishDate: knowledgeResources.publishDate,
        reviewDate: knowledgeResources.reviewDate,
        reviewedAt: knowledgeResources.reviewedAt,
        publicationChecklist: knowledgeResources.publicationChecklist,
        updatedAt: knowledgeResources.updatedAt,
      })
      .from(knowledgeResources)
      .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
      .leftJoin(
        knowledgeResourceTypes,
        eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
      )
      .leftJoin(users, eq(knowledgeResources.contentOwnerId, users.id))
      .orderBy(desc(knowledgeResources.updatedAt), desc(knowledgeResources.id));

    const usageMap = await getUsageCountsByResourceIds(rows.map((r) => r.id));

    let accessCount = 0;
    let downloadCount = 0;
    let bookmarkCount = 0;
    let shareCount = 0;
    let draftCount = 0;
    let publishedCount = 0;
    let archivedCount = 0;

    const resources: AdminKnowledgeResourceRow[] = rows.map((r) => {
      const checklist = normalizeChecklist(r.publicationChecklist);
      const usage = usageMap.get(r.id) ?? {
        accessCount: 0,
        downloadCount: 0,
        bookmarkCount: 0,
        shareCount: 0,
      };
      accessCount += usage.accessCount;
      downloadCount += usage.downloadCount;
      bookmarkCount += usage.bookmarkCount;
      shareCount += usage.shareCount;

      if (r.status === 'draft') draftCount += 1;
      if (r.status === 'published') publishedCount += 1;
      if (r.status === 'archived') archivedCount += 1;

      return {
        id: r.id,
        title: r.title,
        description: r.description,
        categoryId: r.categoryId,
        categoryName: r.categoryName,
        resourceTypeId: r.resourceTypeId,
        resourceTypeName: r.resourceTypeName,
        contentFormat: r.contentFormat as KnowledgeContentFormat,
        topics: Array.isArray(r.topics) ? r.topics : [],
        authorSource: r.authorSource,
        contentOwnerId: r.contentOwnerId,
        contentOwnerName: r.contentOwnerName,
        accessRights: r.accessRights,
        version: r.version,
        allowDownload: r.allowDownload,
        status: r.status as KnowledgeResourceStatus,
        publishDate: r.publishDate ? r.publishDate.toISOString() : null,
        reviewDate: r.reviewDate ? r.reviewDate.toISOString() : null,
        reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
        checklistCompletedCount: countCompletedChecklistItems(checklist),
        checklistTotalCount: KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS.length,
        usage,
        updatedAt: r.updatedAt.toISOString(),
      };
    });

    return {
      resources,
      summary: {
        totalResources: resources.length,
        draftCount,
        publishedCount,
        archivedCount,
        accessCount,
        downloadCount,
        bookmarkCount,
        shareCount,
      },
    };
  } catch (error) {
    console.error('Failed to list admin knowledge resources:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

export async function getAdminKnowledgeResourceDetail(
  resourceId: number,
): Promise<AdminKnowledgeResourceDetail | null> {
  try {
    const [row] = await db
      .select({
        id: knowledgeResources.id,
        title: knowledgeResources.title,
        description: knowledgeResources.description,
        categoryId: knowledgeResources.categoryId,
        categoryName: moduleCategories.name,
        resourceTypeId: knowledgeResources.resourceTypeId,
        resourceTypeName: knowledgeResourceTypes.name,
        contentFormat: knowledgeResources.contentFormat,
        topics: knowledgeResources.topics,
        authorSource: knowledgeResources.authorSource,
        contentBody: knowledgeResources.contentBody,
        resourceUrl: knowledgeResources.resourceUrl,
        downloadUrl: knowledgeResources.downloadUrl,
        allowDownload: knowledgeResources.allowDownload,
        contentOwnerId: knowledgeResources.contentOwnerId,
        contentOwnerName: users.fullName,
        accessRights: knowledgeResources.accessRights,
        version: knowledgeResources.version,
        status: knowledgeResources.status,
        publishDate: knowledgeResources.publishDate,
        reviewDate: knowledgeResources.reviewDate,
        reviewedAt: knowledgeResources.reviewedAt,
        publicationChecklist: knowledgeResources.publicationChecklist,
        createdAt: knowledgeResources.createdAt,
        updatedAt: knowledgeResources.updatedAt,
      })
      .from(knowledgeResources)
      .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
      .leftJoin(
        knowledgeResourceTypes,
        eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
      )
      .leftJoin(users, eq(knowledgeResources.contentOwnerId, users.id))
      .where(eq(knowledgeResources.id, resourceId))
      .limit(1);

    if (!row) return null;

    const [relations, usageMap] = await Promise.all([
      db
        .select({
          relatedResourceId: knowledgeResourceRelations.relatedResourceId,
          relatedModuleId: knowledgeResourceRelations.relatedModuleId,
        })
        .from(knowledgeResourceRelations)
        .where(eq(knowledgeResourceRelations.sourceResourceId, row.id)),
      getUsageCountsByResourceIds([row.id]),
    ]);

    const checklist = normalizeChecklist(row.publicationChecklist);

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      resourceTypeId: row.resourceTypeId,
      resourceTypeName: row.resourceTypeName,
      contentFormat: row.contentFormat as KnowledgeContentFormat,
      topics: Array.isArray(row.topics) ? row.topics : [],
      authorSource: row.authorSource,
      contentBody: row.contentBody,
      resourceUrl: row.resourceUrl,
      downloadUrl: row.downloadUrl,
      allowDownload: row.allowDownload,
      contentOwnerId: row.contentOwnerId,
      contentOwnerName: row.contentOwnerName,
      accessRights: row.accessRights,
      version: row.version,
      status: row.status as KnowledgeResourceStatus,
      publishDate: row.publishDate ? row.publishDate.toISOString() : null,
      reviewDate: row.reviewDate ? row.reviewDate.toISOString() : null,
      reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
      publicationChecklist: checklist,
      checklistCompletedCount: countCompletedChecklistItems(checklist),
      checklistTotalCount: KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS.length,
      usage: usageMap.get(row.id) ?? {
        accessCount: 0,
        downloadCount: 0,
        bookmarkCount: 0,
        shareCount: 0,
      },
      relatedResourceIds: relations
        .map((r) => r.relatedResourceId)
        .filter((id): id is number => id !== null),
      relatedModuleIds: relations
        .map((r) => r.relatedModuleId)
        .filter((id): id is number => id !== null),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to get admin knowledge resource detail:', error);
    throw new Error(DB_ERROR_MESSAGE, { cause: error });
  }
}

async function validateForeignReferences(input: AdminKnowledgeUpsertInput): Promise<void> {
  const [cat] = await db
    .select({ id: moduleCategories.id })
    .from(moduleCategories)
    .where(and(eq(moduleCategories.id, input.categoryId), eq(moduleCategories.isActive, true)))
    .limit(1);
  if (!cat) {
    throw new KnowledgeError('INVALID_CATEGORY', 'Selected category does not exist.');
  }

  const [rt] = await db
    .select({ id: knowledgeResourceTypes.id })
    .from(knowledgeResourceTypes)
    .where(
      and(
        eq(knowledgeResourceTypes.id, input.resourceTypeId),
        eq(knowledgeResourceTypes.isActive, true),
      ),
    )
    .limit(1);
  if (!rt) {
    throw new KnowledgeError('INVALID_RESOURCE_TYPE', 'Selected resource type does not exist.');
  }

  if (input.contentOwnerId !== null) {
    const [owner] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, input.contentOwnerId))
      .limit(1);
    if (!owner) {
      throw new KnowledgeError('INVALID_CONTENT_OWNER', 'Selected content owner does not exist.');
    }
  }
}

export async function createAdminKnowledgeResource(
  actorUserId: number,
  input: AdminKnowledgeUpsertInput,
  meta?: { ipAddress?: string | null; userAgent?: string | null },
): Promise<AdminKnowledgeResourceDetail> {
  await validateForeignReferences(input);

  const resourceUrl = validateSafeHttpUrl(input.resourceUrl, 'Resource URL');
  const downloadUrl = validateSafeHttpUrl(input.downloadUrl, 'Download URL');
  const contentBody = input.contentBody?.trim() || null;

  if (!contentBody && !resourceUrl) {
    throw new KnowledgeError(
      'VALIDATION_ERROR',
      'Provide either structured content text or an external resource URL.',
    );
  }

  const topics = normalizeTopics(input.topics);
  const checklist = normalizeChecklist(input.publicationChecklist ?? EMPTY_KNOWLEDGE_CHECKLIST);
  const reviewDate = input.reviewDate ? new Date(input.reviewDate) : null;
  if (reviewDate && Number.isNaN(reviewDate.getTime())) {
    throw new KnowledgeError('VALIDATION_ERROR', 'Review date is invalid.');
  }

  const createdId = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(knowledgeResources)
      .values({
        title: input.title.trim(),
        description: input.description.trim(),
        categoryId: input.categoryId,
        resourceTypeId: input.resourceTypeId,
        contentFormat: input.contentFormat,
        topics,
        authorSource: input.authorSource.trim(),
        contentBody,
        resourceUrl,
        downloadUrl: input.allowDownload ? downloadUrl : null,
        allowDownload: Boolean(input.allowDownload),
        contentOwnerId: input.contentOwnerId,
        accessRights: input.accessRights?.trim() || null,
        version: input.version?.trim() || null,
        reviewDate,
        status: 'draft',
        publicationChecklist: checklist,
        createdBy: actorUserId,
        updatedBy: actorUserId,
      })
      .returning({ id: knowledgeResources.id });

    const newId = created!.id;
    const relResIds = Array.from(new Set(input.relatedResourceIds)).filter(
      (id) => Number.isInteger(id) && id > 0 && id !== newId,
    );
    const relModIds = Array.from(new Set(input.relatedModuleIds)).filter(
      (id) => Number.isInteger(id) && id > 0,
    );

    if (relResIds.length > 0) {
      await tx.insert(knowledgeResourceRelations).values(
        relResIds.map((rid) => ({
          sourceResourceId: newId,
          relatedResourceId: rid,
          relatedModuleId: null,
        })),
      );
    }
    if (relModIds.length > 0) {
      await tx.insert(knowledgeResourceRelations).values(
        relModIds.map((mid) => ({
          sourceResourceId: newId,
          relatedResourceId: null,
          relatedModuleId: mid,
        })),
      );
    }

    return newId;
  });

  await recordAuditLog({
    actorUserId,
    action: 'knowledge_resource.created',
    resourceType: 'knowledge_resources',
    resourceId: String(createdId),
    afterState: {
      title: input.title.trim(),
      categoryId: input.categoryId,
      resourceTypeId: input.resourceTypeId,
      contentFormat: input.contentFormat,
      allowDownload: Boolean(input.allowDownload),
      status: 'draft',
    },
    ipAddress: meta?.ipAddress ?? null,
    userAgent: meta?.userAgent ?? null,
  });

  return (await getAdminKnowledgeResourceDetail(createdId))!;
}

export async function updateAdminKnowledgeResource(
  actorUserId: number,
  resourceId: number,
  input: AdminKnowledgeUpsertInput,
  meta?: { ipAddress?: string | null; userAgent?: string | null },
): Promise<AdminKnowledgeResourceDetail> {
  const existing = await getAdminKnowledgeResourceDetail(resourceId);
  if (!existing) {
    throw new KnowledgeError('RESOURCE_NOT_FOUND', 'Knowledge resource not found.');
  }

  await validateForeignReferences(input);

  const resourceUrl = validateSafeHttpUrl(input.resourceUrl, 'Resource URL');
  const downloadUrl = validateSafeHttpUrl(input.downloadUrl, 'Download URL');
  const contentBody = input.contentBody?.trim() || null;

  if (!contentBody && !resourceUrl) {
    throw new KnowledgeError(
      'VALIDATION_ERROR',
      'Provide either structured content text or an external resource URL.',
    );
  }

  const topics = normalizeTopics(input.topics);
  const checklist = normalizeChecklist(input.publicationChecklist);
  const reviewDate = input.reviewDate ? new Date(input.reviewDate) : null;
  if (reviewDate && Number.isNaN(reviewDate.getTime())) {
    throw new KnowledgeError('VALIDATION_ERROR', 'Review date is invalid.');
  }

  // If already published, checklist must stay complete.
  if (existing.status === 'published' && !isChecklistComplete(checklist)) {
    throw new KnowledgeError(
      'CHECKLIST_INCOMPLETE',
      'All 8 Publication Readiness Checklist (5.8) items must remain checked for a published resource.',
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .update(knowledgeResources)
      .set({
        title: input.title.trim(),
        description: input.description.trim(),
        categoryId: input.categoryId,
        resourceTypeId: input.resourceTypeId,
        contentFormat: input.contentFormat,
        topics,
        authorSource: input.authorSource.trim(),
        contentBody,
        resourceUrl,
        downloadUrl: input.allowDownload ? downloadUrl : null,
        allowDownload: Boolean(input.allowDownload),
        contentOwnerId: input.contentOwnerId,
        accessRights: input.accessRights?.trim() || null,
        version: input.version?.trim() || null,
        reviewDate,
        publicationChecklist: checklist,
        reviewedBy: isChecklistComplete(checklist) ? actorUserId : null,
        reviewedAt: isChecklistComplete(checklist) ? new Date() : null,
        updatedBy: actorUserId,
        updatedAt: new Date(),
      })
      .where(eq(knowledgeResources.id, resourceId));

    await tx
      .delete(knowledgeResourceRelations)
      .where(eq(knowledgeResourceRelations.sourceResourceId, resourceId));

    const relResIds = Array.from(new Set(input.relatedResourceIds)).filter(
      (id) => Number.isInteger(id) && id > 0 && id !== resourceId,
    );
    const relModIds = Array.from(new Set(input.relatedModuleIds)).filter(
      (id) => Number.isInteger(id) && id > 0,
    );

    if (relResIds.length > 0) {
      await tx.insert(knowledgeResourceRelations).values(
        relResIds.map((rid) => ({
          sourceResourceId: resourceId,
          relatedResourceId: rid,
          relatedModuleId: null,
        })),
      );
    }
    if (relModIds.length > 0) {
      await tx.insert(knowledgeResourceRelations).values(
        relModIds.map((mid) => ({
          sourceResourceId: resourceId,
          relatedResourceId: null,
          relatedModuleId: mid,
        })),
      );
    }
  });

  await recordAuditLog({
    actorUserId,
    action: 'knowledge_resource.updated',
    resourceType: 'knowledge_resources',
    resourceId: String(resourceId),
    beforeState: {
      title: existing.title,
      status: existing.status,
      allowDownload: existing.allowDownload,
      version: existing.version,
    },
    afterState: {
      title: input.title.trim(),
      status: existing.status,
      allowDownload: Boolean(input.allowDownload),
      version: input.version?.trim() || null,
    },
    ipAddress: meta?.ipAddress ?? null,
    userAgent: meta?.userAgent ?? null,
  });

  return (await getAdminKnowledgeResourceDetail(resourceId))!;
}

export async function setAdminKnowledgeResourceStatus(
  actorUserId: number,
  resourceId: number,
  status: KnowledgeResourceStatus,
  meta?: { ipAddress?: string | null; userAgent?: string | null },
): Promise<AdminKnowledgeResourceDetail> {
  const existing = await getAdminKnowledgeResourceDetail(resourceId);
  if (!existing) {
    throw new KnowledgeError('RESOURCE_NOT_FOUND', 'Knowledge resource not found.');
  }

  if (status === 'published') {
    if (!existing.contentOwnerId) {
      throw new KnowledgeError(
        'METADATA_INCOMPLETE',
        'Assign a Content Owner (5.5 internal metadata) before publishing.',
      );
    }
    if (!existing.contentBody?.trim() && !existing.resourceUrl?.trim()) {
      throw new KnowledgeError(
        'METADATA_INCOMPLETE',
        'Add structured content text or an external resource URL before publishing.',
      );
    }
    if (!isChecklistComplete(existing.publicationChecklist)) {
      const done = countCompletedChecklistItems(existing.publicationChecklist);
      throw new KnowledgeError(
        'CHECKLIST_INCOMPLETE',
        `Complete all 8 Publication Readiness Checklist (5.8) items before publishing (${done}/8 checked).`,
      );
    }
  }

  const now = new Date();
  await db
    .update(knowledgeResources)
    .set({
      status,
      publishDate:
        status === 'published'
          ? existing.publishDate
            ? new Date(existing.publishDate)
            : now
          : existing.publishDate
            ? new Date(existing.publishDate)
            : null,
      reviewedBy: status === 'published' ? actorUserId : undefined,
      reviewedAt: status === 'published' ? now : undefined,
      updatedBy: actorUserId,
      updatedAt: now,
    })
    .where(eq(knowledgeResources.id, resourceId));

  await recordAuditLog({
    actorUserId,
    action: `knowledge_resource.status_${status}`,
    resourceType: 'knowledge_resources',
    resourceId: String(resourceId),
    beforeState: { status: existing.status },
    afterState: { status },
    ipAddress: meta?.ipAddress ?? null,
    userAgent: meta?.userAgent ?? null,
  });

  return (await getAdminKnowledgeResourceDetail(resourceId))!;
}
