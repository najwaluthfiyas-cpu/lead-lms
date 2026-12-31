import { useState } from 'react';
import { authFetch, isDemo } from '@/src/lib/firebase';
import { canAccessEmployeeWorkspace, ROLE_LABELS, type AuthUserProfile, type UserLearningInterestsPayload } from '@/src/shared/types';
import { Achievements } from '../learning/Achievements';
import { dashboardFor, readEmployee, useEmployeeData } from '../learning/data';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ErrorState, LoadingState } from '../ui/feedback';

function validate(data: UserLearningInterestsPayload) {
  if (!Array.isArray(data?.savedInterests) || !Array.isArray(data.options?.categories) ||
      !Array.isArray(data.options.topics)) throw new Error();
  return data;
}

async function loadProfile(userId: number, signal: AbortSignal) {
  const [dashboard, interests] = await Promise.all([
    dashboardFor(userId, signal),
    readEmployee<UserLearningInterestsPayload>('learning-interests', signal),
  ]);
  return { dashboard, interests: validate(interests) };
}

function selection({ savedInterests }: UserLearningInterestsPayload) {
  return new Set(savedInterests.map(item => item.interestType === 'category'
    ? 'category:' + item.categoryId : 'topic:' + item.topic));
}

function Interests({ initial }: { initial: UserLearningInterestsPayload }) {
  const [data, setData] = useState(initial);
  const [selected, setSelected] = useState(() => selection(initial));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const saving = status === 'saving';
  const choices = new Map<string, string>();
  for (const category of data.options.categories) choices.set('category:' + category.id, category.name);
  for (const topic of data.options.topics) choices.set('topic:' + topic.topic, topic.label);
  // Pertahankan minat lama yang tidak lagi terbit hingga peserta melepasnya.
  for (const item of data.savedInterests) {
    const key = item.categoryId != null && item.interestType === 'category'
      ? 'category:' + item.categoryId : 'topic:' + item.topic;
    if (!choices.has(key)) choices.set(key, item.label + ' (tidak tersedia)');
  }

  const categoryIds = [...selected].filter(key => key.startsWith('category:')).map(key => Number(key.slice(9)));
  const topics = [...selected].filter(key => key.startsWith('topic:')).map(key => key.slice(6));
  const overLimit = categoryIds.length > 20 || topics.length > 40;
  async function save() {
    if (saving || overLimit) return;
    setStatus('saving');
    try {
      const response = await authFetch('/api/employee/learning-interests', {
        method: 'PUT', body: JSON.stringify({ categoryIds, topics }),
      });
      if (!response.ok) throw new Error();
      const updated = validate(await response.json());
      setSelected(selection(updated));
      setData(updated);
      setStatus('saved');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <Card className="space-y-3 p-5">
      <h2 className="text-lg font-bold text-primary">Minat belajar</h2>
      {choices.size ? (
        <>
          <fieldset disabled={saving}>
            <legend className="text-sm text-muted-foreground">Pilih minatmu atau hapus centang untuk melepasnya.</legend>
            <div className="mt-2 grid gap-2 @[38rem]:grid-cols-2">
              {[...choices].map(([key, label]) => (
                <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm has-checked:border-brand-blue has-checked:bg-secondary">
                  <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={selected.has(key)}
                    onChange={() => {
                      const next = new Set(selected);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      setSelected(next);
                      setStatus('idle');
                    }} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {!selected.size && <p className="text-sm">Belum ada pilihan. Menyimpan akan mengosongkan minat.</p>}
          {isDemo && <p className="text-sm text-muted-foreground">Minat contoh direset saat halaman dimuat ulang.</p>}
          {overLimit && <p role="alert">Pilih maksimal 20 kategori dan 40 topik.</p>}
          {status === 'failed' && <p role="alert">Minat belum tersimpan. Periksa koneksi dan coba lagi.</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Button className="h-auto max-w-full whitespace-normal" disabled={saving || overLimit} onClick={save}>
              {saving ? 'Menyimpan…' : status === 'failed' ? 'Coba lagi' : 'Simpan minat'}
            </Button>
            <span role="status" className="text-sm">{status === 'saved' && 'Minat tersimpan.'}</span>
          </div>
        </>
      ) : <p>Belum ada pilihan minat. Periksa lagi setelah materi diterbitkan.</p>}
    </Card>
  );
}

function LearningProfile({ userId }: { userId: number }) {
  const { data, failed, retry } = useEmployeeData(userId, loadProfile);
  if (failed) return <ErrorState onRetry={retry} />;
  if (!data) return <LoadingState label="Memuat minat dan pencapaian…" />;
  return (
    <>
      <Interests initial={data.interests} />
      <Achievements data={data.dashboard} />
    </>
  );
}

export function ProfileView({ user }: { user: AuthUserProfile }) {
  return (
    <div className="@container space-y-6 [overflow-wrap:anywhere]">
      <h1 className="font-display text-[28px] font-bold text-primary">Profile</h1>
      <Card className="space-y-3 p-5">
        <h2 className="text-lg font-bold text-primary">{user.fullName}</h2>
        <dl className="grid gap-3 text-sm @[38rem]:grid-cols-3">
          {[
            ['Departemen', user.department], ['Jabatan', user.jobTitle],
            ['Peran', user.roles.map(role => ROLE_LABELS[role]).join(', ')],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold">{value || 'Belum diisi'}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted-foreground">Departemen dan jabatan hanya bisa diubah oleh admin.</p>
      </Card>
      {canAccessEmployeeWorkspace(user.roles) && <LearningProfile userId={user.id} />}
    </div>
  );
}
