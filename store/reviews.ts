import { DAY } from '../lib/dates';
import { createStore, newId } from './create';
import { ME } from './shelf';

export interface Comment { id: string; byId: string; text: string; at: number }

/** What one person thought of a book, and what others said back. One review a person for each book. */
export interface Review {
  id: string;
  bookId: string;
  byId: string;
  /** 1 to 5 */
  stars: number;
  text: string;
  at: number;
  comments: Comment[];
}

const ago = (days: number) => Date.now() - days * DAY;
let n = 0;
const review = (bookId: string, byId: string, stars: number, days: number, text: string, comments: [byId: string, days: number, text: string][] = []): Review => ({
  id: `r${++n}`, bookId, byId, stars, text, at: ago(days),
  comments: comments.map(([by, d, t], i) => ({ id: `r${n}-${i}`, byId: by, text: t, at: ago(d) })),
});

/** Sample opinions from the sample neighbors. */
const SAMPLE: Review[] = [
  review('life-of-pi', 'mira', 5, 40, 'Slow for the first hundred pages, then I missed my stop twice. The ending changes everything before it.', [['jaydon', 38, 'I still argue with people about which story is true.'], ['mira', 38, 'The one with the tiger. Obviously.']]),
  review('life-of-pi', 'carlos', 4, 120, 'Loved the survival parts. The zoo chapters are a treat if you like animals.'),
  review('life-of-pi', 'priya', 3, 200, 'Beautiful sentences, but it explains itself a bit much for me.'),
  review('fahrenheit-451', 'priya', 4, 60, 'Shorter and angrier than I remembered from school. Worth reading again as an adult.', [['sasha', 58, 'The wall-sized TVs got me.']]),
  review('jane-eyre', 'mira', 5, 90, 'Jane never once lets anyone talk down to her. My copy is falling apart for a reason.'),
  review('jane-eyre', 'lily', 4, 30, 'Much funnier than I expected. Rochester needs a therapist.', [['mira', 29, 'Several.']]),
  review('macbeth', 'sasha', 4, 75, 'Read it out loud with a friend and split the parts. It takes about two hours and it’s so much better.'),
  review('project-hail-mary', 'jaydon', 5, 20, 'Stayed up until 3. Don’t read anything about it first, not even the back cover.', [['carlos', 18, 'Is it heavy on the science?'], ['jaydon', 18, 'Yes, but he explains it like the teacher he is.']]),
  review('project-hail-mary', 'marcus', 4, 50, 'I came for the thriller and stayed for the friendship.'),
  review('orbital', 'lily', 5, 15, 'I read it in one morning with tea and then looked at the sky for a while.'),
  review('orbital', 'marcus', 2, 25, 'Pretty, but I kept waiting for something to happen.', [['lily', 24, 'That’s what I liked about it!']]),
  review('normal-people', 'jaydon', 4, 45, 'Just TALK to each other. Four stars because I cared enough to yell at it.'),
  review('normal-people', 'mira', 4, 70, 'She gets the quiet awfulness of being nineteen exactly right.'),
  review('the-midnight-library', 'marcus', 4, 65, 'A comforting read in a rough month. A little neat at the end, and I didn’t mind.'),
  review('the-midnight-library', 'sasha', 3, 100, 'Great idea. I wanted more time in each life.'),
  review('the-stand', 'marcus', 5, 110, 'My favorite King. Yes, it’s 1,100 pages. No, you shouldn’t skip any.'),
  review('the-shining', 'marcus', 5, 130, 'The hedge animals. That’s all I’ll say.', [['priya', 128, 'I read that chapter with every light on.']]),
  review('the-song-of-achilles', 'jaydon', 5, 33, 'Knew exactly how it would end and still cried on the G train.'),
  review('klara-and-the-sun', 'jaydon', 4, 55, 'Klara is the best kind of narrator: kind, and slightly wrong about everything.'),
  review('parable-of-the-sower', 'priya', 5, 80, 'Written in 1993 and it feels like last week. Hard in places, and hopeful in the end.'),
  review('beloved', 'priya', 5, 95, 'Take your time with it. I read some pages three times.'),
  review('piranesi', 'jaydon', 5, 6, 'I want to live in the House. I do not want to live in the House.', [['priya', 5, 'Both are correct.']]),
  review('piranesi', 'lily', 5, 85, 'Go in knowing nothing. It’s a small book that stays with you.'),
  review('the-remains-of-the-day', 'priya', 5, 12, 'Nothing happens and I was devastated.'),
  review('dune', 'carlos', 4, 140, 'The first hundred pages are homework. After that you can’t put it down.', [['sasha', 3, 'Good to know, I’m about to start it.']]),
  review('kindred', 'priya', 5, 48, 'The best thing I borrowed this year. Butler doesn’t let you look away.'),
  review('convenience-store-woman', 'lily', 5, 66, 'I finished it in one evening and then went to a convenience store to feel closer to her.'),
  review('giovannis-room', 'sasha', 5, 150, 'Every sentence is perfect and I was miserable the whole time.'),
];

export const reviews = createStore<Review[]>(SAMPLE);

/** Newest first, without people I blocked. */
export function reviewsOf(bookId: string, all: Review[], hidden: string[] = []): Review[] {
  return all.filter((r) => r.bookId === bookId && !hidden.includes(r.byId))
    .map((r) => (r.comments.some((c) => hidden.includes(c.byId)) ? { ...r, comments: r.comments.filter((c) => !hidden.includes(c.byId)) } : r))
    .sort((a, b) => b.at - a.at);
}

/** "4.3", or undefined with no reviews. */
export const averageStars = (list: Review[]): string | undefined =>
  (list.length ? (list.reduce((sum, r) => sum + r.stars, 0) / list.length).toFixed(1).replace('.0', '') : undefined);

/** Posts my review, or changes the one I have. */
export function saveReview(bookId: string, stars: number, text: string): boolean {
  if (stars < 1 || stars > 5) return false;
  reviews.set((s) => {
    const mine = s.find((r) => r.bookId === bookId && r.byId === ME);
    if (mine) return s.map((r) => (r === mine ? { ...r, stars, text: text.trim(), at: Date.now() } : r));
    return [...s, { id: newId('review'), bookId, byId: ME, stars, text: text.trim(), at: Date.now(), comments: [] }];
  });
  return true;
}

export const deleteReview = (id: string) => reviews.set((s) => s.filter((r) => !(r.id === id && r.byId === ME)));

export function addComment(reviewId: string, text: string): void {
  if (!text.trim()) return;
  const comment: Comment = { id: newId('comment'), byId: ME, text: text.trim(), at: Date.now() };
  reviews.set((s) => s.map((r) => (r.id === reviewId ? { ...r, comments: [...r.comments, comment] } : r)));
}

export const deleteComment = (id: string) =>
  reviews.set((s) => s.map((r) => (r.comments.some((c) => c.id === id && c.byId === ME) ? { ...r, comments: r.comments.filter((c) => c.id !== id) } : r)));
