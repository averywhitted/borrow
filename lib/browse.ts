import type { Book } from '../data/catalog';
import type { Neighbor } from '../store/neighbors';
import type { Copy } from '../store/shelf';

/** A book nearby and the closest person who can lend it. */
export interface Listing {
  book: Book;
  neighbor: Neighbor;
  addedAt: number;
}

/** Books within a walk, one entry each, nearest lender first. */
export function listNearby(
  copies: Copy[], books: Book[], people: Neighbor[],
  opts: { maxWalk: number; hide?: (bookId: string) => boolean; available: (bookId: string, ownerId: string) => boolean },
): Listing[] {
  const found = new Map<string, Listing>();
  for (const copy of copies) {
    const neighbor = people.find((n) => n.id === copy.ownerId);
    const book = books.find((b) => b.id === copy.bookId);
    if (!neighbor || !book || neighbor.walk > opts.maxWalk) continue;
    if (opts.hide?.(book.id) || !opts.available(book.id, neighbor.id)) continue;
    const old = found.get(book.id);
    if (!old || neighbor.walk < old.neighbor.walk) {
      found.set(book.id, { book, neighbor, addedAt: Math.max(copy.addedAt, old?.addedAt ?? 0) });
    }
  }
  return [...found.values()].sort((a, b) => a.neighbor.walk - b.neighbor.walk || a.addedAt - b.addedAt);
}

/** Matches a title, an author or a neighbor's name. */
export function matches(l: Listing, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || [l.book.title, l.book.author, l.neighbor.name].some((s) => s.toLowerCase().includes(q));
}

/** Genres that lead somewhere, most books first. */
export function genresIn(list: Listing[]): string[] {
  const count = new Map<string, number>();
  for (const l of list) for (const g of l.book.genres) count.set(g, (count.get(g) ?? 0) + 1);
  return [...count.keys()].sort((a, b) => count.get(b)! - count.get(a)! || a.localeCompare(b));
}

/** Takes one book from each neighbor in turn, so the closest one doesn't fill the row. */
export function mixNeighbors(list: Listing[]): Listing[] {
  const turn = new Map<string, number>();
  const ranked = list.map((item, i) => {
    const n = turn.get(item.neighbor.id) ?? 0;
    turn.set(item.neighbor.id, n + 1);
    return { item, n, i };
  });
  return ranked.sort((a, b) => a.n - b.n || a.i - b.i).map((r) => r.item);
}
