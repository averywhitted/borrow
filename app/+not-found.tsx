import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { Empty } from '../components/ui';

export default function NotFound() {
  return <Screen nav="back"><Empty title="That page isn’t here" text="It may have moved, or the link may be old." action="Go to Browse" onAction={() => router.replace('/')} /></Screen>;
}
