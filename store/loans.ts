import { addDays, plural, shortDate } from '../lib/dates';
import { createStore, newId } from './create';
import { nameOf } from './neighbors';
import { copyOf, ME, titleOf } from './shelf';
import { addNote, sendMessage } from './threads';

/** asked → agreed → out → returned. "Due" is a date on a loan that is out, not a step of its own. */
export type LoanStatus = 'asked' | 'agreed' | 'out' | 'returned' | 'declined' | 'cancelled';

/** One record for both people. Only the person whose turn it is gets a button. */
export interface Loan {
  id: string;
  bookId: string;
  lenderId: string;
  borrowerId: string;
  weeks: number;
  /** Where to hand it over. */
  place: string;
  status: LoanStatus;
  askedAt: number;
  agreedAt?: number;
  pickedUpAt?: number;
  /** Set at the handoff, because that is when the clock starts. */
  dueAt?: number;
  returnedAt?: number;
  /** Extra weeks the borrower has asked for and the lender has not answered. */
  moreWeeks?: number;
  returnPlan?: { place: string; at: number };
}

const at = (days: number) => addDays(Date.now(), days);
const SAMPLE: Loan[] = [
  { id: 'l1', bookId: 'dune', lenderId: ME, borrowerId: 'sasha', weeks: 3, place: 'My stoop', status: 'asked', askedAt: at(0) },
  { id: 'l2', bookId: 'orbital', lenderId: 'lily', borrowerId: ME, weeks: 3, place: 'A cafe', status: 'asked', askedAt: at(0) },
  { id: 'l3', bookId: 'the-midnight-library', lenderId: 'marcus', borrowerId: ME, weeks: 3, place: 'Marcus’s stoop', status: 'out', askedAt: at(-20), agreedAt: at(-19), pickedUpAt: at(-18), dueAt: at(3) },
  { id: 'l4', bookId: 'normal-people', lenderId: 'jaydon', borrowerId: ME, weeks: 4, place: 'Jaydon’s stoop', status: 'out', askedAt: at(-16), agreedAt: at(-15), pickedUpAt: at(-14), dueAt: at(14) },
  { id: 'l5', bookId: 'piranesi', lenderId: ME, borrowerId: 'jaydon', weeks: 3, place: 'My stoop', status: 'out', askedAt: at(-15), agreedAt: at(-15), pickedUpAt: at(-14), dueAt: at(7) },
  { id: 'l6', bookId: 'the-remains-of-the-day', lenderId: ME, borrowerId: 'priya', weeks: 3, place: 'My stoop', status: 'out', askedAt: at(-30), agreedAt: at(-29), pickedUpAt: at(-28), dueAt: at(-7) },
  { id: 'l7', bookId: 'kindred', lenderId: ME, borrowerId: 'priya', weeks: 4, place: 'My stoop', status: 'returned', askedAt: at(-75), agreedAt: at(-74), pickedUpAt: at(-73), dueAt: at(-45), returnedAt: at(-48) },
  { id: 'l8', bookId: 'the-shining', lenderId: 'marcus', borrowerId: ME, weeks: 3, place: 'Marcus’s stoop', status: 'returned', askedAt: at(-60), agreedAt: at(-59), pickedUpAt: at(-58), dueAt: at(-37), returnedAt: at(-40) },
];

export const loans = createStore<Loan[]>(SAMPLE);

// ── Reading ──────────────────────────────────────────────────────────────────

export const getLoan = (id: string | undefined) => loans.get().find((l) => l.id === id);
export const isLender = (l: Loan) => l.lenderId === ME;
export const otherId = (l: Loan) => (isLender(l) ? l.borrowerId : l.lenderId);
export const isOpen = (l: Loan) => l.status === 'asked' || l.status === 'agreed' || l.status === 'out';
/** The copy is promised or gone, so nobody else can have it. */
const holdsCopy = (l: Loan) => l.status === 'agreed' || l.status === 'out';

/** Who has to act next, or undefined once the loan is over. */
export function turnOf(l: Loan): string | undefined {
  if (!isOpen(l)) return undefined;
  return l.status === 'out' && !l.moreWeeks ? l.borrowerId : l.lenderId;
}

/** Requests and extra-time questions waiting for my answer. */
export const needsMyAnswer = (l: Loan) => isLender(l) && (l.status === 'asked' || (l.status === 'out' && !!l.moreWeeks));

export const openLoanFor = (bookId: string, all = loans.get()) =>
  all.find((l) => l.bookId === bookId && (isLender(l) ? holdsCopy(l) : l.borrowerId === ME && isOpen(l)));

