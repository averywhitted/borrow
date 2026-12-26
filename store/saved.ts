import { createStore, type Store } from './create';

/** Book ids I bookmarked, newest first. */
export const wishlist = createStore<string[]>([]);
/** "bookId/neighborId" for copies I want to hear about once they are back. */
export const waitlist = createStore<string[]>([]);
/** Neighbor ids I blocked. */
export const blocked = createStore<string[]>([]);

export const toggle = (list: Store<string[]>, id: string) =>
  list.set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [id, ...s]));
