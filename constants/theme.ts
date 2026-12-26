/** Colors, type and shapes from the approved redesign. */

/** Same in light and dark mode. */
export const Ink = '#000000';

export const Hue = {
  lend: '#237490', // your book
  borrow: '#8F52E0', // their book
  you: '#FFD84A', // active, bursts
  late: '#FFB3A7', // overdue only
  lendSoft: '#C5E8F3',
  borrowSoft: '#DFCDFF',
  orange: '#FF9A62',
  sky: '#6CC5E0',
  white: '#FFFFFF',
};

/** Stamp inks: dark enough to read on white. */
export const StampInk = { lend: '#1A6480', borrow: '#6A2FC0', late: '#B3201A' };

export interface Palette {
  bg: string;
  /** Cards, fields and buttons with no hue of their own. */
  surface: string;
  nav: string;
  navText: string;
  sidebar: string;
  text: string;
  sub: string;
  /** Hard shadow under things you can press. */
  shadow: string;
  /** Lines between parts of a screen. */
  line: string;
}

export const Light: Palette = {
  bg: '#FFFFFF', surface: '#FFFFFF', nav: '#FFFFFF', navText: '#565656', sidebar: Hue.lendSoft,
  text: '#000000', sub: '#565656', shadow: Ink, line: Ink,
};

/** Almost black, with a purple tint. Shadows and lines turn purple, because black ones would vanish. */
export const Dark: Palette = {
  bg: '#120E1C', surface: '#2C2443', nav: '#0B0812', navText: '#B9AEDB', sidebar: '#0B0812',
  text: '#FFFFFF', sub: '#C9BFE6', shadow: '#5B4A99', line: '#4A3D75',
};

export const Font = {
  medium: 'JetBrainsMono_500Medium',
  bold: 'JetBrainsMono_700Bold',
  heavy: 'JetBrainsMono_800ExtraBold',
};

export const Radius = { small: 6, card: 12, panel: 14, pill: 28 };
export const Border = 2;

/** Sidebar from here up (iPad), and a detail pane beside the list once there is room. */
export const Wide = { sidebar: 700, pane: 1000, minHeight: 500, sidebarWidth: 232, paneWidth: 400 };
