import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Border, Hue, Ink } from '../constants/theme';
import { loanPill } from '../lib/loanText';
import { isAvailable, isLender, isOpen, loans, openLoanFor, otherId } from '../store/loans';
import { nameOf, NEIGHBORS } from '../store/neighbors';
import { blocked, toggle, waitlist, wishlist } from '../store/saved';
import { books, ME, removeFromShelf, shelf } from '../store/shelf';
import { usePalette } from '../store/theme';
import { Blurb, Facts, SameAuthor } from './AboutBook';
import { Avatar } from './Avatar';
import { BookCover } from './BookCover';
import { Dots } from './graphics';
import { openLoan } from './LoanCard';
import { Rating, Reviews } from './Reviews';
import { Footer, goBack, useTopSpace } from './Screen';
import { Confirm } from './Sheet';
import { GroundContext, Paper, T } from './T';
import { Button, Card, Empty, IconButton, Section } from './ui';

/** One book: what it is, who nearby has it, and how to ask for it. */
export function BookDetail({ bookId, pane }: { bookId: string; pane?: boolean }) {
  const book = books.use().find((b) => b.id === bookId);
  const copies = shelf.use().filter((c) => c.bookId === bookId);
  const saved = wishlist.use().includes(bookId);
  const waiting = waitlist.use();
  const hidden = blocked.use();
  const all = loans.use();
  const p = usePalette();
  const top = useTopSpace();
  const [picked, setPicked] = useState<string>();
  const [removing, setRemoving] = useState(false);

  if (!book) {
    return <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: top, padding: 20 }}><Empty title="We can’t find that book" text="It may have been taken off the shelf." action={pane ? undefined : 'Go back'} onAction={goBack} /></View>;
  }

  const mine = copies.find((c) => c.ownerId === ME);
  const loan = openLoanFor(bookId, all);
  const lenders = NEIGHBORS.filter((n) => !hidden.includes(n.id))
    .flatMap((n) => { const copy = copies.find((c) => c.ownerId === n.id); return copy ? [{ ...n, copy, free: isAvailable(bookId, n.id) }] : []; })
    .sort((a, b) => Number(b.free) - Number(a.free) || a.walk - b.walk);
  const free = lenders.filter((l) => l.free);
  const lender = free.find((l) => l.id === picked) ?? free[0];
  const lentBy = (id: string, before: number) => before + all.filter((l) => l.lenderId === id && l.status === 'returned').length;
  const facts = [book.author, book.year, book.pages && `${book.pages} pages`].filter(Boolean).join(', ');
  const coverWidth = 162;

  let action = null;
  if (loan) action = <Button label="See the loan" tone={isLender(loan) ? 'lend' : 'borrow'} onPress={() => openLoan(loan)} />;
  else if (mine) {
    // A book someone is waiting for stays on the shelf until I answer.
    const asked = all.find((l) => l.bookId === bookId && isLender(l) && isOpen(l));
    action = asked
      ? <Button label={`Answer ${nameOf(otherId(asked))}`} tone="lend" onPress={() => router.push({ pathname: '/thread/[id]', params: { id: otherId(asked) } })} />
      : <Button label="Take it off my shelf" onPress={() => setRemoving(true)} />;
  } else if (lender) {
    action = <Button label={`Ask ${nameOf(lender.id)} to borrow`} tone="borrow" onPress={() => router.push({ pathname: '/borrow-request/[lenderId]', params: { lenderId: lender.id, bookId } })} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={[styles.hero, { height: top + 230 }]}><Dots color={Hue.orange} /></View>
        <View style={styles.column}>
          <GroundContext.Provider value={Paper}>
            <View style={[styles.bar, { top: top - 4 }]}>
              {pane ? <View /> : <IconButton icon="back" label="Back" onPress={goBack} />}
              {!mine && <IconButton icon="bookmark" label={saved ? 'Remove from wishlist' : 'Save to wishlist'} filled={saved} onPress={() => toggle(wishlist, bookId)} />}
            </View>
          </GroundContext.Provider>
          <View style={{ paddingTop: top + 2, alignItems: 'center', pointerEvents: 'none' }}>
            <GroundContext.Provider value={Paper}>
              <BookCover book={book} width={coverWidth} shadow={8} style={{ transform: [{ rotate: '-3deg' }] }} />
            </GroundContext.Provider>
          </View>
          <View style={{ gap: 24, marginTop: 18 }}>
            <View style={{ gap: 6 }}>
              <T v="title">{book.title}</T>
              <T sub>{facts}</T>
              <Rating bookId={bookId} />
              <View style={{ marginTop: 6 }}><Blurb book={book} /></View>
            </View>
            {loan && (
              <Card tone={isLender(loan) ? 'lend' : 'borrow'}>
                <T v="strong">{isLender(loan) ? `${nameOf(otherId(loan))} ${loan.status === 'out' ? 'has your copy' : 'is getting your copy'}` : `From ${nameOf(otherId(loan))}`}</T>
                <T>{loanPill(loan)}</T>
              </Card>
            )}
            {mine && !loan && (
              <Card tone="lend"><T v="strong">On your shelf</T><T>{mine.condition} condition. Neighbors can ask for it.</T></Card>
            )}
            {!mine && !loan && (
              <Section title="Who can lend it?">
                {lenders.length === 0 && <T sub>Nobody within a walk has this one yet. Save it and it stays in your wishlist.</T>}
                <View style={{ gap: 12 }} accessibilityRole="radiogroup">
                  {lenders.map((l) => {
                    const first = nameOf(l.id);
                    const key = `${bookId}/${l.id}`;
                    if (!l.free) {
                      const on = waiting.includes(key);
                      return (
                        <View key={l.id} style={[styles.person, { paddingHorizontal: 11 }]}>
                          <Avatar id={l.id} />
                          <View style={{ flex: 1 }}><T v="strong">{first}</T><T v="detail">Lent out right now</T></View>
                          <Button small label={on ? 'We’ll tell you' : 'Notify me'} tone={on ? 'you' : 'plain'} onPress={() => toggle(waitlist, key)} style={{ borderRadius: 24 }} />
                        </View>
                      );
                    }
                    const on = l.id === lender?.id;
                    const info = `${l.copy.condition}, lent ${lentBy(l.id, l.lent)} books`;
                    const body = (
                      <>
                        <Avatar id={l.id} />
                        <View style={{ flex: 1 }}><T v="strong">{first}</T><T v="detail">{info}</T></View>
                        <T v="bold">{l.walk} min</T>
                        <View style={styles.radio}>{on && <View style={styles.dot} />}</View>
                      </>
                    );
                    return (
                      <Card
                        key={l.id} tone={on ? 'borrow' : undefined} radio checked={on} onPress={() => setPicked(l.id)}
                        label={`${first}, ${info}, ${l.walk} minute walk`} style={styles.person}
                      >{body}</Card>
                    );
                  })}
                </View>
                {lender && <Button small label={`See ${nameOf(lender.id)}’s shelf`} onPress={() => router.push({ pathname: '/user/[id]', params: { id: lender.id } })} style={{ alignSelf: 'flex-start' }} />}
              </Section>
            )}
            <Facts book={book} />
            <Reviews bookId={bookId} />
            <SameAuthor book={book} />
          </View>
        </View>
      </ScrollView>
      {action && <Footer tab={pane}>{action}</Footer>}
      <Confirm
        visible={removing} title={`Take ${book.title} off your shelf?`} text="Neighbors won’t see it any more. You can add it again later." action="Take it off" onClose={() => setRemoving(false)}
        onConfirm={() => { removeFromShelf(bookId); if (!pane) goBack(); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { position: 'absolute', left: 0, right: 0, top: 0, borderBottomWidth: Border, borderBottomColor: Ink },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20 },
  bar: { position: 'absolute', left: 18, right: 18, zIndex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 9 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: Border, borderColor: Ink, backgroundColor: Hue.white, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Ink },
});
