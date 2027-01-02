export interface SignInMethods { samplePassword: boolean }

export type AccessCode = 'INVALID_TOKEN' | 'NOT_INVITED' | 'ACCOUNT_INACTIVE' | 'PASSWORD_CHANGE_REQUIRED' | 'PASSWORD_CHANGE_FAILED' | 'SIGN_IN_AGAIN';

export type RoleCode = 'employee' | 'learning_academy' | 'system_admin';

export type LearningTier = 'light' | 'standard' | 'extended';

export type DeliveryMechanism =
  | 'in_app'
  | 'weekly_digest'
  | 'reinforcement'
  | 'event_email';

export interface TeamMember {
  id: number;
  employeeCode: string | null;
  fullName: string;
}

export interface AuthUserProfile {
  hasAssignedTeam?: boolean;
  id: number;
  uid: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  department: string | null;
  jobTitle: string | null;
  employeeCode: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: RoleCode[];
  primaryRole: RoleCode;
}

export interface RoleDefinition {
  id: number;
  code: RoleCode;
  name: string;
  description: string | null;
}

export interface XpRuleSummary {
  id: number;
  ruleCode: string;
  learningTier: string | null;
  awardType: string;
  xpAmount: number;
  isEligible: boolean;
  description: string;
  sourceReference: string;
  isActive: boolean;
}

export interface NotificationEventSummary {
  id: number;
  eventCode: string;
  category: string;
  title: string;
  deliveryMechanism: DeliveryMechanism;
  description: string | null;
  isActive: boolean;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  timestamp: string;
  database: {
    connected: boolean;
    dialect: 'postgresql';
    latencyMs?: number;
  };
}

export interface AdminUserRow {
  id: number;
  email: string;
  fullName: string;
  department: string | null;
  jobTitle: string | null;
  employeeCode: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  roles: RoleCode[];
}

export interface AuditLogRow {
  id: number;
  action: string;
  resourceType: string;
  resourceId: string | null;
  actorEmail: string | null;
  actorName: string | null;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  createdAt: string;
}

export const ROLE_LABELS: Record<RoleCode, string> = {
  employee: 'Employee',
  learning_academy: 'Learning Academy',
  system_admin: 'System Admin',
};

export const ROLE_PRIORITY: RoleCode[] = ['system_admin', 'learning_academy', 'employee'];

export function resolvePrimaryRole(roles: RoleCode[]): RoleCode {
  for (const role of ROLE_PRIORITY) {
    if (roles.includes(role)) {
      return role;
    }
  }
  return 'employee';
}

export function isStaffRole(roles: RoleCode[]): boolean {
  return roles.includes('system_admin') || roles.includes('learning_academy');
}

export function canAccessEmployeeWorkspace(roles: RoleCode[]): boolean {
  return roles.includes('employee');
}

export function canUseDualWorkspace(roles: RoleCode[]): boolean {
  return isStaffRole(roles) && canAccessEmployeeWorkspace(roles);
}

export interface UserLearningSummary {
  level: HomeLevelStatus;
  userId: number;
  totalXp: number;
  completedModules: number;
  inProgressModules: number;
  streak: {
    recentWeeks: HomeWeeklyStreakCell[];
    currentStreakWeeks: number;
    longestStreakWeeks: number;
    lastActiveIsoWeek: string | null;
    totalActiveWeeks: number;
  };
  recentXpTransactions: Array<{
    id: number;
    transactionType: string;
    xpDelta: number;
    reason: string;
    awardedAt: string;
  }>;
  dataSource: 'postgresql' | 'demo';
}

export const EMPLOYEE_WORKSPACE_ROUTES = [
  'home',
  'explore',
  'knowledge-hub',
  'community',
  'my-learning',
  'ai-companion',
  'notifications',
] as const;

export const ADMIN_WORKSPACE_ROUTES = [
  'admin-dashboard',
  'user-management',
  'content-management',
  'module-management',
  'community-moderation',
  'learning-evaluation',
  'activity-monitoring',
  'gamification-config',
  'notification-management',
  'learning-analytics',
  'system-settings',
] as const;

export const SYSTEM_ADMIN_ONLY_ROUTES = [
  'user-management',
  'system-settings',
] as const;

export interface HomeWeeklyStreakCell {
  week: string;
  isoWeek: string;
  activities: number;
  active: boolean;
}

