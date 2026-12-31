import { useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Questions, Unavailable, useExamples } from './Examples';

export function ContextualTutorDrawer({ title, hint, open, onOpenChange }: {
  title: string;
  hint?: string | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { enabled } = useExamples();
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button lang="en-US" ref={trigger} variant="outline"><Sparkles aria-hidden size={16} />Ask the tutor</Button>
      </DialogTrigger>
      <DialogContent lang="en-US" closeLabel="Close tutor"
        className="max-h-[85dvh] overflow-y-auto [overflow-wrap:anywhere] [&_button]:h-auto [&_button]:whitespace-normal [&>button]:size-11 [&>button]:p-3"
        onOpenAutoFocus={event => { event.preventDefault(); heading.current?.focus(); }}
        onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus({ preventScroll: true }); }}>
        <DialogTitle ref={heading} tabIndex={-1} className="mr-10">Learning Tutor</DialogTitle>
        <DialogDescription lang="id">{title}</DialogDescription>
        {enabled ? <Questions items={[
          { mode: 'tutor', title, question: 'What should I focus on?',
            answer: hint || "Pick one term from this resource. Explain it in your own words, then compare your explanation with the original." },
          { mode: 'tutor', title, question: 'How can I check my understanding?',
            answer: 'Look away from the material. Describe one way to apply it at work, then review any parts you’re unsure about.' },
        ]} /> : <Unavailable />}
      </DialogContent>
    </Dialog>
  );
}
