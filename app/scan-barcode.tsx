import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Dots } from '../components/graphics';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { T } from '../components/T';
import { Button } from '../components/ui';
import { Border, Hue, Ink } from '../constants/theme';

/** Scanning needs a camera and a live book lookup, so for now this says so and offers the two ways that work. */
export default function Scan() {
  return (
    <Screen title="Scan a barcode" nav="close">
      <View style={styles.box}><Dots color={Hue.sky} /><View><Icon name="scan" size={120} color={Ink} /></View></View>
      <View style={{ gap: 8 }}>
        <T v="section">Scanning isn’t ready yet</T>
        <T>You can add a book by its title today. It takes about as long.</T>
      </View>
      <View style={{ gap: 14 }}>
        <Button label="Search by title" icon="search" tone="lend" onPress={() => router.replace('/add-book')} />
        <Button label="Type it in" onPress={() => router.replace('/add-book-manual')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { height: 240, borderWidth: Border, borderColor: Ink, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
