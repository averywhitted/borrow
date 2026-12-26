import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { Border, Font, Hue, Ink, Radius } from '../constants/theme';
import { GroundContext, Paper, T, useGround } from './T';
import { useIsDark, usePalette } from '../store/theme';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';

// ── Buttons ──────────────────────────────────────────────────────────────────

const FILL = {
  lend: { bg: Hue.lend, text: Hue.white },
  borrow: { bg: Hue.borrow, text: Hue.white },
  you: { bg: Hue.you, text: Ink },
} as const;
export type ButtonTone = keyof typeof FILL | 'plain';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  tone?: ButtonTone;
  icon?: IconName;
  disabled?: boolean;
  /** 48 high instead of 56. */
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  hint?: string;
}

export function Button({ label, onPress, tone = 'plain', icon, disabled, small, style, hint }: ButtonProps) {
  const ground = useGround();
  const look = disabled ? { bg: '#DEDEDE', text: Ink } : tone === 'plain' ? { bg: ground.surface, text: ground.surface === Hue.white ? Ink : ground.text } : FILL[tone];
  return (
    <Press
      onPress={onPress} disabled={disabled} shadow={small ? 4 : 5}
      accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled }}
      style={[styles.button, { minHeight: small ? 48 : 56, backgroundColor: look.bg }, style]}
    >
      {icon && <Icon name={icon} size={20} color={look.text} />}
      <T v={small ? 'bold' : 'strong'} color={look.text} center style={{ flexShrink: 1 }}>{label}</T>
    </Press>
  );
}

/** Round button with only an icon. The label is for screen readers. */
export function IconButton({ icon, label, onPress, tone, square, filled, disabled }: {
  icon: IconName; label: string; onPress: () => void; tone?: keyof typeof FILL; square?: boolean; filled?: boolean; disabled?: boolean;
}) {
  const ground = useGround();
  const color = tone ? FILL[tone].text : ground.surface === Hue.white ? Ink : ground.text;
  return (
    <Press
      onPress={onPress} shadow={3} accessibilityLabel={label} disabled={disabled}
      accessibilityState={{ disabled, selected: filled }}
      style={[styles.icon, { backgroundColor: tone ? FILL[tone].bg : ground.surface }, square && { borderRadius: Radius.card }]}
    >
      <Icon name={icon} color={color} fill={filled ? Hue.you : undefined} />
    </Press>
  );
}

export function Chip({ label, on, onPress, icon, role = 'button' }: {
  label: string; on?: boolean; onPress: () => void; icon?: IconName; role?: 'button' | 'radio' | 'checkbox';
}) {
  const ground = useGround();
  const color = on ? Ink : ground.surface === Hue.white ? Ink : ground.text;
  return (
    <Press
      onPress={onPress} shadow={3} accessibilityRole={role} accessibilityLabel={label}
      accessibilityState={role === 'button' ? { selected: !!on } : { checked: !!on }}
      style={[styles.chip, { backgroundColor: on ? Hue.you : ground.surface }]}
    >
      <T v="bold" color={color}>{label}</T>
      {icon && <Icon name={icon} size={16} color={color} />}
    </Press>
  );
}

/** Chips where one, or several, can be on. */
export function Chips<V extends string | number>({ options, value, onChange, many, name = String }: {
  options: readonly V[]; value: V | readonly V[] | undefined; onChange: (v: V) => void; many?: boolean; name?: (v: V) => string;
}) {
  const on = (v: V) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <View style={styles.wrap} accessibilityRole={many ? undefined : 'radiogroup'}>
      {options.map((v) => <Chip key={v} label={name(v)} on={on(v)} onPress={() => onChange(v)} role={many ? 'checkbox' : 'radio'} />)}
    </View>
  );
}

