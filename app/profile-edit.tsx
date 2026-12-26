import { useState } from 'react';
import { goBack, Screen } from '../components/Screen';
import { T } from '../components/T';
import { Button, Chips, Field, Section } from '../components/ui';
import { GENRES } from '../data/catalog';
import { plural } from '../lib/dates';
import { profile } from '../store/profile';

const PRONOUNS = ['she/her', 'he/him', 'they/them', 'she/they', 'he/they'];

export default function EditProfile() {
  const [me, setMe] = useState(profile.get);
  const [tried, setTried] = useState(false);
  const edit = (change: Partial<typeof me>) => setMe((s) => ({ ...s, ...change }));
  const save = () => {
    setTried(true);
    if (!me.name.trim()) return;
    profile.set(() => ({ ...me, name: me.name.trim(), pronouns: me.pronouns.trim(), place: me.place.trim(), bio: me.bio.trim() }));
    goBack();
  };
  return (
    <Screen title="Edit profile" nav="close" footer={<Button label="Save" tone="lend" onPress={save} />}>
      <Field label="Name" value={me.name} onChangeText={(name) => edit({ name })} autoCapitalize="words" autoComplete="name" error={tried && !me.name.trim() ? 'Neighbors need a name to call you.' : undefined} />
      <Section title="Pronouns">
        <Chips options={PRONOUNS} value={me.pronouns} onChange={(p) => edit({ pronouns: p === me.pronouns ? '' : p })} />
        <Field placeholder="Or type your own" value={me.pronouns} onChangeText={(pronouns) => edit({ pronouns })} autoCapitalize="none" />
      </Section>
      <Field label="Neighborhood" value={me.place} onChangeText={(place) => edit({ place })} placeholder="Brooklyn" />
      <Field label="About you" optional multiline value={me.bio} onChangeText={(bio) => edit({ bio })} placeholder="What are you reading?" maxLength={300} />
      <Section title="What do you like to read?"><Chips many options={GENRES} value={me.genres} onChange={(g) => edit({ genres: me.genres.includes(g) ? me.genres.filter((x) => x !== g) : [...me.genres, g] })} /></Section>
      <Section title="How long do you like to lend for?">
        <Chips options={[2, 3, 4, 6]} value={me.lendWeeks} onChange={(lendWeeks) => edit({ lendWeeks })} name={(n) => plural(n, 'week')} />
        <T v="detail" sub>A suggestion for neighbors. You still say yes or no each time.</T>
      </Section>
    </Screen>
  );
}
