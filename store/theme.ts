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

export const usePalette = (): Palette => (useIsDark() ? Dark : Light);

/** Which layout fits. The height check keeps a phone on its side in the phone layout. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const sidebar = width >= Wide.sidebar && height >= Wide.minHeight;
  return { width, sidebar, pane: sidebar && width >= Wide.pane };
}
