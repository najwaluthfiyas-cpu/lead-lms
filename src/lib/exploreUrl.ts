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
  level: { all: 'Semua level', L1: 'L1', L2: 'L2', L3: 'L3', L4: 'L4' },
  duration: { all: 'Semua durasi', short: '≤ 15 menit', medium: '16–30 menit', long: '> 30 menit' },
  mode: { all: 'Semua cara', sequential: 'Berurutan', guided_flexible: 'Fleksibel terpandu', hybrid: 'Gabungan' },
  tier: { all: 'Semua beban', light: 'Ringan', standard: 'Standar', extended: 'Intensif' },
  sort: { all: 'Urutan katalog', title: 'Judul A–Z', time: 'Tersingkat', xp: 'XP tertinggi' },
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
