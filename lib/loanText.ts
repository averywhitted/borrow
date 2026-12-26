import { isLender, isOpen, needsMyAnswer, otherId, type Loan } from '../store/loans';
import { nameOf } from '../store/neighbors';
import { titleOf } from '../store/shelf';
import { daysUntil, plural, shortDate, weekday } from './dates';

export type Tone = 'lend' | 'borrow' | 'late';

export const isLate = (l: Loan, now?: number) => l.status === 'out' && daysUntil(l.dueAt!, now) < 0;
export const toneOf = (l: Loan, now?: number): Tone => (isLate(l, now) ? 'late' : isLender(l) ? 'lend' : 'borrow');

/** "Due in 3 days", "Due today", "7 days late" */
export function dueText(l: Loan, now?: number): string {
  const days = daysUntil(l.dueAt!, now);
  if (days < 0) return `${plural(-days, 'day')} late`;
  if (days === 0) return 'Due today';
  return days === 1 ? 'Due tomorrow' : `Due in ${days} days`;
}

/** The one-line state of a loan, for the pill in a list. */
export function loanPill(l: Loan, now?: number): string {
  const name = nameOf(otherId(l));
  const lender = isLender(l);
  switch (l.status) {
    case 'asked': return lender ? `Wants ${titleOf(l.bookId)}` : `Waiting for ${name}`;
    case 'agreed': return lender ? 'Ready to hand over' : `${name} said yes`;
    case 'out':
      if (l.moreWeeks) return lender ? 'Wants more time' : 'Asked for more time';
      if (daysUntil(l.dueAt!, now) <= 7 && !(lender && !isLate(l, now))) return dueText(l, now);
      return lender ? `Back ${shortDate(l.dueAt!)}` : `Yours until ${shortDate(l.dueAt!)}`;
    case 'returned': return 'Returned';
    case 'declined': return lender ? 'You said not now' : `${name} can’t right now`;
    case 'cancelled': return 'Cancelled';
  }
}

/** Heading and detail for the loan card at the top of a conversation. */
export function loanCard(l: Loan, now?: number): { head: string; sub: string } {
  const name = nameOf(otherId(l));
  const title = titleOf(l.bookId);
  const lender = isLender(l);
  const weeks = plural(l.weeks, 'week');
  switch (l.status) {
    case 'asked':
      return lender
        ? { head: `${name} wants ${title}`, sub: `For ${weeks} from the handoff. ${l.place}.` }
        : { head: `You asked for ${title}`, sub: `Waiting for ${name}.` };
    case 'agreed':
      return lender
        ? { head: `Promised to ${name}`, sub: `The ${weeks} start when you hand it over. ${l.place}.` }
        : { head: `${name} said yes`, sub: `Your ${weeks} start at the handoff. ${l.place}.` };
    case 'out':
      if (l.moreWeeks) {
        return lender
          ? { head: `${name} wants more time`, sub: `${plural(l.moreWeeks, 'more week')} with ${title}. It’s due ${shortDate(l.dueAt!)}.` }
          : { head: `You asked for ${plural(l.moreWeeks, 'more week')}`, sub: `Waiting for ${name}. Still due ${shortDate(l.dueAt!)}.` };
      }
      return { head: lender ? `${name} has ${title}` : `You have ${title}`, sub: l.returnPlan ? `Coming back ${shortDate(l.returnPlan.at)}. ${l.returnPlan.place}.` : `${dueText(l, now)}.` };
    default:
      return { head: title, sub: loanPill(l, now) };
  }
}

/** What needs me first: answers I owe, late books, then what I have to bring back. */
export function byUrgency(a: Loan, b: Loan): number {
  const rank = (l: Loan) => (needsMyAnswer(l) ? 0 : isLate(l) ? 1 : isLender(l) ? 3 : 2);
  return rank(a) - rank(b) || (a.dueAt ?? a.askedAt) - (b.dueAt ?? b.askedAt);
}

export const openWith = (neighborId: string, all: Loan[]) => all.filter((l) => isOpen(l) && otherId(l) === neighborId).sort(byUrgency);

/** The borrowed book to bring back next, once it's due within a week. */
export const dueSoon = (all: Loan[], now?: number): Loan | undefined =>
  all.filter((l) => l.status === 'out' && !isLender(l) && daysUntil(l.dueAt!, now) <= 7).sort((a, b) => a.dueAt! - b.dueAt!)[0];

/** The date for a loan's stamp: when it's due, or was. */
export const dueStamp = (l: Loan, now?: number) => ({
  top: isLate(l, now) ? 'WAS DUE' : isLender(l) ? 'BACK' : weekday(l.dueAt!), main: shortDate(l.dueAt!).toUpperCase(), tone: toneOf(l, now),
});

/** Days from today I can bring a book back: up to a week ahead, never past the due date. Late books get the whole week. */
export function returnDays(dueAt: number, now?: number): number[] {
  const left = daysUntil(dueAt, now);
  return Array.from({ length: left < 0 ? 7 : Math.min(left, 6) + 1 }, (_, i) => i);
}
