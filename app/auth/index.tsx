import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BookCover } from '../../components/BookCover';
import { Burst, Dots } from '../../components/graphics';
import { Footer, useTopSpace } from '../../components/Screen';
import { GroundContext, Paper, T } from '../../components/T';
import { Button } from '../../components/ui';
import { Border, Hue, Ink } from '../../constants/theme';
import { getBook } from '../../store/shelf';
import { usePalette, useStatusBar } from '../../store/theme';

const FAN: [id: string, tilt: string, left: number, bottom: number][] = [['fahrenheit-451', '-12deg', 20, 18], ['jane-eyre', '11deg', 188, 18], ['life-of-pi', '-2deg', 100, 34]];

export default function Welcome() {
  const p = usePalette();
  const top = useTopSpace();
  useStatusBar('dark');
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={[styles.hero, { paddingTop: top + 60 }]}>
          <Dots color={Hue.orange} />
          <GroundContext.Provider value={Paper}><View style={{ width: 320, height: 240 }} aria-hidden>
            {FAN.map(([id, tilt, left, bottom]) => <BookCover key={id} book={getBook(id)!} width={118} shadow={5} style={{ position: 'absolute', left, bottom, transform: [{ rotate: tilt }] }} />)}
            <Burst size={96} style={{ position: 'absolute', right: -14, top: -40 }}><T center color={Ink} v="bold" allowFontScaling={false}>Free</T></Burst>
          </View></GroundContext.Provider>
        </View>
        <View style={styles.column}>
          <T v="title">Borrow books from your neighbors</T>
          <T>See what’s on the shelves near you, ask for a book, and meet around the corner. No library card needed.</T>
        </View>
      </ScrollView>
      <Footer>
        <View style={{ gap: 14 }}>
          <Button label="Create account" tone="lend" onPress={() => router.push('/auth/signup')} />
          <Button small label="Log in" onPress={() => router.push('/auth/login')} />
        </View>
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderBottomWidth: Border, borderBottomColor: Ink, alignItems: 'center', paddingBottom: 14, overflow: 'hidden' },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 24, gap: 14 },
});
