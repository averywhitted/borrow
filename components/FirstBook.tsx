import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Border, Hue, Ink } from '../constants/theme';
import { getBook } from '../store/shelf';
import { usePalette, useStatusBar } from '../store/theme';
import { BookCover } from './BookCover';
import { Burst, Dots } from './graphics';
import { Footer, useTopSpace } from './Screen';
import { GroundContext, Paper, T } from './T';
import { Button } from './ui';

/** An almost empty shelf and one thing to do: add a book. */
export function FirstBook({ burst, title, text, tab, extra }: { burst: string; title: string; text: string; tab?: boolean; extra?: ReactNode }) {
  const p = usePalette();
  const top = useTopSpace();
  useStatusBar('dark');
  const book = getBook('dune')!;
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={[styles.hero, { paddingTop: top + 90 }]}>
          <Dots color={Hue.sky} />
          <View style={styles.scene} aria-hidden>
            <View style={[styles.slot, { left: 22, width: 72, height: 106 }]} />
            <View style={[styles.slot, { right: 22, width: 82, height: 122 }]} />
            <GroundContext.Provider value={Paper}>
              <BookCover book={book} width={122} shadow={6} style={{ position: 'absolute', bottom: 22, left: 98, transform: [{ rotate: '-7deg' }] }} />
            </GroundContext.Provider>
            <View style={styles.plank} />
          </View>
          <View style={[styles.burst, { top: top + 6 }]}>
            <Burst size={106}><T color={Ink} center style={{ fontFamily: 'JetBrainsMono_800ExtraBold', fontSize: 15, lineHeight: 18 }} allowFontScaling={false}>{burst}</T></Burst>
          </View>
        </View>
        <View style={styles.column}>
          <T v="title">{title}</T>
          <T>{text}</T>
        </View>
      </ScrollView>
      <Footer tab={tab}>
        <View style={{ gap: 14 }}>
          <Button label="Search by title" icon="search" tone="lend" onPress={() => router.push('/add-book')} />
          <Button small label="Scan a barcode" icon="scan" onPress={() => router.push('/scan-barcode')} />
          {extra}
        </View>
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderBottomWidth: Border, borderBottomColor: Ink, alignItems: 'center', paddingBottom: 26, overflow: 'hidden' },
  scene: { width: 350, height: 210 },
  slot: { position: 'absolute', bottom: 20, borderWidth: Border, borderColor: Ink, borderStyle: 'dashed', borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.4)' },
  plank: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 20, borderWidth: Border, borderColor: Ink, borderRadius: 6, backgroundColor: Hue.orange, boxShadow: `5px 5px 0px ${Ink}` },
  burst: { position: 'absolute', alignSelf: 'center', marginLeft: 230 },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 24, gap: 14 },
});
