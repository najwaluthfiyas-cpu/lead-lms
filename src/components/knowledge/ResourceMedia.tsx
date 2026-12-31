import { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { KnowledgeResourceDetail } from '@/src/shared/types';

export function sourceUrl(value: string | null) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url : null;
}

export function ResourceMedia({ item }: { item: KnowledgeResourceDetail }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const source = sourceUrl(item.resourceUrl);
  const practice = item.practiceVideo && new URL(item.practiceVideo.url, location.href).origin === location.origin
    ? item.practiceVideo : undefined;
  const direct = source && /\.(mp4|webm)$/i.test(source.pathname) ? source.href : null;
  const video = item.contentFormat === 'video' && (practice?.url || direct);

  return (
    <div className="space-y-3">
      {video && (
        <div className="space-y-2">
          {practice && <p className="text-sm font-semibold">LEAD practice · 14 seconds · No audio</p>}
          {failed ? (
            <div role="alert">
              <p>Could not load the video. {practice ? 'Read the exercise below.' : 'Try opening the source.'}</p>
              <Button variant="outline" onClick={() => setFailed(false)}>Try again</Button>
            </div>
          ) : playing ? (
            <video controls autoPlay playsInline aria-label={item.title}
              className="aspect-video w-full rounded-lg bg-primary" src={video}
              onLoadedMetadata={(event) => event.currentTarget.focus()}
              onError={() => setFailed(true)} />
          ) : (
            <Button className="w-full" onClick={() => setPlaying(true)}>
              <Play aria-hidden /> {practice ? 'Play practice video' : 'Play video'}
            </Button>
          )}
          {practice && (
            <details lang="id">
              <summary lang="en-US" className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Exercise transcript</summary>
              <p>{practice.question}</p>
              <p className="mt-2">{practice.answer}</p>
            </details>
          )}
        </div>
      )}
      {source ? (
        <Button asChild variant={video ? 'outline' : 'default'} className="h-auto max-w-full whitespace-normal">
          <a href={source.href} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden className="size-4 shrink-0" />
            Open source in a new tab
          </a>
        </Button>
      ) : item.resourceUrl && <p role="alert">Source link unavailable.</p>}
    </div>
  );
}
