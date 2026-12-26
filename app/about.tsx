import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, View } from 'react-native';
import { Burst, Dots } from '../components/graphics';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { T } from '../components/T';
import { Menu } from '../components/ui';
import { Border, Hue, Ink } from '../constants/theme';

export default function About() {
  return (
    <Screen title="About Borrow" nav="back">
      <View style={{ height: 190, borderWidth: Border, borderColor: Ink, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <Dots color={Hue.sky} />
        <Burst size={140}><Icon name="library" size={60} color={Ink} /></Burst>
      </View>
      <View style={{ gap: 8 }}>
        <T v="section">Share books with your neighbors.</T>
        <T>Find books your neighbors have on their shelves, ask to borrow them, and bring them back when you’re done. No library card needed.</T>
      </View>
      <Menu items={[
        { label: 'Privacy policy', onPress: () => router.push('/privacy') },
        { label: 'Terms of service', detail: 'Opens in your browser', onPress: () => { Linking.openURL('https://borrow.app/terms').catch(() => {}); } },
        { label: 'Get help', detail: 'Opens an email', onPress: () => { Linking.openURL('mailto:support@borrow.app').catch(() => {}); } },
        { label: 'Report a bug', onPress: () => router.push({ pathname: '/report', params: { type: 'bug' } }) },
      ]} />
      <T v="detail" sub>Version {Constants.expoConfig?.version}. Made in New York.</T>
    </Screen>
  );
}
