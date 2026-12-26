import { createStore } from './create';

export interface Profile {
  name: string;
  pronouns: string;
  place: string;
  bio: string;
  genres: string[];
  /** Weeks I prefer to lend for. */
  lendWeeks: number;
}

export const profile = createStore<Profile>({
  name: 'Avery Whitted', pronouns: '', place: 'Brooklyn', bio: '',
  genres: ['Literary Fiction', 'Sci-Fi', 'Fantasy'], lendWeeks: 3,
});
