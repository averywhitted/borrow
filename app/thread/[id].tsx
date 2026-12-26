import { useLocalSearchParams } from 'expo-router';
import { Conversation } from '../../components/Conversation';

export default function ThreadScreen() {
  const { id, draft } = useLocalSearchParams<{ id: string; draft?: string }>();
  return <Conversation neighborId={id} draft={draft} />;
}
