import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, Pattern, Polygon, Rect } from 'react-native-svg';
import { Font, Hue, Ink, StampInk } from '../constants/theme';
import type { Tone } from '../lib/loanText';
import { T } from './T';

/** A library date stamp. */
export function Stamp({ top, main, tone, large, tilt = -5 }: { top: string; main: string; tone: Tone; large?: boolean; tilt?: number }) {
  const color = StampInk[tone];
  return (
    <View accessible accessibilityLabel={`${top} ${main}`} style={[styles.stamp, { borderColor: color, borderWidth: large ? 3 : 2, transform: [{ rotate: `${tilt}deg` }], paddingHorizontal: large ? 14 : 8, paddingVertical: large ? 5 : 3 }]}>
      <T maxFontSizeMultiplier={1.2} color={color} style={{ fontFamily: Font.bold, fontSize: large ? 16 : 12, lineHeight: large ? 20 : 15 }}>{top}</T>
      <T maxFontSizeMultiplier={1.2} color={color} style={{ fontFamily: Font.heavy, fontSize: large ? 24 : 16, lineHeight: large ? 28 : 19 }}>{main}</T>
    </View>
  );
}

const BURST = '96,50 85.1,58 91.4,70 78.1,72.4 78.7,86 65.6,82.4 60.2,94.8 50,86 39.8,94.8 34.4,82.4 21.3,86 21.9,72.4 8.6,70 14.9,58 4,50 14.9,42 8.6,30 21.9,27.6 21.3,14 34.4,17.6 39.8,5.2 50,14 60.2,5.2 65.6,17.6 78.7,14 78.1,27.6 91.4,30 85.1,42';

/** The yellow star for the one number or moment that matters on a screen. */
export function Burst({ size = 122, children, style }: { size?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 106 106" style={StyleSheet.absoluteFill}>
        <G x={4} y={4}><Polygon points={BURST} fill={Ink} stroke={Ink} strokeWidth={2.4} strokeLinejoin="round" /></G>
        <Polygon points={BURST} fill={Hue.you} stroke={Ink} strokeWidth={2.4} strokeLinejoin="round" />
      </Svg>
      <View style={{ width: (size * 100) / 106, height: (size * 100) / 106, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>{children}</View>
    </View>
  );
}

/** Comic-print dots behind the big moments. */
export function Dots({ color }: { color: string }) {
  const id = `dots${useId().replace(/\W/g, '')}`;
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} width={12} height={12} patternUnits="userSpaceOnUse"><Circle cx={6} cy={6} r={1.6} fill={Ink} fillOpacity={0.18} /></Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** A tear line. Drawn, because iOS can't dash a single border. */
export const Dashes = () => (
  <Svg width="100%" height={2} aria-hidden><Line x1={0} y1={1} x2="100%" y2={1} stroke={Ink} strokeWidth={2} strokeDasharray="6 4" /></Svg>
);

const STEPS = ['Asked', 'Agreed', 'Picked up', 'Returned'];

/** Where a loan is, from Asked to Returned. */
export function Steps({ at, color }: { at: number; color: string }) {
  return (
    <View accessible accessibilityLabel={`Step ${at + 1} of 4: ${STEPS[at]}`} style={{ flexDirection: 'row', gap: 6 }}>
      {STEPS.map((name, i) => (
        <View key={name} style={{ flex: 1, gap: 5 }}>
          <View style={[styles.bar, { backgroundColor: i <= at ? color : Hue.white }]} />
          <T v={i === at ? 'tag' : 'detail'} maxFontSizeMultiplier={1.15} numberOfLines={2} style={{ letterSpacing: -0.4 }}>{name}</T>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stamp: { backgroundColor: Hue.white, borderRadius: 6, alignItems: 'center' },
  bar: { height: 14, borderRadius: 7, borderWidth: 2, borderColor: Ink },
});
