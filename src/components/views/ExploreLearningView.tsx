import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, RefreshCw, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { LoadingState } from '@/src/components/ui/feedback';
import { Progress } from '@/src/components/ui/progress';
import { authFetch, isDemo } from '@/src/lib/firebase';
import { defaults, options, optionKeys, readExplore, withExplore, type ExploreFilters } from '@/src/lib/exploreUrl';
import type { CatalogModuleItem, ModuleCategorySummary } from '@/src/shared/types';

function catalogUrl(filters: ExploreFilters) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.level !== 'all') params.set('competencyLevel', filters.level);
  if (filters.tier !== 'all') params.set('learningTier', filters.tier);
  if (filters.mode !== 'all') params.set('navigationMode', filters.mode);
  return '/api/learning/modules' + (params.size ? '?' + params : '');
}

function selectModules(items: CatalogModuleItem[], { duration, sort }: ExploreFilters) {
  const result = items.filter(({ estimatedMinutes: time }) => {
    if (duration === 'all') return true;
    if (time === null) return false;
    return duration === 'short' ? time <= 15 : duration === 'medium' ? time > 15 && time <= 30 : time > 30;
  });
  if (sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title, 'en-US'));
  if (sort === 'time') result.sort((a, b) => (a.estimatedMinutes ?? Infinity) - (b.estimatedMinutes ?? Infinity));
  if (sort === 'xp') result.sort((a, b) => b.baseXp - a.baseXp);
  return result;
}

const labels = { level: 'Level', duration: 'Duration', mode: 'Navigation', tier: 'Learning tier', sort: 'Sort by' };
const status = { not_started: 'Not started', in_progress: 'In progress', completed: 'Complete' };

function ModuleCard({ item, open }: { item: CatalogModuleItem; open: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <button id={'module-' + item.id} onClick={open} type="button"
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-left hover:border-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 cursor-pointer scroll-my-32">
      <span className="relative grid h-24 w-full place-items-center bg-primary text-primary-foreground">
        {item.imageUrl && !item.imageUrl.startsWith('https://example.invalid/') && !failed ?
          <img src={item.imageUrl} width={320} height={100} loading="lazy" alt=""
            onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" /> :
          <BookOpen aria-hidden />}
        <span className="absolute left-3 top-3 rounded-md bg-card px-2 py-1 text-xs font-bold text-primary">{item.code}</span>
      </span>
      <span className="flex w-full min-w-0 flex-1 flex-col gap-2 p-5 text-sm text-muted-foreground [overflow-wrap:anywhere]">
        <span className="text-xs font-semibold text-brand-blue-ink">{item.categoryName} · {item.competencyLevel}</span>
        <span className="font-display text-lg font-bold text-primary">{item.title}</span>
        <span>{item.summary}</span>
        <span className="mt-auto pt-2 font-semibold text-foreground">
          {item.estimatedMinutes === null ? 'Duration unavailable' : item.estimatedMinutes + ' min'} · {item.stageCount} stages · {item.baseXp} XP
        </span>
        <span>{options.mode[item.navigationMode]} · {options.tier[item.learningTier]}</span>
        <Progress size="sm" value={item.enrollment.progressPercent} label={'Progress ' + item.code} />
        <span className="flex items-center justify-between gap-1 text-primary">
          {status[item.enrollment.status]} · {item.enrollment.progressPercent}% <ArrowRight size={18} aria-hidden />
        </span>
      </span>
    </button>
  );
}

