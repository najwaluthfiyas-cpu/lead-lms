// Jalankan dengan bun src/demo/check.ts
import { strict as assert } from 'node:assert';
import { materials, catalogResponse, modules } from './catalog';
import { kinds } from './sources';

import { lessons } from './lessons';
import { posts, notifications } from './community';
import { readFileSync } from 'node:fs';

const references = readFileSync(new URL('../../docs/SUMBER-CONTOH.md', import.meta.url), 'utf8');
const links = new Map([...references.matchAll(/^\| (\d+) \| \[.+?\]\((https:\/\/[^)]+)\)/gm)]
  .map(match => [Number(match[1]), match[2]]));
assert.equal(links.size, materials.length);
assert.equal(kinds.length, 8);

function unique(values: (number | string)[], name: string) {
  assert.equal(new Set(values).size, values.length, name + ' ganda');
}
unique(materials.map(m => m.id), 'ID materi');
unique(materials.map(m => m.url), 'URL');
for (const m of materials) {
  assert.equal(links.get(m.id), m.url, m.title);
  assert(m.description.length <= 160 && m.description.trim() && m.title.startsWith('Sample '), m.title);
  assert(new URL(m.url).protocol === 'https:' && m.checkedAt && m.authorSource);
  if (m.resourceTypeName !== 'FAQ') assert(m.thumbnailUrl?.startsWith('data:image/svg+xml,'));
  const detail = catalogResponse(new URL('/api/knowledge/resources/' + m.id, 'https://localhost'), 'GET');
  const { resource } = await detail!.json();
  assert.equal(resource.resourceUrl, m.url);
  assert.equal(Boolean(resource.practiceVideo), m.contentFormat === 'video', m.title);
  if (resource.practiceVideo) {
    const { question, answer, url } = resource.practiceVideo;
    assert(question && answer && url.endsWith('/' + m.id + '.webm'));
    assert.equal(readFileSync(new URL(url)).readUInt32BE(0), 0x1a45dfa3);
  }
}
for (const kind of kinds) {
  const rows = materials.filter(m => m.resourceTypeName === kind);
  console.log(kind, rows.length, 'Bahasa Indonesia', rows.filter(m => m.language === 'id').length);
  assert(rows.length >= 10, kind);
  assert(rows.filter(m => m.language === 'id').length >= 3, kind);
  assert.equal(rows.filter(m => m.categorySlug === 'soft-skills').length * 2, rows.length, kind);
}

unique(modules.map(m => m.id), 'ID modul');
unique(modules.map(m => m.code), 'Kode modul');
for (const slug of ['supporting-technical-skills', 'soft-skills']) {
  const group = modules.filter(m => m.categorySlug === slug);
  assert.equal(group.length, 6);
  assert.equal(new Set(group.map(m => m.competencyLevel)).size, 4);
  assert.equal(new Set(group.map(m => m.navigationMode)).size, 3);
  assert(group.every(m => m.imageUrl?.startsWith('data:image/svg+xml,')));
}

const questions = Object.values(lessons).flatMap(l => l ? [l.check, l.scenario, ...l.evaluation] : []);
unique(questions.map(q => q.id), 'ID soal');
assert(Object.keys(lessons).length >= 2);
for (const [id, lesson] of Object.entries(lessons)) {
  assert(lesson, 'Isi modul ' + id);
  const response = catalogResponse(new URL('/api/learning/modules/' + id, 'https://localhost'), 'GET');
  const { detail } = await response!.json();
  const stages: { id: number, contentBody: string, practice?: { kind: string }, estimatedMinutes: number }[] = detail.stages;
  unique(stages.map(s => s.id), 'ID tahap');
  assert.equal(stages.length, detail.module.stageCount);
  assert(stages.every(s => s.contentBody.trim()));
  assert.equal(stages.reduce((sum, s) => sum + s.estimatedMinutes, 0), detail.module.estimatedMinutes);
  assert.deepEqual(stages.flatMap(s => s.practice ? [s.practice.kind] : []),
    ['knowledge_check', 'matching', 'sequencing', 'scenario']);
  assert(lesson.evaluation.length >= 5 && !JSON.stringify(detail).includes('correctIndex'));
  assert(lesson.pairs.length >= 2 && lesson.order.length >= 2);
}
for (const q of questions) assert(q.options[q.correctIndex] && q.explanation.trim());

unique(posts.map(p => p.id), 'ID diskusi');
unique(notifications.map(n => n.id), 'ID notifikasi');
assert.equal(posts.length, 8);
assert.equal(notifications.length, 10);
assert(posts.every(p => p.author.fullName.endsWith(' (Sample)') && p.body.trim()));
assert(notifications.every(n => n.title.startsWith('Sample · ') && n.body.trim()));

import { selectDemoLearner } from '../lib/demoLearner';
import { learningRecord } from './index';

for (const [state, xp, count, level] of [
  ['new', 0, 0, 'New Learner'], ['finished', 1250, 12, 'Dedicated Learner'], ['learning', 100, 1, 'Explorer'],
] as const) {
  selectDemoLearner(state);
  const { dashboard, summary } = learningRecord();
  assert.equal(dashboard.gamification.totalXp, xp);
  assert.equal(dashboard.gamification.level.current?.title, level);
  assert.equal(summary.totalXp, xp);
  assert.equal(summary.completedModules, count);
  assert.equal(dashboard.snapshot.completedTotal, count);
  assert.equal(dashboard.continueLearning.length, state === 'learning' ? 1 : 0);
  assert.equal(summary.recentXpTransactions.reduce((n, tx) => n + tx.xpDelta, 0), xp);
  for (const id of [1, 2]) {
    const response = catalogResponse(new URL('/api/learning/modules/' + id, 'https://localhost'), 'GET');
    const { detail } = await response!.json();
    assert.equal(detail.progress.progressPercent, state === 'finished' ? 100 : state === 'learning' && id === 1 ? 50 : 0);
    assert.equal(detail.completion.awardedXp, state === 'finished' ? 100 : 0);
  }
  assert.equal(learningRecord().summary.totalXp, xp);
  console.log(state, xp, 'XP', count, 'modul selesai');
}

for (const item of modules) {
  const response = catalogResponse(new URL('/api/learning/modules/' + item.id, 'https://localhost'), 'GET');
  const { detail } = await response!.json();
  assert.equal(detail.progress.status, item.enrollment.status);
  assert.equal(detail.stages.length, item.stageCount);
  assert.equal(detail.completion.awardedXp, item.enrollment.status === 'completed' ? item.baseXp : 0);
  assert(detail.module.learningObjectives.length > 0);
  assert.equal(detail.stages.reduce((n: number, s: { estimatedMinutes: number }) => n + s.estimatedMinutes, 0), item.estimatedMinutes);
  assert.equal(detail.stages.filter((s: { isLocked: boolean }) => s.isLocked).length,
    item.id === 1 ? 2 : item.id === 3 || item.navigationMode === 'guided_flexible' ? 0 : item.navigationMode === 'hybrid' ? 1 : 3);
}