export function Segmented<V extends string>({ options, value, onChange }: { options: readonly V[]; value: V; onChange: (v: V) => void }) {
  const ground = useGround();
  return (
    <View accessibilityRole="tablist" style={[styles.segments, { backgroundColor: ground.surface }]}>
      {options.map((v) => {
        const on = v === value;
        return (
          <Press
            key={v} shadow={0} onPress={() => onChange(v)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={[styles.segment, on ? { backgroundColor: Hue.lend } : { borderColor: 'transparent' }]}
          >
            <T v="bold" center color={on ? Hue.white : undefined} numberOfLines={1} maxFontSizeMultiplier={1.2}>{v}</T>
          </Press>
        );
      })}
    </View>
  );
}

// ── Cards ────────────────────────────────────────────────────────────────────

const TONE = { lend: Hue.lendSoft, borrow: Hue.borrowSoft, late: Hue.late, you: Hue.you, white: Hue.white } as const;
export type CardTone = keyof typeof TONE;
export const toneColor = (t: CardTone) => TONE[t];

interface CardProps {
  tone?: CardTone;
  /** A card you can press gets a shadow. An information card stays flat. */
  onPress?: () => void;
  label?: string;
  /** One choice in a group. */
  radio?: boolean;
  checked?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function Card({ tone, onPress, label, radio, checked, style, children }: CardProps) {
  const ground = useGround();
  const look = [styles.card, { backgroundColor: tone ? TONE[tone] : ground.surface }, style];
  const inside = tone ? <GroundContext.Provider value={Paper}>{children}</GroundContext.Provider> : children;
  if (!onPress) return <View style={look}>{inside}</View>;
  return <Press onPress={onPress} accessibilityRole={radio ? 'radio' : 'button'} accessibilityLabel={label} accessibilityState={radio ? { checked } : undefined} style={look}>{inside}</Press>;
}

/** Small state label, such as "Due in 3 days". */
export function Pill({ text, tone }: { text: string; tone: CardTone }) {
  return (
    <View style={[styles.pill, { backgroundColor: TONE[tone] }]}>
      <T v="tag" color={Ink}>{text}</T>
    </View>
  );
}

export function Count({ n, tone }: { n: number; tone?: CardTone }) {
  const ground = useGround();
  return (
    <View style={[styles.count, { backgroundColor: tone ? TONE[tone] : ground.surface }]}>
      <T v="tag" color={tone ? Ink : undefined} maxFontSizeMultiplier={1.2}>{n}</T>
    </View>
  );
}

/** Section heading with an optional count. */
export function Section({ title, count, tone, children, gap = 12, inset }: { title: string; count?: number; tone?: CardTone; children: ReactNode; gap?: number; inset?: boolean }) {
  return (
    <View style={{ gap }}>
      <View style={[styles.between, inset && { paddingHorizontal: 20 }]}>
        <T v="section" style={{ flexShrink: 1 }}>{title}</T>
        {count !== undefined && <Count n={count} tone={tone} />}
      </View>
      {children}
    </View>
  );
}

/** What to show when a list is empty: what goes here and how to start. */
export function Empty({ title, text, action, onAction, tone = 'lend' }: { title: string; text: string; action?: string; onAction?: () => void; tone?: ButtonTone }) {
  return (
    <View style={styles.empty}>
      <T v="section" center>{title}</T>
      <T sub center>{text}</T>
      {action && <Button label={action} onPress={onAction} tone={tone} style={{ marginTop: 8, alignSelf: 'stretch' }} />}
    </View>
  );
}

/** Rows that lead to other screens, in one outlined box. */
export function Menu({ items }: { items: { label: string; detail?: string; onPress: () => void }[] }) {
  const ground = useGround();
  const p = usePalette();
  return (
    <View style={[styles.menu, { backgroundColor: ground.surface }]}>
      {items.map((item, i) => (
        <Press
          key={item.label} shadow={0} onPress={item.onPress} accessibilityLabel={item.label} accessibilityHint={item.detail}
          style={[styles.menuRow, i > 0 && { borderTopWidth: Border, borderTopColor: p.line }]}
        >
          <View style={{ flex: 1 }}>
            <T v="bold">{item.label}</T>
            {item.detail && <T v="detail" sub>{item.detail}</T>}
          </View>
          <Icon name="right" size={20} color={ground.text} />
        </Press>
      ))}
    </View>
  );
}

/** A setting that is on or off, as one pressable row. */
export function SwitchRow({ label, detail, on, onChange }: { label: string; detail?: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <Press
      shadow={0} onPress={() => onChange(!on)} accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: on }} style={styles.switchRow}
    >
      <View style={{ flex: 1 }}>
        <T v="bold">{label}</T>
        {detail && <T v="detail" sub>{detail}</T>}
      </View>
      <View style={[styles.track, { backgroundColor: on ? Hue.lend : '#DEDEDE', alignItems: on ? 'flex-end' : 'flex-start' }]}>
        <View style={styles.thumb} />
      </View>
    </Press>
  );
}

