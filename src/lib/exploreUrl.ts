// Keep the hash path intact so App can still resolve the page and module.
export function withExploreSearch(url: URL, query: string): URL {
  const next = new URL(url.href);
  const search = query.trim();
  if (search) next.searchParams.set('search', search);
  else next.searchParams.delete('search');
  return next;
}