export interface XpMilestone {
  levelNumber: number;
  title: string;
  minXp: number;
}

export interface HomeLevelStatus {
  milestones: XpMilestone[];
  configured: boolean;
  configuredCount: number;
  current: {
    levelNumber: number;
    title: string;
    minXp: number | null;
    maxXp: number | null;
  } | null;
  next: {
    levelNumber: number;
    title: string;
    minXp: number | null;
  } | null;
  status: 'pending' | 'active';
}

export interface HomeContinueModuleItem {
  moduleId: number;
  code: string;
  title: string;
  summary: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  estimatedMinutes: number | null;
  baseXp: number;
  progressPercent: number;
  completedStagesCount: number;
  requiredStagesCount: number;
  requiresWorksheet: boolean;
  worksheetSubmitted: boolean;
  requiresMandatoryEvaluation: boolean;
  evaluationPassed: boolean;
  lastAccessedAt: string | null;
}

export interface HomeRecommendedModuleItem {
  moduleId: number;
  code: string;
  title: string;
  summary: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  estimatedMinutes: number | null;
  baseXp: number;
  reason: string;
}

export interface HomeNewContentItem {
  moduleId: number;
  code: string;
  title: string;
  summary: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  estimatedMinutes: number | null;
  publishedAt: string | null;
}

export interface HomeNotificationItem {
  destination?: { type: 'post' | 'resource'; id: number } | { type: 'explore' };
  id: number;
  title: string;
  body: string;
  category: string;
  deliveryMechanism: string;
  isRead: boolean;
  relatedModuleId: number | null;
  createdAt: string;
}

export interface HomeRecommendedResourceItem {
  resourceId: number;
  title: string;
  description: string;
  categoryName: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  topics: string[];
  reason: string;
}

export interface EmployeeHomeDashboardData {
  userId: number;
  snapshot: {
    allPublishedCompleted: boolean;
    activeModules: number;
    completedThisQuarter: number;
    completedTotal: number;
    averageProgressPercent: number | null;
    unreadNotifications: number;
  };
  gamification: {
    totalXp: number;
    xpRules: XpRuleSummary[];
    level: HomeLevelStatus;
    streak: {
      currentStreakWeeks: number;
      longestStreakWeeks: number;
      lastActiveIsoWeek: string | null;
      totalActiveWeeks: number;
      recentWeeks: HomeWeeklyStreakCell[];
    };
  };
  continueLearning: HomeContinueModuleItem[];
  recommendedLearning: HomeRecommendedModuleItem[];
  recommendedResources: HomeRecommendedResourceItem[];
  hasSavedInterests: boolean;
  newLearningContent: HomeNewContentItem[];
  notifications: {
    unreadCount: number;
    items: HomeNotificationItem[];
  };
  dataSource: 'postgresql' | 'demo';
  fetchedAt: string;
}

// ---------------------------------------------------------------------------
// Core Learning Experience Contracts (Explore Learning & Module Management)
// ---------------------------------------------------------------------------

export type CompetencyLevel = 'L1' | 'L2' | 'L3' | 'L4';

export type NavigationMode = 'sequential' | 'guided_flexible' | 'hybrid';

export type WorksheetRequirement = 'none' | 'optional' | 'required';

export type ModuleStatus = 'draft' | 'published' | 'archived';

export type StageType =
  | 'overview'
  | 'content'
  | 'activity'
  | 'worksheet'
  | 'evaluation'
  | 'feedback';

export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface ModuleCategorySummary {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
}

export interface EvaluationQuestionPublic {
  id: string;
  prompt: string;
  options: string[];
}

export interface EvaluationQuestionAdmin extends EvaluationQuestionPublic {
  correctIndex: number;
  explanation?: string;
}

export const activityTypes = [
  'reflection', 'checklist', 'quiz', 'knowledge_check', 'matching', 'sequencing',
  'interactive_video', 'guided_practice', 'scenario', 'case_analysis', 'simulation',
] as const;

export type ActivityAnswer = { response: string } | { checkedIndices: number[] } | { choices: number[] };

export interface ActivityReceipt {
  answer: ActivityAnswer;
  scorePercent: number | null;
  attemptNumber: number;
  answeredAt: string;
}

