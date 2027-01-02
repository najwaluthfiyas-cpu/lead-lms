import { baseXp } from '../shared/levels';
import { demoLearner, type DemoLearner } from '../lib/demoLearner';
import { practiceVideos } from './knowledge/practice';
import { enrollmentFor } from './progress';
import { lessons, moduleDetail } from './lessons';
import { kinds, sources } from './sources';
import type {
  CatalogModuleItem, KnowledgeAccessHistoryItem, KnowledgeCatalogItem, KnowledgeResourceDetail, KnowledgeContentFormat, KnowledgeResourceTypeSummary,
  ModuleCategorySummary, LearningTier, CompetencyLevel, NavigationMode,
} from '../shared/types';

export const categories: ModuleCategorySummary[] = ['Supporting Technical Skills', 'Soft Skills'].map((name, i) => ({
  id: i + 1, name, slug: name.toLowerCase().replaceAll(' ', '-'), description: null, sortOrder: i,
}));
const publishedAt = new Date().toISOString();

function moduleItem(id: number, title: string, summary: string, category: ModuleCategorySummary,
  learningTier: LearningTier, competencyLevel: CompetencyLevel, navigationMode: NavigationMode): CatalogModuleItem {
  return {
    id, code: 'M' + String(id).padStart(2, '0'), title: 'Sample ' + title, summary,
    categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
    learningTier, competencyLevel, navigationMode, worksheetRequirement: 'none',
    requiresWorksheet: false, requiresMandatoryEvaluation: Boolean(lessons[id]), feedbackIsMandatory: false,
    estimatedMinutes: { light: 10, standard: 20, extended: 40 }[learningTier],
    baseXp: baseXp[learningTier],
    imageUrl: cover(id), stageCount: lessons[id] ? 6 : 4, publishedAt,
    get enrollment(): CatalogModuleItem['enrollment'] {
      return enrollmentFor(id, this.stageCount);
    },
  };
}
const [analysis, communication] = categories;
export const modules = [
  moduleItem(1, 'Reading Charts', 'Spot trends in weekly data.', analysis, 'standard', 'L2', 'sequential'),
  moduleItem(2, 'Writing Reports', 'Turn findings into a concise report.', communication, 'standard', 'L2', 'hybrid'),
  moduleItem(3, 'Time Management', 'Set priorities for the day.', communication, 'standard', 'L1', 'sequential'),
  moduleItem(4, 'Data Validation', 'Trace inconsistent numbers to their source.', analysis, 'extended', 'L4', 'guided_flexible'),
  moduleItem(5, 'Giving Feedback', 'Practice a team review conversation.', communication, 'light', 'L1', 'guided_flexible'),
  moduleItem(6, 'Effective Meetings', 'Set an agenda and plan follow-up.', communication, 'extended', 'L3', 'hybrid'),
  moduleItem(7, 'Clear Tables', 'Separate column headings, units and values.', analysis, 'light', 'L1', 'guided_flexible'),
  moduleItem(8, 'Summarizing Data', 'Choose a range and create a pivot table.', analysis, 'standard', 'L2', 'hybrid'),
  moduleItem(9, 'Accessible Presentations', 'Check contrast and alternative text on slides.', analysis, 'standard', 'L3', 'sequential'),
  moduleItem(10, 'Auditing Reports', 'Compare totals with source data and explain differences.', analysis, 'extended', 'L4', 'hybrid'),
  moduleItem(11, 'Active Listening', 'Restate the main point before offering advice.', communication, 'light', 'L1', 'guided_flexible'),
  moduleItem(12, 'Leading Change', 'Plan how to communicate when teams have different priorities.', communication, 'extended', 'L4', 'sequential'),
];

const resourceTypes: KnowledgeResourceTypeSummary[] = kinds.map((name, i) => ({
  id: i + 1, slug: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, description: name, sortOrder: i,
}));