// ── Text input ───────────────────────────────────────────────────────────────

interface FieldProps extends TextInputProps {
  label?: string;
  optional?: boolean;
  error?: string;
  icon?: IconName;
  raised?: boolean;
}

export function Field({ label, optional, error, icon, raised, style, multiline, ...rest }: FieldProps) {
  const ground = useGround();
  const dark = useIsDark();
  return (
    <View style={{ gap: 8 }}>
      {label && <T v="strong">{label}{optional && <T sub> (optional)</T>}</T>}
      <View
        style={[
          styles.field, { backgroundColor: ground.surface }, multiline && { minHeight: 96, alignItems: 'flex-start' },
          raised && { boxShadow: `4px 4px 0px ${ground.shadow}` }, error && { backgroundColor: Hue.late },
        ]}
      >
        {icon && <Icon name={icon} size={20} color={ground.text} />}
        <TextInput
          accessibilityLabel={label ?? rest.placeholder}
          placeholderTextColor={error ? Ink : ground.sub}
          maxFontSizeMultiplier={1.6}
          keyboardAppearance={dark ? 'dark' : 'light'}
          {...rest}
          multiline={multiline}
          style={[styles.input, { color: error ? Ink : ground.text }, multiline && { paddingTop: 13, minHeight: 92, textAlignVertical: 'top' }, style]}
        />
      </View>
      {error && <T v="tag" accessibilityLiveRegion="polite">{error}</T>}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  icon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  chip: { alignSelf: 'center', minHeight: 44, borderRadius: 22, paddingHorizontal: 15, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  segments: { flexDirection: 'row', borderWidth: Border, borderColor: Ink, borderRadius: Radius.pill, padding: 3 },
  segment: { flex: 1, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  card: { borderWidth: Border, borderColor: Ink, borderRadius: Radius.panel, padding: 14 },
  pill: { alignSelf: 'flex-start', borderWidth: 1.5, borderColor: Ink, borderRadius: 11, paddingHorizontal: 8, paddingVertical: 1 },
  count: { minWidth: 26, height: 26, borderRadius: 13, borderWidth: Border, borderColor: Ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  empty: { gap: 8, paddingVertical: 28, alignItems: 'center' },
  menu: { borderWidth: Border, borderColor: Ink, borderRadius: Radius.panel, overflow: 'hidden' },
  menuRow: { borderWidth: 0, borderRadius: 0, minHeight: 54, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  switchRow: { borderWidth: 0, borderRadius: 0, minHeight: 56, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14 },
  track: { width: 54, height: 32, borderRadius: 16, borderWidth: Border, borderColor: Ink, padding: 2, justifyContent: 'center' },
  thumb: { width: 24, height: 24, borderRadius: 12, borderWidth: Border, borderColor: Ink, backgroundColor: Hue.white },
  field: { minHeight: 50, borderWidth: Border, borderColor: Ink, borderRadius: Radius.card, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', fontFamily: Font.medium, fontSize: 16, paddingVertical: 10, outlineWidth: 0 },
});