export interface ActivityConfigPublic {
  activityType?: typeof activityTypes[number];
  prompt?: string;
  checklistItems?: string[];
  questions?: EvaluationQuestionPublic[];
}

export type LessonBlock =
  | { type: 'text'; text: string; style?: 'plain' | 'bold' | 'italic' }
  | { type: 'callout' | 'activity'; text: string }
  | { type: 'image' | 'video' | 'document'; text: string; url: string };

export interface ActivityConfigAdmin {
  bonus?: { enabled: true; criterion: 'stage_completed' | 'worksheet_submitted'; amount: number };
  activityType?: typeof activityTypes[number];
  prompt?: string;
  checklistItems?: string[];
  questions?: EvaluationQuestionAdmin[];
}

export interface CatalogModuleItem {
  id: number;
  code: string;
  title: string;
  summary: string | null;
  categoryId: number | null;
  categorySlug: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  competencyLevel: CompetencyLevel;
  navigationMode: NavigationMode;
  worksheetRequirement: WorksheetRequirement;
  requiresWorksheet: boolean;
  requiresMandatoryEvaluation: boolean;
  feedbackIsMandatory: boolean;
  estimatedMinutes: number | null;
  baseXp: number;
  imageUrl: string | null;
  stageCount: number;
  publishedAt: string | null;
  enrollment: {
    status: ProgressStatus;
    progressPercent: number;
    completedAt: string | null;
    lastAccessedAt: string | null;
  };
}

export interface LearningStagePublic {
  material?: {edition:number;download:boolean};
  id: number;
  stageKey: string;
  sortOrder: number;
  title: string;
  stageType: StageType;
  isRequired: boolean;
  blocks?: LessonBlock[];
  contentBody: string;
  estimatedMinutes: number | null;
  activityConfig: ActivityConfigPublic;
  latestResponse?: ActivityReceipt | null;
  isCompleted: boolean;
  isLocked: boolean;
  lockReason: string | null;
}

export interface LearningStageAdmin {
  id?: number;
  stageKey: string;
  sortOrder: number;
  title: string;
  stageType: StageType;
  isRequired: boolean;
  blocks?: LessonBlock[];
  contentBody: string;
  estimatedMinutes: number | null;
  activityConfig: ActivityConfigAdmin;
}

export interface WorksheetSubmissionState {
  id: number;
  responseText: string;
  actionPlan: string | null;
  status: 'draft' | 'submitted';
  submittedAt: string | null;
  updatedAt: string;
}

export interface EvaluationAttemptState {
  id: number;
  scorePercent: number;
  passed: boolean;
  attemptedAt: string;
}

export interface ModuleFeedbackState {
  id: number;
  rating: number;
  comment: string | null;
  submittedAt: string;
}

// Deltas for one request only. Stored module totals remain on completion.
export interface XpGranted {
  baseXp: number;
  bonusXp: number;
}

export interface ModuleCompletionSummary {
  completed: boolean;
  completedAt: string | null;
  awardedXp: number;
  bonusXp: number;
  streakUpdated: boolean;
  currentStreakWeeks: number;
  remainingRequirements: string[];
}

export interface ModuleDetailPayload {
  module: {
    id: number;
    code: string;
    title: string;
    summary: string | null;
    categoryId: number | null;
    categorySlug: string | null;
    categoryName: string | null;
    learningTier: LearningTier;
    competencyLevel: CompetencyLevel;
    navigationMode: NavigationMode;
    worksheetRequirement: WorksheetRequirement;
    worksheetPrompt: string | null;
    learningObjectives: string[];
    topics: string[];
    requiresWorksheet: boolean;
    requiresMandatoryEvaluation: boolean;
    evaluationPassingScore: number;
    feedbackIsMandatory: boolean;
    estimatedMinutes: number | null;
    baseXp: number;
    imageUrl: string | null;
    publishedAt: string | null;
  };
  stages: LearningStagePublic[];
  progress: {
    enrolled: boolean;
    lastStageKey: string | null;
    status: ProgressStatus;
    progressPercent: number;
    completedStages: string[];
    worksheetSubmitted: boolean;
    evaluationPassed: boolean;
    mandatoryRequirementsMet: boolean;
    feedbackSubmitted: boolean;
    startedAt: string | null;
    completedAt: string | null;
    lastAccessedAt: string | null;
  };
  worksheet: WorksheetSubmissionState | null;
  bestEvaluationScore: number | null;
  latestEvaluationAttempt: EvaluationAttemptState | null;
  feedback: ModuleFeedbackState | null;
  completion: ModuleCompletionSummary;
}

