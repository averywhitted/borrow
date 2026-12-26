import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BookCover } from '../../components/BookCover';
import { BookDetail } from '../../components/BookDetail';
import { FirstBook } from '../../components/FirstBook';
import { Stamp } from '../../components/graphics';
import { openLoan } from '../../components/LoanCard';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { Split } from '../../components/Split';
import { T } from '../../components/T';
import { Card, Chip, Chips, Empty, Field, Section } from '../../components/ui';
import { genresIn, listNearby, matches, mixNeighbors, type Listing } from '../../lib/browse';
import { DAY } from '../../lib/dates';
import { dueSoon, dueStamp, dueText } from '../../lib/loanText';
import { isAvailable, loans, openLoanFor } from '../../store/loans';
import { nameOf, NEIGHBORS } from '../../store/neighbors';
import { profile } from '../../store/profile';
import { blocked } from '../../store/saved';
import { books, copyOf, getBook, ME, shelf } from '../../store/shelf';
import { useLayout } from '../../store/theme';

const WALKS = [5, 10, 15, 20, 30];

function BookTile({ item, width, selected, onPress }: { item: Listing; width: number; selected?: boolean; onPress: () => void }) {
  const { book, neighbor } = item;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${book.title} by ${book.author}. ${nameOf(neighbor.id)}, ${neighbor.walk} minute walk`}
      accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [{ width }, pressed && { transform: [{ translateX: 2 }, { translateY: 2 }] }]}
    >
      <BookCover book={book} width={width} shadow={selected ? 0 : width > 120 ? 5 : 4} selected={selected} />
      <T v="bold" numberOfLines={1} style={{ marginTop: 11 }}>{book.title}</T>
      <T v="detail" sub numberOfLines={1}>{nameOf(neighbor.id)}, {neighbor.walk} min</T>
    </Pressable>
  );
}

export default function Browse() {
  const { sidebar, pane } = useLayout();
  const { place } = profile.use();
  const copies = shelf.use();
  const catalog = books.use();
  const all = loans.use();
  const hidden = blocked.use();
  const [query, setQuery] = useState('');
  const [walk, setWalk] = useState(15);
  const [genre, setGenre] = useState<string>();
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<string>();

  const nearby = useMemo(() => listNearby(copies, catalog, NEIGHBORS.filter((n) => !hidden.includes(n.id)), {
    maxWalk: walk, available: isAvailable, hide: (id) => !!copyOf(id, ME) || !!openLoanFor(id, all),
  }), [copies, catalog, hidden, walk, all]);
  const genres = useMemo(() => genresIn(nearby), [nearby]);
  const inGenre = genre && genres.includes(genre) ? genre : undefined;
  const due = dueSoon(all);
  const dueBook = getBook(due?.bookId);

  const walkSheet = (
    <Sheet visible={choosing} title="How far will you walk?" onClose={() => setChoosing(false)}>
      <Chips options={WALKS} value={walk} onChange={(m) => { setWalk(m); setChoosing(false); }} name={(m) => `${m} min`} />
    </Sheet>
  );

  if (!nearby.length) {
    return (
      <>
        <FirstBook
          tab burst={'You’re\nfirst!'} title="Start your street’s library"
          text={`Nobody within a ${walk} minute walk has added a book yet. Put one on the shelf and it’s the first thing neighbors see when they join.`}
          extra={<Chip label={`Look further than ${walk} min`} icon="down" onPress={() => setChoosing(true)} />}
        />
        {walkSheet}
      </>
    );
  }

  const filtering = !!query.trim() || !!inGenre;
  const results = mixNeighbors(nearby.filter((l) => matches(l, query) && (!inGenre || l.book.genres.includes(inGenre))));
  const fresh = nearby.filter((l) => Date.now() - l.addedAt < 14 * DAY).sort((a, b) => b.addedAt - a.addedAt);
  const rest = mixNeighbors(nearby.filter((l) => !fresh.includes(l)));
  const shown = filtering || !rest.length ? results : rest;
  const selected = pane ? picked ?? shown[0]?.book.id : undefined;
  const open = (id: string) => (pane ? setPicked(id) : router.push({ pathname: '/book/[id]', params: { id } }));

  const tiles = (items: Listing[], width: number, grid: boolean) => {
    const made = items.map((item) => <BookTile key={item.book.id} item={item} width={width} selected={item.book.id === selected} onPress={() => open(item.book.id)} />);
    return grid
      ? <View style={styles.grid}>{made}</View>
      : <ScrollView horizontal style={styles.row} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>{made}</ScrollView>;
  };
  const block = (title: string, items: Listing[], width: number) => (
    <Section title={title} gap={0} inset>{tiles(items, sidebar ? 130 : width, sidebar)}</Section>
  );

  return (
    <Split pane={selected && <BookDetail key={selected} bookId={selected} pane />}>
      <Screen title={`Books in ${place.split(',')[0] || 'your area'}`} wide gap={18}>
        <View style={{ paddingHorizontal: 20, gap: 18 }}>
          <Field icon="search" raised placeholder="Title, author, neighbor" value={query} onChangeText={setQuery} returnKeyType="search" clearButtonMode="while-editing" autoCorrect={false} />
          {due && dueBook && !sidebar && (
            <Card tone={dueStamp(due).tone} onPress={() => openLoan(due)} label={`${dueText(due)}: ${dueBook.title}`} style={styles.due}>
              <BookCover book={dueBook} width={42} />
              <View style={{ flex: 1, gap: 4 }}><T v="strong">{dueText(due)}</T><T v="detail">{dueBook.title}</T></View>
              <Stamp {...dueStamp(due)} />
            </Card>
          )}
        </View>
        <ScrollView horizontal style={styles.row} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          <Chip label={`${walk} min`} icon="down" on onPress={() => setChoosing(true)} />
          {genres.map((g) => <Chip key={g} label={g} on={g === inGenre} onPress={() => setGenre(g === inGenre ? undefined : g)} />)}
        </ScrollView>
        {filtering ? (
          results.length
            ? <View style={{ gap: 0 }}><T v="section" style={{ paddingHorizontal: 20 }}>{results.length === 1 ? '1 book' : `${results.length} books`}</T>{tiles(results, sidebar ? 130 : 146, true)}</View>
            : <View style={{ paddingHorizontal: 20 }}><Empty title="Nothing by that name nearby" text={`No book within ${walk} minutes matches. Try fewer words, or look further.`} action="Look further" onAction={() => setChoosing(true)} /></View>
        ) : (
          <>
            {rest.length > 0 && block('A short walk away', rest, 146)}
            {fresh.length > 0 && block('New on the shelves', fresh, 100)}
          </>
        )}
      </Screen>
      {walkSheet}
    </Split>
  );
}

const styles = StyleSheet.create({
  // Scroll views grow to fill spare height unless told not to.
  row: { flexGrow: 0 },
  due: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 11 },
  chips: { paddingHorizontal: 20, paddingTop: 2, paddingBottom: 5, gap: 10, alignItems: 'center' },
  shelf: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, gap: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 26, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
});
