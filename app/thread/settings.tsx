import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/Avatar';
import { goBack, Screen } from '../../components/Screen';
import { Confirm } from '../../components/Sheet';
import { T } from '../../components/T';
import { Button, Empty, Menu, SwitchRow } from '../../components/ui';
import { getNeighbor, nameOf } from '../../store/neighbors';
import { blocked, toggle } from '../../store/saved';
import { deleteThread, setMuted, threads } from '../../store/threads';

export default function ThreadSettings() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = getNeighbor(id);
  const thread = threads.use().find((t) => t.neighborId === id);
  const isBlocked = blocked.use().includes(id);
  const [asking, setAsking] = useState<'block' | 'delete' | null>(null);
  if (!person) return <Screen title="Options" nav="close"><Empty title="We can’t find that neighbor" text="They may have left Borrow." action="Go back" onAction={goBack} /></Screen>;
  const name = nameOf(id);
  const home = () => { router.dismissAll(); router.navigate('/messages'); };
  return (
    <Screen title={name} nav="close">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar id={id} size={56} />
        <View style={{ flex: 1 }}><T v="strong">{person.name}</T><T sub>{person.walk} min walk</T></View>
      </View>
      {thread && <SwitchRow label="Mute this conversation" detail="Messages still arrive, without a badge." on={!!thread.muted} onChange={(on) => setMuted(id, on)} />}
      <Menu items={[
        { label: `See ${name}’s shelf`, onPress: () => router.push({ pathname: '/user/[id]', params: { id } }) },
        { label: `Report ${name}`, onPress: () => router.push({ pathname: '/report', params: { type: 'user', targetId: id } }) },
      ]} />
      <View style={{ gap: 14 }}>
        <Button small label={isBlocked ? `Unblock ${name}` : `Block ${name}`} onPress={() => (isBlocked ? toggle(blocked, id) : setAsking('block'))} />
        {thread && <Button small label="Delete conversation" onPress={() => setAsking('delete')} />}
      </View>
      <Confirm visible={asking === 'block'} title={`Block ${name}?`} text={`You won’t see each other’s books or messages. ${name} isn’t told. Loans you already have stay in your library.`} action={`Block ${name}`} onConfirm={() => { toggle(blocked, id); home(); }} onClose={() => setAsking(null)} />
      <Confirm visible={asking === 'delete'} title="Delete this conversation?" text="The messages can’t be brought back. Your loans stay in your library." action="Delete" onConfirm={() => { deleteThread(id); home(); }} onClose={() => setAsking(null)} />
    </Screen>
  );
}
