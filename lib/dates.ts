export const DAY = 86_400_000;

const startOfDay = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

/** Whole calendar days from `from` to `to`; negative when `to` is earlier. */
export function daysUntil(to: number, from = Date.now()): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY);
}

/** Moves by calendar days, so clock changes never shift the date. */
export function addDays(t: number, days: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

const part = (t: number, o: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString('en-US', o);

/** "Dec 29" */
export const shortDate = (t: number) => part(t, { month: 'short', day: 'numeric' });
/** "TUE" */
export const weekday = (t: number) => part(t, { weekday: 'short' }).toUpperCase();
/** "TUESDAY" */
export const longWeekday = (t: number) => part(t, { weekday: 'long' }).toUpperCase();

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** "2 min", "1 hr", "Fri", "Dec 2": how long ago a message came. */
export function ago(t: number, now = Date.now()): string {
  const min = Math.floor((now - t) / 60_000);
  if (min < 1) return 'Now';
  if (min < 60) return `${min} min`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} hr`;
  return daysUntil(t, now) > -7 ? part(t, { weekday: 'short' }) : shortDate(t);
}
