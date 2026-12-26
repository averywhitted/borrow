import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AddCopy } from '../components/AddCopy';
import { BookCover } from '../components/BookCover';
import { Screen } from '../components/Screen';
import { Button, Chips, Field, Section } from '../components/ui';
import { GENRES, type Book } from '../data/catalog';
import { copyOf, ME, newBook } from '../store/shelf';

export default function AddByHand() {
  const start = useLocalSearchParams<{ title?: string }>();
  const [title, setTitle] = useState(start.title ?? '');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [genres, setGenres] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const [adding, setAdding] = useState<Book>();
  const ready = title.trim() && author.trim();
  const next = () => {
    setTried(true);
    if (ready) setAdding(newBook({ title: title.trim(), author: author.trim(), year: Number(year) || undefined, genres }));
  };
  const close = () => {
    const added = adding && copyOf(adding.id, ME);
    setAdding(undefined);
    if (!added) return; // changed my mind: keep what I typed
    setTried(false); setTitle(''); setAuthor(''); setYear(''); setGenres([]);
  };
  return (
    <Screen title="Type it in" nav="close" footer={<Button label="Next" tone="lend" onPress={next} />} gap={22}>
      <View style={{ alignItems: 'center' }}><BookCover book={{ id: 'new', title: title.trim() || 'Your book', author: author.trim() || 'Author' }} width={120} /></View>
      <Field label="Title" value={title} onChangeText={setTitle} placeholder="Piranesi" autoCapitalize="words" error={tried && !title.trim() ? 'Add the title to go on.' : undefined} />
      <Field label="Author" value={author} onChangeText={setAuthor} placeholder="Susanna Clarke" autoCapitalize="words" error={tried && !author.trim() ? 'Add the author to go on.' : undefined} />
      <Field label="Year" optional value={year} onChangeText={(t) => setYear(t.replace(/\D/g, '').slice(0, 4))} placeholder="2020" keyboardType="number-pad" />
      <Section title="Genres"><Chips many options={GENRES} value={genres} onChange={(g) => setGenres((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]))} /></Section>
      {adding && <AddCopy book={adding} onClose={close} />}
    </Screen>
  );
}