// Ilustrasi geometris lokal di atas warna token kartu. Tanpa permintaan ke penerbit.
function cover(id: number) {
  const x = 50 + (id * 47 % 210);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100">
    <g fill="none" stroke="white" stroke-width="2" opacity=".6">
      <circle cx="${x}" cy="50" r="36"/><circle cx="${x}" cy="50" r="25"/>
      <path d="M0 80 L${x} 25 L320 75 M0 100 L${x} 45 L320 95"/>
    </g><circle cx="${x}" cy="25" r="6" fill="white"/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

export const materials = sources.map(([id, type, field, level, language, provider, topic,
  title, summary, url, checkedAt, license = null, format]) => {
  const category = field === 'technical' ? analysis : communication;
  const kind = resourceTypes[kinds.indexOf(type)];
  const contentFormat: KnowledgeContentFormat = format ?? (type === 'Video' ? 'video'
    : type === 'Presentation & Training Materials' ? 'presentation' : 'article');
  const thumbnailUrl = type === 'FAQ' ? null : cover(id);
  const item: KnowledgeCatalogItem = {
    id, title: (type === 'FAQ' ? 'Sample FAQ · ' : 'Sample · ') + title, description: summary,
    categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
    resourceTypeId: kind.id, resourceTypeSlug: kind.slug, resourceTypeName: type,
    contentFormat, topics: [topic], authorSource: provider, allowDownload: false,
    hasContentBody: false, hasResourceUrl: true, hasDownloadUrl: false, isBookmarked: false,
    bookmarkedAt: null, updatedAt: publishedAt,
  };
  const bookmarks = new Map<DemoLearner, string>();
  return { ...item,
    get isBookmarked() { return bookmarks.has(demoLearner); },
    get bookmarkedAt() { return bookmarks.get(demoLearner) ?? null; },
    set bookmarkedAt(date: string | null) {
      if (date) bookmarks.set(demoLearner, date);
      else bookmarks.delete(demoLearner);
    },
    level, language, checkedAt, license, url, thumbnailUrl,
    thumbnailSource: thumbnailUrl ? 'Project illustration' : 'Article icon' };
});

const recent = new Map<DemoLearner, KnowledgeAccessHistoryItem[]>();
let eventId = 0;

export function recentResources() {
  return recent.get(demoLearner) ?? [];
}

export function catalogResponse({ pathname, searchParams: params }: URL, method: string) {
  const bookmark = pathname.match(/^\/api\/knowledge\/resources\/(\d+)\/bookmark$/);
  if (bookmark && (method === 'POST' || method === 'DELETE')) {
    const item = materials.find(r => r.id === Number(bookmark[1]));
    if (!item) return Response.json({ error: 'Resource not found. Choose another resource.' }, { status: 404 });
    item.bookmarkedAt = method === 'POST' ? new Date().toISOString() : null;
    return Response.json({ isBookmarked: item.isBookmarked });
  }
  if (method !== 'GET') return;
  const learning = pathname.match(/^\/api\/learning\/modules\/(\d+)$/);
  if (learning) {
    const item = modules.find(m => m.id === Number(learning[1]));
    const detail = item && moduleDetail(item);
    if (detail) return Response.json({ detail });
  }
  const detail = pathname.match(/^\/api\/knowledge\/resources\/(\d+)$/);
  if (detail) {
    const item = materials.find(entry => entry.id === Number(detail[1]));
    if (!item) return Response.json({ error: 'Demo resource not found. Choose another resource.' }, { status: 404 });
    const resource: KnowledgeResourceDetail = {
      practiceVideo: practiceVideos[item.id],
      ...item, contentBody: null, resourceUrl: item.url, hasDownloadSource: false,
      relatedResources: [], relatedModules: [],
    };
    const { id, title, categoryName, resourceTypeName, contentFormat } = item;
    recent.set(demoLearner, [
      { eventId: ++eventId, resourceId: id, title, categoryName, resourceTypeName, contentFormat,
        eventType: 'access', occurredAt: new Date().toISOString() },
      ...recentResources().filter(entry => entry.resourceId !== id),
    ]);
    return Response.json({ resource });
  }
  const matches = (key: string, value: string | null) => !params.has(key) || params.get(key) === value;
  const query = params.get('search')?.trim().toLowerCase() ?? '';
  const contains = (...fields: (string | null)[]) => fields.join(' ').toLowerCase().includes(query);
  switch (pathname) {
    case '/api/learning/categories':
    case '/api/knowledge/categories':
      return Response.json({ categories });
    case '/api/learning/modules':
      return Response.json({ modules: modules.filter(m =>
        matches('category', m.categorySlug) && matches('competencyLevel', m.competencyLevel) &&
        matches('learningTier', m.learningTier) && matches('navigationMode', m.navigationMode) &&
        contains(m.title, m.code, m.summary, lessons[m.id]?.topic ?? null)) });
    case '/api/knowledge/resource-types':
      return Response.json({ resourceTypes });
    case '/api/knowledge/topics':
      return Response.json({ topics: [...new Set(materials.flatMap(r => r.topics))] });
    case '/api/knowledge/resources':
      return Response.json({ resources: materials.filter(r =>
        matches('category', r.categorySlug) && matches('resourceType', r.resourceTypeSlug) &&
        matches('format', r.contentFormat) && matches('bookmarked', String(r.isBookmarked)) &&
        r.topics.some(t => matches('topic', t)) &&
        contains(r.title, r.description, r.authorSource, r.contentFormat, r.resourceTypeName, ...r.topics)) });
  }
}
