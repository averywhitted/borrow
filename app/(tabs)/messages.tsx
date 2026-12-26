import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '../../components/Avatar';
import { BookCover } from '../../components/BookCover';
import { Conversation } from '../../components/Conversation';
import { askLine } from '../../components/LoanDetail';
import { Screen } from '../../components/Screen';
import { Split } from '../../components/Split';
import { T } from '../../components/T';
import { Button, Card, Empty, Pill } from '../../components/ui';
import { ago } from '../../lib/dates';
import { byUrgency, loanCard, loanPill, openWith, toneOf } from '../../lib/loanText';
import { loans, needsMyAnswer, otherId } from '../../store/loans';
import { nameOf } from '../../store/neighbors';
import { blocked } from '../../store/saved';
import { getBook } from '../../store/shelf';
import { useLayout } from '../../store/theme';
import { threads } from '../../store/threads';

export default function Messages() {
  const { pane } = useLayout();
  const hidden = blocked.use();
  const all = loans.use();
  const list = threads.use().filter((t) => !hidden.includes(t.neighborId)).sort((a, b) => b.updatedAt - a.updatedAt);
  const asks = all.filter((l) => needsMyAnswer(l) && !hidden.includes(otherId(l))).sort(byUrgency);
  const [picked, setPicked] = useState<string>();
  const selected = pane ? picked ?? (asks[0] ? otherId(asks[0]) : list[0]?.neighborId) : undefined;
  const open = (id: string) => (pane ? setPicked(id) : router.push({ pathname: '/thread/[id]', params: { id } }));
  // A neighbor with a question for me is already at the top.
  const others = list.filter((t) => !asks.some((l) => otherId(l) === t.neighborId));

  return (
    <Split pane={selected && <Conversation key={selected} neighborId={selected} pane />}>
      <Screen title="Messages" gap={14}>
        {asks.map((l) => {
          const book = getBook(l.bookId);
          const name = nameOf(otherId(l));
          const card = loanCard(l);
          return (
            <Card key={l.id} tone="lend" style={{ gap: 14, marginBottom: 6 }}>
              <View style={styles.ask}>
                {book && <BookCover book={book} width={54} />}
                <View style={{ flex: 1, gap: 4 }}><T v="section">{card.head}</T><T>{l.status === 'asked' ? askLine(l) : card.sub}</T></View>
              </View>
              <Button small label={`Answer ${name}`} tone="lend" onPress={() => open(otherId(l))} />
            </Card>
          );
        })}
        {others.map((t) => {
          const loan = openWith(t.neighborId, all)[0];
          const book = getBook(loan?.bookId);
          const last = t.messages[t.messages.length - 1];
          const line = last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'No messages yet';
          const name = nameOf(t.neighborId);
          return (
            <Card
              key={t.neighborId} onPress={() => open(t.neighborId)} style={styles.row}
              label={`${name}${t.unread ? ', new message' : ''}. ${line}. ${loan ? loanPill(loan) : ''}`}
            >
              <View style={{ width: 62, height: 56 }}>
                <Avatar id={t.neighborId} size={46} />
                {book && <BookCover book={book} width={26} style={{ position: 'absolute', right: 0, bottom: 0 }} />}
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={styles.between}><T v="strong" style={{ flexShrink: 1 }} numberOfLines={1}>{name}</T><T v="detail" sub>{t.muted ? 'Muted' : ago(t.updatedAt)}</T></View>
                <T v={t.unread ? 'tag' : 'detail'} numberOfLines={1}>{line}</T>
                {loan && <Pill text={loanPill(loan)} tone={toneOf(loan)} />}
              </View>
            </Card>
          );
        })}
        {!asks.length && !others.length && <Empty title="No messages yet" text="Ask a neighbor for a book and you can sort out the handoff here." action="Find a book" tone="borrow" onAction={() => router.navigate('/')} />}
      </Screen>
    </Split>
  );
}

const styles = StyleSheet.create({
  ask: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
