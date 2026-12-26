/**
 * Real cover art from Google Books.
 *
 * Off unless EXPO_PUBLIC_LIVE_COVERS=1, so building and testing never use up the
 * daily limit. When it's on: one request at a time, each book looked up once per
 * run (misses too), and no more requests after Google says to slow down.
 * Until a cover arrives, and whenever there isn't one, BookCover draws its own.
 */
const LIVE = process.env.EXPO_PUBLIC_LIVE_COVERS === '1';

/** The cover address in a Google Books answer, over https and without the curled page. */
export function parseCover(answer: unknown): string | null {
  const items = (answer as { items?: { volumeInfo?: { imageLinks?: Record<string, string> } }[] } | null)?.items;
  for (const item of Array.isArray(items) ? items : []) {
    const links = item?.volumeInfo?.imageLinks;
    const url = links?.thumbnail ?? links?.smallThumbnail;
    if (url) return url.replace(/^http:/, 'https:').replace(/&edge=curl/, '');
  }
  return null;
}

export const coverQuery = (title: string, author: string) =>
  `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(`intitle:"${title}" inauthor:"${author}"`)}&maxResults=3&fields=items(volumeInfo(imageLinks))`;

type Get = (url: string) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

export function createCoverFinder(get: Get) {
  const found = new Map<string, Promise<string | null>>();
  let line: Promise<unknown> = Promise.resolve();
  let stopped = false;

  async function ask(title: string, author: string): Promise<string | null> {
    if (stopped) return null;
    try {
      const res = await get(coverQuery(title, author));
      if (res.status === 429 || res.status === 403) stopped = true;
      return res.ok ? parseCover(await res.json()) : null;
    } catch {
      return null;
    }
  }

  return (title: string, author: string): Promise<string | null> => {
    const key = `${title}|${author}`.toLowerCase();
    let answer = found.get(key);
    if (!answer) {
      answer = line.then(() => ask(title, author));
      line = answer;
      found.set(key, answer);
    }
    return answer;
  };
}

const find = createCoverFinder((url) => fetch(url));

/** Cover address for a book, or null when there is none or live covers are off. */
export const findCover = (title: string, author: string): Promise<string | null> => (LIVE ? find(title, author) : Promise.resolve(null));
