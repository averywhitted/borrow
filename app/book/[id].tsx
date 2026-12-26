import { useLocalSearchParams } from 'expo-router';
import { BookDetail } from '../../components/BookDetail';
import { useStatusBar } from '../../store/theme';

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useStatusBar('dark'); // the top is always orange
  return <BookDetail bookId={id} />;
}
