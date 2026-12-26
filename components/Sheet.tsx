import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Border, Ink } from '../constants/theme';
import { useLayout, usePalette } from '../store/theme';
import { Button, IconButton, type ButtonTone } from './ui';
import { GroundContext, T } from './T';

interface SheetProps { visible: boolean; title: string; onClose: () => void; children: ReactNode }

/** A panel over the current screen: from the bottom on a phone, in the middle on a tablet. */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const p = usePalette();
  const { sidebar } = useLayout();
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}>
      <GroundContext.Provider value={null}>
        <KeyboardAvoidingView behavior="padding" style={[styles.back, sidebar && { justifyContent: 'center' }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} tabIndex={-1} />
          <View accessibilityViewIsModal style={[styles.panel, { backgroundColor: p.bg, borderColor: p.line }, sidebar ? styles.middle : { paddingBottom: bottom + 20, borderBottomWidth: 0 }]}>
            <View style={styles.head}>
              <T v="section" style={{ flex: 1, paddingTop: 11 }}>{title}</T>
              <IconButton icon="close" label="Close" onPress={onClose} />
            </View>
            <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>
          </View>
        </KeyboardAvoidingView>
      </GroundContext.Provider>
    </Modal>
  );
}

interface ConfirmProps { visible: boolean; title: string; text: string; action: string; tone?: ButtonTone; onConfirm: () => void; onClose: () => void; keep?: string }

/** Asks once before something that can't be taken back. */
export function Confirm({ visible, title, text, action, tone = 'lend', onConfirm, onClose, keep = 'Cancel' }: ConfirmProps) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      <T>{text}</T>
      <Button label={action} tone={tone} onPress={() => { onClose(); onConfirm(); }} />
      <Button label={keep} onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  panel: { width: '100%', maxWidth: 640, maxHeight: '88%', alignSelf: 'center', borderWidth: Border, borderColor: Ink, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 14 },
  middle: { maxWidth: 460, borderRadius: 20, paddingBottom: 20 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 20, paddingBottom: 6 },
  content: { gap: 14, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 },
});
