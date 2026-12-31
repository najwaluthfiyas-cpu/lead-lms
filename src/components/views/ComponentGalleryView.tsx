import { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, FolderOpen, RotateCcw } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { EmptyState, ErrorState, LoadingState } from '../ui/feedback';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

export default function ComponentGalleryView() {
  const firstTab = useRef<HTMLButtonElement>(null);
  const [tab, setTab] = useState('Content');
  const [done, setDone] = useState(false);
  const percent = done ? 100 : 50;
  function showExample() {
    setTab('Content');
    firstTab.current?.focus();
  }

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[3fr_2fr]">
      <section className="min-w-0" aria-label="Resource preview">
        <h2 className="mb-4 text-section font-bold">Display states</h2>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Display states" className="grid w-full grid-cols-4">
            {['Content', 'Loading', 'Empty', 'Error'].map(name => (
              <TabsTrigger ref={name === 'Content' ? firstTab : undefined} key={name} value={name} className="px-1">{name}</TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="Content" className="mt-4">
            <Card className="overflow-hidden">
              <div aria-hidden="true" className="flex h-32 items-end justify-center gap-3 bg-secondary px-6 pt-5 sm:h-40">
                {[34, 52, 42, 68, 57, 80, 95].map((height, i) => (
                  <span key={height} style={{ height: height + '%' }}
                    className={i === 6 ? 'w-10 rounded-t-md bg-primary' : 'w-10 rounded-t-md bg-accent/70'} />
                ))}
              </div>
              <div className="space-y-4 p-5 sm:p-7">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Badge variant="blue">Analysis</Badge> L2 · 20 min
                </div>
                <h3 className="text-lg font-bold">Sample · Reading Charts</h3>
                <p className="max-w-[72ch] text-base leading-[1.6]">Spot trends in weekly data and find the biggest change.</p>
                <div className="flex items-center gap-3">
                  <Progress value={percent} label="Resource progress" tone={done ? 'lime' : 'blue'} />
                  <span aria-live="polite" className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                    {done && <><CheckCircle2 className="size-4 text-success" /> Complete</>} {percent}%
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button disabled={done} onClick={() => setDone(true)}>Continue <ArrowRight className="size-4" /></Button>
                  <Button variant="outline" onClick={() => setDone(false)}><RotateCcw className="size-4" /> Reset</Button>
                </div>
              </div>
            </Card>
          </TabsContent>
          <TabsContent value="Loading"><Card><LoadingState /></Card></TabsContent>
          <TabsContent value="Empty">
            <EmptyState icon={FolderOpen} title="No resources yet" description="Open a sample resource to try it."
              action={<Button onClick={showExample}>Show example</Button>} />
          </TabsContent>
          <TabsContent value="Error"><ErrorState onRetry={showExample} /></TabsContent>
        </Tabs>
      </section>
      <section className="min-w-0" aria-label="Typography and buttons">
        <h2 className="mb-4 text-section font-bold">Type scale</h2>
        <Card className="divide-y px-5">
          {[
            ['28', 'Page title', 'font-display text-title font-bold'],
            ['22', 'Section title', 'font-display text-section font-bold'],
            ['18', 'Card title', 'font-display text-lg font-semibold'],
            ['16', 'Body text', 'text-base leading-[1.6]'],
            ['14', 'Caption', 'text-sm'],
            ['12', 'Short label', 'text-xs'],
          ].map(([size, label, style]) => (
            <div key={size} className="flex items-center justify-between gap-2 py-4">
              <span className={style}>{label}</span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{size} px</span>
            </div>
          ))}
        </Card>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button disabled>Download resource</Button>
          <span className="text-sm text-muted-foreground">Disabled button example</span>
        </div>
      </section>
    </div>
  );
}
