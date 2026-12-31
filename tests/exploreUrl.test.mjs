import assert from 'node:assert/strict';
import test from 'node:test';
import { withExploreSearch } from '../src/lib/exploreUrl.ts';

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
