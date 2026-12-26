import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Border, Ink } from '../constants/theme';
import { usePalette } from '../store/theme';
import { IconButton } from './ui';
import { T } from './T';

/** Goes back, or home when the screen was opened from a link. */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Space above the first line. iOS sheets start below the status bar already. */
export function useTopSpace(modal?: boolean): number {
  const { top } = useSafeAreaInsets();
  return modal && Platform.OS === 'ios' ? 20 : Math.max(top, 14) + 10;
}

/** The bar at the bottom that holds a screen's main action. */
export function Footer({ children, tab }: { children: ReactNode; tab?: boolean }) {
  const { bottom } = useSafeAreaInsets();
  const p = usePalette();
  return (
    <View style={[styles.footer, { backgroundColor: p.bg, paddingBottom: (tab ? 0 : bottom) + 16 }]}>
      <View style={styles.column}>{children}</View>
    </View>
  );
}

interface Props {
  title?: string;
  /** Tabs have neither a back nor a close button. */
  nav?: 'back' | 'close';
  right?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Let the content use the full width. */
  wide?: boolean;
  gap?: number;
}

/** The frame for most screens: heading, scrolling content, and a fixed action. */
export function Screen({ title, nav, right, footer, children, wide, gap = 26 }: Props) {
  const p = usePalette();
  const top = useTopSpace(nav === 'close');
  const { bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingTop: top, paddingBottom: (nav && !footer ? bottom : 0) + 32, flexGrow: 1 }}
      >
        <View style={[wide ? { flexGrow: 1 } : [styles.column, { flexGrow: 1 }], { gap }]}>
          {(title || nav || right) && (
            <View style={[styles.head, wide && { paddingHorizontal: 20 }]}>
              {nav === 'back' && <IconButton icon="back" label="Back" onPress={goBack} />}
              <T v="title" style={{ flex: 1, paddingTop: nav ? 7 : 0 }}>{title}</T>
              {right}
              {nav === 'close' && <IconButton icon="close" label="Close" onPress={goBack} />}
            </View>
          )}
          {children}
        </View>
      </ScrollView>
      {footer && <Footer>{footer}</Footer>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 46 },
  footer: { borderTopWidth: Border, borderTopColor: Ink, paddingTop: 14 },
});
