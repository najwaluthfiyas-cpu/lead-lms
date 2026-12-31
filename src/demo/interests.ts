import { demoLearner, type DemoLearner } from '../lib/demoLearner';
import type { UserLearningInterestItem } from '../shared/types';
import { categories } from './catalog';

const saved = new Map<DemoLearner, UserLearningInterestItem[]>();

function selection(ids: number[]): UserLearningInterestItem[] {
  return categories.filter(category => ids.includes(category.id)).map(category => ({
    id: category.id, interestType: 'category', categoryId: category.id,
    topic: null, label: category.name, createdAt: new Date().toISOString(),
  }));
}

export function interests() {
  if (!saved.has(demoLearner)) saved.set(demoLearner, selection([categories[0].id]));
  return saved.get(demoLearner)!;
}

export function interestResponse(method: string, body: RequestInit['body']) {
  if (method === 'PUT') {
    try {
      const data = JSON.parse(String(body));
      const { categoryIds = [], topics = [] } = data;
      if (typeof data !== 'object' || Array.isArray(data) || !Array.isArray(categoryIds) ||
          categoryIds.length > 20 || categoryIds.some(id => !categories.some(c => c.id === id)) ||
          !Array.isArray(topics) || topics.length) throw new Error();
      saved.set(demoLearner, selection(categoryIds));
    } catch {
      return Response.json({ error: 'Check your interests and try again.' }, { status: 400 });
    }
  }
  return Response.json({ options: { categories, topics: [] }, savedInterests: interests() });
}