export interface EvaluationAttemptResult {
  attempt: EvaluationAttemptState;
  passingScore: number;
  totalQuestions: number;
  correctCount: number;
  moduleProgress: ModuleDetailPayload['progress'];
  completion: ModuleCompletionSummary;
}

export interface AdminModuleRow {
  revision: number;
  hasDraft: boolean;
  id: number;
  code: string;
  title: string;
  summary: string | null;
  categoryId: number | null;
  categorySlug: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  competencyLevel: CompetencyLevel;
  navigationMode: NavigationMode;
  worksheetRequirement: WorksheetRequirement;
  requiresMandatoryEvaluation: boolean;
  evaluationPassingScore: number;
  estimatedMinutes: number | null;
  topics: string[];
  status: ModuleStatus;
  stageCount: number;
  enrollmentCount: number;
  completionCount: number;
  publishedAt: string | null;
  updatedAt: string;
}

export interface MaterialRights {
  source: string;
  usage: string;
  confirmed: boolean;
  download: boolean;
}

export interface AdminModuleDetailPayload {
  rights?: MaterialRights;
  revision: number;
  hasDraft: boolean;
  id: number;
  code: string;
  title: string;
  summary: string | null;
  categoryId: number | null;
  categorySlug: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  competencyLevel: CompetencyLevel;
  navigationMode: NavigationMode;
  worksheetRequirement: WorksheetRequirement;
  worksheetPrompt: string | null;
  learningObjectives: string[];
  topics: string[];
  requiresWorksheet: boolean;
  requiresMandatoryEvaluation: boolean;
  evaluationPassingScore: number;
  feedbackIsMandatory: boolean;
  estimatedMinutes: number | null;
  imageUrl: string | null;
  status: ModuleStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  stages: LearningStageAdmin[];
}

export interface AdminModuleUpsertInput {
  rights?: MaterialRights;
  feedbackIsMandatory: boolean;
  code: string;
  title: string;
  summary?: string | null;
  categoryId: number | null;
  learningTier: LearningTier;
  competencyLevel: CompetencyLevel;
  navigationMode: NavigationMode;
  worksheetRequirement: WorksheetRequirement;
  worksheetPrompt?: string | null;
  learningObjectives: string[];
  topics?: string[];
  requiresMandatoryEvaluation: boolean;
  evaluationPassingScore: number;
  estimatedMinutes?: number | null;
  imageUrl?: string | null;
  stages: LearningStageAdmin[];
}

export const COMPETENCY_LEVEL_LABELS: Record<CompetencyLevel, string> = {
  L1: 'L1 Foundation & Basic Application',
  L2: 'L2 Independent Practitioner',
  L3: 'L3 Advanced Practitioner / Specialist',
  L4: 'L4 Expert / Strategic Authority',
};

export const LEARNING_TIER_LABELS: Record<LearningTier, string> = {
  light: 'Light',
  standard: 'Standard',
  extended: 'Extended',
};

export const NAVIGATION_MODE_LABELS: Record<NavigationMode, string> = {
  sequential: 'Sequential Learning',
  guided_flexible: 'Guided Flexible Learning',
  hybrid: 'Hybrid Navigation',
};

export const WORKSHEET_REQUIREMENT_LABELS: Record<WorksheetRequirement, string> = {
  none: 'No Worksheet',
  optional: 'Optional Worksheet',
  required: 'Required Worksheet',
};

// ---------------------------------------------------------------------------
// Employee My Learning & Notifications (Live PostgreSQL)
// ---------------------------------------------------------------------------

export interface MyLearningTierDistributionItem {
  tier: LearningTier;
  label: string;
  baseXp: number;
  completedModules: number;
  sharePercent: number;
  color: string;
}

