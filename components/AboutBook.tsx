import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Border, Ink } from '../constants/theme';
import type { Book } from '../data/catalog';
import { DETAILS } from '../data/bookDetails';
import { plural } from '../lib/dates';
import { books } from '../store/shelf';
import { usePalette } from '../store/theme';
import { BookCover } from './BookCover';
import { T, useGround } from './T';
import { Section } from './ui';

/** The blurb: its opening, then the rest on request. */
export function Blurb({ book }: { book: Book }) {
  const [open, setOpen] = useState(false);
  const more = DETAILS[book.id]?.more;
  if (!book.about) return null;
  return (
    <View style={{ gap: 10 }}>
      <T>{book.about}</T>
      {open && more?.split('\n\n').map((part) => <T key={part}>{part}</T>)}
      {more && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} hitSlop={6} style={styles.more}>
          <T v="bold" style={{ textDecorationLine: 'underline' }}>{open ? 'Show less' : 'Read more'}</T>
        </Pressable>
      )}
    </View>
  );
}

/** At about 250 words a minute and 275 words a page. */
function readingTime(pages: number): string {
  const hours = Math.max(1, Math.round((pages * 275) / 250 / 60));
  return `About ${plural(hours, 'hour')}`;
}

export function Facts({ book }: { book: Book }) {
  const ground = useGround();
  const p = usePalette();
  const d = DETAILS[book.id];
  const rows = ([
    ['Genre', book.genres.join(', ')],
    ['First published', book.year],
    ['Length', book.pages && `${book.pages} pages`],
    ['Reading time', book.pages && readingTime(book.pages)],
    ['Series', d?.series],
    ['Set in', d?.setting],
    ['Translated from', d?.original],
    ['Awards', d?.awards],
  ] as [string, string | number | undefined][]).filter(([, value]) => value);
  if (!rows.length) return null;
  return (
    <Section title="About this book">
      <View style={[styles.table, { backgroundColor: ground.surface }]}>
        {rows.map(([label, value], i) => (
          <View key={label} accessible accessibilityLabel={`${label}: ${value}`} style={[styles.row, i > 0 && { borderTopWidth: Border, borderTopColor: p.line }]}>
            <T sub style={styles.label}>{label}</T><T v="bold" style={{ flex: 1 }}>{value}</T>
          </View>
        ))}
      </View>
    </Section>
  );
}

/** Other books here by the same author. */
export function SameAuthor({ book }: { book: Book }) {
  const others = books.use().filter((b) => b.author === book.author && b.id !== book.id);
  if (!others.length) return null;
  return (
    <Section title={`More by ${book.author}`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 18, paddingBottom: 6, paddingRight: 6 }}>
        {others.map((b) => (
          <Pressable key={b.id} accessibilityRole="button" accessibilityLabel={`${b.title} by ${b.author}`} onPress={() => router.push({ pathname: '/book/[id]', params: { id: b.id } })} style={{ width: 100 }}>
            <BookCover book={b} width={100} shadow={4} />
            <T v="tag" numberOfLines={2} style={{ marginTop: 9 }}>{b.title}</T>
          </Pressable>
        ))}
      </ScrollView>
    </Section>
  );
}

const styles = StyleSheet.create({
  more: { minHeight: 32, justifyContent: 'center', alignSelf: 'flex-start' },
  table: { borderWidth: Border, borderColor: Ink, borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
  label: { width: 128 },
});
