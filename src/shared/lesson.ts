import type { LessonBlock, LearningStageAdmin } from './types.ts';

export function blocksOf(stage: Pick<LearningStageAdmin, 'contentBody' | 'blocks'>): LessonBlock[] {
  return stage.blocks ?? (stage.contentBody ? [{ type: 'text', text: stage.contentBody }] : []);
}

// Reserved Sample links only pending approval. Never load third-party frames.
export function safeMedia(type: string, value: string) {
  try {
    const url = new URL(value);
    if (url.href !== value || url.origin !== 'https://example.invalid' || url.username || url.password ||
      url.search || url.hash || !/^\/[a-z0-9_-]+\.[a-z0-9]+$/i.test(url.pathname)) return false;
    if (type === 'video') return /\.mp4$/i.test(value);
    if (type === 'image') return /\.(png|jpg|webp)$/i.test(value);
    return type === 'document' && /\.pdf$/i.test(value);
  } catch { return false; }
}
