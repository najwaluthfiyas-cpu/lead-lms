import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Search } from 'lucide-react';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../ui/dialog';
import { cn } from '../../lib/utils';
import { authFetch } from '../../lib/firebase';
import type { CatalogModuleItem } from '../../shared/types';
import type { AppRoute, NavItem } from './AppShell';

const shortcutLabel = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';

export function MenuSearch({ items, onSelect, onOpenModule }: {
  items: NavItem[];
  onOpenModule?: (id: number) => void;
  onSelect: (route: AppRoute) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const target = useRef<HTMLElement | null>(null);
  const term = open && onOpenModule ? query.trim() : '';
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{ term: string; modules?: CatalogModuleItem[] }>();
  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(async () => {
      try {
        const response = await authFetch('/api/learning/modules?' + new URLSearchParams({search:term}), {signal});
        if (!response.ok) throw new Error();
        const {modules} = await response.json();
        if (!Array.isArray(modules)) throw new Error();
        if (!signal.aborted) setResult({term, modules:modules.slice(0, 8)});
      } catch {
        if (!signal.aborted) setResult({term});
      }
    }, 180);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [term, attempt]);
  const current = term && term === result?.term ? result : undefined;
  const matches = [
    ...items.filter(({ label }) => label.toLowerCase().includes(query.trim().toLowerCase()))
      .map(item => ({...item, select:() => onSelect(item.id)})),
    ...(current?.modules ?? []).map(m=>({id:'module-'+m.id, icon:BookOpen,
      label:m.code+' · '+m.title, select:()=>onOpenModule?.(m.id)})),
  ];
  const active = matches[index];

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (document.querySelector('[role="dialog"], [role="menu"]')) return;
      target.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  function change(text: string) {
    if (text.trim() !== term) setResult(undefined);
    setQuery(text);
    setIndex(0);
  }

  function choose(item: typeof active) {
    setOpen(false);
    item.select();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Search menus" aria-keyshortcuts="Control+k Meta+k"
          className="@[36rem]:w-56 @[36rem]:justify-start @[36rem]:border @[36rem]:bg-background @[36rem]:px-3 text-muted-foreground">
          <Search className="size-5" />
          <span className="hidden @[36rem]:inline">Search menus</span>
          <kbd className="ml-auto hidden rounded border bg-card px-1.5 text-xs @[36rem]:inline">{shortcutLabel}</kbd>
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}
        className="max-h-[85dvh] overflow-y-auto p-4 sm:p-6 [&>button]:size-11 [&>button]:grid [&>button]:place-items-center [&>button]:top-2"
        onOpenAutoFocus={event => { event.preventDefault(); input.current?.focus(); }}
        onCloseAutoFocus={event => {
          change('');
          if (target.current?.isConnected && target.current !== document.body) {
            event.preventDefault();
            target.current.focus();
          }
          target.current = null;
        }}>
        <DialogTitle>Search menus</DialogTitle>
        <input ref={input} className="h-12 w-full rounded-md border bg-background px-3 outline-offset-2 focus:outline-accent"
          role="combobox" maxLength={120} aria-label={onOpenModule ? 'Menu or module name' : 'Menu name'} aria-expanded="true" aria-controls="menu-results"
          aria-activedescendant={active ? 'option-' + active.id : undefined}
          placeholder={onOpenModule ? 'Search menus or modules' : 'Type a menu name'} value={query} onChange={e => change(e.target.value)}
          onKeyDown={e => {
            if (!matches.length || e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' && active) choose(active);
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            e.preventDefault();
            const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
            setIndex(next);
            document.getElementById('option-' + matches[next].id)?.scrollIntoView({ block: 'nearest' });
          }} />
        <div id="menu-results" role="listbox" aria-label="Search results" className="max-h-[48dvh] overflow-y-auto">
          {matches.map(({ id, icon: Icon, label }, i) => (
            <button key={id} id={'option-' + id} role="option" aria-selected={index === i} tabIndex={-1}
              onClick={() => choose(matches[i])} onPointerMove={() => setIndex(i)}
              className={cn('flex w-full min-h-12 [overflow-wrap:anywhere] items-center gap-3 rounded-md px-3 text-left text-sm cursor-pointer',
                index === i && 'bg-secondary text-primary font-semibold')}>
              <Icon className="size-5 shrink-0" />{label}
              {index === i && <ArrowUpRight className="ml-auto size-4 shrink-0" />}
            </button>
          ))}
        </div>
        {term && !current && <p role="status">Searching modules…</p>}
        {current && !current.modules && <div role="alert">Could not load modules. <Button
          onClick={() => { setResult(undefined); retry(n=>n+1); input.current?.focus(); }}>Try again</Button></div>}
        {!active && (!term || current?.modules) && <div className="pb-3 text-center">
          <p role="status" className="mb-3">{onOpenModule ? 'No matching menus or modules' : 'No matching menus'}</p>
          <Button variant="outline" onClick={() => { change(''); input.current?.focus(); }}>Clear search</Button>
        </div>}
      </DialogContent>
    </Dialog>
  );
}
