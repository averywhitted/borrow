import { COVER_ART, type CoverArt } from '../data/coverArt';

/** Flat grounds for books with no drawn cover and no photo. */
const PLAIN: [bg: string, ink: string, accent: string][] = [
  ['#F0673A', '#15161A', '#FFD27A'],
  ['#23483B', '#F3E9C6', '#F6B73C'],
  ['#F7D648', '#15161A', '#E0402A'],
  ['#13245A', '#FFFFFF', '#69B8D6'],
  ['#F4A3B4', '#15161A', '#A82F2A'],
  ['#201C2E', '#FFFFFF', '#DC3A2C'],
  ['#8FCBB8', '#15161A', '#1F5B4A'],
  ['#A82F2A', '#FFFFFF', '#F6C64F'],
];

const MOTIFS: ((c: string) => string)[] = [
  (c) => `<circle cx="78" cy="112" r="34" fill="${c}"/>`,
  (c) => `<path d="M0 150L44 88l26 34 18-22 32 50z" fill="${c}"/>`,
  (c) => `<path d="M12 92h96v10H12zM12 112h96v10H12zM12 132h62v10H12z" fill="${c}"/>`,
  (c) => `<path d="M26 152V104a34 34 0 0168 0v48z" fill="${c}"/>`,
  (c) => `<path d="M60 78l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="${c}"/>`,
];

function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

const WIDTH = 98; // room for text on the 120-wide sheet
const CHAR = 0.6; // JetBrains Mono: every letter is 0.6 em wide

/** Breaks a title between words, never inside one, into even lines at the largest size that fits. */
export function fitTitle(title: string): { size: number; lines: string[] } {
  const words = title.split(/\s+/).filter(Boolean);
  for (let max = Math.max(1, ...words.map((w) => w.length)); ; max++) {
    const lines: string[] = [];
    for (const word of words) {
      const last = lines[lines.length - 1];
      if (last !== undefined && last.length + 1 + word.length <= max) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    const size = Math.min(23, WIDTH / (max * CHAR));
    // Two lines look best. Long titles get up to four before the type turns tiny.
    if (lines.length <= (twoLinesFit(words) ? 2 : 4) || max >= title.length) return { size, lines };
  }
}

/** Whether two lines leave the title readable: about 12 letters each. */
function twoLinesFit(words: string[]): boolean {
  const total = words.join(' ').length;
  return words.some((_, i) => {
    const first = words.slice(0, i + 1).join(' ').length;
    return Math.max(first, total - first - 1) <= 13;
  });
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The drawn cover for a book, as SVG. Used whenever there is no real cover image. */
export function coverSvg(book: { id: string; title: string; author: string }, font: string): string {
  const h = hash(book.title);
  const [bg, ink, accent] = PLAIN[h % PLAIN.length];
  const art: CoverArt = COVER_ART[book.id] ?? { bg, ink, by: ink, art: MOTIFS[(h >>> 4) % MOTIFS.length](accent) };
  const { size, lines } = fitTitle(book.title);
  const text = lines
    .map((l, i) => `<text x="11" y="${(8 + size + i * size * 1.09).toFixed(1)}" font-family="${font}" font-size="${size.toFixed(1)}" fill="${art.ink}">${esc(l)}</text>`)
    .join('');
  const bySize = Math.min(8.5, WIDTH / (book.author.length * CHAR));
  return `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice"><rect width="120" height="180" fill="${art.bg}"/>${art.art}${text}<text x="11" y="172" font-family="${font}" font-size="${bySize.toFixed(1)}" fill="${art.by}">${esc(book.author)}</text></svg>`;
}