export function isAvailable(bookId: string, ownerId: string): boolean {
  const copy = copyOf(bookId, ownerId);
  return !!copy && !copy.away && !loans.get().some((l) => l.bookId === bookId && l.lenderId === ownerId && holdsCopy(l));
}

// ── Changing ─────────────────────────────────────────────────────────────────

/** Moves a loan on, but only when I am allowed to and it is in the state the button was for. */
function step(id: string, allowed: (l: Loan) => boolean, change: (l: Loan) => Partial<Loan>, note: (l: Loan) => string): boolean {
  const loan = getLoan(id);
  if (!loan || !allowed(loan)) return false;
  const next = { ...loan, ...change(loan) };
  loans.set((s) => s.map((l) => (l === loan ? next : l)));
  addNote(otherId(next), note(next));
  return true;
}

/** Asks a neighbor for a book. Returns undefined when they can't lend it or I already asked. */
export function askToBorrow(ask: { bookId: string; lenderId: string; weeks: number; place: string; note?: string }): Loan | undefined {
  const { bookId, lenderId, weeks, place } = ask;
  if (lenderId === ME || !isAvailable(bookId, lenderId) || openLoanFor(bookId)) return undefined;
  const loan: Loan = { id: newId('loan'), bookId, lenderId, borrowerId: ME, weeks, place, status: 'asked', askedAt: Date.now() };
  loans.set((s) => [loan, ...s]);
  addNote(lenderId, `You asked for ${titleOf(bookId)}`);
  if (ask.note?.trim()) sendMessage(lenderId, ask.note.trim());
  return loan;
}

export const cancelRequest = (id: string) =>
  step(id, (l) => l.borrowerId === ME && l.status === 'asked', () => ({ status: 'cancelled' }), (l) => `You cancelled your request for ${titleOf(l.bookId)}`);

export const agreeToLend = (id: string) =>
  step(id, (l) => isLender(l) && l.status === 'asked' && isAvailable(l.bookId, ME), () => ({ status: 'agreed', agreedAt: Date.now() }),
    (l) => `You agreed to lend ${titleOf(l.bookId)} to ${nameOf(l.borrowerId)}`);

export const undoAgree = (id: string) =>
  step(id, (l) => isLender(l) && l.status === 'agreed', () => ({ status: 'asked', agreedAt: undefined }), (l) => `You took back your yes for ${titleOf(l.bookId)}`);

export const declineRequest = (id: string) =>
  step(id, (l) => isLender(l) && l.status === 'asked', () => ({ status: 'declined' }), (l) => `You said not now to lending ${titleOf(l.bookId)}`);

export const handOver = (id: string) =>
  step(id, (l) => isLender(l) && l.status === 'agreed', (l) => ({ status: 'out', pickedUpAt: Date.now(), dueAt: addDays(Date.now(), l.weeks * 7) }),
    (l) => `You handed over ${titleOf(l.bookId)}. It’s due back ${shortDate(l.dueAt!)}`);

export const markReturned = (id: string) =>
  step(id, (l) => isLender(l) && l.status === 'out', () => ({ status: 'returned', returnedAt: Date.now(), moreWeeks: undefined }), (l) => `${titleOf(l.bookId)} is back with you`);

export const planReturn = (id: string, returnPlan: { place: string; at: number }) =>
  step(id, (l) => l.borrowerId === ME && l.status === 'out', () => ({ returnPlan }),
    (l) => `You’ll bring back ${titleOf(l.bookId)} on ${shortDate(returnPlan.at)}: ${returnPlan.place}`);

export const askForMoreTime = (id: string, moreWeeks: number) =>
  step(id, (l) => l.borrowerId === ME && l.status === 'out' && !l.moreWeeks, () => ({ moreWeeks }), (l) => `You asked to keep ${titleOf(l.bookId)} ${plural(moreWeeks, 'week')} longer`);

/** Extra time counts from the due date, or from today when that has already passed. */
export const extended = (dueAt: number, weeks: number) => addDays(Math.max(dueAt, Date.now()), weeks * 7);

export function answerMoreTime(id: string, yes: boolean): boolean {
  const weeks = getLoan(id)?.moreWeeks ?? 0;
  return step(id, (l) => isLender(l) && l.status === 'out' && weeks > 0,
    (l) => ({ moreWeeks: undefined, ...(yes && { dueAt: extended(l.dueAt!, weeks), weeks: l.weeks + weeks }) }),
    (l) => (yes ? `You gave ${nameOf(l.borrowerId)} ${plural(weeks, 'more week')}. New date: ${shortDate(l.dueAt!)}` : `You need ${titleOf(l.bookId)} back by ${shortDate(l.dueAt!)}`));
}

