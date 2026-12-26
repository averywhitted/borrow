import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATALOG } from '../data/catalog';
import { coverSvg, fitTitle } from '../lib/cover';
import { genresIn, listNearby, matches, mixNeighbors } from '../lib/browse';
import { createCoverFinder, parseCover } from '../services/covers';
import { getNeighbor, NEIGHBORS } from '../store/neighbors';
import { books, shelf } from '../store/shelf';
import answer from './fixtures/google-books.json';

test('every listing points at a real book and a real person', () => {
  for (const c of shelf.get()) {
    assert.ok(CATALOG.some((b) => b.id === c.bookId), c.bookId);
    assert.ok(c.ownerId === 'me' || getNeighbor(c.ownerId), c.ownerId);
  }
});

test('nearby books: inside the walk, one entry each, nearest lender', () => {
  const list = listNearby(shelf.get(), books.get(), NEIGHBORS, { maxWalk: 12, available: () => true });
  assert.ok(list.every((l) => l.neighbor.walk <= 12));
  assert.equal(new Set(list.map((l) => l.book.id)).size, list.length);
  assert.equal(list.find((l) => l.book.id === 'life-of-pi')?.neighbor.id, 'jaydon');
  assert.equal(listNearby(shelf.get(), books.get(), NEIGHBORS, { maxWalk: 5, available: () => true }).length, 0);
  assert.equal(new Set(mixNeighbors(list).slice(0, 4).map((l) => l.neighbor.id)).size, 4);
  for (const g of genresIn(list)) assert.ok(list.some((l) => l.book.genres.includes(g)));
  assert.ok(list.some((l) => matches(l, 'priya')) && list.some((l) => matches(l, 'WEIR')) && !list.some((l) => matches(l, 'zzz')));
});

test('titles break between words and fit the cover', () => {
  assert.deepEqual(fitTitle('Life of Pi').lines, ['Life', 'of Pi']);
  for (const title of [...CATALOG.map((b) => b.title), 'Supercalifragilisticexpialidocious', 'A Very Long Title That Goes On and On Until Nobody Can Remember How It Began']) {
    const { size, lines } = fitTitle(title);
    assert.equal(lines.join(' '), title);
    assert.ok(lines.every((l) => l.length * size * 0.6 <= 98.01), title);
  }
});

test('a drawn cover is safe for any title', () => {
  const svg = coverSvg({ id: 'x', title: 'Pride & <Prejudice>', author: 'A & B' }, 'F');
  assert.ok(svg.includes('&amp;') && svg.includes('&lt;Prejudice&gt;') && !svg.includes('<Prejudice>'));
});

test('reads a cover from a saved Google Books answer', () => {
  assert.equal(parseCover(answer), 'https://books.google.com/books/content?id=EXAMPLE&printsec=frontcover&img=1&zoom=1&source=gbs_api');
  for (const bad of [null, {}, { items: [] }, { items: [{}] }]) assert.equal(parseCover(bad), null);
});

test('looks each book up once, one at a time, and stops when told to slow down', async () => {
  let calls = 0; let open = 0; let status = 200;
  const find = createCoverFinder(async () => {
    calls++; open++;
    assert.equal(open, 1);
    await new Promise((r) => setTimeout(r, 1));
    open--;
    return { ok: status === 200, status, json: async () => answer };
  });
  await Promise.all([find('A', 'x'), find('A', 'x'), find('B', 'y')]);
  assert.equal(calls, 2);
  status = 429;
  assert.equal(await find('C', 'z'), null);
  assert.equal(await find('D', 'z'), null);
  assert.equal(calls, 3);
});
