import { CATALOG, type Book } from '../data/catalog';
import { DAY } from '../lib/dates';
import { createStore, newId } from './create';

export const ME = 'me';
export const CONDITIONS = ['Like new', 'Good', 'Worn'] as const;
export type Condition = typeof CONDITIONS[number];

/** One copy of a book on someone's shelf. */
export interface Copy {
  bookId: string;
  ownerId: string;
  condition: Condition;
  addedAt: number;
  /** Lent to someone outside this app's loans (sample data). */
  away?: boolean;
}

const day = (n: number) => Date.now() - n * DAY;
const copy = (bookId: string, ownerId: string, condition: Condition, added: number, away?: boolean): Copy =>
  ({ bookId, ownerId, condition, addedAt: day(added), away });

const SAMPLE: Copy[] = [
  copy('piranesi', ME, 'Good', 90), copy('the-remains-of-the-day', ME, 'Worn', 90), copy('dune', ME, 'Good', 80),
  copy('kindred', ME, 'Good', 80), copy('convenience-store-woman', ME, 'Like new', 60), copy('giovannis-room', ME, 'Good', 60),
  copy('life-of-pi', 'jaydon', 'Good', 40), copy('life-of-pi', 'mira', 'Like new', 39), copy('life-of-pi', 'carlos', 'Worn', 70, true),
  copy('fahrenheit-451', 'priya', 'Good', 35), copy('jane-eyre', 'mira', 'Good', 34),
  copy('the-catcher-in-the-rye', 'mira', 'Worn', 1), copy('macbeth', 'sasha', 'Good', 2),
  copy('lord-of-the-flies', 'jaydon', 'Good', 3), copy('project-hail-mary', 'jaydon', 'Like new', 4),
  copy('orbital', 'lily', 'Like new', 5), copy('normal-people', 'jaydon', 'Good', 50), copy('normal-people', 'mira', 'Good', 45),
  copy('the-midnight-library', 'marcus', 'Good', 60), copy('the-stand', 'marcus', 'Worn', 44), copy('it', 'marcus', 'Good', 43),
  copy('the-shining', 'marcus', 'Good', 42), copy('the-song-of-achilles', 'jaydon', 'Good', 30),
  copy('klara-and-the-sun', 'jaydon', 'Like new', 29), copy('never-let-me-go', 'jaydon', 'Good', 28, true),
  copy('recursion', 'jaydon', 'Good', 27), copy('parable-of-the-sower', 'priya', 'Good', 26), copy('beloved', 'priya', 'Good', 25),
  copy('their-eyes-were-watching-god', 'priya', 'Worn', 24, true),
];

export const books = createStore<Book[]>(CATALOG);
export const shelf = createStore<Copy[]>(SAMPLE);

export const getBook = (id: string | undefined) => books.get().find((b) => b.id === id);
export const titleOf = (id: string) => getBook(id)?.title ?? 'a book';
export const copyOf = (bookId: string, ownerId: string) =>
  shelf.get().find((c) => c.bookId === bookId && c.ownerId === ownerId);

/** Puts a book on my shelf, where neighbors can see it. A book typed in by hand joins the catalog here. */
export function addToShelf(book: Book, condition: Condition): void {
  if (copyOf(book.id, ME)) return;
  if (!getBook(book.id)) books.set((s) => [...s, book]);
  shelf.set((s) => [...s, { bookId: book.id, ownerId: ME, condition, addedAt: Date.now() }]);
}

export function removeFromShelf(bookId: string): void {
  shelf.set((s) => s.filter((c) => !(c.bookId === bookId && c.ownerId === ME)));
}

/** A book the catalog doesn't know yet. */
export const newBook = (book: Omit<Book, 'id'>): Book => ({ ...book, id: newId('book') });
