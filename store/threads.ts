import type { Photo } from '../lib/photo';
import { createStore, newId } from './create';

export interface Message {
  id: string;
  from: 'me' | 'them' | 'note';
  text: string;
  /** A book shown under the message. */
  bookId?: string;
  photo?: Photo;
}

/** One conversation for each neighbor, kept under the neighbor's id. */
export interface Thread {
  neighborId: string;
  messages: Message[];
  updatedAt: number;
  unread: boolean;
  muted?: boolean;
}

const MIN = 60_000;
const seed = (neighborId: string, minutesAgo: number, unread: boolean, lines: [Message['from'], string][]): Thread => ({
  neighborId, unread, updatedAt: Date.now() - minutesAgo * MIN,
  messages: lines.map(([from, text], i) => ({ id: `${neighborId}-${i}`, from, text })),
});

const SAMPLE: Thread[] = [
  seed('jaydon', 2, true, [
    ['note', 'You lent Piranesi to Jaydon'],
    ['them', 'You’re the best. I’ve wanted to read Piranesi for ages!'],
    ['me', 'Enjoy it! How’s The Song of Achilles?'],
    ['them', 'I’m like 3 chapters in and already emotionally unstable.'],
  ]),
  seed('priya', 60, false, [
    ['me', 'Hi! Are you done with The Remains of the Day?'],
    ['them', 'I can leave it on my stoop tomorrow.'],
  ]),
  seed('sasha', 180, true, [
    ['them', 'Hi! I saw you have Dune available. Would love to borrow it!'],
    ['them', 'I can come by your stoop any evening this week.'],
  ]),
  seed('lily', 300, false, [['me', 'Just sent a request.']]),
  seed('marcus', 26 * 60, false, [
    ['me', 'Still reading The Midnight Library, it’s so good.'],
    ['them', 'No worries, take your time.'],
  ]),
];

export const threads = createStore<Thread[]>(SAMPLE);

export const getThread = (neighborId: string) => threads.get().find((t) => t.neighborId === neighborId);

function add(neighborId: string, message: Omit<Message, 'id'>): void {
  threads.set((s) => {
    const old = s.find((t) => t.neighborId === neighborId);
    const next: Thread = {
      ...(old ?? { neighborId, messages: [], unread: false }),
      updatedAt: Date.now(),
      messages: [...(old?.messages ?? []), { ...message, id: newId('msg') }],
    };
    return [next, ...s.filter((t) => t !== old)];
  });
}

export const sendMessage = (neighborId: string, text: string, bookId?: string) => add(neighborId, { from: 'me', text, bookId });
export const sendPhoto = (neighborId: string, photo: Photo) => add(neighborId, { from: 'me', text: 'Photo', photo });
/** A line in the conversation that both people see, such as "You lent Dune to Sasha". */
export const addNote = (neighborId: string, text: string) => add(neighborId, { from: 'note', text });

const edit = (neighborId: string, change: Partial<Thread>) =>
  threads.set((s) => s.map((t) => (t.neighborId === neighborId ? { ...t, ...change } : t)));

export const markRead = (neighborId: string) => { if (getThread(neighborId)?.unread) edit(neighborId, { unread: false }); };
export const setMuted = (neighborId: string, muted: boolean) => edit(neighborId, { muted });
export const deleteThread = (neighborId: string) => threads.set((s) => s.filter((t) => t.neighborId !== neighborId));
