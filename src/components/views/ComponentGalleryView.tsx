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
  const [tab, setTab] = useState('Isi');
  const [done, setDone] = useState(false);
  const percent = done ? 100 : 50;
  function showExample() {
    setTab('Isi');
    firstTab.current?.focus();
  }

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[3fr_2fr]">
      <section className="min-w-0" aria-label="Pratinjau materi">
        <h2 className="mb-4 text-section font-bold">Keadaan tampilan</h2>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Keadaan tampilan" className="grid w-full grid-cols-4">
            {['Isi', 'Memuat', 'Kosong', 'Gagal'].map(name => (
              <TabsTrigger ref={name === 'Isi' ? firstTab : undefined} key={name} value={name} className="px-1">{name}</TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="Isi" className="mt-4">
            <Card className="overflow-hidden">
              <div aria-hidden="true" className="flex h-32 items-end justify-center gap-3 bg-secondary px-6 pt-5 sm:h-40">
                {[34, 52, 42, 68, 57, 80, 95].map((height, i) => (
                  <span key={height} style={{ height: height + '%' }}
                    className={i === 6 ? 'w-10 rounded-t-md bg-primary' : 'w-10 rounded-t-md bg-accent/70'} />
                ))}
              </div>
              <div className="space-y-4 p-5 sm:p-7">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Badge variant="blue">Analisis</Badge> L2 · 20 menit
                </div>
                <h3 className="text-lg font-bold">Contoh Membaca Grafik</h3>
                <p className="max-w-[72ch] text-base leading-[1.6]">Kenali tren dari data mingguan dan temukan perubahan terbesar.</p>
                <div className="flex items-center gap-3">
                  <Progress value={percent} label="Progres materi" tone={done ? 'lime' : 'blue'} />
                  <span aria-live="polite" className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                    {done && <><CheckCircle2 className="size-4 text-success" /> Selesai</>} {percent}%
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button disabled={done} onClick={() => setDone(true)}>Lanjutkan <ArrowRight className="size-4" /></Button>
                  <Button variant="outline" onClick={() => setDone(false)}><RotateCcw className="size-4" /> Atur ulang</Button>
                </div>
              </div>
            </Card>
          </TabsContent>
          <TabsContent value="Memuat"><Card><LoadingState /></Card></TabsContent>
          <TabsContent value="Kosong">
            <EmptyState icon={FolderOpen} title="Belum ada materi" description="Buka contoh untuk mencoba satu materi."
              action={<Button onClick={showExample}>Lihat contoh</Button>} />
          </TabsContent>
          <TabsContent value="Gagal"><ErrorState onRetry={showExample} /></TabsContent>
        </Tabs>
      </section>
      <section className="min-w-0" aria-label="Tipografi dan tombol">
        <h2 className="mb-4 text-section font-bold">Skala huruf</h2>
        <Card className="divide-y px-5">
          {[
            ['28', 'Judul halaman', 'font-display text-title font-bold'],
            ['22', 'Judul bagian', 'font-display text-section font-bold'],
            ['18', 'Judul kartu', 'font-display text-lg font-semibold'],
            ['16', 'Isi bacaan', 'text-base leading-[1.6]'],
            ['14', 'Keterangan materi', 'text-sm'],
            ['12', 'Label singkat', 'text-xs'],
          ].map(([size, label, style]) => (
            <div key={size} className="flex items-center justify-between gap-2 py-4">
              <span className={style}>{label}</span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{size} px</span>
            </div>
          ))}
        </Card>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button disabled>Unduh materi</Button>
          <span className="text-sm text-muted-foreground">Contoh tombol nonaktif</span>
        </div>
      </section>
    </div>
  );
}
