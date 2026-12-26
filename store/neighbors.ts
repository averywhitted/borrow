/**
 * The one list of neighbors. Every screen looks people up here, so an id always
 * means the same person. Sample data until there is a backend.
 */
export interface Neighbor {
  id: string;
  name: string;
  distance: string;
  books: number;
  borrows: number;
  lends: number;
}

const NEIGHBORS: Neighbor[] = [
  { id: 'jaydon', name: 'Jaydon Workman', distance: '0.3 mi', books: 24, borrows: 8, lends: 14 },
  { id: 'priya', name: 'Priya Okonkwo', distance: '0.5 mi', books: 18, borrows: 7, lends: 11 },
  { id: 'mira', name: 'Mira Siphron', distance: '0.6 mi', books: 24, borrows: 19, lends: 22 },
  { id: 'marcus', name: 'Marcus Lee', distance: '0.4 mi', books: 12, borrows: 3, lends: 5 },
  { id: 'sasha', name: 'Sasha Volkov', distance: '0.7 mi', books: 9, borrows: 4, lends: 6 },
  { id: 'lily', name: 'Lily Chen', distance: '0.8 mi', books: 15, borrows: 6, lends: 9 },
  { id: 'carlos', name: 'Carlos Reyes', distance: '1.1 mi', books: 7, borrows: 3, lends: 5 },
];

export function getNeighbor(id: string | undefined): Neighbor | undefined {
  return NEIGHBORS.find((n) => n.id === id);
}
