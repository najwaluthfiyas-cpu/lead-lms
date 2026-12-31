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
