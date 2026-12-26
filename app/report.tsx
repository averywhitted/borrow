import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { goBack, Screen } from '../components/Screen';
import { T } from '../components/T';
import { Button, Chips, Empty, Field, Section } from '../components/ui';
import { getNeighbor, nameOf } from '../store/neighbors';
import { blocked, toggle } from '../store/saved';

const BUGS = ['It crashed', 'It looks wrong', 'It says something wrong', 'It’s slow', 'Something else'];
const PEOPLE = ['Spam or a fake account', 'Harassment', 'Offensive messages', 'A scam', 'Something else'];

/** ?type=bug, or ?type=user&targetId=... Reports go nowhere until there is a backend, and the screen says so. */
export default function Report() {
  const { type, targetId } = useLocalSearchParams<{ type?: string; targetId?: string }>();
  const person = type === 'user' ? getNeighbor(targetId) : undefined;
  const isBlocked = blocked.use().includes(person?.id ?? '');
  const [reason, setReason] = useState<string>();
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const title = person ? `Report ${nameOf(person.id)}` : 'Report a bug';

  if (done) {
    return (
      <Screen title={title} nav="close" footer={<Button label="Done" tone="lend" onPress={goBack} />}>
        <Empty title="Not sent yet" text="Reports aren’t connected in this early version, so nobody has received this. They will be before Borrow opens to neighbors." />
        {person && !isBlocked && <Button label={`Block ${nameOf(person.id)}`} onPress={() => toggle(blocked, person.id)} />}
        {person && isBlocked && <T center>You blocked {nameOf(person.id)}.</T>}
      </Screen>
    );
  }
  return (
    <Screen title={title} nav="close" footer={<Button label={reason ? 'Report' : 'Pick a reason first'} tone="lend" disabled={!reason} onPress={() => setDone(true)} />}>
      <Section title="What happened?"><Chips options={person ? PEOPLE : BUGS} value={reason} onChange={setReason} /></Section>
      <Field label="Tell us more" optional multiline value={text} onChangeText={setText} placeholder={person ? 'Anything that would help us understand' : 'What were you doing, and what did you expect?'} maxLength={1000} />
      {person && <T v="detail" sub>{nameOf(person.id)} won’t know you reported them.</T>}
    </Screen>
  );
}
