import Svg, { Path } from 'react-native-svg';

const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  back: 'M19 12H5M11 6l-6 6 6 6',
  bookmark: 'M7 4h10v16l-5-4-5 4z',
  search: `${dot(11, 11, 7)}M16.5 16.5L21 21`,
  down: 'M7 10l5 5 5-5',
  right: 'M10 7l5 5-5 5',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  library: 'M5 4h4v16H5zM9 4h4v16H9zM14 5.5l4-1 3.5 15-4 1z',
  chat: 'M4 5h16v11H11l-5 4v-4H4z',
  person: `${dot(12, 8, 4)}M4 21c1-5 4-7 8-7s7 2 8 7`,
  more: `${dot(5, 12, 1)}${dot(12, 12, 1)}${dot(19, 12, 1)}`,
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  send: 'M12 20V5M6 11l6-6 6 6',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4 6.4 20.4l1.1-6.3L3 9.7l6.200-.9z',
  camera: `M3 7h4l2-3h6l2 3h4v12H3z${dot(12, 13, 3.5)}`,
  photo: `M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5${dot(16, 9, 1)}`,
  close: 'M6 6l12 12M18 6L6 18',
};
export type IconName = keyof typeof PATHS;

/** Always beside words or inside a labelled button, so screen readers skip it. */
export function Icon({ name, size = 22, color, fill }: { name: IconName; size?: number; color: string; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={PATHS[name]} stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill={fill ?? 'none'} />
    </Svg>
  );
}
