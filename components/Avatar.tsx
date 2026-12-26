import { View } from 'react-native';
import { Border, Font, Hue, Ink } from '../constants/theme';
import { getNeighbor } from '../store/neighbors';
import { profile } from '../store/profile';
import { ME } from '../store/shelf';
import { T } from './T';

const initials = (name: string) => name.trim().split(/\s+/).map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();

/** Initials on the person's color. The name is always written beside it. */
export function Avatar({ id, size = 44 }: { id: string; size?: number }) {
  const me = profile.use();
  const person = id === ME ? { name: me.name, color: Hue.you } : getNeighbor(id);
  return (
    <View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, borderWidth: Border, borderColor: Ink, backgroundColor: person?.color ?? Hue.white, alignItems: 'center', justifyContent: 'center' }}>
      <T allowFontScaling={false} color={Ink} style={{ fontFamily: Font.heavy, fontSize: size * 0.34, lineHeight: size * 0.45 }}>{initials(person?.name ?? '?')}</T>
    </View>
  );
}
