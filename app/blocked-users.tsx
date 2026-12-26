import { View } from 'react-native';
import { Avatar } from '../components/Avatar';
import { Screen } from '../components/Screen';
import { T } from '../components/T';
import { Button, Empty } from '../components/ui';
import { getNeighbor } from '../store/neighbors';
import { blocked, toggle } from '../store/saved';

export default function BlockedNeighbors() {
  const people = blocked.use().flatMap((id) => getNeighbor(id) ?? []);
  return (
    <Screen title="Blocked neighbors" nav="back">
      {people.length === 0 && <Empty title="Nobody is blocked" text="You can block someone from the options in your conversation with them." />}
      {people.map((n) => (
        <View key={n.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar id={n.id} />
          <T v="strong" style={{ flex: 1 }}>{n.name}</T>
          <Button small label="Unblock" onPress={() => toggle(blocked, n.id)} />
        </View>
      ))}
    </Screen>
  );
}
