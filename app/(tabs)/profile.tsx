import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '../../components/Avatar';
import { Screen } from '../../components/Screen';
import { T } from '../../components/T';
import { Button, Card, Menu, Pill, Section } from '../../components/ui';
import { isLender, loans } from '../../store/loans';
import { profile } from '../../store/profile';
import { ME, shelf } from '../../store/shelf';

export default function You() {
  const me = profile.use();
  const all = loans.use();
  const had = all.filter((l) => l.pickedUpAt);
  const lent = had.filter(isLender).length;
  const stats: [number, string][] = [
    [shelf.use().filter((c) => c.ownerId === ME).length, 'on your shelf'], [lent, 'lent'], [had.length - lent, 'borrowed'],
  ];
  return (
    <Screen title="You">
      <View style={styles.row}>
        <Avatar id={ME} size={72} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="section">{me.name}</T>
          <T sub>{[me.pronouns, me.place].filter(Boolean).join(', ')}</T>
        </View>
      </View>
      {!!me.bio && <T>{me.bio}</T>}
      <View style={styles.stats}>
        {stats.map(([n, label], i) => (
          <Card key={label} tone={(['you', 'lend', 'borrow'] as const)[i]} style={styles.stat}><T v="title">{n}</T><T v="detail">{label}</T></Card>
        ))}
      </View>
      <Section title="You like">
        {me.genres.length ? <View style={styles.tags}>{me.genres.map((g) => <Pill key={g} text={g} tone="borrow" />)}</View> : <T sub>Pick a few genres so neighbors know your taste.</T>}
        <Button small label="Edit profile" onPress={() => router.push('/profile-edit')} />
      </Section>
      <Section title="Settings">
        <Menu items={[
          { label: 'Appearance and account', onPress: () => router.push('/settings') },
          { label: 'Notifications', onPress: () => router.push('/notifications-settings') },
          { label: 'Blocked neighbors', onPress: () => router.push('/blocked-users') },
          { label: 'Privacy', onPress: () => router.push('/privacy') },
          { label: 'About Borrow', onPress: () => router.push('/about') },
        ]} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexGrow: 1, flexBasis: 95, padding: 11 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
