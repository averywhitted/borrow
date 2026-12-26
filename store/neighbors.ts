/**
 * The one list of neighbors. Every screen looks people up here, so an id always
 * means the same person. Sample data until there is a backend.
 */
export interface Neighbor {
  id: string;
  name: string;
  /** Minutes on foot. */
  walk: number;
  color: string;
  pronouns?: string;
  bio?: string;
  /** Books lent before the loans kept in this app. */
  lent: number;
}

export const NEIGHBORS: Neighbor[] = [
  { id: 'jaydon', name: 'Jaydon Workman', walk: 6, color: '#FFC53D', pronouns: 'he/him', lent: 14, bio: 'Big sci-fi and literary fiction reader. I lend happily, just bring them back on time.' },
  { id: 'marcus', name: 'Marcus Lee', walk: 9, color: '#B9E36B', lent: 5, bio: 'I love a good thriller and anything by Stephen King.' },
  { id: 'lily', name: 'Lily Chen', walk: 11, color: '#CDB4FF', lent: 9 },
  { id: 'priya', name: 'Priya Okonkwo', walk: 12, color: '#FF9EB5', pronouns: 'she/her', lent: 11, bio: 'Mostly fiction. Working my way through everything Octavia Butler wrote.' },
  { id: 'mira', name: 'Mira Siphron', walk: 12, color: '#7EDCB5', lent: 22 },
  { id: 'sasha', name: 'Sasha Volkov', walk: 14, color: '#FF9A62', lent: 6 },
  { id: 'carlos', name: 'Carlos Reyes', walk: 15, color: '#9CC9FF', lent: 5 },
];

export const getNeighbor = (id: string | undefined) => NEIGHBORS.find((n) => n.id === id);
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
/** First name for a neighbor id. */
export const nameOf = (id: string) => firstName(getNeighbor(id)?.name ?? 'Neighbor');
