import { router } from 'expo-router';
import { FirstBook } from '../components/FirstBook';
import { Button } from '../components/ui';
import { NEIGHBORS } from '../store/neighbors';
import { ME, shelf } from '../store/shelf';

/** The first screen after signing up. */
export default function FirstBookScreen() {
  const nearby = shelf.use().filter((c) => c.ownerId !== ME).length;
  const later = <Button small label="Look around first" onPress={() => router.replace('/')} />;
  if (!nearby) {
    return <FirstBook burst={'You’re\nfirst!'} title="Start your street’s library" text="Nobody nearby has added a book yet. Put one on the shelf and it’s the first thing neighbors see when they join." extra={later} />;
  }
  return <FirstBook burst={'You’re\nin!'} title="Put your first book on the shelf" text={`${NEIGHBORS.length} neighbors are sharing ${nearby} books within a short walk. Add one of yours so they can borrow from you too.`} extra={later} />;
}
