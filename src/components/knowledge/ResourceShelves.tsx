import { useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, BookOpen, FileText, Film, MessageCircleQuestion, Presentation } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';
import type { KnowledgeCatalogItem, KnowledgeResourceDetail } from '@/src/shared/types';

export function ResourceCover({ item }: { item: KnowledgeCatalogItem | KnowledgeResourceDetail }) {
  const [failed, setFailed] = useState(false);
  const image = 'thumbnailUrl' in item && typeof item.thumbnailUrl === 'string' && item.thumbnailUrl;
  const Icon = item.resourceTypeName === 'E-book' ? BookOpen
    : item.resourceTypeName === 'FAQ' ? MessageCircleQuestion
    : item.contentFormat === 'video' ? Film
    : item.contentFormat === 'presentation' ? Presentation : FileText;
  return (
    <div className="relative h-24 overflow-hidden rounded-lg bg-primary text-primary-foreground">
      {image && !failed && <img src={image} alt="" width={320} height={100} loading="lazy"
        onError={() => setFailed(true)} className="size-full object-cover" />}
      <Icon aria-hidden className="absolute bottom-3 left-3 size-9 rounded-md bg-primary p-1" />
    </div>
  );
}

interface ShelfProps {
  ordered?: boolean;
  resources: KnowledgeCatalogItem[];
  listView: boolean;
  busyId: number | null;
  onBookmark: (id: number, saved: boolean) => void;
  onOpen: (id: number, trigger: HTMLButtonElement) => void;
}

export function ResourceShelves({ ordered, resources, listView, busyId, onBookmark, onOpen }: ShelfProps) {
  const shelves = new Map<number, KnowledgeCatalogItem[]>();
  for (const item of resources) {
    const shelf = shelves.get(ordered ? 0 : item.resourceTypeId);
    if (shelf) shelf.push(item);
    else shelves.set(ordered ? 0 : item.resourceTypeId, [item]);
  }

  return (
    <div className="space-y-9">
      {Array.from(shelves, ([id, items]) => (
        <section key={id} aria-labelledby={`shelf-${id}`}>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h3 id={`shelf-${id}`} className="font-display text-xl font-bold text-primary">
              {ordered ? 'Results' : items[0].resourceTypeName || 'Other resources'}
            </h3>
            <span className="text-sm text-muted-foreground">{items.length} {items.length === 1 ? 'resource' : 'resources'}</span>
          </div>
          <div className={cn('grid', listView ? 'grid-cols-1 gap-2'
            : 'grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4')}>
            {items.map((item) => (
              <Card key={item.id} className={cn('relative min-w-0 p-4 focus-within:border-brand-blue hover:border-brand-blue',
                listView ? 'grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center' : 'flex flex-col gap-3')}>
                {!listView && <ResourceCover item={item} />}
                <div className={cn('min-w-0 space-y-1', listView ? 'pr-12 sm:pr-0' : 'flex-1')}>
                  <p className="text-xs font-medium text-muted-foreground">
                    {ordered && item.resourceTypeName+' · '}{item.categoryName} · {item.authorSource}
                  </p>
                  <h4 className="font-display text-base font-bold leading-snug text-foreground [overflow-wrap:anywhere]">
                    {item.title}
                  </h4>
                  {!listView && <p className="text-sm text-muted-foreground">{item.description}</p>}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button variant="outline" size="icon" aria-pressed={item.isBookmarked}
                    aria-label={`${item.isBookmarked ? 'Remove from Saved' : 'Save'} · ${item.title}`}
                    aria-disabled={busyId !== null}
                    className={cn('z-10', listView && 'absolute top-3 right-3 sm:static',
                      item.isBookmarked && 'bg-secondary text-primary')}
                    onClick={() => onBookmark(item.id, item.isBookmarked)}>
                    {item.isBookmarked ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-brand-blue-ink after:absolute after:inset-0"
                    aria-label={`Open resource ${item.title}`}
                    onClick={(event) => onOpen(item.id, event.currentTarget)}>
                    Open resource <ArrowRight aria-hidden />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
