import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, plural, shortDate, weekday } from '../lib/dates';
import { isLate, returnDays } from '../lib/loanText';
import {
  agreeToLend, answerMoreTime, askForMoreTime, cancelRequest, declineRequest, extended, handOver, isAvailable, isLender, markReturned,
  otherId, planReturn, undoAgree, type Loan,
} from '../store/loans';
import { nameOf } from '../store/neighbors';
import { ME, titleOf } from '../store/shelf';
import { Confirm, Sheet } from './Sheet';
import { Button, Card, Chips } from './ui';
import { Stamp } from './graphics';
import { T } from './T';

/** Where two neighbors can meet to hand over a book. */
export const meetingPlaces = (neighborId: string) => [`${nameOf(neighborId)}’s stoop`, 'A cafe', 'My place'];

function ReturnSheet({ loan, visible, onClose }: { loan: Loan; visible: boolean; onClose: () => void }) {
  const name = nameOf(otherId(loan));
  const places = meetingPlaces(otherId(loan));
  const days = returnDays(loan.dueAt!);
  const [ahead, setAhead] = useState(days[Math.min(1, days.length - 1)]);
  const [place, setPlace] = useState(places[0]);
  const day = (n: number) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${weekday(addDays(Date.now(), n))} ${new Date(addDays(Date.now(), n)).getDate()}`);
  return (
    <Sheet visible={visible} title="Set up the return" onClose={onClose}>
      <T v="strong">Which day?</T>
      <T v="detail" sub>{isLate(loan) ? 'It’s already late, so sooner is better.' : loan.moreWeeks ? `It’s due ${shortDate(loan.dueAt!)} unless ${name} gives you more time.` : `It’s due ${shortDate(loan.dueAt!)}.`}</T>
      <Chips options={days} value={ahead} onChange={setAhead} name={day} />
      <T v="strong">Where?</T>
      <Chips options={places} value={place} onChange={setPlace} />
      <Button label={`Tell ${name}`} icon="send" tone="borrow" onPress={() => { planReturn(loan.id, { place, at: addDays(Date.now(), ahead) }); onClose(); }} />
    </Sheet>
  );
}

function MoreTimeSheet({ loan, visible, onClose }: { loan: Loan; visible: boolean; onClose: () => void }) {
  const name = nameOf(otherId(loan));
  const [weeks, setWeeks] = useState(1);
  const until = extended(loan.dueAt!, weeks);
  return (
    <Sheet visible={visible} title="Ask for more time" onClose={onClose}>
      <Chips options={[1, 2, 3]} value={weeks} onChange={setWeeks} name={(n) => plural(n, 'week')} />
      <Card tone="borrow" style={styles.until}>
        <T style={{ flex: 1 }}>If {name} says yes, {titleOf(loan.bookId)} is due {shortDate(until)}. Until then, the date stays the same.</T>
        <Stamp top={weekday(until)} main={shortDate(until).toUpperCase()} tone="borrow" />
      </Card>
      <Button label={`Ask ${name}`} icon="send" tone="borrow" onPress={() => { askForMoreTime(loan.id, weeks); onClose(); }} />
    </Sheet>
  );
}

/** The buttons for whoever's turn it is. Nothing shows while the other person decides. */
export function LoanActions({ loan }: { loan: Loan }) {
  const [open, setOpen] = useState<'return' | 'more' | 'back' | 'decline' | 'cancel' | null>(null);
  const close = () => setOpen(null);
  const { id } = loan;
  const name = nameOf(otherId(loan));
  const title = titleOf(loan.bookId);

  if (isLender(loan)) {
    if (loan.status === 'asked') {
      const free = isAvailable(loan.bookId, ME);
      return (
        <View style={{ gap: 12 }}>
          {!free && <T v="bold">Your copy is with someone else right now.</T>}
          <View style={styles.row}>
            <Button label="Lend it" icon="check" tone="lend" disabled={!free} onPress={() => agreeToLend(id)} style={styles.main} />
            <Button label="Not now" onPress={() => setOpen('decline')} style={styles.side} />
          </View>
          <Confirm visible={open === 'decline'} title={`Say not now to ${name}?`} text={`${name} will see that you can’t lend ${title} right now.`} action="Not now" onConfirm={() => declineRequest(id)} onClose={close} keep="Go back" />
        </View>
      );
    }
    if (loan.status === 'agreed') {
      return (
        <View style={styles.row}>
          <Button small label="I handed it over" tone="lend" onPress={() => handOver(id)} style={styles.main} />
          <Button small label="Undo" onPress={() => undoAgree(id)} style={styles.side} />
        </View>
      );
    }
    if (loan.status === 'out' && loan.moreWeeks) {
      return (
        <View style={styles.row}>
          <Button small label={`Give ${plural(loan.moreWeeks, 'week')}`} tone="lend" onPress={() => answerMoreTime(id, true)} style={styles.main} />
          <Button small label="I need it back" onPress={() => answerMoreTime(id, false)} style={styles.main} />
        </View>
      );
    }
    if (loan.status === 'out') {
      return (
        <View>
          <Button small label="I have it back" icon="check" onPress={() => setOpen('back')} />
          <Confirm visible={open === 'back'} title={`Is ${title} back?`} text={`This ends the loan with ${name} and puts the book back on your shelf for others to borrow.`} action="Yes, I have it" onConfirm={() => markReturned(id)} onClose={close} keep="Not yet" />
        </View>
      );
    }
    return null;
  }

  if (loan.status === 'asked') {
    return (
      <View>
        <Button small label="Cancel request" onPress={() => setOpen('cancel')} />
        <Confirm visible={open === 'cancel'} title="Cancel your request?" text={`${name} will see that you no longer need ${title}.`} action="Cancel request" tone="borrow" onConfirm={() => cancelRequest(id)} onClose={close} keep="Keep it" />
      </View>
    );
  }
  if (loan.status === 'out') {
    return (
      <View style={styles.row}>
        <Button label={loan.returnPlan ? 'Change return' : 'Set up return'} tone="you" onPress={() => setOpen('return')} style={styles.main} />
        <Button label={loan.moreWeeks ? 'Asked' : 'More time'} hint={loan.moreWeeks ? `Waiting for ${name} to answer` : undefined} disabled={!!loan.moreWeeks} onPress={() => setOpen('more')} style={styles.side} />
        <ReturnSheet loan={loan} visible={open === 'return'} onClose={close} />
        <MoreTimeSheet loan={loan} visible={open === 'more'} onClose={close} />
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  main: { flexGrow: 3, flexBasis: 140 },
  side: { flexGrow: 2, flexBasis: 100 },
  until: { flexDirection: 'row', alignItems: 'center', gap: 14 },
});
