import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BookCover } from '../../components/BookCover';
import { Stamp } from '../../components/graphics';
import { meetingPlaces } from '../../components/LoanActions';
import { Press } from '../../components/Press';
import { goBack, Screen } from '../../components/Screen';
import { T, useGround } from '../../components/T';
import { Button, Card, Chips, Empty, Field, Section } from '../../components/ui';
import { Hue, Ink } from '../../constants/theme';
import { addDays, plural, shortDate, weekday } from '../../lib/dates';
import { askToBorrow, isAvailable, loans, openLoanFor } from '../../store/loans';
import { getNeighbor, nameOf } from '../../store/neighbors';
import { copyOf, getBook } from '../../store/shelf';

const WEEKS = [2, 3, 4, 6];

export default function BorrowRequest() {
  const { lenderId, bookId } = useLocalSearchParams<{ lenderId: string; bookId: string }>();
  loans.use(); // re-check availability when a loan changes
  const ground = useGround();
  const person = getNeighbor(lenderId);
  const book = getBook(bookId);
  const places = meetingPlaces(lenderId);
  const [weeks, setWeeks] = useState(3);
  const [place, setPlace] = useState(places[0]);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const name = nameOf(lenderId);

  if (!person || !book || (!sent && (!isAvailable(bookId, lenderId) || openLoanFor(bookId)))) {
    return <Screen title="Borrow a book" nav="close"><Empty title="This one can’t be asked for" text={openLoanFor(bookId) ? 'You already have a request or a loan for this book.' : 'It’s with someone else right now.'} action="Go back" onAction={goBack} /></Screen>;
  }

  const back = addDays(Date.now(), weeks * 7);
  const send = () => {
    if (!askToBorrow({ bookId, lenderId, weeks, place, note })) return;
    setSent(true);
    router.replace({ pathname: '/thread/[id]', params: { id: lenderId } });
  };
  return (
    <Screen title={`Borrow from ${name}`} nav="close" footer={<Button label={`Send to ${name}`} icon="send" tone="borrow" onPress={send} />}>
      <View style={styles.book}>
        <BookCover book={book} width={42} />
        <View style={{ flex: 1, gap: 2 }}><T v="strong">{book.title}</T><T sub>{person.walk} min walk, {copyOf(bookId, lenderId)?.condition.toLowerCase()} condition</T></View>
      </View>
      <Section title="How long do you need?">
        <View style={styles.weeks} accessibilityRole="radiogroup">
          {WEEKS.map((n) => (
            <View key={n} style={{ flex: 1, alignItems: 'center', gap: 9 }}>
              <Press onPress={() => setWeeks(n)} accessibilityRole="radio" accessibilityState={{ checked: n === weeks }} accessibilityLabel={plural(n, 'week')} style={[styles.week, { backgroundColor: n === weeks ? Hue.you : ground.surface }]}>
                <T v="title" color={n === weeks ? Ink : undefined} maxFontSizeMultiplier={1.2}>{n}</T>
              </Press>
              <T v="tag" aria-hidden>weeks</T>
            </View>
          ))}
        </View>
      </Section>
      <Card tone="borrow" style={styles.until}>
        <View style={{ flex: 1, gap: 5 }}><T v="strong">Back by {shortDate(back)}</T><T v="detail">If you pick it up today. The clock starts at the handoff.</T></View>
        <Stamp large top={weekday(back)} main={shortDate(back).toUpperCase()} tone="borrow" tilt={-6} />
      </Card>
      <Section title="Where could you meet?"><Chips options={places} value={place} onChange={setPlace} /></Section>
      <Field label="Say hello" optional multiline value={note} onChangeText={setNote} placeholder="I’ve wanted to read this for ages!" maxLength={500} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  book: { flexDirection: 'row', alignItems: 'center', gap: 13, marginTop: -8 },
  weeks: { flexDirection: 'row', gap: 12 },
  week: { width: '100%', maxWidth: 110, height: 76, alignItems: 'center', justifyContent: 'center' },
  until: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
});