export interface MyLearningRecordItem {
  moduleId: number;
  code: string;
  title: string;
  categoryName: string | null;
  learningTier: LearningTier;
  competencyLevel: CompetencyLevel;
  navigationMode: NavigationMode;
  status: ProgressStatus;
  progressPercent: number;
  completedStagesCount: number;
  requiredStagesCount: number;
  worksheetRequirement: WorksheetRequirement;
  worksheetStatus: 'none' | 'not_started' | 'draft' | 'submitted';
  worksheetUpdatedAt: string | null;
  requiresMandatoryEvaluation: boolean;
  hasEvaluationStage: boolean;
  evaluationAttemptsCount: number;
  evaluationPassed: boolean;
  bestEvaluationScore: number | null;
  latestEvaluationScore: number | null;
  latestEvaluationAt: string | null;
  awardedXp: number;
  bonusXp: number;
  eligibleBaseXp: number;
  startedAt: string | null;
  completedAt: string | null;
  lastAccessedAt: string | null;
}

export interface EmployeeMyLearningData {
  userId: number;
  counts: {
    totalEnrolled: number;
    inProgress: number;
    completed: number;
    worksheetsSubmitted: number;
    evaluationsAttempted: number;
  };
  distribution: MyLearningTierDistributionItem[];
  records: MyLearningRecordItem[];
  dataSource: 'postgresql';
  fetchedAt: string;
}

export interface EmployeeNotificationsData {
  userId: number;
  unreadCount: number;
  items: HomeNotificationItem[];
  dataSource: 'postgresql';
  fetchedAt: string;
}

// ---------------------------------------------------------------------------
// Knowledge Hub (Draft LMS 3.3.5 & 5.1–5.8)
// ---------------------------------------------------------------------------

export type KnowledgeContentFormat = 'article' | 'video' | 'pdf' | 'presentation';

export type KnowledgeResourceStatus = 'draft' | 'published' | 'archived';

export type KnowledgeUsageEventType = 'access' | 'download' | 'bookmark' | 'share';

export const KNOWLEDGE_CONTENT_FORMAT_LABELS: Record<KnowledgeContentFormat, string> = {
  article: 'Article',
  video: 'Video',
  pdf: 'PDF',
  presentation: 'Presentation',
};

export interface KnowledgePublicationChecklistDto {
  relevantAndUseful: boolean;
  standaloneComplete: boolean;
  accurateAndCurrent: boolean;
  clearLanguage: boolean;
  completeMetadata: boolean;
  clearUsageRights: boolean;
  accessAndDownloadConfigured: boolean;
  academyReviewedApproved: boolean;
}

export const KNOWLEDGE_PUBLICATION_CHECKLIST_ITEMS: ReadonlyArray<{
  key: keyof KnowledgePublicationChecklistDto;
  label: string;
}> = [
  { key: 'relevantAndUseful', label: 'The resource is relevant and useful.' },
  {
    key: 'standaloneComplete',
    label: 'Learners can use it without a specific module.',
  },
  {
    key: 'accurateAndCurrent',
    label: 'Information, data, procedures and references are accurate and current.',
  },
  { key: 'clearLanguage', label: 'The content is clear and easy to follow.' },
  {
    key: 'completeMetadata',
    label: 'Metadata includes the source and owner.',
  },
  {
    key: 'clearUsageRights',
    label: 'Usage and distribution rights are confirmed.',
  },
  {
    key: 'accessAndDownloadConfigured',
    label: 'Access, preview and download permissions are set.',
  },
  { key: 'academyReviewedApproved', label: 'Learning Academy has reviewed and approved this resource.' },
];

export const EMPTY_KNOWLEDGE_CHECKLIST: KnowledgePublicationChecklistDto = {
  relevantAndUseful: false,
  standaloneComplete: false,
  accurateAndCurrent: false,
  clearLanguage: false,
  completeMetadata: false,
  clearUsageRights: false,
  accessAndDownloadConfigured: false,
  academyReviewedApproved: false,
};

