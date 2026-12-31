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
        <Button ref={trigger} variant="outline"><Sparkles aria-hidden size={16} />Tanya tutor</Button>
      </DialogTrigger>
      <DialogContent closeLabel="Tutup tutor"
        className="max-h-[85dvh] overflow-y-auto [overflow-wrap:anywhere] [&_button]:h-auto [&_button]:whitespace-normal [&>button]:size-11 [&>button]:p-3"
        onOpenAutoFocus={event => { event.preventDefault(); heading.current?.focus(); }}
        onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus({ preventScroll: true }); }}>
        <DialogTitle ref={heading} tabIndex={-1} className="mr-10">Learning Tutor</DialogTitle>
        <DialogDescription>{title}</DialogDescription>
        {enabled ? <Questions items={[
          { mode: 'tutor', title, question: 'Bagaimana memahami materi ini?',
            answer: hint || "Pilih satu istilah dari materi ini. Jelaskan dengan bahasamu sendiri lalu bandingkan dengan penjelasan di materi." },
          { mode: 'tutor', title, question: 'Bagaimana menguji pemahaman saya?',
            answer: 'Tutup bacaan sebentar. Sebutkan satu contoh penggunaan materi ini dalam pekerjaanmu, lalu periksa kembali bagian yang masih meragukan.' },
        ]} /> : <Unavailable />}
      </DialogContent>
    </Dialog>
  );
}
