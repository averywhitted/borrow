import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Border, Hue, Ink } from '../constants/theme';
import { daysUntil, longWeekday, plural, shortDate } from '../lib/dates';
import { isLate, loanCard, toneOf } from '../lib/loanText';
import { isLender, loans, otherId, type Loan } from '../store/loans';
import { getNeighbor, nameOf } from '../store/neighbors';
import { getBook } from '../store/shelf';
import { Avatar } from './Avatar';
import { BookCover } from './BookCover';
import { Burst, Dashes, Dots, Stamp } from './graphics';
import { Icon } from './Icon';
import { LoanActions } from './LoanActions';
import { goBack, useTopSpace } from './Screen';
import { Bold, GroundContext, Paper, T } from './T';
import { Empty, IconButton } from './ui';

/** What the burst and the words beside it say. */
function headline(l: Loan): { big?: string; head: string; sub: string } {
  const name = nameOf(otherId(l));
  if (l.status === 'out') {
    const days = daysUntil(l.dueAt!);
    const walk = `${name} is ${getNeighbor(otherId(l))?.walk ?? '?'} min away.`;
    const sub = l.moreWeeks || l.returnPlan ? loanCard(l).sub : walk;
    if (days === 0) return { big: '0', head: 'due today', sub };
    return { big: String(Math.abs(days)), head: `${Math.abs(days) === 1 ? 'day' : 'days'} ${days < 0 ? 'late' : 'left'}`, sub };
  }
  if (l.status === 'returned') return { head: 'Returned', sub: isLender(l) ? `${name} brought it back.` : `You brought it back to ${name}.` };
  if (l.status === 'asked' || l.status === 'agreed') return { big: String(l.weeks), head: l.weeks === 1 ? 'week' : 'weeks', sub: loanCard(l).sub };
  return { head: 'Not this time', sub: loanCard(l).sub };
}

/** The library slip for one loan. */
export function LoanDetail({ loanId, pane }: { loanId: string; pane?: boolean }) {
  const loan = loans.use().find((l) => l.id === loanId);
  const top = useTopSpace();
  const { bottom } = useSafeAreaInsets();
  const book = getBook(loan?.bookId);
  if (!loan || !book) return <View style={{ paddingTop: top, padding: 20 }}><Empty title="This loan is gone" text="It may have been cancelled." action={pane ? undefined : 'Go back'} onAction={goBack} /></View>;

  const other = otherId(loan);
  const name = nameOf(other);
  const lender = isLender(loan);
  const late = isLate(loan);
  const { big, head, sub } = headline(loan);
  const rows: [string, number | undefined][] = [
    [lender ? `${name} asked` : 'You asked', loan.askedAt],
    [lender ? 'You agreed' : `${name} agreed`, loan.agreedAt],
    ['Picked up', loan.pickedUpAt],
    ['Returned', loan.returnedAt],
  ];
  const tone = toneOf(loan);
  return (
    <View style={{ flex: 1 }}>
      <Dots color={late ? Hue.late : lender ? Hue.lend : Hue.borrow} />
      <ScrollView contentContainerStyle={[styles.column, { paddingTop: top, paddingBottom: bottom + 22 }]}>
        <GroundContext.Provider value={Paper}>
          <View style={styles.top}>
            {pane ? <View /> : <IconButton icon="back" label="Back" onPress={goBack} />}
            <IconButton icon="chat" label={`Message ${name}`} onPress={() => router.push({ pathname: '/thread/[id]', params: { id: other } })} />
          </View>
        </GroundContext.Provider>
        <GroundContext.Provider value={late ? Paper : Bold}>
          <View style={styles.hero} accessible accessibilityLabel={`${big ?? ''} ${head}. ${sub}`}>
            <Burst>{big ? <T color={Ink} style={styles.number} allowFontScaling={false}>{big}</T> : <Icon name={loan.status === 'returned' ? 'check' : 'close'} size={48} color={Ink} />}</Burst>
            <View style={{ flex: 1, gap: 4 }}>
              <T v="title">{head}</T>
              <T v="bold">{sub}</T>
            </View>
          </View>
        </GroundContext.Provider>
        <GroundContext.Provider value={Paper}>
          <View style={styles.ticket}>
            <View style={styles.book}>
              <BookCover book={book} width={86} />
              <View style={{ flex: 1, gap: 4 }}>
                <T v="section" style={{ fontSize: 20, lineHeight: 24 }}>{book.title}</T>
                <T sub>{book.author}</T>
                <View style={styles.person}><Avatar id={other} size={34} /><T v="bold" style={{ flex: 1 }}>{lender ? `With ${name}` : name}</T></View>
              </View>
            </View>
            <View style={styles.rows}>
              {rows.filter(([, t]) => t).map(([label, t], i) => (
                <View key={label}>
                  {i > 0 && <Dashes />}
                  <View style={styles.line}><T>{label}</T><T v="strong">{shortDate(t!).toUpperCase()}</T></View>
                </View>
              ))}
              {!loan.dueAt && <><Dashes /><View style={styles.line}><T>Meet at</T><T v="strong">{loan.place}</T></View></>}
            </View>
            {loan.dueAt && (
              <View style={[styles.due, { backgroundColor: tone === 'late' ? Hue.late : lender ? Hue.lendSoft : Hue.borrowSoft }]}>
                <T v="section" style={{ flexShrink: 1 }}>{late ? 'Was due' : 'Date due'}</T>
                <Stamp large top={longWeekday(loan.dueAt)} main={shortDate(loan.dueAt).toUpperCase()} tone={tone} tilt={-6} />
              </View>
            )}
          </View>
          <View style={{ flexGrow: 1, minHeight: 28 }} />
          <LoanActions loan={loan} />
        </GroundContext.Provider>
      </ScrollView>
    </View>
  );
}

/** "3 weeks, 14 min walk" */
export const askLine = (l: Loan) => `${plural(l.weeks, 'week')}, ${getNeighbor(otherId(l))?.walk} min walk`;

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, flexGrow: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 12, marginLeft: -4 },
  number: { fontFamily: 'JetBrainsMono_800ExtraBold', fontSize: 52, lineHeight: 60 },
  ticket: { backgroundColor: Hue.white, borderWidth: Border, borderColor: Ink, borderRadius: 14, overflow: 'hidden' },
  book: { flexDirection: 'row', gap: 15, padding: 18, paddingBottom: 14 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  rows: { borderTopWidth: Border, borderTopColor: Ink, paddingHorizontal: 18, paddingVertical: 4 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 45, flexWrap: 'wrap', alignContent: 'center' },
  due: { borderTopWidth: Border, borderTopColor: Ink, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 20 },
});