export interface KnowledgeResourceTypeSummary {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface KnowledgeCatalogItem {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  categorySlug: string | null;
  categoryName: string | null;
  resourceTypeId: number;
  resourceTypeSlug: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  topics: string[];
  authorSource: string;
  allowDownload: boolean;
  hasContentBody: boolean;
  hasResourceUrl: boolean;
  hasDownloadUrl: boolean;
  isBookmarked: boolean;
  bookmarkedAt: string | null;
  updatedAt: string;
}

export interface KnowledgeRelatedResourceSummary {
  id: number;
  title: string;
  categoryName: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
}

export interface KnowledgeRelatedModuleSummary {
  id: number;
  code: string;
  title: string;
  categoryName: string | null;
  competencyLevel: CompetencyLevel;
  learningTier: LearningTier;
}

export interface KnowledgeResourceDetail {
  edition?: number;
  practiceVideo?: { url: string; question: string; answer: string };
  id: number;
  title: string;
  description: string;
  categoryId: number;
  categorySlug: string | null;
  categoryName: string | null;
  resourceTypeId: number;
  resourceTypeSlug: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  topics: string[];
  authorSource: string;
  contentBody: string | null;
  resourceUrl: string | null;
  allowDownload: boolean;
  hasDownloadSource: boolean;
  isBookmarked: boolean;
  relatedResources: KnowledgeRelatedResourceSummary[];
  relatedModules: KnowledgeRelatedModuleSummary[];
}

export interface KnowledgeUsageCounts {
  accessCount: number;
  downloadCount: number;
  bookmarkCount: number;
  shareCount: number;
}

export interface AdminKnowledgeResourceRow {
  hasDraft?: boolean;
  revision?: number;
  id: number;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string | null;
  resourceTypeId: number;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  topics: string[];
  authorSource: string;
  contentOwnerId: number | null;
  contentOwnerName: string | null;
  accessRights: string | null;
  version: string | null;
  allowDownload: boolean;
  status: KnowledgeResourceStatus;
  publishDate: string | null;
  reviewDate: string | null;
  reviewedAt: string | null;
  checklistCompletedCount: number;
  checklistTotalCount: number;
  usage: KnowledgeUsageCounts;
  updatedAt: string;
}

export interface AdminKnowledgeResourceDetail extends AdminKnowledgeResourceRow {
  contentBody: string | null;
  resourceUrl: string | null;
  downloadUrl: string | null;
  publicationChecklist: KnowledgePublicationChecklistDto;
  relatedResourceIds: number[];
  relatedModuleIds: number[];
  createdAt: string;
}

export interface AdminKnowledgeUpsertInput {
  title: string;
  description: string;
  categoryId: number;
  resourceTypeId: number;
  contentFormat: KnowledgeContentFormat;
  topics: string[];
  authorSource: string;
  contentBody: string | null;
  resourceUrl: string | null;
  downloadUrl: string | null;
  allowDownload: boolean;
  contentOwnerId: number | null;
  accessRights: string | null;
  version: string | null;
  reviewDate: string | null;
  publicationChecklist: KnowledgePublicationChecklistDto;
  relatedResourceIds: number[];
  relatedModuleIds: number[];
}

export interface KnowledgeSavedResourceItem {
  resourceId: number;
  title: string;
  description: string;
  categoryName: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  topics: string[];
  authorSource: string;
  allowDownload: boolean;
  bookmarkedAt: string;
}

export interface KnowledgeAccessHistoryItem {
  eventId: number;
  resourceId: number;
  title: string;
  categoryName: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  eventType: KnowledgeUsageEventType;
  occurredAt: string;
}

export interface EmployeeKnowledgePersonalData {
  userId: number;
  savedResources: KnowledgeSavedResourceItem[];
  accessHistory: KnowledgeAccessHistoryItem[];
  dataSource: 'postgresql';
  fetchedAt: string;
}

// ---------------------------------------------------------------------------
// Learning Community (Draft LMS Workflow 3.3.6 — Zero XP / Separate from Knowledge Hub)
// ---------------------------------------------------------------------------

export type CommunityPostType = 'discussion' | 'question' | 'shared_resource' | 'shared_module';

export type CommunityModerationStatus = 'active' | 'hidden' | 'removed';

export type CommunityReportTargetType = 'post' | 'comment';

export type CommunityReportStatus = 'open' | 'action_taken' | 'dismissed';

export type CommunityFeedMode = 'latest' | 'for_you';

export const COMMUNITY_POST_TYPE_LABELS: Record<CommunityPostType, string> = {
  discussion: 'Discussion / Insight',
  question: 'Question',
  shared_resource: 'Shared Resource',
  shared_module: 'Shared Module',
};

export const COMMUNITY_REPORT_REASONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'inappropriate', label: 'Inappropriate or disrespectful content' },
  { value: 'spam', label: 'Spam or self-promotion' },
  { value: 'misleading', label: 'Inaccurate or misleading information' },
  { value: 'off_topic', label: 'Off-topic or irrelevant to learning' },
  { value: 'confidential', label: 'Contains confidential or sensitive information' },
  { value: 'other', label: 'Other concern' },
];

