import { FileText, Image, PlayCircle } from 'lucide-react';
import { blocksOf, safeMedia } from '../../shared/lesson';
import type { LearningStageAdmin } from '../../shared/types';

export function LessonBlocks({stage}: {stage:Pick<LearningStageAdmin,'blocks'|'contentBody'>}) {
  return <div className="max-w-[72ch] space-y-3 whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere]">
    {blocksOf(stage).map((block,i)=>{
      if ('url' in block) {
        const Icon = block.type==='image' ? Image : block.type==='document' ? FileText : PlayCircle;
        return <div key={i} className="flex items-start gap-3 rounded-xl border bg-muted/40 p-3">
          <Icon aria-hidden className="mt-1 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="font-semibold">{block.text}</p>
            <span className="text-sm text-muted-foreground">Sample {block.type} · Preview only</span>
            {safeMedia(block.type,block.url) && <p className="text-sm">{block.url}</p>}
          </div>
        </div>;
      }
      if (block.type==='callout') return <aside key={i} className="rounded-lg bg-brand-blue-soft p-4 text-primary">
        <strong>Important</strong><p>{block.text}</p></aside>;
      if (block.type==='activity') return <p key={i} className="font-semibold text-primary">{block.text}</p>;
      return <p key={i}>{'style' in block && block.style==='bold' ? <strong>{block.text}</strong> :
        'style' in block && block.style==='italic' ? <em>{block.text}</em> : block.text}</p>;
    })}
  </div>;
}