export function ExploreLearningView({ onOpenModule, onCreateModule }: {
  onOpenModule: (id: number) => void;
  onCreateModule?: () => void;
}) {
  const [filters, setFilters] = useState(() => readExplore(new URL(location.href)));
  const [categories, setCategories] = useState<ModuleCategorySummary[]>([]);
  const [categoryError, setCategoryError] = useState(false);
  const [items, setItems] = useState<CatalogModuleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  const restore = useRef(history.state?.exploreCard);
  const search = useRef<HTMLInputElement>(null);
  const endpoint = catalogUrl(filters);

  useEffect(() => {
    const back = () => setFilters(readExplore(new URL(location.href)));
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  useEffect(() => {
    let active = true;
    setCategoryError(false);
    async function load() {
      try {
        const response = await authFetch('/api/learning/categories');
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.categories)) throw new Error();
        if (active) setCategories(data.categories);
      } catch {
        if (active) setCategoryError(true);
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    const timer = window.setTimeout(async () => {
      try {
        const response = await authFetch(endpoint);
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.modules)) throw new Error();
        if (active) setItems(data.modules);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [endpoint, attempt]);

  useLayoutEffect(() => {
    const saved = restore.current;
    if (!saved || loading || error) return;
    const card = document.getElementById('module-' + saved.id);
    if (card) {
      card.focus({ preventScroll: true });
      window.scrollTo(0, saved.y);
    } else search.current?.focus();
    restore.current = null;
  }, [loading, error]);

  function update(change: Partial<ExploreFilters>) {
    const next = { ...filters, ...change };
    restore.current = null;
    history.replaceState({ ...history.state, exploreCard: null }, '', withExplore(new URL(location.href), next));
    setFilters(next);
  }

  function open(id: number) {
    history.replaceState({ ...history.state, exploreCard: { id, y: window.scrollY } }, '');
    onOpenModule(id);
  }

  const modules = selectModules(items, filters);
  const active = (Object.keys(defaults) as (keyof ExploreFilters)[]).filter(key => defaults[key] !== filters[key]);
  const reset = () => { update(defaults); search.current?.focus(); };

  return (
    <section aria-label="Explore Learning" className="space-y-4 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-brand-blue-ink">Module catalog{isDemo && ' · Demo'}</p>
          <h1 className="font-display text-2xl font-bold text-primary">Explore Learning</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" aria-label="Reload catalog" onClick={() => retry(n => n + 1)} disabled={loading}>
            <RefreshCw size={16} aria-hidden />
          </Button>
        </div>
      </div>
      <div className="@container space-y-3 rounded-2xl border border-border bg-card p-4">
        <Input ref={search} maxLength={120} type="search" aria-label="Search modules" placeholder="Search titles, codes or topics"
          className="h-11 text-base focus-visible:ring-brand-blue" value={filters.search} onChange={e => update({ search: e.target.value })} />
        {categoryError && <div role="alert">Categories unavailable. <Button onClick={() => retry(n=>n+1)}>Try again</Button></div>}
        <select className="h-11 w-full rounded-lg border border-input bg-card px-2 text-sm focus-visible:ring-2 focus-visible:ring-brand-blue @[32rem]:hidden"
          aria-label="Category" value={filters.category} onChange={e => update({ category: e.target.value })}>
          <option value="all">All categories</option>
          {categories.map(cat => <option key={cat.slug} value={cat.slug}>{cat.name}</option>)}
        </select>
        <div role="group" aria-label="Category" className="hidden flex-wrap gap-2 @[32rem]:flex">
          {[{ slug: 'all', name: 'All categories' }, ...categories].map(({ slug, name }) => (
            <Button key={slug} variant={filters.category === slug ? 'blue' : 'outline'}
              className="h-auto max-w-full whitespace-normal [overflow-wrap:anywhere]" aria-pressed={filters.category === slug}
              onClick={() => update({ category: slug })}>{name}</Button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 @[18rem]:grid-cols-2 @[32rem]:grid-cols-3 @[57rem]:grid-cols-5">
          {optionKeys.map(key => (
            <label key={key} className="min-w-0 text-sm font-semibold [&:nth-child(3)]:col-span-full @[32rem]:[&:nth-child(3)]:col-span-1">
              {labels[key]}
              <select value={filters[key]} onChange={e => update({ [key]: e.target.value })}
                className="mt-1 block h-11 w-full rounded-lg border border-input bg-card px-1 text-sm font-normal focus-visible:ring-2 focus-visible:ring-brand-blue">
                {Object.entries(options[key]).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          ))}
        </div>
        {!!active.length && <div className="flex flex-wrap gap-2">
          {active.map(key => (
            <Button key={key} variant="outline" size="sm" className="h-auto max-w-full whitespace-normal [overflow-wrap:anywhere]"
              onClick={() => { update({ [key]: defaults[key] }); search.current?.focus(); }}>
              <X size={14} aria-hidden className="shrink-0" />
              Clear {key === 'search' ? 'search' : key === 'category' ? 'category' : labels[key].toLowerCase()}
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={reset}>Reset all</Button>
        </div>}
      </div>
      {loading ? <LoadingState label="Loading modules…" rows={3} /> : error ?
        <div role="alert">Could not load the catalog. <Button onClick={() => retry(n => n + 1)}>Try again</Button></div> :
        <>
          <p role="status" className="font-semibold text-primary">{modules.length} module{modules.length === 1 ? '' : 's'} found</p>
          {!modules.length && <p>Try a shorter search or remove a filter.</p>}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {modules.map(item => <ModuleCard key={item.id} item={item} open={() => open(item.id)} />)}
          </div>
        </>}
      {onCreateModule && <Button variant="outline" onClick={onCreateModule}>Create module</Button>}
    </section>
  );
}