export interface CommunityAuthorSummary {
  id: number;
  fullName: string;
  avatarUrl: string | null;
  jobTitle: string | null;
  department: string | null;
}

export interface CommunitySharedResourcePreview {
  id: number;
  title: string;
  description: string;
  categoryName: string | null;
  resourceTypeName: string | null;
  contentFormat: KnowledgeContentFormat;
  authorSource: string;
}

export interface CommunitySharedModulePreview {
  id: number;
  code: string;
  title: string;
  summary: string | null;
  categoryName: string | null;
  learningTier: LearningTier;
  competencyLevel: CompetencyLevel;
  estimatedMinutes: number | null;
}

export interface CommunityPostItem {
  id: number;
  postType: CommunityPostType;
  title: string | null;
  body: string;
  categoryId: number | null;
  categoryName: string | null;
  author: CommunityAuthorSummary;
  sharedResourceId: number | null;
  sharedResource: CommunitySharedResourcePreview | null;
  sharedModuleId: number | null;
  sharedModule: CommunitySharedModulePreview | null;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  relevanceScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityCommentItem {
  id: number;
  postId: number;
  body: string;
  author: CommunityAuthorSummary;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityPostDetail extends CommunityPostItem {
  comments: CommunityCommentItem[];
}

export interface CreateCommunityPostInput {
  postType: CommunityPostType;
  title?: string | null;
  body: string;
  categoryId?: number | null;
  sharedResourceId?: number | null;
  sharedModuleId?: number | null;
}

export interface AdminCommunityReportItem {
  id: number;
  targetType: CommunityReportTargetType;
  postId: number | null;
  commentId: number | null;
  reason: string;
  details: string | null;
  status: CommunityReportStatus;
  resolutionNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  reporter: {
    id: number;
    fullName: string;
    email: string;
  };
  reviewer: {
    id: number;
    fullName: string;
    email: string;
  } | null;
  targetPost: {
    id: number;
    postType: CommunityPostType;
    title: string | null;
    body: string;
    status: CommunityModerationStatus;
    moderationReason: string | null;
    moderatedAt: string | null;
    authorName: string;
    authorEmail: string;
    createdAt: string;
  } | null;
  targetComment: {
    id: number;
    postId: number;
    body: string;
    status: CommunityModerationStatus;
    moderationReason: string | null;
    moderatedAt: string | null;
    authorName: string;
    authorEmail: string;
    createdAt: string;
  } | null;
}

// ---------------------------------------------------------------------------
// Persistent Learning Interests & AI Learning Companion (Draft LMS 3.3.7)
// ---------------------------------------------------------------------------

export type LearningInterestType = 'category' | 'topic';

export interface UserLearningInterestItem {
  id: number;
  interestType: LearningInterestType;
  categoryId: number | null;
  topic: string | null;
  label: string;
  isAvailableInPublished?: boolean;
  createdAt: string;
}

export const LEARNING_INTEREST_TOPIC_CATALOG: Record<
  'soft-skills' | 'supporting-technical-skills',
  readonly string[]
> = {
  'soft-skills': [
    'Communication',
    'Leadership',
    'Teamwork & Collaboration',
    'Problem Solving',
    'Critical Thinking',
    'Time Management',
    'Decision Making',
    'Conflict Management',
    'Adaptability',
    'Emotional Intelligence',
    'Presentation Skills',
    'Negotiation',
  ],
  'supporting-technical-skills': [
    'Digital Literacy',
    'Data Analysis',
    'Microsoft Excel',
    'Project Management Tools',
    'AI & Productivity Tools',
    'Cybersecurity Awareness',
    'Documentation & Reporting',
    'Data Visualization',
    'Technical Troubleshooting',
    'Process Improvement',
  ],
} as const;

export function topicMatchesText(topicKeyOrLabel: string, haystack: string): boolean {
  const topic = topicKeyOrLabel.trim().toLowerCase();
  const text = haystack.trim().toLowerCase();
  if (!topic || !text) return false;
  if (text.includes(topic)) return true;

  // Support compound predefined topics joined by '&' (e.g. "AI & Productivity Tools")
  if (topic.includes('&')) {
    const parts = topic
      .split('&')
      .map((p) => p.trim())
      .filter(Boolean);
    for (const part of parts) {
      if (part.length <= 3) {
        const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`\\b${escaped}\\b`, 'i').test(text)) return true;
      } else if (text.includes(part)) {
        return true;
      }
    }
  }
  return false;
}

