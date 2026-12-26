import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysUntil } from '../lib/dates';
import { dueSoon, dueText, isLate, loanCard, loanPill, openWith, returnDays } from '../lib/loanText';
import {
  agreeToLend, answerMoreTime, askForMoreTime, askToBorrow, cancelRequest, declineRequest, getLoan, handOver, isAvailable, loans, markReturned,
  needsMyAnswer, planReturn, turnOf, undoAgree,
} from '../store/loans';
import { addToShelf, copyOf, getBook, ME, newBook, removeFromShelf } from '../store/shelf';
import { getThread } from '../store/threads';

const dune = () => getLoan('l1')!;

test('asking for a book makes one waiting loan and opens the conversation', () => {
  const loan = askToBorrow({ bookId: 'jane-eyre', lenderId: 'mira', weeks: 4, place: 'A cafe', note: ' Hello! ' })!;
  assert.equal(loan.status, 'asked');
  assert.equal(turnOf(loan), 'mira');
  assert.equal(needsMyAnswer(loan), false);
  assert.equal(loanPill(loan), 'Waiting for Mira');
  assert.deepEqual(getThread('mira')!.messages.map((m) => [m.from, m.text]), [['note', 'You asked for Jane Eyre'], ['me', 'Hello!']]);
  // Asking twice does nothing.
  assert.equal(askToBorrow({ bookId: 'jane-eyre', lenderId: 'mira', weeks: 4, place: 'A cafe' }), undefined);
  // The borrower can't answer their own request.
  assert.equal(agreeToLend(loan.id), false);
  assert.equal(declineRequest(loan.id), false);
  assert.equal(cancelRequest(loan.id), true);
  assert.ok(askToBorrow({ bookId: 'jane-eyre', lenderId: 'mira', weeks: 2, place: 'A cafe' }), 'can ask again after cancelling');
});

test('a book that is lent out, or not on the shelf, can’t be asked for', () => {
  assert.equal(askToBorrow({ bookId: 'life-of-pi', lenderId: 'carlos', weeks: 3, place: 'A cafe' }), undefined);
  assert.equal(askToBorrow({ bookId: 'dune', lenderId: 'carlos', weeks: 3, place: 'A cafe' }), undefined);
  assert.equal(askToBorrow({ bookId: 'dune', lenderId: ME, weeks: 3, place: 'A cafe' }), undefined);
});

test('lending runs asked, agreed, picked up, returned, and the clock starts at the handoff', () => {
  assert.equal(needsMyAnswer(dune()), true);
  assert.equal(loanCard(dune()).head, 'Sasha wants Dune');
  assert.equal(handOver('l1'), false, 'can’t hand over before agreeing');
  assert.equal(agreeToLend('l1'), true);
  assert.equal(dune().dueAt, undefined);
  assert.equal(isAvailable('dune', ME), false, 'promised copies are off the shelf');
  assert.equal(undoAgree('l1'), true);
  assert.equal(isAvailable('dune', ME), true);
  agreeToLend('l1');
  assert.equal(handOver('l1'), true);
  assert.equal(daysUntil(dune().dueAt!), 21);
  assert.equal(turnOf(dune()), 'sasha');
  assert.equal(markReturned('l1'), true);
  assert.equal(isAvailable('dune', ME), true);
  assert.equal(turnOf(dune()), undefined);
  assert.equal(markReturned('l1'), false, 'only once');
});

test('more time keeps the old date until the lender says yes', () => {
  const due = getLoan('l3')!.dueAt!;
  assert.equal(askForMoreTime('l3', 2), true);
  assert.equal(getLoan('l3')!.dueAt, due);
  assert.equal(turnOf(getLoan('l3')!), 'marcus');
  assert.equal(answerMoreTime('l3', true), false, 'the borrower can’t answer');
  // Priya is 7 days late and asks for a week: the week counts from today.
  loans.set((s) => s.map((l) => (l.id === 'l6' ? { ...l, moreWeeks: 1 } : l)));
  assert.equal(needsMyAnswer(getLoan('l6')!), true);
  assert.equal(answerMoreTime('l6', true), true);
  assert.equal(daysUntil(getLoan('l6')!.dueAt!), 7);
  assert.equal(getLoan('l6')!.moreWeeks, undefined);
});

test('only the borrower sets up a return', () => {
  const at = Date.now();
  assert.equal(planReturn('l5', { place: 'A cafe', at }), false);
  assert.equal(planReturn('l4', { place: 'A cafe', at }), true);
  assert.match(loanCard(getLoan('l4')!).sub, /^Coming back .*A cafe\.$/);
});

test('due words follow the calendar', () => {
  const base = { ...getLoan('l4')!, moreWeeks: undefined, returnPlan: undefined };
  const now = new Date(2026, 11, 26, 23, 50).getTime();
  const on = (d: number) => ({ ...base, dueAt: new Date(2026, 11, d, 0, 5).getTime() });
  assert.equal(dueText(on(27), now), 'Due tomorrow');
  assert.equal(dueText(on(26), now), 'Due today');
  assert.equal(isLate(on(26), now), false);
  assert.equal(dueText(on(25), now), '1 day late');
  assert.equal(dueSoon([on(29)], now)?.id, 'l4');
  assert.equal(dueSoon([{ ...on(29), dueAt: new Date(2027, 0, 20).getTime() }], now), undefined);
});

test('what I have to bring back comes before what I lent', () => {
  assert.deepEqual(openWith('jaydon', loans.get()).map((l) => l.id), ['l4', 'l5']);
});

test('taking a book off my shelf makes it unavailable', () => {
  removeFromShelf('kindred');
  assert.equal(isAvailable('kindred', ME), false);
});

test('a book typed in by hand only exists once it is on my shelf', () => {
  const book = newBook({ title: 'Zzyzx Road', author: 'Someone New', genres: [] });
  assert.equal(getBook(book.id), undefined);
  addToShelf(book, 'Worn');
  addToShelf(book, 'Good');
  assert.equal(getBook(book.id)?.title, 'Zzyzx Road');
  assert.equal(copyOf(book.id, ME)?.condition, 'Worn');
});

test('a return is never planned past the due date', () => {
  const now = new Date(2026, 11, 26, 9).getTime();
  const due = (d: number) => new Date(2026, 11, d, 12).getTime();
  assert.deepEqual(returnDays(due(29), now), [0, 1, 2, 3]);
  assert.deepEqual(returnDays(due(26), now), [0]);
  assert.equal(returnDays(due(31) + 30 * 86_400_000, now).length, 7);
  assert.equal(returnDays(due(19), now).length, 7);
});
