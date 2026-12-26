import { useLocalSearchParams } from 'expo-router';
import { BookDetail } from '../../components/BookDetail';

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <BookDetail bookId={id} />;
}
