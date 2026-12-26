import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BookCover } from '../../components/BookCover';
import { BookDetail } from '../../components/BookDetail';
import { Stamp } from '../../components/graphics';
import { LoanDetail } from '../../components/LoanDetail';
import { LoanRow } from '../../components/LoanCard';
import { Screen } from '../../components/Screen';
import { Split } from '../../components/Split';
import { T, useGround } from '../../components/T';
import { Button, Card, Empty, Pill, Section, Segmented } from '../../components/ui';
import { Border, Hue, Ink } from '../../constants/theme';
import type { Book } from '../../data/catalog';
import { shortDate } from '../../lib/dates';
import { byUrgency, dueStamp, isLate } from '../../lib/loanText';
import { isAvailable, isLender, isOpen, loans, otherId, type Loan } from '../../store/loans';
import { nameOf } from '../../store/neighbors';
import { wishlist } from '../../store/saved';
import { getBook, ME, shelf } from '../../store/shelf';
import { useLayout } from '../../store/theme';

const TABS = ['My books', 'Borrowed', 'Wishlist'] as const;
type Pick = { kind: 'book' | 'loan'; id: string };

/** Different heights, like books on a real shelf. */
const LEAN = [80, 72, 82, 76];

function Shelf({ items, onOpen }: { items: Book[]; onOpen: (id: string) => void }) {
  const { shadow } = useGround();
  const [width, setWidth] = useState(350);
  const perRow = Math.max(2, Math.floor((width - 12) / 84));
  const rows: Book[][] = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  return (
    <View style={{ gap: 26 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {rows.map((row, r) => (
        <View key={row[0].id}>
          <View style={styles.standing}>
            {row.map((book, i) => (
              <Pressable key={book.id} accessibilityRole="button" accessibilityLabel={`${book.title} by ${book.author}`} onPress={() => onOpen(book.id)} style={({ pressed }) => pressed && { transform: [{ translateY: -5 }] }}>
                <BookCover book={book} width={LEAN[(i + r) % LEAN.length]} style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }} />
              </Pressable>
            ))}
          </View>
          <View style={[styles.plank, { boxShadow: `4px 4px 0px ${shadow}` }]} />
        </View>
      ))}
    </View>
  );
}

