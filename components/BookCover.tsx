import { memo, useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Border, Font, Hue, Ink } from '../constants/theme';
import type { Book } from '../data/catalog';
import { useGround } from './T';
import { coverSvg } from '../lib/cover';
import { findCover } from '../services/covers';

interface Props {
  book: Pick<Book, 'id' | 'title' | 'author' | 'coverUrl'>;
  width: number;
  shadow?: number;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A book's cover at 2:3. Shows the real cover when there is one. The drawn cover
 * sits underneath, so a slow, missing or broken image never leaves a hole.
 */
export const BookCover = memo(function BookCover({ book, width, shadow, selected, style }: Props) {
  const [found, setFound] = useState<string | null>(null);
  const [broken, setBroken] = useState<string | null>(null);
  const ground = useGround();
  const { id, title, author, coverUrl } = book;
  useEffect(() => {
    if (coverUrl) return;
    let live = true;
    setFound(null);
    findCover(title, author).then((url) => { if (live && url) setFound(url); });
    return () => { live = false; };
  }, [title, author, coverUrl]);

  const xml = useMemo(() => coverSvg({ id, title, author }, Font.heavy), [id, title, author]);
  const uri = coverUrl ?? found;
  const radius = width >= 130 ? 8 : width >= 60 ? 6 : 4;
  return (
    <View
      aria-hidden
      style={[
        { width, height: width * 1.5, borderRadius: radius, borderWidth: Border, borderColor: Ink, backgroundColor: Hue.white },
        !!shadow && { boxShadow: `${shadow}px ${shadow}px 0px ${ground.shadow}` },
        selected && { outlineWidth: 4, outlineColor: Hue.borrow, outlineOffset: 3, outlineStyle: 'solid' },
        style,
      ]}
    >
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius - Border, overflow: 'hidden' }]}>
        <SvgXml xml={xml} width="100%" height="100%" />
        {uri && uri !== broken && (
          <Image source={{ uri }} resizeMode="cover" onError={() => setBroken(uri)} style={StyleSheet.absoluteFill} />
        )}
      </View>
    </View>
  );
});
