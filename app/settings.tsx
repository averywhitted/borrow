import { router } from 'expo-router';
import { useState } from 'react';
import { Screen } from '../components/Screen';
import { Confirm } from '../components/Sheet';
import { Button, Menu, Section, Segmented } from '../components/ui';
import { themePref, type ThemePref } from '../store/theme';

const THEMES: Record<string, ThemePref> = { Light: 'light', Dark: 'dark', Device: 'system' };

export default function Settings() {
  const pref = themePref.use();
  const [leaving, setLeaving] = useState(false);
  return (
    <Screen title="Settings" nav="back">
      <Section title="Appearance"><Segmented options={Object.keys(THEMES)} value={Object.keys(THEMES).find((k) => THEMES[k] === pref)!} onChange={(k) => themePref.set(() => THEMES[k])} /></Section>
      <Section title="Account">
        <Menu items={[
          { label: 'Edit profile', onPress: () => router.push('/profile-edit') },
          { label: 'Report a bug', onPress: () => router.push({ pathname: '/report', params: { type: 'bug' } }) },
        ]} />
      </Section>
      <Button small label="Log out" onPress={() => setLeaving(true)} />
      <Confirm visible={leaving} title="Log out?" text="You’ll go back to the welcome screen." action="Log out" onConfirm={() => { router.dismissAll(); router.replace('/auth'); }} onClose={() => setLeaving(false)} />
    </Screen>
  );
}