function LateCard({ loan, onOpen }: { loan: Loan; onOpen: () => void }) {
  const book = getBook(loan.bookId);
  if (!book) return null;
  const name = nameOf(otherId(loan));
  const draft = `Hi ${name}! ${book.title} was due ${shortDate(loan.dueAt!)}. When could you bring it back?`;
  return (
    <Card tone="late" style={{ gap: 14 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${book.title}. ${name} has it. Was due ${shortDate(loan.dueAt!)}`} onPress={onOpen} style={{ flexDirection: 'row', gap: 13 }}>
        <BookCover book={book} width={58} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="strong">{book.title}</T>
          <T>{name} has it</T>
          <View style={{ alignSelf: 'flex-start', marginTop: 5, marginLeft: 3 }}><Stamp {...dueStamp(loan)} tilt={-3} /></View>
        </View>
      </Pressable>
      <Button small label={`Remind ${name}`} hint="Opens a message you can edit before sending" onPress={() => router.push({ pathname: '/thread/[id]', params: { id: otherId(loan), draft } })} />
    </Card>
  );
}

export default function Library() {
  const { pane } = useLayout();
  const [tab, setTab] = useState<typeof TABS[number]>('My books');
  const [picked, setPicked] = useState<Pick>();
  const all = loans.use();
  const mine = shelf.use().filter((c) => c.ownerId === ME);
  const saved = wishlist.use().flatMap((id) => getBook(id) ?? []);
  const copies = shelf.use();

  const lent = all.filter((l) => isLender(l) && (l.status === 'out' || l.status === 'agreed')).sort(byUrgency);
  const late = lent.filter((l) => isLate(l));
  const out = lent.filter((l) => !isLate(l));
  const home = mine.filter((c) => !lent.some((l) => l.bookId === c.bookId)).flatMap((c) => getBook(c.bookId) ?? []);
  const borrowed = all.filter((l) => !isLender(l) && isOpen(l)).sort(byUrgency);
  const past = all.filter((l) => !isLender(l) && l.status === 'returned');

  const open = (kind: Pick['kind'], id: string) => (pane ? setPicked({ kind, id }) : router.push(kind === 'book' ? { pathname: '/book/[id]', params: { id } } : { pathname: '/loan/[id]', params: { id } }));
  const row = (l: Loan) => <LoanRow key={l.id} loan={l} onPress={() => open('loan', l.id)} />;
  const add = () => router.push('/add-book');

  const start: Pick | undefined = lent[0] ? { kind: 'loan', id: lent[0].id } : home[0] && { kind: 'book', id: home[0].id };
  const shown = picked ?? start;
  let detail: ReactNode;
  if (pane && shown) detail = shown.kind === 'book' ? <BookDetail key={shown.id} bookId={shown.id} pane /> : <LoanDetail key={shown.id} loanId={shown.id} pane />;

  return (
    <Split pane={detail}>
      <Screen title="Your library" right={<Button small label="Add" icon="plus" tone="you" hint="Add a book to your shelf" onPress={add} style={{ paddingHorizontal: 14 }} />} gap={24}>
        <Segmented options={TABS} value={tab} onChange={setTab} />
        {tab === 'My books' && (
          <>
            {late.map((l) => <LateCard key={l.id} loan={l} onOpen={() => open('loan', l.id)} />)}
            {out.length > 0 && <Section title="Out with neighbors" count={out.length} tone="lend">{out.map(row)}</Section>}
            {home.length > 0
              ? <Section title="On your shelf" count={home.length} gap={16}><Shelf items={home} onOpen={(id) => open('book', id)} /></Section>
              : !lent.length && <Empty title="Your shelf is empty" text="Add a book you’d be happy to lend. Neighbors can ask for it, and you decide who gets it." action="Add a book" onAction={add} />}
          </>
        )}
        {tab === 'Borrowed' && (
          <>
            {borrowed.length > 0
              ? <View style={{ gap: 14 }}>{borrowed.map(row)}</View>
              : <Empty title="Nothing borrowed right now" text="Books you ask for show up here, with the day they’re due back." action="Find a book" tone="borrow" onAction={() => router.navigate('/')} />}
            {past.length > 0 && <Section title="Returned" count={past.length}>{past.map(row)}</Section>}
          </>
        )}
        {tab === 'Wishlist' && (saved.length > 0 ? (
          <View style={{ gap: 14 }}>
            {saved.map((book) => {
              const near = copies.filter((c) => c.bookId === book.id && c.ownerId !== ME && isAvailable(book.id, c.ownerId)).length;
              const text = near ? `${near} nearby` : 'Nobody has it free';
              return (
                <Card key={book.id} label={`${book.title} by ${book.author}. ${text}`} onPress={() => open('book', book.id)} style={styles.wish}>
                  <BookCover book={book} width={40} />
                  <View style={{ flex: 1, gap: 3 }}><T v="strong">{book.title}</T><T v="detail" sub>{book.author}</T><Pill text={text} tone={near ? 'borrow' : 'white'} /></View>
                </Card>
              );
            })}
          </View>
        ) : <Empty title="No saved books yet" text="Tap the bookmark on any book to keep it here." action="Find a book" tone="borrow" onAction={() => router.navigate('/')} />)}
      </Screen>
    </Split>
  );
}

const styles = StyleSheet.create({
  standing: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, paddingHorizontal: 6, marginBottom: -Border },
  plank: { height: 14, borderWidth: Border, borderColor: Ink, borderRadius: 5, backgroundColor: Hue.orange },
  wish: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 11 },
});
