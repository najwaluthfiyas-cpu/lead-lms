// Keep the hash path intact so App can still resolve the page and module.
export function withExploreSearch(url: URL, query: string): URL {
  const next = new URL(url.href);
  const search = query.trim();
  if (search) next.searchParams.set('search', search);
  else next.searchParams.delete('search');
  return next;
}

export function readExploreCategory(url: URL): string {
  return url.searchParams.get('category')?.trim() || 'all';
}

export function withExploreCategory(url: URL, category: string): URL {
  const next = new URL(url.href);
  const slug = category.trim();
  if (slug && slug !== 'all') next.searchParams.set('category', slug);
  else next.searchParams.delete('category');
  return next;
}

export const options = {
  level: { all: 'All levels', L1: 'L1', L2: 'L2', L3: 'L3', L4: 'L4' },
  duration: { all: 'Any duration', short: '≤ 15 min', medium: '16–30 min', long: '> 30 min' },
  mode: { all: 'All navigation modes', sequential: 'Sequential Learning', guided_flexible: 'Guided Flexible Learning', hybrid: 'Hybrid Navigation' },
  tier: { all: 'All tiers', light: 'Light', standard: 'Standard', extended: 'Extended' },
  sort: { all: 'Catalog order', title: 'Title A–Z', time: 'Shortest first', xp: 'Highest XP' },
} as const;

export const optionKeys = Object.keys(options) as (keyof typeof options)[];

export function readExplore(url: URL) {
  function choice<K extends keyof typeof options>(key: K) {
    const value = url.searchParams.get(key);
    return (value && Object.hasOwn(options[key], value) ? value : 'all') as keyof typeof options[K] & string;
  }
  return {
    search: url.searchParams.get('search') ?? '', category: readExploreCategory(url),
    level: choice('level'), duration: choice('duration'), mode: choice('mode'),
    tier: choice('tier'), sort: choice('sort'),
  };
}

export type ExploreFilters = ReturnType<typeof readExplore>;
export const defaults: ExploreFilters = { search: '', category: 'all', level: 'all', duration: 'all', mode: 'all', tier: 'all', sort: 'all' };

export function withExplore(url: URL, filters: ExploreFilters): URL {
  const next = withExploreCategory(withExploreSearch(url, filters.search), filters.category);
  for (const key of optionKeys) {
    if (filters[key] === 'all') next.searchParams.delete(key);
    else next.searchParams.set(key, filters[key]);
  }
  return next;
}
