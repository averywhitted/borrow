import { Screen } from '../components/Screen';
import { T } from '../components/T';
import { Section, SwitchRow } from '../components/ui';
import { alerts } from '../store/alerts';

const GROUPS: { title: string; items: [key: string, label: string, detail: string][] }[] = [
  { title: 'Messages', items: [['messages', 'New messages', 'When a neighbor writes to you']] },
  { title: 'Books you borrow', items: [
    ['answers', 'Answers', 'When a neighbor says yes or not now'],
    ['due', 'Due dates', '3 days before, on the day, and once if it’s late'],
    ['waitlist', 'Books you’re waiting for', 'When one is back on the shelf'],
  ] },
  { title: 'Books you lend', items: [
    ['requests', 'Requests', 'When a neighbor asks for a book'],
    ['extend', 'More time', 'When a neighbor asks to keep a book longer'],
    ['returned', 'Returns', 'When a neighbor sets a day to bring a book back'],
  ] },
];

export default function NotificationSettings() {
  const on = alerts.use();
  return (
    <Screen title="Notifications" nav="back">
      <T sub>Borrow doesn’t send notifications yet. Your choices here will apply when it does.</T>
      {GROUPS.map((g) => (
        <Section key={g.title} title={g.title} gap={4}>
          {g.items.map(([key, label, detail]) => <SwitchRow key={key} label={label} detail={detail} on={!!on[key]} onChange={(v) => alerts.set((s) => ({ ...s, [key]: v }))} />)}
        </Section>
      ))}
    </Screen>
  );
}
