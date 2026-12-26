import { createContext, useContext } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { Font, Hue, Ink } from '../constants/theme';
import { usePalette } from '../store/theme';

/** Text and surface colors for whatever a component sits on. */
export interface Ground { text: string; sub: string; surface: string; shadow: string }

/** Pastel cards and white paper keep black text in dark mode too. */
export const Paper: Ground = { text: Ink, sub: '#3D3D3D', surface: Hue.white, shadow: Ink };
/** Strong colors: purple, teal. */
export const Bold: Ground = { text: Hue.white, sub: Hue.white, surface: Hue.white, shadow: Ink };

export const GroundContext = createContext<Ground | null>(null);
export function useGround(): Ground {
  const palette = usePalette();
  return useContext(GroundContext) ?? palette;
}

const styles = StyleSheet.create({
  title: { fontFamily: Font.heavy, fontSize: 28, lineHeight: 32, letterSpacing: -1 },
  section: { fontFamily: Font.heavy, fontSize: 18, lineHeight: 23, letterSpacing: -0.4 },
  strong: { fontFamily: Font.heavy, fontSize: 16, lineHeight: 21, letterSpacing: -0.2 },
  bold: { fontFamily: Font.bold, fontSize: 14, lineHeight: 19 },
  body: { fontFamily: Font.medium, fontSize: 14, lineHeight: 21 },
  detail: { fontFamily: Font.medium, fontSize: 12, lineHeight: 17 },
  tag: { fontFamily: Font.bold, fontSize: 12, lineHeight: 16 },
});

interface Props extends TextProps {
  v?: keyof typeof styles;
  /** Quieter color for supporting text. */
  sub?: boolean;
  color?: string;
  center?: boolean;
}

/** All text in the app. Titles are announced as headings. */
export function T({ v = 'body', sub, color, center, style, ...rest }: Props) {
  const ground = useGround();
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      accessibilityRole={v === 'title' || v === 'section' ? 'header' : undefined}
      {...rest}
      style={[styles[v], { color: color ?? (sub ? ground.sub : ground.text) }, center && { textAlign: 'center' }, style]}
    />
  );
}
