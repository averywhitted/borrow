import { StyleSheet, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Border, Hue, Ink, Wide } from '../constants/theme';
import { dueSoon, dueStamp, dueText } from '../lib/loanText';
import { loans, needsMyAnswer } from '../store/loans';
import { blocked } from '../store/saved';
import { titleOf } from '../store/shelf';
import { useLayout, usePalette } from '../store/theme';
import { threads } from '../store/threads';
import { Stamp } from './graphics';
import { Icon, type IconName } from './Icon';
import { openLoan } from './LoanCard';
import { Press } from './Press';
import { GroundContext, T } from './T';
import { Card, Count } from './ui';

const TABS: { href: '/' | '/library' | '/messages' | '/profile'; label: string; icon: IconName }[] = [
  { href: '/', label: 'Browse', icon: 'home' },
  { href: '/library', label: 'Library', icon: 'library' },
  { href: '/messages', label: 'Messages', icon: 'chat' },
  { href: '/profile', label: 'You', icon: 'person' },
];

/** Neighbors with something new: an unread message or a question for me. */
export function useWaiting(): number {
  const hidden = blocked.use();
  const asks = loans.use().filter(needsMyAnswer).map((l) => l.borrowerId);
  const unread = threads.use().filter((t) => t.unread && !t.muted).map((t) => t.neighborId);
  return new Set([...asks, ...unread].filter((id) => !hidden.includes(id))).size;
}

/** Tabs along the bottom on a phone, a sidebar on a tablet. */
export function TabBar() {
  const path = usePathname();
  const p = usePalette();
  const { sidebar } = useLayout();
  const { top, bottom, left } = useSafeAreaInsets();
  const waiting = useWaiting();
  const due = dueSoon(loans.use());
  const items = TABS.map((t) => {
    const on = path === t.href;
    const n = t.label === 'Messages' ? waiting : 0;
    return { ...t, on, n, props: { accessibilityRole: 'tab', accessibilityState: { selected: on }, accessibilityLabel: n ? `${t.label}, ${n} new` : t.label, onPress: () => router.navigate(t.href) } as const };
  });

  if (!sidebar) {
    return (
      <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: p.nav, borderTopColor: p.line, paddingBottom: Math.max(bottom, 10) }]}>
        {items.map((t) => (
          <Press key={t.href} shadow={0} style={styles.tab} {...t.props}>
            <View style={[styles.pill, t.on && { borderColor: Ink, backgroundColor: Hue.you, boxShadow: `2px 2px 0px ${p.shadow}` }]}>
              <Icon name={t.icon} color={t.on ? Ink : p.navText} />
              {t.n > 0 && <View style={styles.badge}><Count n={t.n} tone="you" /></View>}
            </View>
            <T v="tag" maxFontSizeMultiplier={1.2} color={t.on ? p.text : p.navText}>{t.label}</T>
          </Press>
        ))}
      </View>
    );
  }
  const text = p.sidebar === p.nav ? p.text : Ink;
  return (
    <View style={[styles.side, { backgroundColor: p.sidebar, borderRightColor: p.line, paddingTop: Math.max(top, 20) + 14, paddingBottom: Math.max(bottom, 24), paddingLeft: left + 16, width: Wide.sidebarWidth + left }]}>
      <T v="title" color={text} style={{ paddingLeft: 5, marginBottom: 20 }}>Borrow</T>
      <View accessibilityRole="tablist" style={{ gap: 8 }}>
        {items.map((t) => (
          <Press key={t.href} shadow={t.on ? 4 : 0} style={[styles.link, t.on ? { backgroundColor: Hue.you } : { borderColor: 'transparent' }]} {...t.props}>
            <Icon name={t.icon} color={t.on ? Ink : text} />
            <T v="strong" color={t.on ? Ink : text} style={{ flex: 1 }}>{t.label}</T>
            {t.n > 0 && <Count n={t.n} tone={t.on ? 'white' : 'you'} />}
          </Press>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      {due && (
        <GroundContext.Provider value={null}>
          <Card tone={dueStamp(due).tone} onPress={() => openLoan(due)} label={`${dueText(due)}: ${titleOf(due.bookId)}`} style={{ gap: 3 }}>
            <T v="strong">{dueText(due)}</T>
            <T v="detail">{titleOf(due.bookId)}</T>
            <View style={{ alignSelf: 'flex-start', marginTop: 10, marginLeft: 3 }}><Stamp {...dueStamp(due)} /></View>
          </Card>
        </GroundContext.Provider>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: Border, paddingTop: 10, paddingHorizontal: 6 },
  tab: { flex: 1, borderWidth: 0, minHeight: 50, alignItems: 'center', gap: 4 },
  pill: { width: 54, height: 32, borderRadius: 16, borderWidth: Border, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -9, right: -9, transform: [{ scale: 0.8 }] },
  side: { paddingRight: 16, borderRightWidth: Border },
  link: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 14 },
});
