import { visibleKnowledge } from './visible-knowledge.ts';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  communityComments,
  communityPosts,
  communityReactions,
  communityReports,
  communitySavedPosts,
  completionRecords,
  knowledgeBookmarks,
  knowledgeResources,
  knowledgeResourceTypes,
  knowledgeUsageEvents,
  learningModules,
  moduleCategories,
  moduleProgress,
  users,
} from './schema.ts';

import type {
  AdminCommunityReportItem,
  CommunityCommentItem,
  CommunityFeedMode,
  CommunityModerationStatus,
  CommunityPostDetail,
  CommunityPostItem,
  CommunityPostType,
  CommunityReportStatus,
  CommunityReportTargetType,
  CommunitySharedModulePreview,
  CommunitySharedResourcePreview,
  CompetencyLevel,
  CreateCommunityPostInput,
  KnowledgeContentFormat,
  LearningTier,
} from '../shared/types.ts';

export class CommunityError extends Error {
  constructor(
    public readonly code:
      | 'POST_NOT_FOUND'
      | 'COMMENT_NOT_FOUND'
      | 'REPORT_NOT_FOUND'
      | 'INVALID_SHARED_RESOURCE'
      | 'INVALID_SHARED_MODULE'
      | 'INVALID_CATEGORY'
      | 'DUPLICATE_REPORT'
      | 'VALIDATION_ERROR',
    message: string,
  ) {
    super(message);
    this.name = 'CommunityError';
  }
}

interface UserRelevanceProfile {
  resourceIds: Set<number>;
  moduleIds: Set<number>;
  categoryIds: Set<number>;
}

/**
 * Builds a deterministic relevance profile from the user's real PostgreSQL
 * learning and knowledge activity (Draft LMS 3.3.6 — no AI/ML recommendations).
 */
async function getUserRelevanceProfile(userId: number): Promise<UserRelevanceProfile> {
  const [usageRows, bookmarkRows, progressRows, completionRows] = await Promise.all([
    db
      .select({
        resourceId: knowledgeUsageEvents.resourceId,
        categoryId: knowledgeResources.categoryId,
      })
      .from(knowledgeUsageEvents)
      .innerJoin(knowledgeResources, eq(knowledgeUsageEvents.resourceId, knowledgeResources.id))
      .where(eq(knowledgeUsageEvents.userId, userId))
      .limit(200),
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
        moduleId: moduleProgress.moduleId,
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
  ]);

  const resourceIds = new Set<number>();
  const moduleIds = new Set<number>();
  const categoryIds = new Set<number>();

  for (const row of usageRows) {
    resourceIds.add(row.resourceId);
    if (row.categoryId !== null) categoryIds.add(row.categoryId);
  }
  for (const row of bookmarkRows) {
    resourceIds.add(row.resourceId);
    if (row.categoryId !== null) categoryIds.add(row.categoryId);
  }
  for (const row of progressRows) {
    moduleIds.add(row.moduleId);
    if (row.categoryId !== null) categoryIds.add(row.categoryId);
  }
  for (const row of completionRows) {
    moduleIds.add(row.moduleId);
    if (row.categoryId !== null) categoryIds.add(row.categoryId);
  }

  return { resourceIds, moduleIds, categoryIds };
}

function computeRelevanceScore(
  post: {
    sharedResourceId: number | null;
    sharedModuleId: number | null;
    categoryId: number | null;
  },
  profile: UserRelevanceProfile,
): number {
  let score = 0;
  if (post.sharedResourceId !== null && profile.resourceIds.has(post.sharedResourceId)) {
    score += 3;
  }
  if (post.sharedModuleId !== null && profile.moduleIds.has(post.sharedModuleId)) {
    score += 3;
  }
  if (post.categoryId !== null && profile.categoryIds.has(post.categoryId)) {
    score += 2;
  }
  return score;
}