export function normalizeTopicKeywords(
  raw: readonly string[],
  maxItems = 20,
  maxLen = 80,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const clean = item.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    const clipped = clean.slice(0, maxLen).trim();
    if (!clipped) continue;
    const key = clipped.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clipped);
    if (out.length >= maxItems) break;
  }
  return out;
}

export interface AvailableLearningInterestTopicOption {
  topic: string;
  label: string;
  categorySlug: string;
  categoryId: number | null;
  categoryName: string | null;
  sourceTypes?: Array<'module' | 'knowledge_resource'>;
}

export interface AvailableLearningInterestOptions {
  categories: Array<{
    id: number;
    slug: string;
    name: string;
    description: string | null;
  }>;
  topics: AvailableLearningInterestTopicOption[];
}

export interface UserLearningInterestsPayload {
  savedInterests: UserLearningInterestItem[];
  options: AvailableLearningInterestOptions;
}

export interface AdminAuthoringTopicSuggestion {
  topic: string;
  label: string;
  categorySlug: string | null;
  categoryId: number | null;
  categoryName: string | null;
  origin: 'predefined' | 'existing' | 'both';
}

export interface AdminAuthoringTopicsPayload {
  suggestions: AdminAuthoringTopicSuggestion[];
}

export type AiCompanionMode = 'advisor' | 'tutor' | 'ask_anything' | 'practice_partner';

export const AI_COMPANION_MODE_LABELS: Record<AiCompanionMode, string> = {
  advisor: 'Learning Advisor',
  tutor: 'Learning Tutor',
  ask_anything: 'Ask Anything',
  practice_partner: 'Practice Partner',
};

export interface AiSourceReference {
  sourceType: 'module' | 'knowledge_resource';
  sourceId: number;
  stageKey?: string | null;
  stageTitle?: string | null;
  title: string;
  code?: string | null;
  categoryName: string | null;
  contentFormat?: KnowledgeContentFormat | null;
  resourceTypeName?: string | null;
  estimatedMinutes?: number | null;
  excerpt?: string | null;
}

export interface AiGeneratedExample {
  title: string;
  content: string;
}

export interface AiPracticeFeedback {
  strengths: string[];
  areasToImprove: string[];
  suggestions?: string[];
  nextPrompt: string | null;
  isInformalFeedback: true;
}

export interface AiAdvisorRecommendationItem {
  itemType: 'module' | 'knowledge_resource';
  id: number;
  title: string;
  code?: string | null;
  categoryName: string | null;
  estimatedMinutes: number | null;
  contentFormat?: KnowledgeContentFormat | null;
  competencyLevel?: CompetencyLevel | null;
  reason: string;
  fitsAvailableTime: boolean | null;
}

export interface AiMessageMetadata {
  practiceFeedback?: AiPracticeFeedback | null;
  practiceStage?: 'scenario' | 'feedback_and_followup' | null;
  practiceRole?: string | null;
  practiceScenario?: string | null;
  practiceSourceKeys?: string[];
  recommendations?: AiAdvisorRecommendationItem[];
  availableMinutes?: number | null;
  temporaryNeed?: string | null;
  usedSavedInterests?: string[];
}

export interface AiMessageItem {
  id: number;
  conversationId: number;
  role: 'user' | 'assistant';
  content: string;
  sources: AiSourceReference[];
  aiGeneratedExamples: AiGeneratedExample[];
  insufficientSources: boolean;
  metadata: AiMessageMetadata;
  createdAt: string;
}

export interface AiConversationContextSummary {
  moduleId: number | null;
  moduleTitle: string | null;
  moduleCode: string | null;
  stageKey: string | null;
  stageTitle: string | null;
  resourceId: number | null;
  resourceTitle: string | null;
  resourceFormat: KnowledgeContentFormat | null;
}

export interface AiConversationSummary {
  id: number;
  mode: AiCompanionMode;
  title: string;
  context: AiConversationContextSummary;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AiConversationDetail extends AiConversationSummary {
  messages: AiMessageItem[];
}
