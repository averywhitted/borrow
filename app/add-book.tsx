import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AddCopy } from '../components/AddCopy';
import { BookCover } from '../components/BookCover';
import { Screen } from '../components/Screen';
import { T } from '../components/T';
import { Button, Card, Empty, Field, Pill } from '../components/ui';
import type { Book } from '../data/catalog';
import { books, ME, shelf } from '../store/shelf';

export default function AddBook() {
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState<Book>();
  const mine = shelf.use().filter((c) => c.ownerId === ME).map((c) => c.bookId);
  const q = query.trim().toLowerCase();
  const results = books.use().filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(q) && (q || !mine.includes(b.id))).slice(0, 20);
  const typeIn = () => router.push({ pathname: '/add-book-manual', params: { title: query.trim() } });
  return (
    <Screen title="Add a book" nav="close" gap={18}>
      <Field icon="search" raised placeholder="Title or author" value={query} onChangeText={setQuery} returnKeyType="search" autoCorrect={false} />
      <View style={styles.row}>
        <Button small label="Scan" icon="scan" onPress={() => router.push('/scan-barcode')} style={{ flex: 1 }} />
        <Button small label="Type it in" onPress={typeIn} style={{ flex: 1 }} />
      </View>
      {results.length === 0 && <Empty title="We don’t know that one" text="Type in the title and author and it goes on your shelf like any other book." action="Type it in" onAction={typeIn} />}
      <View style={{ gap: 14 }}>
        {results.map((book) => {
          const have = mine.includes(book.id);
          const inside = (
            <>
              <BookCover book={book} width={40} />
              <View style={{ flex: 1, gap: 2 }}><T v="strong">{book.title}</T><T v="detail" sub>{[book.author, book.year].filter(Boolean).join(', ')}</T></View>
              {have && <Pill text="On your shelf" tone="lend" />}
            </>
          );
          return <Card key={book.id} label={`Add ${book.title} by ${book.author}`} onPress={have ? undefined : () => setAdding(book)} style={styles.book}>{inside}</Card>;
        })}
      </View>
      {adding && <AddCopy book={adding} onClose={() => setAdding(undefined)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14 },
  book: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 10 },
});