async function hydratePostItems(
  userId: number,
  rows: Array<{
    id: number;
    postType: string;
    title: string | null;
    body: string;
    categoryId: number | null;
    categoryName: string | null;
    authorId: number;
    authorFullName: string;
    authorAvatarUrl: string | null;
    authorJobTitle: string | null;
    authorDepartment: string | null;
    sharedResourceId: number | null;
    sharedModuleId: number | null;
    shareCount: number;
    createdAt: Date;
    updatedAt: Date;
  }>,
  relevanceProfile?: UserRelevanceProfile,
): Promise<CommunityPostItem[]> {
  if (rows.length === 0) return [];

  const postIds = rows.map((r) => r.id);
  const resourceIds = Array.from(
    new Set(rows.map((r) => r.sharedResourceId).filter((id): id is number => id !== null)),
  );
  const moduleIds = Array.from(
    new Set(rows.map((r) => r.sharedModuleId).filter((id): id is number => id !== null)),
  );

  const [
    likeCountsRows,
    commentCountsRows,
    userLikesRows,
    userSavesRows,
    resourceRows,
    moduleRows,
  ] = await Promise.all([
    db
      .select({
        postId: communityReactions.postId,
        count: sql<number>`count(*)::int`,
      })
      .from(communityReactions)
      .where(inArray(communityReactions.postId, postIds))
      .groupBy(communityReactions.postId),
    db
      .select({
        postId: communityComments.postId,
        count: sql<number>`count(*)::int`,
      })
      .from(communityComments)
      .where(and(inArray(communityComments.postId, postIds), eq(communityComments.status, 'active')))
      .groupBy(communityComments.postId),
    db
      .select({ postId: communityReactions.postId })
      .from(communityReactions)
      .where(and(inArray(communityReactions.postId, postIds), eq(communityReactions.userId, userId))),
    db
      .select({ postId: communitySavedPosts.postId })
      .from(communitySavedPosts)
      .where(and(inArray(communitySavedPosts.postId, postIds), eq(communitySavedPosts.userId, userId))),
    resourceIds.length > 0
      ? db
          .select({
            id: knowledgeResources.id,
            title: knowledgeResources.title,
            description: knowledgeResources.description,
            categoryName: moduleCategories.name,
            resourceTypeName: knowledgeResourceTypes.name,
            contentFormat: knowledgeResources.contentFormat,
            authorSource: knowledgeResources.authorSource,
          })
          .from(knowledgeResources)
          .leftJoin(moduleCategories, eq(knowledgeResources.categoryId, moduleCategories.id))
          .leftJoin(
            knowledgeResourceTypes,
            eq(knowledgeResources.resourceTypeId, knowledgeResourceTypes.id),
          )
          .where(
            and(
              inArray(knowledgeResources.id, resourceIds),
              visibleKnowledge,
            ),
          )
      : Promise.resolve([]),
    moduleIds.length > 0
      ? db
          .select({
            id: learningModules.id,
            code: learningModules.code,
            title: learningModules.title,
            summary: learningModules.summary,
            categoryName: moduleCategories.name,
            learningTier: learningModules.learningTier,
            competencyLevel: learningModules.competencyLevel,
            estimatedMinutes: learningModules.estimatedMinutes,
          })
          .from(learningModules)
          .leftJoin(moduleCategories, eq(learningModules.categoryId, moduleCategories.id))
          .where(and(inArray(learningModules.id, moduleIds), eq(learningModules.status, 'published')))
      : Promise.resolve([]),
  ]);

  const likeCountMap = new Map(likeCountsRows.map((r) => [r.postId, Number(r.count)]));
  const commentCountMap = new Map(commentCountsRows.map((r) => [r.postId, Number(r.count)]));
  const likedSet = new Set(userLikesRows.map((r) => r.postId));
  const savedSet = new Set(userSavesRows.map((r) => r.postId));

  const resourceMap = new Map<number, CommunitySharedResourcePreview>(
    resourceRows.map((r) => [
      r.id,
      {
        id: r.id,
        title: r.title,
        description: r.description,
        categoryName: r.categoryName ?? null,
        resourceTypeName: r.resourceTypeName ?? null,
        contentFormat: r.contentFormat as KnowledgeContentFormat,
        authorSource: r.authorSource,
      },
    ]),
  );

  const moduleMap = new Map<number, CommunitySharedModulePreview>(
    moduleRows.map((m) => [
      m.id,
      {
        id: m.id,
        code: m.code,
        title: m.title,
        summary: m.summary ?? null,
        categoryName: m.categoryName ?? null,
        learningTier: m.learningTier as LearningTier,
        competencyLevel: m.competencyLevel as CompetencyLevel,
        estimatedMinutes: m.estimatedMinutes ?? null,
      },
    ]),
  );

  return rows.map((row) => ({
    id: row.id,
    postType: row.postType as CommunityPostType,
    title: row.title ?? null,
    body: row.body,
    categoryId: row.categoryId ?? null,
    categoryName: row.categoryName ?? null,
    author: {
      id: row.authorId,
      fullName: row.authorFullName,
      avatarUrl: row.authorAvatarUrl ?? null,
      jobTitle: row.authorJobTitle ?? null,
      department: row.authorDepartment ?? null,
    },
    sharedResourceId: row.sharedResourceId ?? null,
    sharedResource:
      row.sharedResourceId !== null ? (resourceMap.get(row.sharedResourceId) ?? null) : null,
    sharedModuleId: row.sharedModuleId ?? null,
    sharedModule: row.sharedModuleId !== null ? (moduleMap.get(row.sharedModuleId) ?? null) : null,
    likeCount: likeCountMap.get(row.id) ?? 0,
    commentCount: commentCountMap.get(row.id) ?? 0,
    shareCount: row.shareCount,
    likedByMe: likedSet.has(row.id),
    savedByMe: savedSet.has(row.id),
    relevanceScore: relevanceProfile
      ? computeRelevanceScore(
          {
            sharedResourceId: row.sharedResourceId,
            sharedModuleId: row.sharedModuleId,
            categoryId: row.categoryId,
          },
          relevanceProfile,
        )
      : 0,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function listCommunityPosts(
  userId: number,
  options: { feed?: CommunityFeedMode; savedOnly?: boolean; page?:number; search?:string } = {},
) {
  const feed: CommunityFeedMode = options.feed === 'for_you' ? 'for_you' : 'latest';
  const savedOnly = options.savedOnly === true;

  const baseSelect = {
    id: communityPosts.id,
    postType: communityPosts.postType,
    title: communityPosts.title,
    body: communityPosts.body,
    categoryId: communityPosts.categoryId,
    categoryName: moduleCategories.name,
    authorId: users.id,
    authorFullName: users.fullName,
    authorAvatarUrl: users.avatarUrl,
    authorJobTitle: users.jobTitle,
    authorDepartment: users.department,
    sharedResourceId: communityPosts.sharedResourceId,
    sharedModuleId: communityPosts.sharedModuleId,
    shareCount: communityPosts.shareCount,
    createdAt: communityPosts.createdAt,
    updatedAt: communityPosts.updatedAt,
  };

  const active = and(eq(communityPosts.status,'active'),options.search ?
    sql`strpos(lower(concat_ws(' ',${communityPosts.title},${communityPosts.body})),lower(${options.search}))>0` : undefined);
  const offset = ((options.page ?? 1)-1)*20;
  const rows = savedOnly
    ? await db
        .select(baseSelect)
        .from(communitySavedPosts)
        .innerJoin(communityPosts, eq(communitySavedPosts.postId, communityPosts.id))
        .innerJoin(users, eq(communityPosts.authorUserId, users.id))
        .leftJoin(moduleCategories, eq(communityPosts.categoryId, moduleCategories.id))
        .where(and(eq(communitySavedPosts.userId, userId), active))
        .orderBy(desc(communitySavedPosts.createdAt), desc(communityPosts.id))
        .offset(offset).limit(21)
    : await db
        .select(baseSelect)
        .from(communityPosts)
        .innerJoin(users, eq(communityPosts.authorUserId, users.id))
        .leftJoin(moduleCategories, eq(communityPosts.categoryId, moduleCategories.id))
        .where(active)
        .orderBy(desc(communityPosts.createdAt), desc(communityPosts.id))
        .offset(offset).limit(21);

  const relevanceProfile =
    !savedOnly && feed === 'for_you' ? await getUserRelevanceProfile(userId) : undefined;

  const items = await hydratePostItems(userId, rows.slice(0,20), relevanceProfile);

  if (!savedOnly && feed === 'for_you') {
    items.sort((a, b) => {
      if (b.relevanceScore !== a.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      const timeDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (timeDiff !== 0) return timeDiff;
      return b.id - a.id;
    });
  }

  return {posts:items,hasNext:rows.length>20};
}

export async function getCommunityPostDetail(
  userId: number,
  postId: number,
): Promise<CommunityPostDetail | null> {
  const rows = await db
    .select({
      id: communityPosts.id,
      postType: communityPosts.postType,
      title: communityPosts.title,
      body: communityPosts.body,
      categoryId: communityPosts.categoryId,
      categoryName: moduleCategories.name,
      authorId: users.id,
      authorFullName: users.fullName,
      authorAvatarUrl: users.avatarUrl,
      authorJobTitle: users.jobTitle,
      authorDepartment: users.department,
      sharedResourceId: communityPosts.sharedResourceId,
      sharedModuleId: communityPosts.sharedModuleId,
      shareCount: communityPosts.shareCount,
      createdAt: communityPosts.createdAt,
      updatedAt: communityPosts.updatedAt,
    })
    .from(communityPosts)
    .innerJoin(users, eq(communityPosts.authorUserId, users.id))
    .leftJoin(moduleCategories, eq(communityPosts.categoryId, moduleCategories.id))
    .where(and(eq(communityPosts.id, postId), eq(communityPosts.status, 'active')))
    .limit(1);

  if (rows.length === 0) return null;

  const [post] = await hydratePostItems(userId, rows);

  const commentRows = await db
    .select({
      id: communityComments.id,
      postId: communityComments.postId,
      body: communityComments.body,
      createdAt: communityComments.createdAt,
      updatedAt: communityComments.updatedAt,
      authorId: users.id,
      authorFullName: users.fullName,
      authorAvatarUrl: users.avatarUrl,
      authorJobTitle: users.jobTitle,
      authorDepartment: users.department,
    })
    .from(communityComments)
    .innerJoin(users, eq(communityComments.authorUserId, users.id))
    .where(and(eq(communityComments.postId, postId), eq(communityComments.status, 'active')))
    .orderBy(asc(communityComments.createdAt), asc(communityComments.id));

  const comments: CommunityCommentItem[] = commentRows.map((c) => ({
    id: c.id,
    postId: c.postId,
    body: c.body,
    author: {
      id: c.authorId,
      fullName: c.authorFullName,
      avatarUrl: c.authorAvatarUrl ?? null,
      jobTitle: c.authorJobTitle ?? null,
      department: c.authorDepartment ?? null,
    },
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  return {
    ...post,
    comments,
  };
}

/**
 * Creates a Learning Community post.
 * Zero side effects: NEVER awards XP, NEVER updates streak/completion,
 * NEVER creates Knowledge Hub resources, and NEVER emits community_interaction notifications.
 */
export async function createCommunityPost(
  authorUserId: number,
  input: CreateCommunityPostInput,
): Promise<CommunityPostDetail> {
  const postType = input.postType;
  const trimmedBody = input.body.trim();
  const trimmedTitle = input.title ? input.title.trim() || null : null;

  if (!trimmedBody) {
    throw new CommunityError('VALIDATION_ERROR', 'Post content cannot be empty.');
  }

  let categoryId: number | null = input.categoryId ?? null;
  let sharedResourceId: number | null = null;
  let sharedModuleId: number | null = null;

  if (postType === 'shared_resource') {
    if (!input.sharedResourceId) {
      throw new CommunityError(
        'INVALID_SHARED_RESOURCE',
        'Select a published Knowledge Hub resource to share.',
      );
    }
    if (input.sharedModuleId) {
      throw new CommunityError(
        'VALIDATION_ERROR',
        'A shared resource post cannot also reference a module.',
      );
    }
    const [resRow] = await db
      .select({
        id: knowledgeResources.id,
        status: knowledgeResources.status,
        categoryId: knowledgeResources.categoryId,
      })
      .from(knowledgeResources)
      .where(and(eq(knowledgeResources.id, input.sharedResourceId), visibleKnowledge))
      .limit(1);

    if (!resRow || resRow.status !== 'published') {
      throw new CommunityError(
        'INVALID_SHARED_RESOURCE',
        'Only published Knowledge Hub resources can be shared in the community.',
      );
    }
    sharedResourceId = resRow.id;
    if (categoryId === null) categoryId = resRow.categoryId;
  } else if (postType === 'shared_module') {
    if (!input.sharedModuleId) {
      throw new CommunityError(
        'INVALID_SHARED_MODULE',
        'Select a published Explore Learning module to share.',
      );
    }
    if (input.sharedResourceId) {
      throw new CommunityError(
        'VALIDATION_ERROR',
        'A shared module post cannot also reference a Knowledge Hub resource.',
      );
    }
    const [modRow] = await db
      .select({
        id: learningModules.id,
        status: learningModules.status,
        categoryId: learningModules.categoryId,
      })
      .from(learningModules)
      .where(eq(learningModules.id, input.sharedModuleId))
      .limit(1);

    if (!modRow || modRow.status !== 'published') {
      throw new CommunityError(
        'INVALID_SHARED_MODULE',
        'Only published Explore Learning modules can be shared in the community.',
      );
    }
    sharedModuleId = modRow.id;
    if (categoryId === null && modRow.categoryId !== null) categoryId = modRow.categoryId;
  } else {
    if (input.sharedResourceId || input.sharedModuleId) {
      throw new CommunityError(
        'VALIDATION_ERROR',
        'Only shared resource or shared module posts may attach a reference.',
      );
    }
  }

  if (categoryId !== null) {
    const [catRow] = await db
      .select({ id: moduleCategories.id })
      .from(moduleCategories)
      .where(eq(moduleCategories.id, categoryId))
      .limit(1);
    if (!catRow) {
      throw new CommunityError('INVALID_CATEGORY', 'Selected category does not exist.');
    }
  }

  const [inserted] = await db
    .insert(communityPosts)
    .values({
      authorUserId,
      postType,
      title: trimmedTitle,
      body: trimmedBody,
      categoryId,
      sharedResourceId,
      sharedModuleId,
      status: 'active',
      shareCount: 0,
    })
    .returning({ id: communityPosts.id });

  const detail = await getCommunityPostDetail(authorUserId, inserted.id);
  if (!detail) {
    throw new CommunityError('POST_NOT_FOUND', 'Unable to load newly created post.');
  }
  return detail;
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function amendCommunity(actor:number,id:number,reply:boolean,body?:string) {
  return db.transaction(async tx=>{
    const table = reply ? communityComments : communityPosts;
    const parent = reply ? sql`exists(select from community_posts p where p.id=${communityComments.postId} and p.status='active')` : undefined;
    const [row] = await tx.update(table).set({updatedAt:new Date(),...(body ? {body} : {status:'removed'})})
      .where(and(eq(table.id,id),eq(table.authorUserId,actor),eq(table.status,'active'),parent))
      .returning({id:table.id});
    if (!row) throw new CommunityError('POST_NOT_FOUND','Writing unavailable.');
    await tx.insert(auditLogs).values({actorUserId:actor,resourceId:String(id),
      resourceType:reply?'community_comments':'community_posts',action:body?'community.edited':'community.withdrawn'});
    return row;
  });
}

async function assertActivePostExists(db:Tx,postId: number): Promise<void> {
  const [row] = await db
    .select({ id: communityPosts.id })
    .from(communityPosts)
    .where(and(eq(communityPosts.id, postId), eq(communityPosts.status, 'active')))
    .limit(1).for('update');
  if (!row) {
    throw new CommunityError('POST_NOT_FOUND', 'Community post not found or no longer active.');
  }
}

export async function createCommunityComment(
  authorUserId: number,
  postId: number,
  body: string,
): Promise<CommunityCommentItem> {
  return db.transaction(async db=>{
    const trimmedBody = body.trim();
    if (!trimmedBody) {
      throw new CommunityError('VALIDATION_ERROR', 'Comment cannot be empty.');
    }
    await assertActivePostExists(db,postId);

    const [inserted] = await db
      .insert(communityComments)
      .values({
        postId,
        authorUserId,
        body: trimmedBody,
        status: 'active',
      })
      .returning({
        id: communityComments.id,
        postId: communityComments.postId,
        body: communityComments.body,
        createdAt: communityComments.createdAt,
        updatedAt: communityComments.updatedAt,
      });

    const [author] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        avatarUrl: users.avatarUrl,
        jobTitle: users.jobTitle,
        department: users.department,
      })
      .from(users)
      .where(eq(users.id, authorUserId))
      .limit(1);

    return {
      id: inserted.id,
      postId: inserted.postId,
      body: inserted.body,
      author: {
        id: author.id,
        fullName: author.fullName,
        avatarUrl: author.avatarUrl ?? null,
        jobTitle: author.jobTitle ?? null,
        department: author.department ?? null,
      },
      createdAt: inserted.createdAt.toISOString(),
      updatedAt: inserted.updatedAt.toISOString(),
    };
  });
}

export async function likeCommunityPost(
  userId: number,
  postId: number,
): Promise<{ liked: boolean; likeCount: number }> {
  return db.transaction(async db=>{
    await assertActivePostExists(db,postId);

    await db
      .insert(communityReactions)
      .values({ postId, userId, reactionType: 'like' })
      .onConflictDoNothing({
        target: [communityReactions.postId, communityReactions.userId],
      });

    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(communityReactions)
      .where(eq(communityReactions.postId, postId));

    return { liked: true, likeCount: Number(countRow?.count ?? 0) };
  });
}

export async function unlikeCommunityPost(
  userId: number,
  postId: number,
): Promise<{ liked: boolean; likeCount: number }> {
  return db.transaction(async db=>{
    await assertActivePostExists(db,postId);
    await db
      .delete(communityReactions)
      .where(and(eq(communityReactions.postId, postId), eq(communityReactions.userId, userId)));

    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(communityReactions)
      .where(eq(communityReactions.postId, postId));

    return { liked: false, likeCount: Number(countRow?.count ?? 0) };
  });
}

export async function saveCommunityPost(
  userId: number,
  postId: number,
): Promise<{ saved: boolean }> {
  return db.transaction(async db=>{
    await assertActivePostExists(db,postId);

    await db
      .insert(communitySavedPosts)
      .values({ postId, userId })
      .onConflictDoNothing({
        target: [communitySavedPosts.postId, communitySavedPosts.userId],
      });

    return { saved: true };
  });
}

export async function unsaveCommunityPost(
  userId: number,
  postId: number,
): Promise<{ saved: boolean }> {
  return db.transaction(async db=>{
    await assertActivePostExists(db,postId);
    await db
      .delete(communitySavedPosts)
      .where(and(eq(communitySavedPosts.postId, postId), eq(communitySavedPosts.userId, userId)));

    return { saved: false };
  });
}

export async function recordCommunityShare(
  _userId: number,
  postId: number,
): Promise<{ postId: number; shareCount: number; sharePath: string }> {
  const [updated] = await db
    .update(communityPosts)
    .set({
      shareCount: sql`${communityPosts.shareCount} + 1`,
      updatedAt: new Date(),
    })
    .where(and(eq(communityPosts.id, postId), eq(communityPosts.status, 'active')))
    .returning({ id: communityPosts.id, shareCount: communityPosts.shareCount });

  if (!updated) {
    throw new CommunityError('POST_NOT_FOUND', 'Community post not found or no longer active.');
  }

  return {
    postId: updated.id,
    shareCount: updated.shareCount,
    sharePath: `/?community=${updated.id}`,
  };
}

export async function createCommunityReport(
  reporterUserId: number,
  input: {
    targetType: CommunityReportTargetType;
    targetId: number;
    reason: string;
    details?: string | null;
  },
): Promise<{ id: number; status: CommunityReportStatus; targetType: CommunityReportTargetType }> {
  return db.transaction(async db=>{
    const trimmedReason = input.reason.trim();
    if (!trimmedReason) {
      throw new CommunityError('VALIDATION_ERROR', 'Report reason is required.');
    }

    if (input.targetType === 'post') {
      const [postRow] = await db
        .select({ id: communityPosts.id })
        .from(communityPosts)
        .where(and(eq(communityPosts.id, input.targetId), eq(communityPosts.status, 'active')))
        .limit(1).for('update');
      if (!postRow) {
        throw new CommunityError('POST_NOT_FOUND', 'Reported post not found or already moderated.');
      }

      const [dup] = await db
        .select({ id: communityReports.id })
        .from(communityReports)
        .where(
          and(
            eq(communityReports.reporterUserId, reporterUserId),
            eq(communityReports.targetType, 'post'),
            eq(communityReports.postId, input.targetId),
            eq(communityReports.status, 'open'),
          ),
        )
        .limit(1).for('update');
      if (dup) {
        throw new CommunityError(
          'DUPLICATE_REPORT',
          'You already have an open report for this post.',
        );
      }

      const [inserted] = await db
        .insert(communityReports)
        .values({
          reporterUserId,
          targetType: 'post',
          postId: input.targetId,
          commentId: null,
          reason: trimmedReason,
          details: input.details?.trim() || null,
          status: 'open',
        })
        .returning({ id: communityReports.id, status: communityReports.status });

      return {
        id: inserted.id,
        status: inserted.status as CommunityReportStatus,
        targetType: 'post',
      };
    }

    const [commentRow] = await db
      .select({ id: communityComments.id })
      .from(communityComments)
      .innerJoin(communityPosts, eq(communityPosts.id, communityComments.postId))
      .where(and(eq(communityComments.id, input.targetId), eq(communityComments.status, 'active'),
        eq(communityPosts.status, 'active')))
      .limit(1).for('update');
    if (!commentRow) {
      throw new CommunityError(
        'COMMENT_NOT_FOUND',
        'Reported comment not found or already moderated.',
      );
    }

    const [dup] = await db
      .select({ id: communityReports.id })
      .from(communityReports)
      .where(
        and(
          eq(communityReports.reporterUserId, reporterUserId),
          eq(communityReports.targetType, 'comment'),
          eq(communityReports.commentId, input.targetId),
          eq(communityReports.status, 'open'),
        ),
      )
      .limit(1).for('update');
    if (dup) {
      throw new CommunityError(
        'DUPLICATE_REPORT',
        'You already have an open report for this comment.',
      );
    }

    const [inserted] = await db
      .insert(communityReports)
      .values({
        reporterUserId,
        targetType: 'comment',
        postId: null,
        commentId: input.targetId,
        reason: trimmedReason,
        details: input.details?.trim() || null,
        status: 'open',
      })
      .returning({ id: communityReports.id, status: communityReports.status });

    return {
      id: inserted.id,
      status: inserted.status as CommunityReportStatus,
      targetType: 'comment',
    };
  });
}

// ---------------------------------------------------------------------------
// Moderation Operations (Learning Academy / System Admin)
// ---------------------------------------------------------------------------

export async function listAdminCommunityReports(
  statusFilter?: CommunityReportStatus | 'all',
): Promise<AdminCommunityReportItem[]> {
  const reports = await db
    .select()
    .from(communityReports)
    .where(
      statusFilter && statusFilter !== 'all'
        ? eq(communityReports.status, statusFilter)
        : undefined,
    )
    .orderBy(desc(communityReports.createdAt), desc(communityReports.id))
    .limit(200);

  if (reports.length === 0) return [];

  const postIds = Array.from(
    new Set(reports.map((r) => r.postId).filter((id): id is number => id !== null)),
  );
  const commentIds = Array.from(
    new Set(reports.map((r) => r.commentId).filter((id): id is number => id !== null)),
  );
  const userIds = new Set<number>();
  for (const r of reports) {
    userIds.add(r.reporterUserId);
    if (r.reviewedBy !== null) userIds.add(r.reviewedBy);
  }

  const [postRows, commentRows] = await Promise.all([
    postIds.length > 0
      ? db.select().from(communityPosts).where(inArray(communityPosts.id, postIds))
      : Promise.resolve([]),
    commentIds.length > 0
      ? db.select().from(communityComments).where(inArray(communityComments.id, commentIds))
      : Promise.resolve([]),
  ]);

  for (const p of postRows) userIds.add(p.authorUserId);
  for (const c of commentRows) userIds.add(c.authorUserId);

  const userRows =
    userIds.size > 0
      ? await db
          .select({ id: users.id, fullName: users.fullName, email: sql<string>`''` })
          .from(users)
          .where(inArray(users.id, Array.from(userIds)))
      : [];

  const userMap = new Map(userRows.map((u) => [u.id, u]));
  const postMap = new Map(postRows.map((p) => [p.id, p]));
  const commentMap = new Map(commentRows.map((c) => [c.id, c]));

  return reports.map((r) => {
    const reporter = userMap.get(r.reporterUserId);
    const reviewer = r.reviewedBy !== null ? userMap.get(r.reviewedBy) : undefined;
    const post = r.postId !== null ? postMap.get(r.postId) : undefined;
    const comment = r.commentId !== null ? commentMap.get(r.commentId) : undefined;
    const postAuthor = post ? userMap.get(post.authorUserId) : undefined;
    const commentAuthor = comment ? userMap.get(comment.authorUserId) : undefined;

    return {
      id: r.id,
      targetType: r.targetType as CommunityReportTargetType,
      postId: r.postId ?? null,
      commentId: r.commentId ?? null,
      reason: r.reason,
      details: r.details ?? null,
      status: r.status as CommunityReportStatus,
      resolutionNote: r.resolutionNote ?? null,
      createdAt: r.createdAt.toISOString(),
      reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
      reporter: {
        id: r.reporterUserId,
        fullName: reporter?.fullName ?? 'Unknown User',
        email: reporter?.email ?? '',
      },
      reviewer: reviewer
        ? { id: reviewer.id, fullName: reviewer.fullName, email: reviewer.email }
        : null,
      targetPost: post && (post.status!=='removed' || post.moderatedBy)
        ? {
            id: post.id,
            postType: post.postType as CommunityPostType,
            title: post.title ?? null,
            body: post.body,
            status: post.status as CommunityModerationStatus,
            moderationReason: post.moderationReason ?? null,
            moderatedAt: post.moderatedAt ? post.moderatedAt.toISOString() : null,
            authorName: postAuthor?.fullName ?? 'Unknown User',
            authorEmail: postAuthor?.email ?? '',
            createdAt: post.createdAt.toISOString(),
          }
        : null,
      targetComment: comment && (comment.status!=='removed' || comment.moderatedBy)
        ? {
            id: comment.id,
            postId: comment.postId,
            body: comment.body,
            status: comment.status as CommunityModerationStatus,
            moderationReason: comment.moderationReason ?? null,
            moderatedAt: comment.moderatedAt ? comment.moderatedAt.toISOString() : null,
            authorName: commentAuthor?.fullName ?? 'Unknown User',
            authorEmail: commentAuthor?.email ?? '',
            createdAt: comment.createdAt.toISOString(),
          }
        : null,
    };
  });
}

export async function moderateCommunityPost(
  actorUserId: number,
  postId: number,
  newStatus: CommunityModerationStatus,
  reason: string | null,
): Promise<{
  id: number;
  status: CommunityModerationStatus;
  moderationReason: string | null;
  moderatedAt: string;
}> {
  return db.transaction(async db=>{
    const [existing] = await db
      .select({
        id: communityPosts.id,
        creator: communityPosts.authorUserId,
        moderator: communityPosts.moderatedBy,
        status: communityPosts.status,
        moderationReason: communityPosts.moderationReason,
      })
      .from(communityPosts)
      .where(eq(communityPosts.id, postId))
      .limit(1).for('update');

    if (!existing) {
      throw new CommunityError('POST_NOT_FOUND', 'Community post not found.');
    }

    if (!reason?.trim() || existing.status===newStatus ||
        (existing.status==='removed' && !existing.moderator) ||
        (newStatus!=='active' && existing.status!=='active')) {
      throw new CommunityError('VALIDATION_ERROR','Review current status and supply a reason.');
    }
    const now = new Date();
    const normalizedReason = reason?.trim() || null;

    const [updated] = await db
      .update(communityPosts)
      .set({
        status: newStatus,
        moderatedBy: actorUserId,
        moderatedAt: now,
        moderationReason: normalizedReason,
        updatedAt: now,
      })
      .where(eq(communityPosts.id, postId))
      .returning({
        id: communityPosts.id,
        status: communityPosts.status,
        moderationReason: communityPosts.moderationReason,
        moderatedAt: communityPosts.moderatedAt,
      });

    await db.insert(auditLogs).values({
      actorUserId,
      action: `community_post.${newStatus === 'active' ? 'restored' : newStatus}`,
      resourceType: 'community_posts',
      resourceId: String(postId),
      beforeState: { status: existing.status },
      afterState: { status: updated.status, creator:existing.creator },
    });

    return {
      id: updated.id,
      status: updated.status as CommunityModerationStatus,
      moderationReason: updated.moderationReason ?? null,
      moderatedAt: (updated.moderatedAt ?? now).toISOString(),
    };
  });
}

export async function moderateCommunityComment(
  actorUserId: number,
  commentId: number,
  newStatus: CommunityModerationStatus,
  reason: string | null,
): Promise<{
  id: number;
  postId: number;
  status: CommunityModerationStatus;
  moderationReason: string | null;
  moderatedAt: string;
}> {
  return db.transaction(async db=>{
    const [existing] = await db
      .select({
        id: communityComments.id,
        postId: communityComments.postId,
        creator: communityComments.authorUserId,
        moderator: communityComments.moderatedBy,
        status: communityComments.status,
        moderationReason: communityComments.moderationReason,
      })
      .from(communityComments)
      .where(eq(communityComments.id, commentId))
      .limit(1).for('update');

    if (!existing) {
      throw new CommunityError('COMMENT_NOT_FOUND', 'Community comment not found.');
    }

    if (!reason?.trim() || existing.status===newStatus ||
        (existing.status==='removed' && !existing.moderator) ||
        (newStatus!=='active' && existing.status!=='active')) {
      throw new CommunityError('VALIDATION_ERROR','Review current status and supply a reason.');
    }
    const now = new Date();
    const normalizedReason = reason?.trim() || null;

    const [updated] = await db
      .update(communityComments)
      .set({
        status: newStatus,
        moderatedBy: actorUserId,
        moderatedAt: now,
        moderationReason: normalizedReason,
        updatedAt: now,
      })
      .where(eq(communityComments.id, commentId))
      .returning({
        id: communityComments.id,
        postId: communityComments.postId,
        status: communityComments.status,
        moderationReason: communityComments.moderationReason,
        moderatedAt: communityComments.moderatedAt,
      });

    await db.insert(auditLogs).values({
      actorUserId,
      action: `community_comment.${newStatus === 'active' ? 'restored' : newStatus}`,
      resourceType: 'community_comments',
      resourceId: String(commentId),
      beforeState: { status: existing.status },
      afterState: { status: updated.status, creator:existing.creator },
    });

    return {
      id: updated.id,
      postId: updated.postId,
      status: updated.status as CommunityModerationStatus,
      moderationReason: updated.moderationReason ?? null,
      moderatedAt: (updated.moderatedAt ?? now).toISOString(),
    };
  });
}

export async function resolveCommunityReport(
  actorUserId: number,
  reportId: number,
  resolutionStatus: 'action_taken' | 'dismissed',
  resolutionNote: string | null,
): Promise<{
  id: number;
  status: CommunityReportStatus;
  resolutionNote: string | null;
  reviewedAt: string;
}> {
  return db.transaction(async db=>{
    const [existing] = await db
      .select({
        id: communityReports.id,
        targetType: communityReports.targetType,
        postId: communityReports.postId,
        commentId: communityReports.commentId,
        status: communityReports.status,
        resolutionNote: communityReports.resolutionNote,
      })
      .from(communityReports)
      .where(eq(communityReports.id, reportId))
      .limit(1).for('update');

    if (!existing) {
      throw new CommunityError('REPORT_NOT_FOUND', 'Community report not found.');
    }

    if (existing.status!=='open' || !resolutionNote?.trim()) {
      throw new CommunityError('VALIDATION_ERROR','Open report and reason required.');
    }
    const target = existing.targetType==='post' ? communityPosts : communityComments;
    const targetId = existing.postId ?? existing.commentId!;
    const [row] = await db.select({status:target.status,creator:target.authorUserId,moderator:target.moderatedBy})
      .from(target).where(eq(target.id,targetId)).for('update');
    if (!row || (resolutionStatus==='action_taken' && (row.status==='active' || !row.moderator))) {
      throw new CommunityError('VALIDATION_ERROR','Moderate the content before recording an action.');
    }
    const now = new Date();
    const normalizedNote = resolutionNote?.trim() || null;

    const [updated] = await db
      .update(communityReports)
      .set({
        status: resolutionStatus,
        reviewedBy: actorUserId,
        reviewedAt: now,
        resolutionNote: normalizedNote,
      })
      .where(eq(communityReports.id, reportId))
      .returning({
        id: communityReports.id,
        status: communityReports.status,
        resolutionNote: communityReports.resolutionNote,
        reviewedAt: communityReports.reviewedAt,
      });

    await db.insert(auditLogs).values({
      actorUserId,
      action: `community_report.${resolutionStatus}`,
      resourceType: 'community_reports',
      resourceId: String(reportId),
      beforeState: { status: existing.status },
      afterState: { status: updated.status, creator:row.creator,targetId,targetType:existing.targetType },
    });

    return {
      id: updated.id,
      status: updated.status as CommunityReportStatus,
      resolutionNote: updated.resolutionNote ?? null,
      reviewedAt: (updated.reviewedAt ?? now).toISOString(),
    };
  });
}
