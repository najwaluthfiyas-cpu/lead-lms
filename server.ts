import 'dotenv/config';

import express, { type Request, type Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import {
  assignUserRoles,
  checkDatabaseHealth,
  countConfiguredLevels,
  createSystemTestRecord,
  deleteSystemTestRecord,
  getEmployeeHomeDashboardData,
  getSystemTestRecordById,
  getUserLearningSummaryByUserId,
  listNotificationEvents,
  listRecentAuditLogs,
  listRoles,
  listSystemTestRecords,
  listUsersWithRoles,
  listXpRules,
  recordAuditLog,
  syncReferenceData,
  updateOwnProfile,
  updateSystemTestRecord,
} from './src/db/repository.ts';
import {
  LearningError,
  completeLearningStage,
  createAdminModule,
  enrollUserInModule,
  getAdminModuleDetail,
  getEmployeeMyLearningData,
  getPublishedModuleDetailForUser,
  listAdminModules,
  listEmployeeNotifications,
  listModuleCategories,
  listPublishedCatalogModules,
  markAllNotificationsRead,
  markNotificationRead,
  saveWorksheetSubmission,
  setAdminModuleStatus,
  submitEvaluationAttempt,
  submitOptionalModuleFeedback,
  updateAdminModule,
} from './src/db/learning-repository.ts';
import {
  KnowledgeError,
  addKnowledgeBookmark,
  createAdminKnowledgeResource,
  getAdminKnowledgeResourceDetail,
  getEmployeeKnowledgePersonalData,
  getPublishedKnowledgeResourceDetail,
  listAdminKnowledgeResources,
  listAvailableTopics,
  listKnowledgeOwners,
  listKnowledgeResourceTypes,
  listPublishedKnowledgeResources,
  recordKnowledgeDownload,
  recordKnowledgeShare,
  removeKnowledgeBookmark,
  setAdminKnowledgeResourceStatus,
  updateAdminKnowledgeResource,
} from './src/db/knowledge-repository.ts';
import {
  CommunityError,
  createCommunityComment,
  createCommunityPost,
  createCommunityReport,
  getCommunityPostDetail,
  likeCommunityPost,
  listAdminCommunityReports,
  listCommunityPosts,
  moderateCommunityComment,
  moderateCommunityPost,
  recordCommunityShare,
  resolveCommunityReport,
  saveCommunityPost,
  unlikeCommunityPost,
  unsaveCommunityPost,
} from './src/db/community-repository.ts';
import {
  AiCompanionError,
  addUserLearningInterest,
  createOrReuseUserAiConversation,
  deleteUserAiConversation,
  getUserAiConversationDetail,
  getUserLearningInterestsPayload,
  listAdminAuthoringTopicSuggestions,
  listUserAiConversations,
  removeUserLearningInterest,
  replaceUserLearningInterests,
  runLearningAdvisor,
  sendAiConversationMessage,
} from './src/db/ai-companion-repository.ts';
import { AiGatewayError } from './src/lib/gemini.ts';
import type { AccessOptions } from './src/db/access.ts';
import { createRequireAuth, requireRole, type AuthRequest, type VerifyToken } from './src/middleware/auth.ts';
import type {
  AiCompanionMode,
  CommunityFeedMode,
  CommunityModerationStatus,
  CommunityReportStatus,
  CompetencyLevel,
  KnowledgeContentFormat,
  KnowledgeResourceStatus,
  LearningTier,
  ModuleStatus,
  NavigationMode,
  RoleCode,
  SignInMethods,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(verifyToken?: VerifyToken, options: AccessOptions = {}) {
  const app = express();
  const access = { initialAdminEmail: process.env.INITIAL_ADMIN_EMAIL, ...options };
  const requireAuth = createRequireAuth(verifyToken, access);

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Security headers suitable for iframe preview and Cloud Run
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // ---------------------------------------------------------------------------
  // Public Health Check Endpoint (backend + PostgreSQL lazy check)
  // ---------------------------------------------------------------------------
  app.get('/api/health', async (_req: Request, res: Response) => {
    const health = await checkDatabaseHealth();
    res.status(health.database.connected ? 200 : 503).json(health);
  });

  // ---------------------------------------------------------------------------
  // Public capability only. No account lookup or switch for enabling a provider.
  app.get('/api/auth/methods', (_req, res: Response<SignInMethods>) => {
    res.set('Cache-Control', 'no-store').json({ samplePassword: Boolean(access.changeInitialPassword) });
  });

  // Authenticated Profile Routes (Any authenticated user)
  // ---------------------------------------------------------------------------
  app.post('/api/auth/initial-password', createRequireAuth(verifyToken, access, true));
  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
    res.json({ user: req.currentUser });
  });

  const updateProfileSchema = z.object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    department: z.string().trim().max(120).nullable().optional(),
    jobTitle: z.string().trim().max(120).nullable().optional(),
  });

  app.patch('/api/profile', requireAuth, async (req: AuthRequest, res: Response) => {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid profile input.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    try {
      // Role fields are intentionally ignored — users cannot elevate their own role.
      const updated = await updateOwnProfile(
        req.currentUser!.id,
        {
          fullName: parsed.data.fullName,
          department: parsed.data.department ? parsed.data.department : null,
          jobTitle: parsed.data.jobTitle ? parsed.data.jobTitle : null,
        },
        {
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        },
      );
      res.json({ user: updated });
    } catch (error) {
      console.error('Profile update failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to update profile.';
      res.status(500).json({ error: message });
    }
  });

  // ---------------------------------------------------------------------------
  // Read-only Governance Reference Routes (Authenticated)
  // ---------------------------------------------------------------------------
  app.get('/api/reference/gamification', requireAuth, async (_req: AuthRequest, res: Response) => {
    try {
      const [rules, configuredLevelsCount] = await Promise.all([
        listXpRules(),
        countConfiguredLevels(),
      ]);
      res.json({
        sourceReference: '3.3.9 Gamification & Learning Progress',
        rules,
        configuredLevelsCount,
        notes: {
          levelThresholdsPending: configuredLevelsCount === 0,
          feedbackMandatory: false,
        },
      });
    } catch (error) {
      console.error('Failed to fetch gamification reference:', error);
      res.status(500).json({ error: 'Failed to load gamification rules.' });
    }
  });

  app.get('/api/reference/notifications', requireAuth, async (_req: AuthRequest, res: Response) => {
    try {
      const events = await listNotificationEvents();
      res.json({ events });
    } catch (error) {
      console.error('Failed to fetch notification event types:', error);
      res.status(500).json({ error: 'Failed to load notification events.' });
    }
  });

  // ---------------------------------------------------------------------------
  // Employee Workspace Routes (Requires `employee` role; scoped to own user ID)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/employee/learning-summary',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      try {
        const summary = await getUserLearningSummaryByUserId(req.currentUser!.id);
        if (!summary) {
          res.status(404).json({ error: 'User account not found.' });
          return;
        }
        res.json({ summary });
      } catch (error) {
        console.error('Failed to load employee learning summary:', error);
        res.status(500).json({ error: 'Failed to load learning summary.' });
      }
    },
  );

  app.get(
    '/api/employee/home-dashboard',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      try {
        // Strictly derived from verified Firebase token -> PostgreSQL users.id.
        // Any userId query/header supplied by the client is intentionally ignored.
        const dashboard = await getEmployeeHomeDashboardData(req.currentUser!.id);
        if (!dashboard) {
          res.status(404).json({ error: 'User account not found.' });
          return;
        }
        res.json({ dashboard });
      } catch (error) {
        console.error('Failed to load employee home dashboard:', error);
        res.status(500).json({ error: 'Failed to load employee home dashboard.' });
      }
    },
  );

  app.get(
    '/api/employee/my-learning',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const rawStatus = typeof req.query['status'] === 'string' ? req.query['status'] : 'all';
      const statusFilter =
        rawStatus === 'in_progress' || rawStatus === 'completed' ? rawStatus : 'all';

      try {
        const data = await getEmployeeMyLearningData(req.currentUser!.id, statusFilter);
        res.json({ myLearning: data });
      } catch (error) {
        console.error('Failed to load employee My Learning records:', error);
        res.status(500).json({ error: 'Failed to load My Learning records.' });
      }
    },
  );

  app.get(
    '/api/employee/notifications',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      try {
        const data = await listEmployeeNotifications(req.currentUser!.id);
        res.json({ notifications: data });
      } catch (error) {
        console.error('Failed to load employee notifications:', error);
        res.status(500).json({ error: 'Failed to load notifications.' });
      }
    },
  );

  app.post(
    '/api/employee/notifications/:notificationId/read',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const notificationId = Number(req.params['notificationId']);
      if (!Number.isInteger(notificationId) || notificationId <= 0) {
        res.status(400).json({ error: 'Invalid notification ID.' });
        return;
      }

      try {
        const updated = await markNotificationRead(req.currentUser!.id, notificationId);
        if (!updated) {
          res.status(404).json({ error: 'Notification not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        console.error('Failed to mark notification read:', error);
        res.status(500).json({ error: 'Failed to update notification.' });
      }
    },
  );

  app.post(
    '/api/employee/notifications/read-all',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      try {
        const updatedCount = await markAllNotificationsRead(req.currentUser!.id);
        res.json({ ok: true, updatedCount });
      } catch (error) {
        console.error('Failed to mark all notifications read:', error);
        res.status(500).json({ error: 'Failed to update notifications.' });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Employee Explore Learning & Module Player Routes
  // ---------------------------------------------------------------------------

  function handleLearningError(res: Response, error: unknown, fallbackMessage: string): void {
    if (error instanceof LearningError) {
      const statusMap: Record<LearningError['code'], number> = {
        MODULE_NOT_FOUND: 404,
        STAGE_NOT_FOUND: 404,
        STAGE_LOCKED: 409,
        WORKSHEET_NOT_ENABLED: 400,
        EVALUATION_NOT_CONFIGURED: 400,
        INVALID_CATEGORY: 400,
        DUPLICATE_MODULE_CODE: 409,
        DUPLICATE_STAGE_KEY: 400,
        INVALID_PUBLISH_STATE: 400,
        INVALID_STATUS: 400,
        VALIDATION_ERROR: 400,
      };
      res.status(statusMap[error.code] ?? 400).json({ error: error.message, code: error.code });
      return;
    }
    console.error(fallbackMessage, error);
    res.status(500).json({ error: fallbackMessage });
  }

  app.get(
    '/api/learning/categories',
    requireAuth,
    requireRole('employee', 'learning_academy', 'system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const categories = await listModuleCategories();
        res.json({ categories });
      } catch (error) {
        handleLearningError(res, error, 'Failed to load learning categories.');
      }
    },
  );

  const catalogQuerySchema = z.object({
    search: z.string().trim().max(120).optional(),
    category: z.string().trim().max(80).optional(),
    competencyLevel: z.enum(['L1', 'L2', 'L3', 'L4']).optional(),
    learningTier: z.enum(['light', 'standard', 'extended']).optional(),
    navigationMode: z.enum(['sequential', 'guided_flexible', 'hybrid']).optional(),
  });

  app.get(
    '/api/learning/modules',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = catalogQuerySchema.safeParse({
        search: typeof req.query['search'] === 'string' && req.query['search'].trim() ? req.query['search'] : undefined,
        category:
          typeof req.query['category'] === 'string' &&
          req.query['category'].trim() &&
          req.query['category'] !== 'all'
            ? req.query['category']
            : undefined,
        competencyLevel:
          typeof req.query['competencyLevel'] === 'string' &&
          req.query['competencyLevel'].trim() &&
          req.query['competencyLevel'] !== 'all'
            ? req.query['competencyLevel']
            : undefined,
        learningTier:
          typeof req.query['learningTier'] === 'string' &&
          req.query['learningTier'].trim() &&
          req.query['learningTier'] !== 'all'
            ? req.query['learningTier']
            : undefined,
        navigationMode:
          typeof req.query['navigationMode'] === 'string' &&
          req.query['navigationMode'].trim() &&
          req.query['navigationMode'] !== 'all'
            ? req.query['navigationMode']
            : undefined,
      });

      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid catalog filters.' });
        return;
      }

      try {
        const modules = await listPublishedCatalogModules(req.currentUser!.id, {
          search: parsed.data.search,
          categorySlug: parsed.data.category,
          competencyLevel: parsed.data.competencyLevel as CompetencyLevel | undefined,
          learningTier: parsed.data.learningTier as LearningTier | undefined,
          navigationMode: parsed.data.navigationMode as NavigationMode | undefined,
        });
        res.json({ modules });
      } catch (error) {
        handleLearningError(res, error, 'Failed to load learning modules catalog.');
      }
    },
  );

  app.get(
    '/api/learning/modules/:moduleId',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      try {
        const detail = await getPublishedModuleDetailForUser(req.currentUser!.id, moduleId);
        if (!detail) {
          res.status(404).json({ error: 'Published learning module not found.' });
          return;
        }
        res.json({ detail });
      } catch (error) {
        handleLearningError(res, error, 'Failed to load module detail.');
      }
    },
  );

  app.post(
    '/api/learning/modules/:moduleId/enroll',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      try {
        const detail = await enrollUserInModule(req.currentUser!.id, moduleId);
        res.json({ detail });
      } catch (error) {
        handleLearningError(res, error, 'Failed to enroll in module.');
      }
    },
  );

  const completeStageSchema = z.object({
    activityResponse: z.record(z.string(), z.unknown()).optional(),
  });

  app.post(
    '/api/learning/modules/:moduleId/stages/:stageKey/complete',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      const stageKey = typeof req.params['stageKey'] === 'string' ? req.params['stageKey'].trim() : '';
      if (!Number.isInteger(moduleId) || moduleId <= 0 || !stageKey) {
        res.status(400).json({ error: 'Invalid module ID or stage key.' });
        return;
      }

      const parsed = completeStageSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid stage completion payload.' });
        return;
      }

      try {
        const detail = await completeLearningStage(
          req.currentUser!.id,
          moduleId,
          stageKey,
          parsed.data.activityResponse,
        );
        res.json({ detail });
      } catch (error) {
        handleLearningError(res, error, 'Failed to save stage progress.');
      }
    },
  );

  const worksheetSubmissionSchema = z.object({
    responseText: z.string().trim().min(1, 'Worksheet response is required.').max(10000),
    actionPlan: z.string().trim().max(5000).nullable().optional(),
    status: z.enum(['draft', 'submitted']),
  });

  app.put(
    '/api/learning/modules/:moduleId/worksheet',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      const parsed = worksheetSubmissionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid worksheet submission.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const detail = await saveWorksheetSubmission(req.currentUser!.id, moduleId, {
          responseText: parsed.data.responseText,
          actionPlan: parsed.data.actionPlan ?? null,
          status: parsed.data.status,
        });
        res.json({ detail });
      } catch (error) {
        handleLearningError(res, error, 'Failed to save worksheet.');
      }
    },
  );

  const evaluationAttemptSchema = z.object({
    answers: z.record(z.string(), z.number().int().min(0).max(20)),
  });

  app.post(
    '/api/learning/modules/:moduleId/evaluation/attempt',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      const parsed = evaluationAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid evaluation answers payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const result = await submitEvaluationAttempt(
          req.currentUser!.id,
          moduleId,
          parsed.data.answers,
        );
        res.json({ result });
      } catch (error) {
        handleLearningError(res, error, 'Failed to grade evaluation attempt.');
      }
    },
  );

  const feedbackSchema = z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(2000).nullable().optional(),
  });

  app.put(
    '/api/learning/modules/:moduleId/feedback',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      const parsed = feedbackSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid feedback input.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const detail = await submitOptionalModuleFeedback(req.currentUser!.id, moduleId, {
          rating: parsed.data.rating,
          comment: parsed.data.comment ?? null,
        });
        res.json({ detail });
      } catch (error) {
        handleLearningError(res, error, 'Failed to save module feedback.');
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Admin & Learning Academy RBAC-Protected Routes
  // ---------------------------------------------------------------------------
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      try {
        const isSystemAdmin = req.currentUser!.roles.includes('system_admin');
        const [xpRuleRows, notificationEventRows, configuredLevels] = await Promise.all([
          listXpRules(),
          listNotificationEvents(),
          countConfiguredLevels(),
        ]);

        let registeredUsers: number | null = null;
        let activeRoles: number | null = null;
        if (isSystemAdmin) {
          const [allUsers, roleDefs] = await Promise.all([
            listUsersWithRoles(),
            listRoles(),
          ]);
          registeredUsers = allUsers.length;
          activeRoles = roleDefs.length;
        }

        res.json({
          summary: {
            registeredUsers,
            activeRoles,
            configuredXpRules: xpRuleRows.length,
            notificationEventTypes: notificationEventRows.length,
            configuredLevels,
          },
        });
      } catch (error) {
        console.error('Admin overview failed:', error);
        res.status(500).json({ error: 'Failed to load admin overview.' });
      }
    },
  );

  app.get(
    '/api/admin/roles',
    requireAuth,
    requireRole('system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const roleDefs = await listRoles();
        res.json({ roles: roleDefs });
      } catch (error) {
        console.error('Failed to list roles:', error);
        res.status(500).json({ error: 'Failed to load roles.' });
      }
    },
  );

  app.get(
    '/api/admin/users',
    requireAuth,
    requireRole('system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const userRows = await listUsersWithRoles();
        res.json({ users: userRows });
      } catch (error) {
        console.error('Failed to list users:', error);
        res.status(500).json({ error: 'Failed to load users.' });
      }
    },
  );

  const roleAssignmentSchema = z.object({
    roles: z
      .array(z.enum(['employee', 'learning_academy', 'system_admin']))
      .min(1, 'At least one role must be assigned.'),
  });

  app.put(
    '/api/admin/users/:userId/roles',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      const targetUserId = Number(req.params['userId']);
      if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
        res.status(400).json({ error: 'Invalid user ID.' });
        return;
      }

      const parsed = roleAssignmentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid roles payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const updatedRoles = await assignUserRoles({
          actorUserId: req.currentUser!.id,
          targetUserId,
          roleCodes: Array.from(new Set(parsed.data.roles)) as RoleCode[],
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        });
        res.json({ userId: targetUserId, roles: updatedRoles });
      } catch (error) {
        if (error instanceof Error) {
          if (error.message === 'USER_NOT_FOUND') {
            res.status(404).json({ error: 'Target user not found.' });
            return;
          }
          if (error.message === 'CANNOT_MODIFY_OWN_ROLES') {
            res.status(403).json({ error: 'Forbidden: Users cannot modify their own roles.' });
            return;
          }
          if (error.message === 'INVALID_ROLES') {
            res.status(400).json({ error: 'One or more supplied roles are invalid.' });
            return;
          }
        }
        console.error('Role assignment failed:', error);
        res.status(500).json({ error: 'Failed to update user roles.' });
      }
    },
  );

  app.get(
    '/api/admin/users/:userId/learning-summary',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const targetUserId = Number(req.params['userId']);
      if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
        res.status(400).json({ error: 'Invalid user ID.' });
        return;
      }

      try {
        const summary = await getUserLearningSummaryByUserId(targetUserId);
        if (!summary) {
          res.status(404).json({ error: 'Target user not found.' });
          return;
        }
        res.json({ summary });
      } catch (error) {
        console.error('Failed to load admin user learning summary:', error);
        res.status(500).json({ error: 'Failed to load user learning summary.' });
      }
    },
  );

  app.get(
    '/api/admin/audit-logs',
    requireAuth,
    requireRole('system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const logs = await listRecentAuditLogs();
        res.json({ logs });
      } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        res.status(500).json({ error: 'Failed to load audit logs.' });
      }
    },
  );

  app.post(
    '/api/admin/reference/sync',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      try {
        await syncReferenceData(req.currentUser!.id);
        await recordAuditLog({
          actorUserId: req.currentUser!.id,
          action: 'reference_data.synced',
          resourceType: 'system',
          afterState: { synced: ['roles', 'xp_rules', 'notification_events', 'module_categories'] },
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        });
        res.json({ ok: true });
      } catch (error) {
        console.error('Reference sync failed:', error);
        res.status(500).json({ error: 'Failed to synchronize reference data.' });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Module Management Routes (Learning Academy & System Admin)
  // ---------------------------------------------------------------------------
  const evaluationQuestionAdminSchema = z.object({
    id: z.string().trim().min(1).max(60),
    prompt: z.string().trim().min(1).max(500),
    options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
    correctIndex: z.number().int().min(0).max(5),
  });

  const learningStageAdminSchema = z.object({
    stageKey: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9_-]+$/i, 'Stage key may only contain letters, numbers, hyphens, and underscores.'),
    sortOrder: z.number().int().min(0).max(200),
    title: z.string().trim().min(2).max(160),
    stageType: z.enum(['overview', 'content', 'activity', 'worksheet', 'evaluation', 'feedback']),
    isRequired: z.boolean(),
    contentBody: z.string().max(25000).default(''),
    estimatedMinutes: z.number().int().min(1).max(600).nullable().optional(),
    activityConfig: z
      .object({
        activityType: z.enum(['reflection', 'checklist', 'scenario', 'quiz']).optional(),
        prompt: z.string().trim().max(2000).optional(),
        checklistItems: z.array(z.string().trim().min(1).max(300)).max(20).optional(),
        questions: z.array(evaluationQuestionAdminSchema).max(30).optional(),
      })
      .default({}),
  });

  const moduleUpsertSchema = z.object({
    code: z
      .string()
      .trim()
      .min(2, 'Module code is required.')
      .max(40)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Module code may only contain letters, numbers, hyphens, and underscores.'),
    title: z.string().trim().min(3, 'Module title must be at least 3 characters.').max(180),
    summary: z.string().trim().max(1000).nullable().optional(),
    categoryId: z.number().int().positive().nullable(),
    learningTier: z.enum(['light', 'standard', 'extended']),
    competencyLevel: z.enum(['L1', 'L2', 'L3', 'L4']),
    navigationMode: z.enum(['sequential', 'guided_flexible', 'hybrid']),
    worksheetRequirement: z.enum(['none', 'optional', 'required']),
    worksheetPrompt: z.string().trim().max(3000).nullable().optional(),
    learningObjectives: z.array(z.string().trim().min(1).max(400)).max(20),
    topics: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
    requiresMandatoryEvaluation: z.boolean(),
    evaluationPassingScore: z.number().int().min(0).max(100).default(70),
    estimatedMinutes: z.number().int().min(1).max(2400).nullable().optional(),
    imageUrl: z.string().trim().max(500).nullable().optional(),
    stages: z.array(learningStageAdminSchema).max(40),
  });

  app.get(
    '/api/admin/learning/topics',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const payload = await listAdminAuthoringTopicSuggestions();
        res.json(payload);
      } catch (error) {
        handleLearningError(res, error, 'Failed to load keyword suggestions.');
      }
    },
  );

  app.get(
    '/api/admin/modules',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const modules = await listAdminModules();
        res.json({ modules });
      } catch (error) {
        handleLearningError(res, error, 'Failed to load admin modules.');
      }
    },
  );

  app.get(
    '/api/admin/modules/:moduleId',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      try {
        const moduleDetail = await getAdminModuleDetail(moduleId);
        if (!moduleDetail) {
          res.status(404).json({ error: 'Learning module not found.' });
          return;
        }
        res.json({ module: moduleDetail });
      } catch (error) {
        handleLearningError(res, error, 'Failed to load module detail.');
      }
    },
  );

  app.post(
    '/api/admin/modules',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const parsed = moduleUpsertSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid module configuration.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const created = await createAdminModule(
          req.currentUser!.id,
          {
            ...parsed.data,
            summary: parsed.data.summary ?? null,
            worksheetPrompt: parsed.data.worksheetPrompt ?? null,
            estimatedMinutes: parsed.data.estimatedMinutes ?? null,
            imageUrl: parsed.data.imageUrl ?? null,
            stages: parsed.data.stages.map((s) => ({
              ...s,
              estimatedMinutes: s.estimatedMinutes ?? null,
            })),
          },
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.status(201).json({ module: created });
      } catch (error) {
        handleLearningError(res, error, 'Failed to create learning module.');
      }
    },
  );

  app.patch(
    '/api/admin/modules/:moduleId',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      const parsed = moduleUpsertSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid module update payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const updated = await updateAdminModule(
          req.currentUser!.id,
          moduleId,
          {
            ...parsed.data,
            summary: parsed.data.summary ?? null,
            worksheetPrompt: parsed.data.worksheetPrompt ?? null,
            estimatedMinutes: parsed.data.estimatedMinutes ?? null,
            imageUrl: parsed.data.imageUrl ?? null,
            stages: parsed.data.stages.map((s) => ({
              ...s,
              estimatedMinutes: s.estimatedMinutes ?? null,
            })),
          },
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ module: updated });
      } catch (error) {
        handleLearningError(res, error, 'Failed to update learning module.');
      }
    },
  );

  const moduleStatusSchema = z.object({
    status: z.enum(['draft', 'published', 'archived']),
  });

  app.post(
    '/api/admin/modules/:moduleId/status',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const moduleId = Number(req.params['moduleId']);
      if (!Number.isInteger(moduleId) || moduleId <= 0) {
        res.status(400).json({ error: 'Invalid module ID.' });
        return;
      }

      const parsed = moduleStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid module status.' });
        return;
      }

      try {
        const updated = await setAdminModuleStatus(
          req.currentUser!.id,
          moduleId,
          parsed.data.status as ModuleStatus,
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ module: updated });
      } catch (error) {
        handleLearningError(res, error, 'Failed to update module status.');
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Knowledge Hub Routes (Draft LMS 3.3.5 & 5.1–5.8 — Zero Gamification / XP)
  // ---------------------------------------------------------------------------

  function handleKnowledgeError(res: Response, error: unknown, fallbackMessage: string): void {
    if (error instanceof KnowledgeError) {
      const statusMap: Record<KnowledgeError['code'], number> = {
        RESOURCE_NOT_FOUND: 404,
        INVALID_CATEGORY: 400,
        INVALID_RESOURCE_TYPE: 400,
        INVALID_CONTENT_OWNER: 400,
        INVALID_URL: 400,
        DOWNLOAD_NOT_ALLOWED: 403,
        DOWNLOAD_NOT_AVAILABLE: 404,
        CHECKLIST_INCOMPLETE: 400,
        METADATA_INCOMPLETE: 400,
        VALIDATION_ERROR: 400,
      };
      res.status(statusMap[error.code] ?? 400).json({ error: error.message, code: error.code });
      return;
    }
    console.error(fallbackMessage, error);
    res.status(500).json({ error: fallbackMessage });
  }

  const knowledgeChecklistSchema = z.object({
    relevantAndUseful: z.boolean().default(false),
    standaloneComplete: z.boolean().default(false),
    accurateAndCurrent: z.boolean().default(false),
    clearLanguage: z.boolean().default(false),
    completeMetadata: z.boolean().default(false),
    clearUsageRights: z.boolean().default(false),
    accessAndDownloadConfigured: z.boolean().default(false),
    academyReviewedApproved: z.boolean().default(false),
  });

  const knowledgeUpsertSchema = z.object({
    title: z.string().trim().min(3, 'Resource title must be at least 3 characters.').max(200),
    description: z.string().trim().min(5, 'Resource description is required.').max(2000),
    categoryId: z.number().int().positive('Select a valid category.'),
    resourceTypeId: z.number().int().positive('Select a valid resource type.'),
    contentFormat: z.enum(['article', 'video', 'pdf', 'presentation']),
    topics: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
    authorSource: z.string().trim().min(2, 'Author or source is required.').max(200),
    contentBody: z.string().max(50000).nullable().optional(),
    resourceUrl: z.string().trim().max(1000).nullable().optional(),
    downloadUrl: z.string().trim().max(1000).nullable().optional(),
    allowDownload: z.boolean().default(false),
    contentOwnerId: z.number().int().positive().nullable().optional(),
    accessRights: z.string().trim().max(500).nullable().optional(),
    version: z.string().trim().max(60).nullable().optional(),
    reviewDate: z.string().trim().max(40).nullable().optional(),
    publicationChecklist: knowledgeChecklistSchema.default({
      relevantAndUseful: false,
      standaloneComplete: false,
      accurateAndCurrent: false,
      clearLanguage: false,
      completeMetadata: false,
      clearUsageRights: false,
      accessAndDownloadConfigured: false,
      academyReviewedApproved: false,
    }),
    relatedResourceIds: z.array(z.number().int().positive()).max(20).default([]),
    relatedModuleIds: z.array(z.number().int().positive()).max(20).default([]),
  });

  const knowledgeStatusSchema = z.object({
    status: z.enum(['draft', 'published', 'archived']),
  });

  app.get('/api/knowledge/categories', requireAuth, async (_req: AuthRequest, res: Response) => {
    try {
      const categories = await listModuleCategories();
      res.json({ categories });
    } catch (error) {
      handleKnowledgeError(res, error, 'Failed to load knowledge categories.');
    }
  });

  app.get('/api/knowledge/resource-types', requireAuth, async (_req: AuthRequest, res: Response) => {
    try {
      const resourceTypes = await listKnowledgeResourceTypes();
      res.json({ resourceTypes });
    } catch (error) {
      handleKnowledgeError(res, error, 'Failed to load knowledge resource types.');
    }
  });

  app.get(
    '/api/knowledge/topics',
    requireAuth,
    requireRole('employee'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const topics = await listAvailableTopics();
        res.json({ topics });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load knowledge topics.');
      }
    },
  );

  app.get(
    '/api/knowledge/resources',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const search = typeof req.query['search'] === 'string' ? req.query['search'] : undefined;
      const categorySlug =
        typeof req.query['category'] === 'string' && req.query['category'] !== 'all'
          ? req.query['category']
          : undefined;
      const resourceTypeSlug =
        typeof req.query['resourceType'] === 'string' && req.query['resourceType'] !== 'all'
          ? req.query['resourceType']
          : undefined;
      const rawFormat = typeof req.query['format'] === 'string' ? req.query['format'] : '';
      const contentFormat = (
        rawFormat === 'article' ||
        rawFormat === 'video' ||
        rawFormat === 'pdf' ||
        rawFormat === 'presentation'
          ? rawFormat
          : undefined
      ) as KnowledgeContentFormat | undefined;
      const topic =
        typeof req.query['topic'] === 'string' && req.query['topic'] !== 'all'
          ? req.query['topic']
          : undefined;
      const bookmarkedOnly = req.query['bookmarked'] === 'true';

      try {
        const resources = await listPublishedKnowledgeResources(req.currentUser!.id, {
          search,
          categorySlug,
          resourceTypeSlug,
          contentFormat,
          topic,
          bookmarkedOnly,
        });
        res.json({ resources });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load Knowledge Hub resources.');
      }
    },
  );

  app.get(
    '/api/knowledge/resources/:resourceId',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }

      const recordAccess = req.query['track'] !== 'false';
      try {
        const resource = await getPublishedKnowledgeResourceDetail(
          req.currentUser!.id,
          resourceId,
          { recordAccess },
        );
        if (!resource) {
          res.status(404).json({ error: 'Published knowledge resource not found.' });
          return;
        }
        res.json({ resource });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load knowledge resource detail.');
      }
    },
  );

  app.post(
    '/api/knowledge/resources/:resourceId/bookmark',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      try {
        const result = await addKnowledgeBookmark(req.currentUser!.id, resourceId);
        res.json(result);
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to bookmark resource.');
      }
    },
  );

  app.delete(
    '/api/knowledge/resources/:resourceId/bookmark',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      try {
        const result = await removeKnowledgeBookmark(req.currentUser!.id, resourceId);
        res.json(result);
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to remove bookmark.');
      }
    },
  );

  app.post(
    '/api/knowledge/resources/:resourceId/download',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      try {
        const payload = await recordKnowledgeDownload(req.currentUser!.id, resourceId);
        res.json(payload);
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to prepare resource download.');
      }
    },
  );

  app.post(
    '/api/knowledge/resources/:resourceId/share',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      try {
        const result = await recordKnowledgeShare(req.currentUser!.id, resourceId);
        res.json(result);
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to record share activity.');
      }
    },
  );

  app.get(
    '/api/employee/knowledge-personal',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      try {
        const data = await getEmployeeKnowledgePersonalData(req.currentUser!.id);
        res.json({ knowledgePersonal: data });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load saved resources and access history.');
      }
    },
  );

  app.get(
    '/api/admin/knowledge/owners',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const owners = await listKnowledgeOwners();
        res.json({ owners });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load content owners.');
      }
    },
  );

  app.get(
    '/api/admin/knowledge/resources',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (_req: AuthRequest, res: Response) => {
      try {
        const data = await listAdminKnowledgeResources();
        res.json(data);
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load knowledge resources.');
      }
    },
  );

  app.get(
    '/api/admin/knowledge/resources/:resourceId',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      try {
        const resource = await getAdminKnowledgeResourceDetail(resourceId);
        if (!resource) {
          res.status(404).json({ error: 'Knowledge resource not found.' });
          return;
        }
        res.json({ resource });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to load knowledge resource.');
      }
    },
  );

  app.post(
    '/api/admin/knowledge/resources',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const parsed = knowledgeUpsertSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid knowledge resource payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }
      try {
        const created = await createAdminKnowledgeResource(
          req.currentUser!.id,
          {
            ...parsed.data,
            contentBody: parsed.data.contentBody ?? null,
            resourceUrl: parsed.data.resourceUrl ?? null,
            downloadUrl: parsed.data.downloadUrl ?? null,
            contentOwnerId: parsed.data.contentOwnerId ?? null,
            accessRights: parsed.data.accessRights ?? null,
            version: parsed.data.version ?? null,
            reviewDate: parsed.data.reviewDate ?? null,
          },
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.status(201).json({ resource: created });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to create knowledge resource.');
      }
    },
  );

  app.patch(
    '/api/admin/knowledge/resources/:resourceId',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      const parsed = knowledgeUpsertSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid knowledge resource update payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }
      try {
        const updated = await updateAdminKnowledgeResource(
          req.currentUser!.id,
          resourceId,
          {
            ...parsed.data,
            contentBody: parsed.data.contentBody ?? null,
            resourceUrl: parsed.data.resourceUrl ?? null,
            downloadUrl: parsed.data.downloadUrl ?? null,
            contentOwnerId: parsed.data.contentOwnerId ?? null,
            accessRights: parsed.data.accessRights ?? null,
            version: parsed.data.version ?? null,
            reviewDate: parsed.data.reviewDate ?? null,
          },
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ resource: updated });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to update knowledge resource.');
      }
    },
  );

  app.post(
    '/api/admin/knowledge/resources/:resourceId/status',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const resourceId = Number(req.params['resourceId']);
      if (!Number.isInteger(resourceId) || resourceId <= 0) {
        res.status(400).json({ error: 'Invalid resource ID.' });
        return;
      }
      const parsed = knowledgeStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid resource status.' });
        return;
      }
      try {
        const updated = await setAdminKnowledgeResourceStatus(
          req.currentUser!.id,
          resourceId,
          parsed.data.status as KnowledgeResourceStatus,
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ resource: updated });
      } catch (error) {
        handleKnowledgeError(res, error, 'Failed to update resource status.');
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Learning Community Routes (Draft LMS Workflow 3.3.6 — Zero XP / Separate from KH)
  // ---------------------------------------------------------------------------

  function handleCommunityError(res: Response, error: unknown, fallbackMessage: string): void {
    if (error instanceof CommunityError) {
      const statusMap: Record<CommunityError['code'], number> = {
        POST_NOT_FOUND: 404,
        COMMENT_NOT_FOUND: 404,
        REPORT_NOT_FOUND: 404,
        INVALID_SHARED_RESOURCE: 400,
        INVALID_SHARED_MODULE: 400,
        INVALID_CATEGORY: 400,
        DUPLICATE_REPORT: 409,
        VALIDATION_ERROR: 400,
      };
      res.status(statusMap[error.code] ?? 400).json({ error: error.message, code: error.code });
      return;
    }
    console.error(fallbackMessage, error);
    res.status(500).json({ error: fallbackMessage });
  }

  const createCommunityPostSchema = z.object({
    postType: z.enum(['discussion', 'question', 'shared_resource', 'shared_module']),
    title: z.string().trim().max(180).nullable().optional(),
    body: z.string().trim().min(3, 'Post content must be at least 3 characters.').max(5000),
    categoryId: z.number().int().positive().nullable().optional(),
    sharedResourceId: z.number().int().positive().nullable().optional(),
    sharedModuleId: z.number().int().positive().nullable().optional(),
  });

  const createCommunityCommentSchema = z.object({
    body: z.string().trim().min(1, 'Comment cannot be empty.').max(2000),
  });

  const createCommunityReportSchema = z.object({
    targetType: z.enum(['post', 'comment']),
    targetId: z.number().int().positive('Select a valid target to report.'),
    reason: z.string().trim().min(2, 'Select a reason for reporting.').max(120),
    details: z.string().trim().max(1000).nullable().optional(),
  });

  const moderateContentSchema = z.object({
    status: z.enum(['active', 'hidden', 'removed']),
    reason: z.string().trim().max(500).nullable().optional(),
  });

  const resolveReportSchema = z.object({
    status: z.enum(['action_taken', 'dismissed']),
    resolutionNote: z.string().trim().max(1000).nullable().optional(),
  });

  app.get(
    '/api/community/posts',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const rawFeed = typeof req.query['feed'] === 'string' ? req.query['feed'] : 'latest';
      const feed: CommunityFeedMode = rawFeed === 'for_you' ? 'for_you' : 'latest';
      const savedOnly = req.query['saved'] === 'true';

      try {
        const posts = await listCommunityPosts(req.currentUser!.id, { feed, savedOnly });
        res.json({ posts, feed, savedOnly });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to load community feed.');
      }
    },
  );

  app.get(
    '/api/community/posts/:postId',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      try {
        const post = await getCommunityPostDetail(req.currentUser!.id, postId);
        if (!post) {
          res.status(404).json({ error: 'Community post not found or no longer available.' });
          return;
        }
        res.json({ post });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to load community post.');
      }
    },
  );

  app.post(
    '/api/community/posts',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = createCommunityPostSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid community post payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const post = await createCommunityPost(req.currentUser!.id, {
          postType: parsed.data.postType,
          title: parsed.data.title ?? null,
          body: parsed.data.body,
          categoryId: parsed.data.categoryId ?? null,
          sharedResourceId: parsed.data.sharedResourceId ?? null,
          sharedModuleId: parsed.data.sharedModuleId ?? null,
        });
        res.status(201).json({ post });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to create community post.');
      }
    },
  );

  app.post(
    '/api/community/posts/:postId/comments',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      const parsed = createCommunityCommentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid comment payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const comment = await createCommunityComment(req.currentUser!.id, postId, parsed.data.body);
        res.status(201).json({ comment });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to add comment.');
      }
    },
  );

  app.put(
    '/api/community/posts/:postId/reaction',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      try {
        const result = await likeCommunityPost(req.currentUser!.id, postId);
        res.json(result);
      } catch (error) {
        handleCommunityError(res, error, 'Failed to like post.');
      }
    },
  );

  app.delete(
    '/api/community/posts/:postId/reaction',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      try {
        const result = await unlikeCommunityPost(req.currentUser!.id, postId);
        res.json(result);
      } catch (error) {
        handleCommunityError(res, error, 'Failed to remove like.');
      }
    },
  );

  app.post(
    '/api/community/posts/:postId/save',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      try {
        const result = await saveCommunityPost(req.currentUser!.id, postId);
        res.json(result);
      } catch (error) {
        handleCommunityError(res, error, 'Failed to save post.');
      }
    },
  );

  app.delete(
    '/api/community/posts/:postId/save',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      try {
        const result = await unsaveCommunityPost(req.currentUser!.id, postId);
        res.json(result);
      } catch (error) {
        handleCommunityError(res, error, 'Failed to unsave post.');
      }
    },
  );

  app.post(
    '/api/community/posts/:postId/share',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      try {
        const result = await recordCommunityShare(req.currentUser!.id, postId);
        res.json(result);
      } catch (error) {
        handleCommunityError(res, error, 'Failed to record post share.');
      }
    },
  );

  app.post(
    '/api/community/reports',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = createCommunityReportSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid report payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const report = await createCommunityReport(req.currentUser!.id, {
          targetType: parsed.data.targetType,
          targetId: parsed.data.targetId,
          reason: parsed.data.reason,
          details: parsed.data.details ?? null,
        });
        res.status(201).json({ report });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to submit report.');
      }
    },
  );

  app.get(
    '/api/admin/community/reports',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const rawStatus = typeof req.query['status'] === 'string' ? req.query['status'] : 'open';
      const statusFilter: CommunityReportStatus | 'all' =
        rawStatus === 'open' ||
        rawStatus === 'action_taken' ||
        rawStatus === 'dismissed' ||
        rawStatus === 'all'
          ? rawStatus
          : 'open';

      try {
        const reports = await listAdminCommunityReports(statusFilter);
        res.json({ reports, status: statusFilter });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to load moderation reports.');
      }
    },
  );

  app.post(
    '/api/admin/community/reports/:reportId/resolve',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const reportId = Number(req.params['reportId']);
      if (!Number.isInteger(reportId) || reportId <= 0) {
        res.status(400).json({ error: 'Invalid report ID.' });
        return;
      }

      const parsed = resolveReportSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid resolution payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const report = await resolveCommunityReport(
          req.currentUser!.id,
          reportId,
          parsed.data.status,
          parsed.data.resolutionNote ?? null,
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ report });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to resolve report.');
      }
    },
  );

  app.post(
    '/api/admin/community/posts/:postId/moderate',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const postId = Number(req.params['postId']);
      if (!Number.isInteger(postId) || postId <= 0) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }

      const parsed = moderateContentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid moderation payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const result = await moderateCommunityPost(
          req.currentUser!.id,
          postId,
          parsed.data.status as CommunityModerationStatus,
          parsed.data.reason ?? null,
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ post: result });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to moderate post.');
      }
    },
  );

  app.post(
    '/api/admin/community/comments/:commentId/moderate',
    requireAuth,
    requireRole('learning_academy', 'system_admin'),
    async (req: AuthRequest, res: Response) => {
      const commentId = Number(req.params['commentId']);
      if (!Number.isInteger(commentId) || commentId <= 0) {
        res.status(400).json({ error: 'Invalid comment ID.' });
        return;
      }

      const parsed = moderateContentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid moderation payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const result = await moderateCommunityComment(
          req.currentUser!.id,
          commentId,
          parsed.data.status as CommunityModerationStatus,
          parsed.data.reason ?? null,
          {
            ipAddress: req.ip ?? null,
            userAgent: req.get('user-agent') ?? null,
          },
        );
        res.json({ comment: result });
      } catch (error) {
        handleCommunityError(res, error, 'Failed to moderate comment.');
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Persistent Learning Interests & AI Learning Companion (Workflow 3.3.7)
  // ---------------------------------------------------------------------------

  function handleAiError(res: Response, error: unknown, fallbackMessage: string): void {
    if (error instanceof AiCompanionError) {
      const statusMap: Record<AiCompanionError['code'], number> = {
        CONVERSATION_NOT_FOUND: 404,
        INVALID_CONTEXT: 400,
        INVALID_INTEREST: 400,
        VALIDATION_ERROR: 400,
      };
      res.status(statusMap[error.code] ?? 400).json({ error: error.message, code: error.code });
      return;
    }
    if (error instanceof AiGatewayError) {
      res.status(error.statusCode).json({ error: error.message, code: error.code });
      return;
    }
    console.error(fallbackMessage, error);
    res.status(500).json({ error: fallbackMessage });
  }

  const replaceLearningInterestsSchema = z.object({
    categoryIds: z.array(z.number().int().positive()).max(20).default([]),
    topics: z.array(z.string().trim().min(1).max(120)).max(40).default([]),
  });

  const addLearningInterestSchema = z.object({
    interestType: z.enum(['category', 'topic']),
    categoryId: z.number().int().positive().nullable().optional(),
    topic: z.string().trim().min(1).max(120).nullable().optional(),
  });

  const createAiConversationSchema = z.object({
    mode: z.enum(['advisor', 'tutor', 'ask_anything', 'practice_partner']),
    title: z.string().trim().max(140).nullable().optional(),
    contextModuleId: z.number().int().positive().nullable().optional(),
    contextStageKey: z.string().trim().max(120).nullable().optional(),
    contextResourceId: z.number().int().positive().nullable().optional(),
    reuseExistingContext: z.boolean().optional(),
  });

  const aiAdvisorSchema = z.object({
    temporaryNeed: z.string().trim().max(1000).nullable().optional(),
    availableMinutes: z.number().int().min(1).max(600).nullable().optional(),
    conversationId: z.number().int().positive().nullable().optional(),
  });

  const aiMessageSchema = z.object({
    content: z.string().trim().min(1, 'Please enter a message.').max(2000),
  });

  app.get(
    '/api/employee/learning-interests',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      try {
        const data = await getUserLearningInterestsPayload(req.currentUser!.id);
        res.json(data);
      } catch (error) {
        handleAiError(res, error, 'Failed to load learning interests.');
      }
    },
  );

  app.put(
    '/api/employee/learning-interests',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = replaceLearningInterestsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid learning interests payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const data = await replaceUserLearningInterests(req.currentUser!.id, parsed.data);
        res.json(data);
      } catch (error) {
        handleAiError(res, error, 'Failed to save learning interests.');
      }
    },
  );

  app.post(
    '/api/employee/learning-interests',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = addLearningInterestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid learning interest payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const interest = await addUserLearningInterest(req.currentUser!.id, parsed.data);
        res.status(201).json({ interest });
      } catch (error) {
        handleAiError(res, error, 'Failed to add learning interest.');
      }
    },
  );

  app.delete(
    '/api/employee/learning-interests/:interestId',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const interestId = Number(req.params['interestId']);
      if (!Number.isInteger(interestId) || interestId <= 0) {
        res.status(400).json({ error: 'Invalid interest ID.' });
        return;
      }

      try {
        const result = await removeUserLearningInterest(req.currentUser!.id, interestId);
        if (!result.deleted) {
          res.status(404).json({ error: 'Learning interest not found.' });
          return;
        }
        res.json(result);
      } catch (error) {
        handleAiError(res, error, 'Failed to remove learning interest.');
      }
    },
  );

  app.post(
    '/api/ai/advisor',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = aiAdvisorSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid Learning Advisor request.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const result = await runLearningAdvisor(req.currentUser!.id, {
          temporaryNeed: parsed.data.temporaryNeed ?? null,
          availableMinutes: parsed.data.availableMinutes ?? null,
          conversationId: parsed.data.conversationId ?? null,
        });
        res.json(result);
      } catch (error) {
        handleAiError(res, error, 'Failed to generate Learning Advisor recommendations.');
      }
    },
  );

  app.get(
    '/api/ai/conversations',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const rawMode = typeof req.query['mode'] === 'string' ? req.query['mode'] : '';
      const mode: AiCompanionMode | undefined =
        rawMode === 'advisor' ||
        rawMode === 'tutor' ||
        rawMode === 'ask_anything' ||
        rawMode === 'practice_partner'
          ? rawMode
          : undefined;
      const rawModId = req.query['moduleId'] ? Number(req.query['moduleId']) : NaN;
      const moduleId = Number.isInteger(rawModId) && rawModId > 0 ? rawModId : undefined;
      const rawResId = req.query['resourceId'] ? Number(req.query['resourceId']) : NaN;
      const resourceId = Number.isInteger(rawResId) && rawResId > 0 ? rawResId : undefined;
      const stageKey =
        typeof req.query['stageKey'] === 'string' && req.query['stageKey'].trim()
          ? req.query['stageKey'].trim()
          : undefined;

      try {
        const conversations = await listUserAiConversations(req.currentUser!.id, {
          mode,
          moduleId,
          stageKey,
          resourceId,
        });
        res.json({ conversations });
      } catch (error) {
        handleAiError(res, error, 'Failed to load AI conversations.');
      }
    },
  );

  app.post(
    '/api/ai/conversations',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const parsed = createAiConversationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid conversation payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const conversation = await createOrReuseUserAiConversation(req.currentUser!.id, {
          mode: parsed.data.mode,
          title: parsed.data.title ?? null,
          contextModuleId: parsed.data.contextModuleId ?? null,
          contextStageKey: parsed.data.contextStageKey ?? null,
          contextResourceId: parsed.data.contextResourceId ?? null,
          reuseExistingContext: parsed.data.reuseExistingContext ?? false,
        });
        res.status(201).json({ conversation });
      } catch (error) {
        handleAiError(res, error, 'Failed to create AI conversation.');
      }
    },
  );

  app.get(
    '/api/ai/conversations/:conversationId',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const conversationId = Number(req.params['conversationId']);
      if (!Number.isInteger(conversationId) || conversationId <= 0) {
        res.status(400).json({ error: 'Invalid conversation ID.' });
        return;
      }

      try {
        const conversation = await getUserAiConversationDetail(req.currentUser!.id, conversationId);
        if (!conversation) {
          res.status(404).json({ error: 'Conversation not found.' });
          return;
        }
        res.json({ conversation });
      } catch (error) {
        handleAiError(res, error, 'Failed to load AI conversation.');
      }
    },
  );

  app.delete(
    '/api/ai/conversations/:conversationId',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const conversationId = Number(req.params['conversationId']);
      if (!Number.isInteger(conversationId) || conversationId <= 0) {
        res.status(400).json({ error: 'Invalid conversation ID.' });
        return;
      }

      try {
        const result = await deleteUserAiConversation(req.currentUser!.id, conversationId);
        res.json(result);
      } catch (error) {
        handleAiError(res, error, 'Failed to delete AI conversation.');
      }
    },
  );

  app.post(
    '/api/ai/conversations/:conversationId/messages',
    requireAuth,
    requireRole('employee'),
    async (req: AuthRequest, res: Response) => {
      const conversationId = Number(req.params['conversationId']);
      if (!Number.isInteger(conversationId) || conversationId <= 0) {
        res.status(400).json({ error: 'Invalid conversation ID.' });
        return;
      }

      const parsed = aiMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid message payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const result = await sendAiConversationMessage(
          req.currentUser!.id,
          conversationId,
          parsed.data.content,
        );
        res.json(result);
      } catch (error) {
        handleAiError(res, error, 'Failed to process AI message.');
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Isolated System CRUD Verification Routes (System Admin only)
  // ---------------------------------------------------------------------------
  const createSystemTestSchema = z.object({
    testIdentifier: z
      .string()
      .trim()
      .min(3, 'testIdentifier must be at least 3 characters.')
      .max(120),
    testValue: z.string().trim().min(1, 'testValue is required.').max(500),
  });

  const updateSystemTestSchema = z.object({
    testValue: z.string().trim().min(1, 'testValue is required.').max(500),
  });

  app.get(
    '/api/admin/system-test-records',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      try {
        const testIdentifier =
          typeof req.query['testIdentifier'] === 'string' && req.query['testIdentifier'].trim()
            ? req.query['testIdentifier'].trim()
            : undefined;
        const records = await listSystemTestRecords(testIdentifier);
        res.json({ records });
      } catch (error) {
        console.error('Failed to list system test records:', error);
        res.status(500).json({ error: 'Database query failed. Please try again later.' });
      }
    },
  );

  app.get(
    '/api/admin/system-test-records/:id',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid record ID.' });
        return;
      }

      try {
        const record = await getSystemTestRecordById(id);
        if (!record) {
          res.status(404).json({ error: 'Test record not found.' });
          return;
        }
        res.json({ record });
      } catch (error) {
        console.error('Failed to get system test record:', error);
        res.status(500).json({ error: 'Database query failed. Please try again later.' });
      }
    },
  );

  app.post(
    '/api/admin/system-test-records',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      const parsed = createSystemTestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid test record payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const record = await createSystemTestRecord(parsed.data);
        await recordAuditLog({
          actorUserId: req.currentUser!.id,
          action: 'system_test_record.created',
          resourceType: 'system_test_records',
          resourceId: String(record.id),
          afterState: { testIdentifier: record.testIdentifier, testValue: record.testValue },
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        });
        res.status(201).json({ record });
      } catch (error) {
        if (error instanceof Error && error.message === 'DUPLICATE_TEST_IDENTIFIER') {
          res.status(409).json({
            error: 'A test record with this identifier already exists.',
          });
          return;
        }
        console.error('Failed to create system test record:', error);
        res.status(500).json({ error: 'Database query failed. Please try again later.' });
      }
    },
  );

  app.patch(
    '/api/admin/system-test-records/:id',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid record ID.' });
        return;
      }

      const parsed = updateSystemTestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid update payload.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      try {
        const existing = await getSystemTestRecordById(id);
        if (!existing) {
          res.status(404).json({ error: 'Test record not found.' });
          return;
        }
        const record = await updateSystemTestRecord(id, parsed.data.testValue);
        await recordAuditLog({
          actorUserId: req.currentUser!.id,
          action: 'system_test_record.updated',
          resourceType: 'system_test_records',
          resourceId: String(id),
          beforeState: { testValue: existing.testValue },
          afterState: { testValue: record?.testValue ?? null },
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        });
        res.json({ record });
      } catch (error) {
        console.error('Failed to update system test record:', error);
        res.status(500).json({ error: 'Database query failed. Please try again later.' });
      }
    },
  );

  app.delete(
    '/api/admin/system-test-records/:id',
    requireAuth,
    requireRole('system_admin'),
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid record ID.' });
        return;
      }

      try {
        const deleted = await deleteSystemTestRecord(id);
        if (!deleted) {
          res.status(404).json({ error: 'Test record not found.' });
          return;
        }
        await recordAuditLog({
          actorUserId: req.currentUser!.id,
          action: 'system_test_record.deleted',
          resourceType: 'system_test_records',
          resourceId: String(id),
          beforeState: { testIdentifier: deleted.testIdentifier, testValue: deleted.testValue },
          afterState: null,
          ipAddress: req.ip ?? null,
          userAgent: req.get('user-agent') ?? null,
        });
        res.json({ deleted });
      } catch (error) {
        console.error('Failed to delete system test record:', error);
        res.status(500).json({ error: 'Database query failed. Please try again later.' });
      }
    },
  );

  // Catch unknown /api routes with JSON 404
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}

// ---------------------------------------------------------------------------
// Frontend Serving (Vite middleware in dev, dist static in production)
// ---------------------------------------------------------------------------
async function startServer() {
  const app = createApp();
  const PORT = Number(process.env['PORT'] ?? 3000);
  const isProduction = process.env['NODE_ENV'] === 'production';
  const isHmrDisabled = process.env['DISABLE_HMR'] === 'true';
  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !isHmrDisabled,
        // Use Vite 8 `server.ws` (non-deprecated) to share Express's HTTP server
        // when HMR is enabled, or disable the WebSocket server entirely under DISABLE_HMR=true.
        ws: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `LEAD LMS server listening on http://0.0.0.0:${PORT} (HMR: ${isHmrDisabled ? 'disabled' : 'enabled'})`,
    );
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection on server:', reason);
  });

  startServer().catch((err) => {
    console.error('Failed to start LEAD LMS server:', err);
    process.exit(1);
  });
}
