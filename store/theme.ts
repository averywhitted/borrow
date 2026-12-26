import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { Dark, Light, Wide, type Palette } from '../constants/theme';
import { createStore } from './create';

export type ThemePref = 'light' | 'dark' | 'system';
export const themePref = createStore<ThemePref>('system');

export function useIsDark(): boolean {
  const device = useColorScheme();
  const pref = themePref.use();
  return pref === 'system' ? device === 'dark' : pref === 'dark';
}

type BarStyle = 'light' | 'dark';
const barOverride = createStore<BarStyle | null>(null);

/** What the root stack uses for status bar text: the theme's, unless the screen in front says otherwise. */
export function useBarStyle(): BarStyle {
  const usual = useIsDark() ? 'light' : 'dark';
  return barOverride.use() ?? usual;
}

/** For a screen whose top isn't the usual background. Lasts while it's in front. */
export function useStatusBar(style: BarStyle): void {
  useFocusEffect(useCallback(() => {
    barOverride.set(() => style);
    return () => barOverride.set(() => null);
  }, [style]));
}

export const usePalette = (): Palette => (useIsDark() ? Dark : Light);

/** Which layout fits. The height check keeps a phone on its side in the phone layout. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const sidebar = width >= Wide.sidebar && height >= Wide.minHeight;
  return { width, sidebar, pane: sidebar && width >= Wide.pane };
}
