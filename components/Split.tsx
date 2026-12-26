import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Border, Ink, Wide } from '../constants/theme';
import { usePalette } from '../store/theme';

/** A list with its detail beside it, on screens wide enough for both. */
export function Split({ children, pane }: { children: ReactNode; pane?: ReactNode }) {
  const p = usePalette();
  if (!pane) return <>{children}</>;
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: p.bg }}>
      <View style={{ flex: 1 }}>{children}</View>
      <View style={{ width: Wide.paneWidth, borderLeftWidth: Border, borderLeftColor: Ink }}>{pane}</View>
    </View>
  );
}
