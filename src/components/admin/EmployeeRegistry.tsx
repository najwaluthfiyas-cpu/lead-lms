import { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { updatePeople } from '../../lib/demoActions';
import { checkRows, header, previewCsv, type RecordSummary, type Registration } from '../../lib/registry';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { EmptyState } from '../ui/feedback';
import { Input } from '../ui/input';

interface Props {
  records: RecordSummary[];
  onChange: (records: RecordSummary[]) => void;
}

const dialogStyle = 'max-h-[90dvh] overflow-y-auto text-sm [overflow-wrap:anywhere] [&>button.absolute]:size-11 [&_h2]:pr-10';
const example = [header, 'EX-21,Nila (Contoh),nila@example.invalid', 'EX-11,Mika (Contoh),mika@example.invalid',
  'EX-22,Sora (Contoh),missing-email'].join('\n');

function RegisterDialog({ records, onChange, bulk }: Props & { bulk: boolean }) {
  const [open, setOpen] = useState(false);
  const [csv, setCsv] = useState('');
  const [preview, showPreview] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const fileVersion = useRef(0);
  const [reading, setReading] = useState(false);
  const result = preview ? previewCsv(csv, records) : { rows: [], error: '' };
  const valid = result.rows.filter(row => row.status === 'Valid');
  const title = bulk ? 'Import CSV' : 'Register employee';

  function reset(text = '') {
    fileVersion.current++;
    setReading(false);
    setCsv(text);
    showPreview(false);
    setError('');
    if (file.current) file.current.value = '';
  }

  async function readFile(source?: File) {
    const version = ++fileVersion.current;
    setError('');
    showPreview(false);
    setCsv('');
    setReading(!!source);
    if (!source) return;
    try {
      const text = await source.text();
      if (version === fileVersion.current) setCsv(text);
    } catch {
      if (version === fileVersion.current) setError('Could not read this file. Choose it again or paste the CSV.');
    } finally {
      if (version === fileVersion.current) setReading(false);
    }
  }

  async function register(items: Registration[]) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const snapshot = await updatePeople({ kind: 'register', records: items });
      if (!snapshot.registry) throw new Error('Refresh the registry.');
      onChange(snapshot.registry);
      reset();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check your entries and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={next => {
    if (!busy) { reset(); setOpen(next); }
  }}>
    <DialogTrigger asChild><Button variant={bulk ? 'outline' : 'default'}>{title}</Button></DialogTrigger>
    <DialogContent className={dialogStyle}>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>Use fictional names and @example.invalid addresses only. This adds sample records without creating accounts.</DialogDescription>
      {bulk ? <>
        <label>Choose a sample CSV file
          <input ref={file} className="block min-h-11 w-full min-w-0 text-xs file:mr-2 file:min-h-11 file:rounded-md file:bg-secondary file:px-2"
            type="file" accept=".csv,text/csv" onChange={e => void readFile(e.target.files?.[0])} />
        </label>
        <label>CSV text
          <textarea className="mt-1 block w-full rounded-md border p-2 font-mono text-xs" rows={5}
            value={csv} onChange={e => reset(e.target.value)} placeholder={header} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => reset(example)}>Use sample CSV</Button>
          <Button variant={preview ? 'outline' : 'default'} disabled={reading || busy} onClick={() => {
            setError(''); showPreview(true);
          }}>Preview rows</Button>
        </div>
        {reading && <p role="status">Reading file…</p>}
        {preview && result.rows.length > 0 && <>
          <p role="status">{valid.length} valid · {result.rows.filter(row => row.status === 'Duplicate').length} duplicate · {result.rows.filter(row => row.status === 'Invalid').length} invalid</p>
          <ol className="divide-y">
            {result.rows.map(({ line, record, status, message }) => <li key={line} className="py-2">
              <strong>Row {line} · {status}</strong>
              <p>{[record.employeeCode, record.fullName, record.email].filter(Boolean).join(' · ')}</p>
              <p className="text-muted-foreground">{message}</p>
            </li>)}
          </ol>
          <Button disabled={busy || !valid.length} onClick={() => void register(valid.map(row => row.record))}>
            Import valid rows ({valid.length})
          </Button>
        </>}
      </> : <form className="grid gap-4" noValidate onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const [row] = checkRows([{ employeeCode: String(data.get('code')), fullName: String(data.get('name')),
          email: String(data.get('email')) }], records);
        if (row.status !== 'Valid') return setError(row.message);
        void register([row.record]);
      }}>
        <label>Employee ID<Input className="h-11" name="code" required autoComplete="off" /></label>
        <label>Full name<Input className="h-11" name="name" required autoComplete="off" /></label>
        <label>Email<Input className="h-11" type="email" name="email" required autoComplete="off" /></label>
        <Button disabled={busy}>Add record</Button>
      </form>}
      {(error || result.error) && <p role="alert" className="text-destructive">{error || result.error}</p>}
    </DialogContent>
  </Dialog>;
}

export function ProgressDialog({ item }: { item: RecordSummary }) {
  return <Dialog>
    <DialogTrigger asChild><Button variant="outline" aria-label={'View progress for ' + item.fullName}>View progress</Button></DialogTrigger>
    <DialogContent className={dialogStyle}>
      <DialogTitle className="leading-tight">{item.fullName}</DialogTitle>
      <DialogDescription>Sample learning progress · {item.employeeCode}</DialogDescription>
      <dl className="divide-y">{[['Completed modules', item.completedModules], ['In progress', item.inProgressModules],
        ['Total XP', item.totalXp.toLocaleString('en-US')]].map(([label, value]) =>
        <div className="flex justify-between gap-2 py-3" key={label}>
          <dt>{label}</dt><dd className="font-semibold">{value}</dd>
        </div>)}</dl>
    </DialogContent>
  </Dialog>;
}

export function EmployeeRegistry({ initial }: { initial: RecordSummary[] }) {
  const [records, setRecords] = useState(initial);
  const [query, search] = useState('');
  const [notice, announce] = useState('');
  const input = useRef<HTMLInputElement>(null);
  function onChange(next: RecordSummary[]) {
    announce('Added to the sample registry: ' + (next.length - records.length) + '.');
    setRecords(next);
    search('');
  }
  const results = records.filter(item => [item.employeeCode, item.fullName, item.email].join(' ')
    .toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-[22px] font-bold text-primary">Employee registry</h2>
      <div className="flex flex-wrap gap-2">
        <RegisterDialog records={records} onChange={onChange} bulk={false} />
        <RegisterDialog records={records} onChange={onChange} bulk />
      </div>
    </div>
    <label className="block">Search by name, ID, or email
      <Input className="mt-1 h-11" type="search" ref={input} value={query} onChange={e => { search(e.target.value); announce(''); }} />
    </label>
    <p role="status">{notice} {results.length} of {records.length} records</p>
    {results.length ? <Card className="divide-y">{results.map(item => <article key={item.employeeCode}
      className="flex flex-wrap items-center justify-between gap-3 p-5">
      <div className="min-w-0"><h3 className="font-semibold">{item.fullName}</h3>
        <p className="text-muted-foreground">{item.employeeCode} · {item.email}</p></div>
      <ProgressDialog item={item} />
    </article>)}</Card> : <EmptyState icon={Search} title="No matching records"
      description="Try another search or register a sample employee."
      action={<Button onClick={() => { search(''); input.current?.focus(); }}>Clear search</Button>} />}
  </>;
}
