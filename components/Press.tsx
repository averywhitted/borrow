import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { Border, Ink, Radius } from '../constants/theme';
import { useGround } from './T';

interface Props extends Omit<PressableProps, 'style'> {
  /** Depth of the hard shadow. Only things you can press have one. */
  shadow?: number;
  style?: StyleProp<ViewStyle>;
}

/** An outlined thing you can press. It drops onto its own shadow. */
export function Press({ shadow = 4, style, disabled, ...rest }: Props) {
  const ground = useGround();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [
        { borderWidth: Border, borderColor: Ink, borderRadius: Radius.card },
        style,
        disabled || !shadow ? null
          : pressed ? { transform: [{ translateX: shadow }, { translateY: shadow }] }
            : { boxShadow: `${shadow}px ${shadow}px 0px ${ground.shadow}` },
      ]}
    />
  );
}
