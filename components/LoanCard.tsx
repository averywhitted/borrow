import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Hue } from '../constants/theme';
import { dueStamp, isLate, loanCard, loanPill, toneOf } from '../lib/loanText';
import { isLender, otherId, type Loan } from '../store/loans';
import { nameOf } from '../store/neighbors';
import { getBook } from '../store/shelf';
import { BookCover } from './BookCover';
import { LoanActions } from './LoanActions';
import { Stamp, Steps } from './graphics';
import { Card, Pill } from './ui';
import { T } from './T';

const STEP = { asked: 0, agreed: 1, out: 2, returned: 3, declined: 0, cancelled: 0 };
export const openLoan = (l: Loan) => router.push({ pathname: '/loan/[id]', params: { id: l.id } });

/** The whole state of a loan, with the next step for whoever's turn it is. */
export function LoanCard({ loan }: { loan: Loan }) {
  const book = getBook(loan.bookId);
  const { head, sub } = loanCard(loan);
  if (!book) return null;
  return (
    <Card tone={toneOf(loan)} style={{ gap: 14 }}>
      <View style={styles.row}>
        <BookCover book={book} width={58} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="section" accessibilityLiveRegion="polite">{head}</T>
          <T>{sub}</T>
        </View>
      </View>
      <Steps at={STEP[loan.status]} color={isLender(loan) ? Hue.lend : Hue.borrow} />
      <LoanActions loan={loan} />
    </Card>
  );
}

/** One loan in a list. Opens the loan. */
export function LoanRow({ loan, onPress }: { loan: Loan; onPress?: () => void }) {
  const book = getBook(loan.bookId);
  if (!book) return null;
  const who = isLender(loan) ? `${nameOf(otherId(loan))} has it` : `From ${nameOf(otherId(loan))}`;
  const stamp = loan.status === 'out' ? dueStamp(loan) : null;
  return (
    <Card onPress={onPress ?? (() => openLoan(loan))} label={`${book.title}. ${loan.status === 'out' ? who : ''} ${loanPill(loan)}`} style={[styles.row, { padding: 11 }]}>
      <BookCover book={book} width={40} />
      <View style={{ flex: 1, gap: 3 }}>
        <T v="strong" numberOfLines={2}>{book.title}</T>
        {loan.status === 'out' ? <T>{who}</T> : <Pill text={loanPill(loan)} tone={loan.status === 'returned' ? 'white' : toneOf(loan)} />}
      </View>
      {stamp && <Stamp {...stamp} tilt={isLate(loan) ? -3 : -4} />}
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 13 } });
