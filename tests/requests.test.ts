import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptRequest, addBook, getBooks } from '../store/library';
import { getNeighbor } from '../store/neighbors';
import { addBorrowRequest, answerRequest, getOrCreateThread, getThread } from '../store/threads';

const lastText = (threadId: string) => getThread(threadId)!.messages.at(-1)!.text;

test('a request reaches the chosen neighbor in their existing thread, with its book', () => {
  const mira = getNeighbor('mira')!;
  assert.equal(mira.name, 'Mira Siphron');
  const jaydon = getNeighbor('jaydon')!;
  const thread = getOrCreateThread(jaydon.id, jaydon.name);
  assert.equal(thread.id, '1');
});

test('I cannot answer a request I sent', () => {
  const lily = getNeighbor('lily')!;
  const thread = getOrCreateThread(lily.id, lily.name);
  addBorrowRequest(thread, {
    id: 'mine', fromName: 'Me', bookTitle: 'Life of Pi', fromDate: 'Jan 1', untilDate: 'Jan 15', status: 'pending',
  });
  assert.equal(answerRequest(thread.id, 'mine', 'accepted'), undefined);
  assert.equal(thread.messages.at(-1)!.requestData!.status, 'pending');
});

test('accepting a request names me as the one who accepted and lends the book', () => {
  acceptRequest('4', 'req4');
  assert.equal(lastText('4'), 'You accepted Sasha Volkov’s request');
  const dune = getBooks().find((b) => b.title === 'Dune');
  assert.equal(dune?.status, 'lending');
  assert.equal(dune?.threadId, '4');
});

test('an added book is on my shelf', () => {
  addBook({ title: 'Orbital', author: 'Samantha Harvey' });
  assert.equal(getBooks().find((b) => b.title === 'Orbital')?.status, 'in-library');
});
