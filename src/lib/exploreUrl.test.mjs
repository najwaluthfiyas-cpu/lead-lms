import assert from 'node:assert/strict';
import test from 'node:test';
import { defaults, readExplore, withExplore, readExploreCategory, withExploreCategory, withExploreSearch } from './exploreUrl.ts';

test('search survives sharing without changing the original URL', () => {
  const original = new URL('https://example.org/lead-lms/#/explore');
  const result = withExploreSearch(original, '  Grafik & biaya + 50% #é  ');
  const shared = new URL(result.href);
  assert.equal(shared.searchParams.get('search'), 'Grafik & biaya + 50% #é');
  assert.equal(shared.hash, '#/explore');
  assert.equal(original.search, '');
});

test('replace duplicate searches and clear only search on blank input', () => {
  const url = new URL('https://example.org/lead-lms/?level=L2&search=a&search=b#/explore/module/2');
  const changed = withExploreSearch(url, 'Waktu');
  assert.deepEqual(changed.searchParams.getAll('search'), ['Waktu']);
  assert.equal(withExploreSearch(changed, '  ').href, 'https://example.org/lead-lms/?level=L2#/explore/module/2');
});

test('clearing the last filter restores the plain route', () => {
  const url = new URL('https://example.org/lead-lms/?search=Grafik#/explore');
  assert.equal(withExploreSearch(url, '').href, 'https://example.org/lead-lms/#/explore');
});

test('filter-like text in a shared search cannot change the selected level', () => {
  const url = new URL('https://example.org/lead-lms/?level=L2#/explore');
  const query = 'Grafik&level=L4';
  const shared = new URL(withExploreSearch(url, query).href);
  assert.equal(shared.searchParams.get('search'), query);
  assert.deepEqual(shared.searchParams.getAll('level'), ['L2']);
});

test('category survives sharing and resets without losing the search or route', () => {
  const original = new URL('https://example.org/lead-lms/?search=Waktu#/explore');
  const shared = new URL(withExploreCategory(original, 'soft-skills').href);
  assert.equal(readExploreCategory(shared), 'soft-skills');
  assert.equal(shared.searchParams.get('category'), 'soft-skills');
  const reset = withExploreCategory(shared, 'all');
  assert.equal(readExploreCategory(reset), 'all');
  assert.equal(reset.href, original.href);
});

test('all filters survive sharing, reset independently and leave unrelated parameters alone', () => {
  const url = new URL('https://example.org/?keep=yes#/explore');
  const filters = { search: 'Grafik', category: 'supporting-technical-skills', level: 'L2',
    duration: 'medium', mode: 'sequential', tier: 'standard', sort: 'title' };
  const shared = new URL(withExplore(url, filters).href);
  assert.deepEqual(readExplore(shared), filters);
  for (const key of Object.keys(filters)) {
    const changed = { ...filters, [key]: defaults[key] };
    assert.deepEqual(readExplore(withExplore(shared, changed)), changed);
  }
  assert.equal(withExplore(shared, defaults).href, url.href);
  assert.deepEqual(readExplore(new URL('https://example.org/?mode=constructor&duration=bad&level=L5')), defaults);
});
