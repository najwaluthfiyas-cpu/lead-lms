import { CheckCircle2, Circle, Lock, List } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Progress } from '../ui/progress';
import { options } from '@/src/lib/exploreUrl';
import { cn } from '@/src/lib/utils';
import type { RoomDetail } from '@/src/lib/roomTypes';

type Props = {
  detail: RoomDetail;
  current: number;
  choose: (index: number) => void;
  busy: boolean;
};

function Steps({ detail, current, choose, busy }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {options.mode[detail.module.navigationMode]} · {detail.progress.progressPercent}%
      </p>
      <Progress value={detail.progress.progressPercent} label="Kemajuan modul" />
      <ol className="space-y-1 text-sm">
        {detail.stages.map((s, index) => {
          const Icon = s.isLocked ? Lock : s.isCompleted ? CheckCircle2 : Circle;
          return (
            <li key={s.stageKey}>
              <button disabled={busy || s.isLocked} aria-current={current === index ? 'step' : undefined}
                onClick={() => choose(index)} className={cn('flex min-h-12 w-full items-start gap-2 rounded-md p-3 text-left',
                  'enabled:cursor-pointer enabled:hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
                  current === index && 'bg-secondary font-bold text-primary', s.isLocked && 'text-muted-foreground')}>
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  <span className="sr-only">{s.isLocked ? 'Terkunci' : s.isCompleted ? 'Selesai' : 'Terbuka'} · </span>
                  {index + 1}. {s.title}
                  {s.isLocked && <span className="mt-1 block text-xs">{s.lockReason}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function Sidebar(props: Props) {
  return (
    <Card className="hidden space-y-2 p-4 @[46rem]:block">
      <h2 className="text-lg font-bold text-primary">Tahap belajar</h2>
      <Steps {...props} />
    </Card>
  );
}

export function Drawer(props: Props) {
  const [open, setOpen] = useState(false);
  const pending = useRef<number | null>(null);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="@[46rem]:hidden" variant="outline"><List aria-hidden size={18} />Daftar tahap</Button>
      </DialogTrigger>
      <DialogContent className="left-auto right-0 top-0 block h-dvh w-full max-w-sm translate-x-0 translate-y-0 space-y-4 overflow-y-auto rounded-none p-5 [overflow-wrap:anywhere] [&>button]:grid [&>button]:size-11 [&>button]:place-items-center"
        onCloseAutoFocus={event => {
          if (pending.current !== null) {
            event.preventDefault();
            props.choose(pending.current);
            pending.current = null;
          }
        }}>
        <DialogTitle className="mr-12 pt-2">Tahap belajar</DialogTitle>
        <DialogDescription>{props.detail.module.title}</DialogDescription>
        <Steps {...props} choose={i => {
          pending.current = i;
          setOpen(false);
        }} />
      </DialogContent>
    </Dialog>
  );
}
